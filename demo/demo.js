"use strict";

const byId = id => document.getElementById(id);
const progress = [...byId("progress").children];
const titles = ["Poser l’idée", "Choisir un premier essai", "Relire l’entrée du journal", "Préparer la reprise"];
const notes = [
  "La conversation de cadrage part d’une idée fictive.",
  "Choisis ce que la conversation de réalisation pourra essayer.",
  "Le journal garde la décision et l’action à reprendre dans une autre conversation.",
  "La consigne de reprise réunit l’idée et la décision pour la conversation de réalisation."
];
let step = 0;

function showStep(value) {
  step = value;
  byId("title").textContent = titles[step];
  byId("note").textContent = notes[step];
  byId("choices").hidden = step !== 1;
  byId("journal-entry").hidden = step !== 2;
  byId("resume").hidden = step !== 2;
  byId("handoff").hidden = step !== 3;
  byId("copy").hidden = step !== 3;
  byId("back").hidden = step === 0;
  byId("next").hidden = step !== 0;
  byId("status").textContent = "";
  progress.forEach((item, index) => {
    if (index === step) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
    item.toggleAttribute("data-complete", index < step);
  });
  byId("title").focus();
}

byId("next").addEventListener("click", () => showStep(1));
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
    "Reprise du projet Carnet de balades",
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
