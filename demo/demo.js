"use strict";

const byId = id => document.getElementById(id);
const slides = [
  ["Une idée, un fil commun.", "Le Bridge t’aide à garder le fil d’un projet quand tu passes d’une conversation à une autre."],
  ["Une phrase pour commencer", "Écris ce que tu aimerais faire. Une idée comme créer un carnet de balades hors ligne suffit pour démarrer."],
  ["Sparkie arrive sur demande", "Quand tu l’invites, Sparkie t’aide à repérer une contrainte, à poser une question ou à trouver un premier essai."],
  ["C’est toi qui choisis", "Tu peux préciser l’idée ou essayer une petite version. La proposition de Sparkie te donne un point de départ."],
  ["Le journal garde la décision", "L’idée, le choix et la prochaine action restent ensemble. Tu peux reprendre le projet sans relire tout le dialogue."],
  ["Le travail peut changer de conversation", "Le Bridge prépare une consigne de reprise. Tu choisis de la copier dans le dialogue de réalisation."],
  ["Du plein écran au volet", "Tu cadres l’idée en pleine page. Quand tu travailles dans un chat, le Bridge peut prendre la forme d’un volet à côté du dialogue. Tu verras cette transition simulée dans l’essai."],
  ["L’essai apporte quelque chose", "Au retour, tu notes ce qui s’est réellement passé. Une difficulté observée peut devenir le prochain point à vérifier."],
  ["Le projet prend forme", "Les décisions et les résultats deviennent des appuis. Le cheminement aide à voir ce qui a avancé et ce qui reste à explorer."],
  ["À toi d’essayer", "Saisis ton idée ou charge l’exemple. Tu pourras ensuite faire tout le parcours jusqu’à une nouvelle décision."]
];
let slide = 0;

function showSlide(index) {
  slide = index;
  byId("slide-title").textContent = slides[slide][0];
  byId("slide-body").textContent = slides[slide][1];
  byId("slide-position").textContent = (slide + 1) + " / " + slides.length;
  byId("slide-back").hidden = slide === 0;
  byId("slide-next").hidden = slide === slides.length - 1;
  byId("intro-end").textContent = slide === slides.length - 1 ? "Commencer l’essai" : "Passer à l’essai";
  byId("slide-title").focus();
}

byId("slide-back").addEventListener("click", () => showSlide(slide - 1));
byId("slide-next").addEventListener("click", () => showSlide(slide + 1));
byId("intro-end").addEventListener("click", () => {
  byId("intro").hidden = true;
  byId("journey").hidden = false;
  byId("idea-input").focus();
});

const progress = [...byId("progress").children];
const titles = ["Poser l’idée", "Trouver un premier pas", "Relire l’entrée du journal", "Préparer la reprise", "Revenir avec le résultat", "Faire avancer l’idée"];
const notes = [
  "Une phrase suffit pour commencer.",
  "Lis ce que Sparkie a relevé, puis choisis la suite.",
  "Le journal garde la décision et l’action à reprendre dans une autre conversation.",
  "La consigne de reprise réunit l’idée et la décision pour la conversation de réalisation.",
  "Le premier essai est passé. Note un fait que tu as observé.",
  "Le journal garde ce que l’essai t’a appris et la suite à vérifier."
];
let step = 0;
let sidebar = false;
let example = false;

function showStep(value) {
  step = value;
  byId("title").textContent = titles[step];
  byId("note").textContent = notes[step];
  byId("idea-form").hidden = step !== 0;
  byId("idea").hidden = step === 0;
  byId("sparkie").hidden = step !== 1 && step !== 5;
  byId("analysis").textContent = step === 5 ? byId("next-check").dataset.explanation : byId("analysis").dataset.initial;
  byId("choices").hidden = step !== 1;
  byId("journal-entry").hidden = step !== 2;
  byId("resume").hidden = step !== 2;
  byId("handoff").hidden = step !== 3;
  byId("copy").hidden = step !== 3;
  byId("sidebar").hidden = step !== 3;
  byId("sidebar").textContent = sidebar ? "Revenir en pleine page" : "Voir le Bridge à côté du chat";
  byId("report").hidden = step !== 3;
  byId("result-form").hidden = step !== 4;
  const showNotebook = step === 4 && example && byId("decision").textContent === "Faire un petit essai";
  byId("notebook").hidden = !showNotebook;
  byId("result-example").hidden = step !== 4 || !example || showNotebook;
  byId("follow-up").hidden = step !== 5;
  byId("conversation").hidden = step !== 3 || !sidebar;
  byId("workspace").classList.toggle("with-sidebar", step === 3 && sidebar);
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
  input.setCustomValidity("");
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
  byId("analysis").dataset.initial = offline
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
  byId("result-input").value = "";
  byId("result-input").setCustomValidity("");
  sidebar = false;
  example = idea === "Créer un carnet de balades accessible hors ligne.";
  resetNotebook();
  showStep(1);
});
byId("back").addEventListener("click", () => showStep(step - 1));
for (const choice of byId("choices").querySelectorAll("button")) {
  choice.addEventListener("click", () => {
    byId("decision").textContent = choice.textContent;
    if (byId("action").textContent !== choice.dataset.choice) {
      byId("result-input").value = "";
      byId("result-input").setCustomValidity("");
      resetNotebook();
    }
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

byId("sidebar").addEventListener("click", () => {
  sidebar = !sidebar;
  showStep(3);
  byId("sidebar").focus();
});
byId("report").addEventListener("click", () => showStep(4));
const result = byId("result-input");
const sampleResult = "En mode avion, le trajet s’ouvre. Le repère du lavoir disparaît après fermeture et réouverture.";
const sampleNeed = "Deux personnes veulent retrouver leur trajet en mode avion. Elles n’ont pas besoin de partager leurs notes pendant la balade.";
byId("result-example").addEventListener("click", () => {
  fillResult(sampleNeed);
});

function fillResult(observation) {
  result.value = observation;
  result.setCustomValidity("");
  result.focus();
}
result.addEventListener("input", () => result.setCustomValidity(""));
byId("result-form").addEventListener("submit", event => {
  event.preventDefault();
  const observation = result.value.trim();
  if (!observation) {
    result.setCustomValidity("Note un fait observé, même en quelques mots.");
    result.reportValidity();
    return;
  }
  const next = byId("next-check");
  byId("observed").textContent = observation;
  if (example && observation === sampleResult) {
    next.dataset.explanation = "Le trajet se charge hors ligne. Le point faible apparaît après redémarrage : les repères ne tiennent pas encore. Tu as maintenant un test précis.";
    next.textContent = "Enregistrer un repère, fermer le carnet, le rouvrir en mode avion et vérifier que le repère est toujours là.";
  } else if (example && observation === sampleNeed) {
    next.dataset.explanation = "Ton retour distingue deux besoins : consulter le trajet hors ligne et partager plus tard. Le premier essai peut se concentrer sur la consultation.";
    next.textContent = "Demander aux deux personnes de retrouver un trajet préparé, en mode avion, et noter où elles hésitent.";
  } else {
    next.dataset.explanation = "Garde ton observation telle quelle. Pour la rendre utile à la prochaine conversation, relie-la à une vérification concrète que tu peux refaire.";
    next.textContent = "Reproduire la situation de l’essai et noter ce qui devrait arriver pour considérer le prochain essai réussi.";
  }
  showStep(5);
});

let offlineMode = false;
let markerAdded = false;
const notebookStatus = byId("notebook-status");
const marker = byId("marker");
const openRoute = byId("open-route");
const addMarker = byId("add-marker");
const reopenRoute = byId("reopen-route");

function resetNotebook() {
  offlineMode = false;
  markerAdded = false;
  byId("airplane").textContent = "Activer le mode avion";
  byId("airplane").setAttribute("aria-pressed", "false");
  openRoute.disabled = true;
  byId("route").hidden = true;
  marker.textContent = "absent";
  addMarker.disabled = false;
  reopenRoute.disabled = true;
  notebookStatus.textContent = "";
  byId("keep-observation").hidden = true;
}

byId("airplane").addEventListener("click", () => {
  offlineMode = !offlineMode;
  noticeMode();
});

function noticeMode() {
  byId("airplane").textContent = offlineMode ? "Désactiver le mode avion" : "Activer le mode avion";
  byId("airplane").setAttribute("aria-pressed", String(offlineMode));
  openRoute.disabled = !offlineMode;
  reopenRoute.disabled = !offlineMode || !markerAdded;
  notebookStatus.textContent = offlineMode ? "Mode avion simulé." : "Connexion simulée rétablie.";
}

openRoute.addEventListener("click", () => {
  byId("route").hidden = false;
  notebookStatus.textContent = "Le trajet est accessible en mode avion.";
});

addMarker.addEventListener("click", () => {
  markerAdded = true;
  marker.textContent = "enregistré";
  addMarker.disabled = true;
  reopenRoute.disabled = !offlineMode;
  notebookStatus.textContent = "Repère ajouté. Rouvre le carnet pour vérifier qu’il reste.";
});

reopenRoute.addEventListener("click", () => {
  markerAdded = false;
  marker.textContent = "absent";
  addMarker.disabled = false;
  reopenRoute.disabled = true;
  notebookStatus.textContent = sampleResult;
  byId("keep-observation").hidden = false;
  byId("keep-observation").focus();
});
byId("keep-observation").addEventListener("click", () => fillResult(sampleResult));
