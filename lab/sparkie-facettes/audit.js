"use strict";

const byId = id => document.getElementById(id);
const steps = [
  { id: "silence", title: "Commencer en silence", profile: "Silence", prompt: "Déclenche un appui fragile. L’état doit être lisible même avec le son coupé.", question: "Le texte suffit-il pour comprendre ce qui se passe ?", actions: [["visual","Afficher un appui fragile"]] },
  { id: "signals", title: "Entendre seulement l’important", profile: "Alertes importantes", prompt: "Essaie une action ordinaire, puis signale deux fois le même appui fragile. Écoute ce qui distingue les deux cas.", question: "Le signal attire-t-il ton attention au bon moment ?", actions: [["ordinary","Ouvrir un volet"],["alert","Signaler la sauvegarde fragile"],["repeat","Signaler la même fragilité"]] },
  { id: "light", title: "Travailler avec un fond léger", profile: "Ambiance seule", prompt: "Démarre la musique et lis ou écris à ton rythme. Tu peux continuer après un essai court ou rester dix minutes pour juger la répétition.", question: "Est-ce que l’ambiance te laisse assez de place pour lire ?", actions: [["listen","Écouter l’ambiance"],["ordinary","Ouvrir un volet"]] },
  { id: "scenes", title: "Garder le fil entre les variations", profile: "Ambiance et signaux", prompt: "Fais jouer le même thème. Explore une piste, confirme un tournant et signale un appui fragile. Chaque variation reste active jusqu’au prochain choix. Compare les transitions, puis reviens au calme.", question: "Les changements sont-ils lisibles et agréables à l’oreille ?", actions: [["listen","Démarrer le thème"],["question","Examiner une piste"],["turn","Confirmer un tournant"],["alert","Signaler un appui fragile"],["calm","Revenir au calme"]] },
  { id: "pace", title: "Monter en cadence puis redescendre", profile: "Ambiance et signaux", prompt: "Simule une série d’actions rapprochées. Observe le tempo et laisse la musique revenir seule, ou utilise la commande de retour au calme.", question: "La montée et le retour au calme te paraissent-ils naturels ?", actions: [["accelerate","Simuler une série d’actions"],["calm","Revenir au calme"],["mute","Couper tout le son"]] }
];
const eventLabels = {
  visual:"Alerte visuelle déclenchée en silence",
  ordinary:"Action ordinaire essayée sans signal",
  alert:"Signal important déclenché",
  repeat:"Répétition de l’alerte supprimée",
  listen:"Musique démarrée",
  short:"Écoute de moins de dix minutes",
  long:"Écoute d’au moins dix minutes",
  question:"Variation interrogative déclenchée",
  turn:"Variation péripétie déclenchée",
  fragile:"Variation appui fragile déclenchée",
  calm:"Retour au calme demandé",
  accelerate:"Cadence soutenue simulée",
  high:"Montée du tempo observée",
  returned:"Retour au tempo calme observé",
  mute:"Coupure générale testée"
};
const ratings = { fit: "Ça me convient", strong: "Trop présent", weak: "Trop discret", skipped: "Non évalué" };
const requiredObservations = {
  silence: ["visual"], signals: ["ordinary","alert","repeat"], light: ["listen"],
  scenes: ["listen","question","turn","fragile"], pace: ["accelerate"]
};
const auditStorage = "sparkie-listening-v1";
function loadProgress() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(auditStorage));
    if (saved && typeof saved.id === "string" && Array.isArray(saved.results)
      && saved.results.length <= steps.length && saved.results.every((entry, index) => entry?.step === steps[index].id)) return saved;
  } catch {
    // The audit still works when storage is disabled.
  }
  return { id: crypto.randomUUID(), results: [], reference: "" };
}
const draft = loadProgress();
const results = draft.results;
let stepIndex = Number.isInteger(draft.index) && draft.index >= 0 && draft.index <= results.length ? draft.index : results.length;
let observations = new Set();
let context, output, music;
let muted = false;
let importantPlayed = false;
let listeningSample = 0;
let listeningElapsed = 0;
let listeningActive = false;
let listenTimer;
let activityTimer;
let reportText;
let transferPending = false;
let reportReference = draft.reference || "";
let runningAction = false;
let projectStage = 0;

function saveProgress() {
  try {
    sessionStorage.setItem(auditStorage, JSON.stringify({ id: draft.id, results, index: stepIndex, reference: reportReference }));
  } catch {
    // The on-screen and downloadable report remain available.
  }
}

function measureListening() {
  if (!listeningSample) return;
  const now = performance.now();
  if (listeningActive) listeningElapsed += now - listeningSample;
  listeningSample = now;
  listeningActive = !muted && !document.hidden && context?.state === "running";
  const seconds = Math.floor(listeningElapsed / 1000);
  byId("audit-clock").textContent = "Écoute active · " + Math.floor(seconds / 60) + " min " + seconds % 60 + " s";
}

function setMaster() {
  measureListening();
  if (!output) return;
  const now = context.currentTime;
  output.gain.cancelScheduledValues(now);
  output.gain.setTargetAtTime(muted || document.hidden ? 0 : .85, now, .025);
}

async function unlockAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  context ??= new Audio();
  if (!output) {
    output = context.createGain();
    output.gain.value = 0;
    output.connect(context.destination);
  }
  if (context.state !== "running") await context.resume();
  if (context.state !== "running") throw new Error("Audio context is not running");
  setMaster();
}

async function setupAudio(light = false) {
  await unlockAudio();
  if (music && music.light === light) return;
  if (music) music.stop();
  music = new SparkieMusic(context, state => {
    if (steps[stepIndex]?.id !== "pace") return;
    if (state === "Tempo soutenu") observations.add("high");
    if (state === "Ambiance calme" && observations.has("high")) observations.add("returned");
    byId("audit-observation").textContent = state;
  }, scene => {
    if (steps[stepIndex]?.id === "scenes") byId("audit-observation").textContent = scene;
  }, { output, light, volume: light ? .34 : .60 });
}

async function toggleMute() {
  muted = !muted;
  if (muted && steps[stepIndex]?.id === "pace") observations.add("mute");
  setMaster();
  byId("audit-mute").setAttribute("aria-pressed", String(muted));
  byId("audit-mute").textContent = muted ? "Réactiver le son" : "Couper le son";
  const status = byId("audit-sound-status");
  status.textContent = muted ? "Son coupé." : "";
  if (!muted && context) {
    try {
      await unlockAudio();
      if (!muted) {
        status.textContent = "Son réactivé.";
        if (steps[stepIndex]?.id === "scenes" && byId("audit-project").open) void updateProjectVoices();
      }
    } catch {
      if (!muted) status.textContent = "Le navigateur n’a pas réactivé le son. Essaie « Tester le son ».";
    }
  }
}

async function checkSound() {
  const button = byId("audit-sound-check");
  const status = byId("audit-sound-status");
  if (muted) {
    status.textContent = "Réactive le son pour entendre les deux notes.";
    return;
  }
  button.disabled = true;
  status.textContent = "Démarrage du test sonore…";
  try {
    await unlockAudio();
    if (muted) return;
    playAlert(.14);
    status.textContent = "Deux notes jouées. Si tu ne les entends pas, vérifie le volume de l’appareil et le son de l’onglet.";
  } catch {
    status.textContent = "Le navigateur n’a pas démarré le son.";
  } finally {
    button.disabled = false;
  }
}

function playAlert(level = .075) {
  [369, 494].forEach((frequency, index) => {
    const tone = context.createOscillator();
    const volume = context.createGain();
    const at = context.currentTime + .06 + index * .15;
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(.0001, at);
    volume.gain.exponentialRampToValueAtTime(level, at + .028);
    volume.gain.exponentialRampToValueAtTime(.0001, at + .24);
    tone.connect(volume).connect(output);
    tone.onended = () => { tone.disconnect(); volume.disconnect(); };
    tone.start(at);
    tone.stop(at + .25);
  });
}

function stopExercise() {
  clearInterval(activityTimer);
  clearInterval(listenTimer);
  activityTimer = undefined;
  listenTimer = undefined;
  music?.stop();
  music?.setProjectVoices({ github: 0, chatgpt: 0, choir: 0 });
  music?.setProjectStage(1);
  if (output) {
    const now = context.currentTime;
    output.gain.cancelScheduledValues(now);
    output.gain.setTargetAtTime(0, now, .025);
  }
  importantPlayed = false;
  listeningSample = 0;
  listeningElapsed = 0;
  listeningActive = false;
}

function renderRating() {
  const { id } = steps[stepIndex];
  byId("audit-rating").hidden = !requiredObservations[id].every(item => observations.has(item));
}

function renderStep() {
  const step = steps[stepIndex];
  const saved = results[stepIndex];
  observations = new Set(saved?.observations);
  byId("audit-step").hidden = false;
  byId("audit-result").hidden = true;
  Array.from(byId("audit-progress").children).forEach((item, index) => {
    if (index === stepIndex) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  byId("audit-progress-status").textContent = results.length + " essai(s) consigné(s) sur " + steps.length + ".";
  byId("audit-profile").textContent = step.profile;
  byId("audit-step-title").textContent = step.title;
  byId("audit-prompt").textContent = step.prompt;
  byId("audit-observation").textContent = saved ? "Avis précédent : " + ratings[saved.rating] + "." : "";
  byId("audit-question").textContent = step.question;
  renderRating();
  byId("audit-clock").hidden = true;
  byId("audit-reading").hidden = step.id !== "light";
  byId("audit-project").hidden = step.id !== "scenes";
  byId("audit-project").open = false;
  byId("audit-github").value = "0";
  byId("audit-chatgpt").value = "0";
  byId("audit-choir").value = "0";
  byId("audit-project-status").textContent = "Projet naissant.";
  projectStage = 0;
  byId("audit-back").hidden = stepIndex === 0;
  byId("audit-actions").replaceChildren(...step.actions.map(([action, label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => void runAction(action, step.id));
    return button;
  }));
}

async function updateProjectVoices({ gitSave = false } = {}) {
  const note = byId("audit-observation");
  if (muted) {
    note.textContent = "Son coupé. Réactive-le pour entendre les voix du projet.";
    return;
  }
  try {
    await setupAudio();
    if (steps[stepIndex]?.id !== "scenes") return;
    music.setProjectStage(projectStage);
    music.start();
    music.setProjectVoices({
      github: Number(byId("audit-github").value),
      chatgpt: Number(byId("audit-chatgpt").value),
      choir: Number(byId("audit-choir").value)
    });
    if (gitSave) music.markGitSave();
  } catch {
    note.textContent = "Le son n’a pas pu démarrer.";
  }
}

async function runAction(action, id) {
  if (runningAction) return;
  runningAction = true;
  const note = byId("audit-observation");
  try {
    if (muted && ["alert", "repeat", "listen", "question", "turn", "accelerate"].includes(action)) {
      note.textContent = "Son coupé. Réactive-le pour faire cet essai.";
      return;
    }
    if (action === "visual") note.textContent = "Appui fragile. Une copie sur un support séparé mérite d’être envisagée.";
    if (action === "ordinary") note.textContent = "Volet ouvert. Aucun signal d’action courante.";
    if (action === "alert" || action === "repeat") {
      if (importantPlayed && id === "signals") {
        observations.add("repeat");
        note.textContent = "Même appui fragile. Le repère reste visible, sans répéter le son.";
      } else {
        await setupAudio();
        if (steps[stepIndex]?.id !== id) return;
        importantPlayed = true;
        if (id === "scenes") {
          music.start();
          music.setScene("fragile");
          observations.add("fragile");
        } else {
          playAlert();
        }
        if (id === "signals") observations.add("alert");
        note.textContent = "Appui fragile signalé.";
      }
    }
    if (action === "listen") {
      await setupAudio(id === "light");
      if (steps[stepIndex]?.id !== id) return;
      music.start();
      if (id === "light" && !listenTimer) {
        note.textContent = "Ambiance en cours.";
        byId("audit-clock").hidden = false;
        listeningSample = performance.now();
        measureListening();
        listenTimer = setInterval(measureListening, 1000);
      }
    }
    if (action === "question" || action === "turn") {
      await setupAudio();
      if (steps[stepIndex]?.id !== id) return;
      music.start();
      music.setScene(action);
    }
    if (action === "accelerate") {
      await setupAudio();
      if (steps[stepIndex]?.id !== id) return;
      music.start();
      clearInterval(activityTimer);
      let remaining = 8;
      activityTimer = setInterval(() => {
        music.activity();
        remaining -= 1;
        if (remaining === 0) clearInterval(activityTimer);
      }, 360);
    }
    if (action === "calm") {
      clearInterval(activityTimer);
      music?.calm();
      note.textContent = "Retour au calme demandé.";
    }
    if (action === "mute" && !muted) await toggleMute();
    if (!["alert","repeat"].includes(action)) observations.add(action);
    renderRating();
  } catch {
    note.textContent = "Le son n’a pas pu démarrer dans ce navigateur. Tu peux passer cet essai.";
  } finally {
    runningAction = false;
  }
}

function record(rating) {
  if (stepIndex >= steps.length || runningAction) return;
  if (steps[stepIndex].id === "light" && listeningSample) {
    measureListening();
    observations.delete("long");
    observations.delete("short");
    observations.add(listeningElapsed >= 600000 ? "long" : "short");
  }
  const answer = { step: steps[stepIndex].id, rating, observations: Array.from(observations) };
  if (results.length === steps.length && JSON.stringify(results[stepIndex]) !== JSON.stringify(answer)) {
    draft.id = crypto.randomUUID();
    reportReference = "";
  }
  results[stepIndex] = answer;
  stopExercise();
  observations = new Set();
  stepIndex += 1;
  saveProgress();
  if (stepIndex < steps.length) {
    renderStep();
    byId("audit-step-title").focus();
  } else {
    showReport();
  }
}

function buildReport() {
  const rated = results.filter(({rating}) => rating !== "skipped").length;
  return "# Audit d’écoute — Les facettes de Sparkie\n\n"
    + rated + " essai(s) évalué(s) sur " + steps.length + ". Les observations ci-dessous sont celles de la session.\n\n"
    + results.map(({step, rating, observations: observed}) => {
      const exercise = steps.find(item => item.id === step);
      const items = observed.map(value => eventLabels[value]).join(" ; ") || "Aucune action enregistrée";
      return "## " + exercise.title + "\n\n- Profil : " + exercise.profile + "\n- Avis : " + ratings[rating] + "\n- Observé : " + items;
    }).join("\n\n") + "\n";
}

async function sendReport() {
  if (transferPending || reportReference) return;
  transferPending = true;
  byId("audit-revisit").disabled = true;
  byId("audit-retry").hidden = true;
  byId("audit-transfer").textContent = "Enregistrement du brouillon d’audit…";
  try {
    const response = await fetch("./audit-results", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Sparkie-Audit": "1" },
      body: JSON.stringify({ id: draft.id, results })
    });
    if (!response.ok) throw new Error("transport");
    const { reference } = await response.json();
    if (!reference) throw new Error("reference");
    reportReference = reference;
    saveProgress();
    byId("audit-transfer").textContent = "Brouillon reçu · " + reference + ". Le versement Git reste à faire.";
  } catch {
    byId("audit-transfer").textContent = "Le brouillon est prêt. Tu peux le télécharger si l’atelier ne le reçoit pas.";
    byId("audit-retry").hidden = false;
  } finally {
    transferPending = false;
    byId("audit-revisit").disabled = false;
  }
}

function showReport() {
  byId("audit-step").hidden = true;
  byId("audit-result").hidden = false;
  byId("audit-result-title").focus();
  byId("audit-progress-status").textContent = "Parcours terminé.";
  for (const item of byId("audit-progress").children) item.removeAttribute("aria-current");
  reportText = buildReport();
  byId("audit-report").textContent = reportText;
  if (reportReference) byId("audit-transfer").textContent = "Brouillon reçu · " + reportReference + ". Le versement Git reste à faire.";
  else void sendReport();
}

byId("audit-progress").replaceChildren(...steps.map(step => {
  const item = document.createElement("li");item.textContent = step.title;return item;
}));
function goBack() {
  if (runningAction || transferPending || stepIndex === 0) return;
  stopExercise();
  stepIndex -= 1;
  saveProgress();
  renderStep();
  byId("audit-step-title").focus();
}

byId("audit-mute").addEventListener("click", toggleMute);
byId("audit-sound-check").addEventListener("click", checkSound);
for (const voice of ["github", "chatgpt", "choir"]) {
  byId("audit-" + voice).addEventListener("change", () => void updateProjectVoices());
}
byId("audit-project").querySelector("summary").addEventListener("click", () => {
  if (!byId("audit-project").open) void updateProjectVoices();
});
byId("audit-save-git").addEventListener("click", () => {
  byId("audit-project-status").textContent = "Sauvegarde Git simulée.";
  void updateProjectVoices({ gitSave: true });
});
byId("audit-milestone").addEventListener("click", () => {
  projectStage = Math.min(1, projectStage + .5);
  byId("audit-project-status").textContent = projectStage < 1 ? "Premier jalon atteint." : "Projet établi.";
  void updateProjectVoices();
});
document.addEventListener("click", event => {
  if (!event.isTrusted || muted || !["scenes", "pace"].includes(steps[stepIndex]?.id)) return;
  if (event.target.closest("#audit-actions button, #audit-project button, #audit-project summary")) music?.activity();
});
document.addEventListener("change", event => {
  if (event.isTrusted && !muted && event.target.closest("#audit-project select")) music?.activity();
});
byId("audit-back").addEventListener("click", goBack);
byId("audit-revisit").addEventListener("click", goBack);
byId("audit-skip").addEventListener("click", () => record("skipped"));
document.querySelectorAll("[data-rating]").forEach(button => button.addEventListener("click", () => record(button.dataset.rating)));
byId("audit-retry").addEventListener("click", () => void sendReport());
byId("audit-download").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([reportText], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "audit-ecoute-sparkie.md";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
document.addEventListener("visibilitychange", setMaster);
if (stepIndex === steps.length) showReport();
else renderStep();
