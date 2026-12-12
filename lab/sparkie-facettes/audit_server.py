"""Serve the local prototype and collect only completed categorical audit drafts."""

import argparse
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import re
from pathlib import Path
from tempfile import NamedTemporaryFile
from threading import Lock

RECORD_LOCK = Lock()

STEPS = {
    "silence": ("Commencer en silence", "Silence", {"visual"}, {"visual"}),
    "signals": ("Entendre seulement l’important", "Alertes importantes",
                {"ordinary", "alert", "repeat"}, {"ordinary", "alert", "repeat"}),
    "light": ("Travailler avec un fond léger", "Ambiance seule",
              {"listen", "ordinary", "short", "long"}, {"listen"}),
    "scenes": ("Garder le fil entre les variations", "Ambiance et signaux",
               {"listen", "question", "turn", "alert", "repeat", "fragile", "calm"},
               {"listen", "question", "turn", "fragile"}),
    "pace": ("Monter en cadence puis redescendre", "Ambiance et signaux",
             {"accelerate", "high", "returned", "mute", "calm"}, {"accelerate"}),
}
RATINGS = {"fit": "Ça me convient", "strong": "Trop présent",
           "weak": "Trop discret", "skipped": "Non évalué"}
EVENTS = {
    "visual": "Alerte visuelle déclenchée en silence",
    "ordinary": "Action ordinaire essayée sans signal",
    "alert": "Signal important déclenché",
    "repeat": "Répétition de l’alerte supprimée",
    "listen": "Musique démarrée",
    "short": "Écoute de moins de dix minutes",
    "long": "Écoute d’au moins dix minutes",
    "question": "Variation interrogative déclenchée",
    "turn": "Variation péripétie déclenchée",
    "fragile": "Variation appui fragile déclenchée",
    "calm": "Retour au calme demandé",
    "accelerate": "Cadence soutenue simulée",
    "high": "Montée du tempo observée",
    "returned": "Retour au tempo calme observé",
    "mute": "Coupure générale testée",
}


def build_report(payload):
    if not isinstance(payload, dict) or set(payload) != {"id", "results"}:
        raise ValueError("Invalid payload")
    identity = payload["id"]
    if not isinstance(identity, str) or not re.fullmatch(r"[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}", identity):
        raise ValueError("Invalid run ID")
    results = payload["results"]
    if not isinstance(results, list) or len(results) != len(STEPS):
        raise ValueError("Incomplete audit")

    rated = 0
    sections = []
    for (expected, (title, profile, allowed, required)), entry in zip(STEPS.items(), results):
        if not isinstance(entry, dict) or set(entry) != {"step", "rating", "observations"}:
            raise ValueError("Invalid step")
        rating = entry["rating"]
        if entry["step"] != expected or not isinstance(rating, str) or rating not in RATINGS:
            raise ValueError("Invalid step or rating")
        observations = entry["observations"]
        if (not isinstance(observations, list)
                or len(observations) > len(allowed)
                or any(not isinstance(value, str) or value not in allowed for value in observations)
                or len(set(observations)) != len(observations)):
            raise ValueError("Invalid observations")
        if rating != "skipped":
            if not required.issubset(observations):
                raise ValueError("Missing observations")
            rated += 1
        observed = " ; ".join(EVENTS[value] for value in observations) or "Aucune action enregistrée"
        sections.append(f"## {title}\n\n- Profil : {profile}\n- Avis : {RATINGS[rating]}\n- Observé : {observed}")
    introduction = (f"# Audit d’écoute — Les facettes de Sparkie\n\n"
                    f"{rated} essai(s) évalué(s) sur {len(STEPS)}. "
                    "Les observations ci-dessous sont celles de la session.")
    return "\n\n".join([introduction, *sections]) + "\n"


class AuditHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, records, **kwargs):
        self.records = records
        super().__init__(*args, **kwargs)

    def json_response(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path != "/audit-results":
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        if self.headers.get("X-Sparkie-Audit") != "1" or self.headers.get_content_type() != "application/json":
            self.send_error(HTTPStatus.FORBIDDEN)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 8192:
                raise ValueError("Invalid length")
            payload = json.loads(self.rfile.read(length))
            report = build_report(payload)
        except (ValueError, UnicodeDecodeError):
            self.json_response(HTTPStatus.BAD_REQUEST, {"error": "invalid-audit"})
            return
        reference = "ecoute-" + payload["id"]
        path = self.records / (reference + ".md")
        with RECORD_LOCK:
            if path.exists():
                if path.read_text(encoding="utf-8") != report:
                    self.json_response(HTTPStatus.CONFLICT, {"error": "different-audit"})
                    return
            else:
                if sum(1 for _ in self.records.glob("ecoute-*.md")) >= 100:
                    self.json_response(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "draft-limit"})
                    return
                with NamedTemporaryFile(mode="w", encoding="utf-8", dir=self.records, delete=False) as file:
                    temporary = Path(file.name)
                    file.write(report)
                temporary.replace(path)
        self.json_response(HTTPStatus.CREATED, {"reference": reference})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=3000)
    parser.add_argument("--records", type=Path, required=True)
    args = parser.parse_args()
    assets = Path(__file__).resolve().parent
    records = args.records.resolve()
    if records.is_relative_to(assets):
        parser.error("Audit drafts must be outside the served directory")
    records.mkdir(mode=0o700, parents=True, exist_ok=True)
    handler = partial(AuditHandler, directory=assets, records=records)
    with ThreadingHTTPServer((args.bind, args.port), handler) as server:
        server.serve_forever()


if __name__ == "__main__":
    main()
