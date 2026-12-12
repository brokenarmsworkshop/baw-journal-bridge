"use strict";

const byId = id => document.getElementById(id);
const progress = [...byId("progress").children];
const titles = ["Poser l’idée", "Trouver un premier pas", "Relire l’entrée du journal", "Préparer la reprise"];
const notes = [
  "Une phrase suffit pour commencer.",
  "Lis ce que Sparkie a relevé, puis choisis la suite.",
  "Le journal garde la décision et l’action à reprendre dans une autre conversation.",
  "La consigne de reprise réunit l’idée et la décision pour la conversation de réalisation."
];
let step = 0;

function showStep(value) {
  step = value;
  byId("title").textContent = titles[step];
  byId("note").textContent = notes[step];
  byId("idea-form").hidden = step !== 0;
  byId("idea").hidden = step === 0;
  byId("sparkie").hidden = step !== 1;
  byId("choices").hidden = step !== 1;
  byId("journal-entry").hidden = step !== 2;
  byId("resume").hidden = step !== 2;
  byId("handoff").hidden = step !== 3;
  byId("copy").hidden = step !== 3;
  byId("back").hidden = step === 0;
  byId("status").textContent = "";
  progress.forEach((item, index) => {
    if (index === step) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
    item.toggleAttribute("data-complete", index < step);
  });
  byId("title").focus();
}

const form = byId("idea-form");
const input = byId("idea-input");

byId("example").addEventListener("click", () => {
  input.value = "Créer un carnet de balades accessible hors ligne.";
  input.focus();
});
input.addEventListener("input", () => input.setCustomValidity(""));

form.addEventListener("submit", event => {
  event.preventDefault();
  const idea = input.value.trim();
  if (!idea) {
    input.setCustomValidity("Écris ton idée en quelques mots.");
    input.reportValidity();
    return;
  }
  byId("idea").textContent = idea;
  const offline = /(?:hors[ -]ligne|sans connexion)/iu.test(idea);
  byId("analysis").textContent = offline
    ? "Tu mentionnes un usage sans connexion. Faisons de cette contrainte le point de départ du premier essai."
    : "J’ai ton idée. Pour la rendre testable, on peut commencer par un cas concret ou préciser pour qui elle doit fonctionner.";
  byId("try").dataset.choice = offline
    ? "Décrire un scénario sans connexion et prototyper le geste essentiel."
    : "Décrire un cas d’usage concret et essayer une première version du geste essentiel.";
  byId("clarify").dataset.choice = offline
    ? "Lister ce qui doit rester accessible sans connexion et ce qui peut attendre le retour du réseau."
    : "Identifier une personne concernée, son besoin principal et un signe observable de réussite.";
  byId("decision").textContent = "";
  byId("action").textContent = "";
  byId("prompt").value = "";
  showStep(1);
});
byId("back").addEventListener("click", () => showStep(step - 1));
for (const choice of byId("choices").querySelectorAll("button")) {
  choice.addEventListener("click", () => {
    byId("decision").textContent = choice.textContent;
    byId("action").textContent = choice.dataset.choice;
    showStep(2);
  });
}
byId("resume").addEventListener("click", () => {
  byId("prompt").value = [
    "Reprise du projet",
    "Idée · " + byId("idea").textContent,
    "Décision du cadrage · " + byId("decision").textContent,
    "Prochaine action · " + byId("action").textContent
  ].join("\n\n");
  showStep(3);
});
byId("copy").addEventListener("click", async () => {
  const prompt = byId("prompt");
  try {
    await navigator.clipboard.writeText(prompt.value);
    byId("status").textContent = "Consigne copiée.";
  } catch {
    prompt.focus();
    prompt.select();
    byId("status").textContent = "Utilise la commande de copie de ton navigateur.";
  }
});
