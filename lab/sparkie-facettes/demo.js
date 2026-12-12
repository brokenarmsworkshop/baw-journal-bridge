"use strict";

const worlds = {
  ember: { title: "La Flammèche", note: "Le Grand Chaman transmet ce qu’il sait quand tu viens avec une question.", heading: "Au coin du feu", detail: "De quoi as-tu besoin pour avancer ?", beats: [349, 523, 880], duration: 420, paths: [[-48,-18],[-18,-38],[16,-26],[49,-14],[73,6]] },
  lantern: { title: "Le Phare", note: "Garde ton idée directrice à portée de vue quand le projet évolue.", heading: "Garder le cap", detail: "Quelle idée veux-tu garder comme repère ? Tu peux y revenir quand une nouvelle piste apparaît.", beats: [410, 615, 815], duration: 720, paths: [[-9,1],[0,0],[9,1]], stagger: 105 },
  amethyst: { title: "Sparkie", note: "Un feu follet bleu. Il reste près de ton idée, puis se fond dans le décor.", heading: "À quoi sert le Bridge ?", detail: "Il t’aide à partir d’une idée, à retrouver le chat où tu en parles et à garder ce qui t’est utile.", beats: [277, 415, 554], duration: 1250, paths: [[-14,-5],[11,4],[32,5]] },
  moon: { title: "Le Guide", note: "Aide à choisir comment accomplir ton idée.", heading: "Comment je veux l’accomplir", detail: "Garde ton idée directrice en vue et choisis par quoi commencer.", beats: [294, 440, 659], duration: 860, paths: [[-39,39],[-34,-42],[57,-31],[120,8],[66,40]] },
  seed: { title: "La Pousse", note: "Prépare les jalons et l’environnement de travail qui feront grandir ton idée.", heading: "Comment passer à l’action ?", detail: "Pose un premier geste, ce qu’il te coûtera et la règle que tu veux respecter.", beats: [392, 523, 784], duration: 640, paths: [[-26,15],[0,23],[30,22]] },
};
const haloMotion = {
  lantern: { duration: 820, start: "rotate(-12deg) scaleX(.24)", crest: "rotate(3deg) scaleX(1.05)", peak: .65 },
  moon: { duration: 960, start: "scale(.74) rotate(-23deg)", crest: "scale(1.03) rotate(7deg)", peak: .72 },
  seed: { duration: 760, start: "scale(.16,.76)", crest: "scale(1.02,1.08)", peak: .8 },
  ember: { duration: 360, start: "scale(.47,.67)", crest: "scale(1.08,1.16)", peak: .32 },
  amethyst: { duration: 1580, start: "translateX(-13px) scale(.67)", crest: "translateX(2px) scale(1.03)", peak: .81 },
};
const el = id => document.getElementById(id);
const avatar = el("avatar");
const stage = document.querySelector(".stage");
const well = el("reveal");
const summon = el("summon");
const help = el("help");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let activeWorld = document.body.dataset.world;
let sounding = false;
let audioContext;
let scene = 0;
const animations = new Set();

function animate(node, keyframes, timing) {
  const running = node.animate(keyframes, timing);
  animations.add(running);
  running.finished.catch(() => {}).finally(() => animations.delete(running));
  return running;
}

function revealHalo(node) {
  if (reduced.matches) return;
  const { duration, start, crest, peak } = haloMotion[activeWorld];
  for (const animation of node.getAnimations()) animation.cancel();
  animate(node, [
    { opacity: 0, transform: start },
    { opacity: 1, transform: crest, offset: peak },
    { opacity: .68, transform: "none" }
  ], { duration, easing: "ease-out" });
  if (activeWorld === "ember") {
    const mark = el("mark");
    mark.classList.remove("flaring");
    void mark.offsetWidth;
    mark.classList.add("flaring");
  }
}

function stopScene() {
  scene += 1;
  for (const animation of animations) animation.cancel();
  animations.clear();
  el("effects").replaceChildren();
  el("map-effects").replaceChildren();
  el("mark").classList.remove("flaring");
}

function cue(beats) {
  if (!sounding) return;
  try {
    audioContext ??= new AudioContext();
    void audioContext.resume();
    const start = audioContext.currentTime;
    beats.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const at = start + index * .085;
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, at);
      gain.gain.exponentialRampToValueAtTime(.041, at + .022);
      gain.gain.exponentialRampToValueAtTime(.0001, at + .25);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(at);
      oscillator.stop(at + .26);
    });
  } catch {
    // Sound is optional and may be unavailable in the browser.
  }
}

function setExpanded(open) {
  well.classList.toggle("open", open);
  well.inert = !open;
  summon.setAttribute("aria-expanded", String(open));
  summon.firstChild.textContent = open ? "Replier la section " : "Invoquer une section ";
  if (!open) {
    well.classList.remove("landed");
    avatar.classList.remove("merged");
  }
}

function point(node, side = "center", container = stage) {
  const area = container.getBoundingClientRect();
  const box = node.getBoundingClientRect();
  return { x: box.left + box.width / 2 - area.left, y: (side === "top" ? box.top : box.top + box.height / 2) - area.top };
}

function particles(from, to, travel, layer = el("effects")) {
  const { paths, stagger } = worlds[activeWorld];
  return paths.map(([side, lift], index) => {
    const spark = document.createElement("i");
    spark.className = "particle";
    const size = index === 0 ? 9 : 6;
    Object.assign(spark.style, { width: size + "px", height: size + "px", left: from.x - size / 2 + "px", top: from.y - size / 2 + "px" });
    layer.append(spark);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const midpointX = Math.max(19, Math.min(layer.clientWidth - 19, from.x + dx * .33 + side));
    const flight = animate(spark, [
      { transform: "translate(0,0) scale(.25)", opacity: .8 },
      { transform: `translate(${midpointX - from.x}px,${dy * .34 + lift}px) scale(1.07)`, opacity: 1, offset: .36 },
      { transform: `translate(${dx}px,${dy}px) scale(.42)`, opacity: 1 }
    ], { duration: travel, delay: index * (stagger ?? 26), easing: "cubic-bezier(.27,.12,.17,1)", fill: "both" });
    return { spark, flight };
  });
}

function estimateDestination() {
  // The revealed row begins beside the old help divider, while the column expands beneath it.
  const row = point(well, "top");
  const box = well.getBoundingClientRect();
  return { x: row.x - box.width / 2 + 24, y: row.y + 44 };
}

async function invoke() {
  stopScene();
  const id = scene;
  if (well.classList.contains("open")) {
    const from = well.classList.contains("landed") ? point(el("arrival")) : null;
    setExpanded(false);
    if (!from || reduced.matches) return;
    const returnFlight = particles(from, point(avatar), 470);
    await Promise.allSettled(returnFlight.map(({ flight }) => flight.finished));
    if (scene !== id) return;
    returnFlight.forEach(({ spark }) => spark.remove());
    animate(avatar, [
      { filter: "brightness(1.7)", transform: "scale(1.18)" },
      { filter: "brightness(1)", transform: "scale(1)" }
    ], { duration: 300, easing: "ease-out" });
    return;
  }
  const from = point(avatar);
  const target = estimateDestination();
  setExpanded(true);
  if (reduced.matches) {
    well.classList.add("landed");
    avatar.classList.add("merged");
    cue(worlds[activeWorld].beats);
    return;
  }

  const travel = worlds[activeWorld].duration;
  const split = particles(from, target, travel);
  animate(avatar, [
    { opacity: 1, transform: "scale(1)" }, { opacity: .23, transform: "scale(.78)", offset: .18 },
    { opacity: .23, transform: "scale(.78)", offset: .8 }, { opacity: .23, transform: "scale(.78)" }
  ], { duration: travel + 100, easing: "ease-in-out" });
  cue(worlds[activeWorld].beats);
  await Promise.allSettled(split.map(({ flight }) => flight.finished));
  if (scene !== id) return;
  split.forEach(({ spark }) => spark.remove());
  well.classList.add("landed");
  avatar.classList.add("merged");
  animate(el("fusion"), [
    { opacity: .94, transform: "translate(-50%, -50%) scale(.12) rotate(-17deg)" },
    { opacity: .65, transform: "translate(-50%, -50%) scale(1.13) rotate(9deg)", offset: .36 },
    { opacity: 0, transform: "translate(-50%, -50%) scale(1.68) rotate(24deg)" }
  ], { duration: 685, easing: "cubic-bezier(.15,.55,.23,1)" });
  animate(el("arrival"), [
    { opacity: .2, transform: "scale(.45) rotate(-35deg)" },
    { opacity: 1, transform: "scale(1.5) rotate(12deg)", offset: .4 },
    { opacity: 1, transform: "scale(1) rotate(0)" }
  ], { duration: 525, easing: "cubic-bezier(.2,.8,.25,1)" });
  revealHalo(well.querySelector(".halo"));
}

document.querySelectorAll("[data-pick]").forEach(button => button.addEventListener("click", () => {
  const next = button.dataset.pick;
  if (activeWorld === next) return;
  stopScene();
  setExpanded(false);
  help.open = false;
  activeWorld = next;
  document.body.dataset.world = next;
  document.querySelectorAll("[data-pick]").forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
  const { title, note, heading, detail } = worlds[next];
  el("world-name").textContent = title;
  el("world-note").textContent = note;
  el("section-heading").textContent = heading;
  el("section-detail").textContent = detail;
  avatar.className = "wisp " + next;
  el("sparkie-welcome").hidden = next !== "amethyst";
  el("tool-lessons").hidden = next !== "ember";
  el("lesson-form").hidden = true;
  if (next === "ember") {
    el("tool-explanation").textContent = "";
    for (const button of toolButtons) button.setAttribute("aria-pressed", "false");
  }
  el("beacon-idea").hidden = next !== "lantern";
  el("direction-options").hidden = next !== "moon";
  el("growth-plan").hidden = next !== "seed";
  if (!reduced.matches) animate(avatar, [{ transform: "scale(.77)", opacity: .5 }, { transform: "scale(1)", opacity: 1 }], { duration: 320 });
}));

el("sound").addEventListener("click", () => {
  sounding = !sounding;
  el("sound").setAttribute("aria-pressed", String(sounding));
  el("sound").textContent = sounding ? "Son activé" : "Son désactivé";
  if (sounding) cue(worlds[activeWorld].beats.slice(0, 2));
});

summon.addEventListener("click", () => void invoke());

el("highlight").addEventListener("click", () => {
  const button = el("highlight");
  const duration = reduced.matches ? 1 : 720;
  animate(button, [
    { boxShadow: "0 0 0 0 rgba(var(--rgb),0)" },
    { boxShadow: "0 0 0 5px rgba(var(--rgb),.24),0 0 29px rgba(var(--rgb),.47)", offset: .25 },
    { boxShadow: "0 0 0 12px rgba(var(--rgb),0)" }
  ], { duration });
  if (!reduced.matches) animate(button.firstElementChild, [
    { transform: "scale(1) rotate(0)" }, { transform: "scale(1.48) rotate(65deg)", offset: .4 },
    { transform: "scale(1) rotate(90deg)" }
  ], { duration, easing: "ease-out" });
  cue(worlds[activeWorld].beats.slice(-1));
});

help.addEventListener("toggle", () => {
  const halo = el("help-halo");
  if (help.open) revealHalo(halo);
  else for (const animation of halo.getAnimations()) animation.cancel();
});

el("lesson-form").addEventListener("submit", event => {
  event.preventDefault();
  const field = el("lesson");
  const lesson = field.value.trim();
  if (!lesson) return;
  el("lesson-note").textContent = "La Flammèche retient pour cette démo : « " + lesson + " ».";
  field.value = "";
});

const directions = {
  try: "Utile si l’idée est déjà assez claire pour la confronter à la pratique. Prépare une maquette, essaie-la avec une personne et note ce qui coince. Si l’essai soulève un doute de fond, reviens préciser l’objectif.",
  refine: "Utile si plusieurs résultats sont encore possibles. Écris à qui l’idée s’adresse, quel problème elle doit résoudre et comment tu sauras si elle aide. Tu peux ensuite tester ce que tu as précisé.",
  both: "Précise l’objectif en une phrase, fais un petit essai, puis ajuste l’objectif à partir de ce que tu apprends. Tu peux aussi commencer par l’essai s’il est facile à faire et à défaire."
};
const directionButtons = document.querySelectorAll("button[data-direction]");
const balanceScene = document.querySelector(".balance-scene");
for (const [form, field] of [["guiding-form", "guiding-idea"], ["beacon-form", "beacon-guiding-idea"]]) {
  el(form).addEventListener("submit", event => {
    event.preventDefault();
    const idea = el(field).value.trim();
    if (!idea) return;
    el("guiding-idea").value = idea;
    el("beacon-guiding-idea").value = idea;
    const isNewIdea = supports.idea !== idea;
    confirmSupport("idea", idea);
    el("guiding-note").textContent = "Ton idée directrice : « " + idea + " »";
    el("beacon-note").textContent = "Ton idée directrice : « " + idea + " »";
    if (!isNewIdea) return;
    el("direction-note").textContent = "";
    el("direction-confirmed").textContent = "";
    el("confirm-direction").hidden = true;
    el("combine-directions").hidden = true;
    el("other-direction").hidden = true;
    delete balanceScene.dataset.direction;
    for (const button of directionButtons) button.setAttribute("aria-pressed", "false");
  });
}
function previewDirection(button) {
  const { direction } = button.dataset;
  balanceScene.dataset.direction = direction;
  for (const choice of directionButtons) choice.setAttribute("aria-pressed", String(choice === button));
  el("direction-note").textContent = directions[direction];
  if (supports.direction && supports.direction !== button.textContent.trim()) el("combine-directions").hidden = false;
  el("confirm-direction").hidden = false;
}

directionButtons.forEach(button => button.addEventListener("click", () => previewDirection(button)));
el("other-direction").addEventListener("click", () => {
  const other = el("other-direction").dataset.target;
  const button = Array.from(directionButtons).find(choice => choice.dataset.direction === other);
  if (!button) return;
  previewDirection(button);
  button.focus();
});

el("growth-plan").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const fields = ["start", "cost", "rule"];
  const values = fields.map(field => data.get(field).trim());
  const empty = values.indexOf("");
  if (empty !== -1) {
    el("growth-" + fields[empty]).focus();
    return;
  }
  for (const [index, field] of fields.entries()) el("growth-plan-" + field).textContent = values[index];
  for (const field of ["milestones", "means", "collaboration"]) {
    const value = data.get(field).trim();
    const item = el("growth-plan-" + field);
    item.textContent = value;
    item.hidden = !value;
    item.previousElementSibling.hidden = !value;
  }
  el("growth-summary").hidden = false;
  const means = data.get("means").trim();
  const singleBackupDevice = data.has("critical") && data.get("backup") === "one-device";
  confirmSupport("plan", [values[0], values[1], data.get("milestones").trim(), means].filter(Boolean).join(" · "), Boolean(means), singleBackupDevice);
});

let nextFacet = "lantern";
function setSparkieNext(facet, label) {
  nextFacet = facet;
  el("sparkie-next").textContent = label;
}
function openFacet(facet) {
  document.querySelector('[data-pick="' + facet + '"]').click();
  summon.focus({ preventScroll: true });
  void invoke();
}
el("sparkie-next").addEventListener("click", () => openFacet(nextFacet));
el("sparkie-tools").addEventListener("click", () => openFacet("ember"));
el("beacon-form").addEventListener("submit", () => {
  if (el("beacon-guiding-idea").value.trim() && !supports.direction) setSparkieNext("moon", "Choisir mon approche");
});
el("guiding-form").addEventListener("submit", () => {
  if (el("guiding-idea").value.trim() && !supports.direction) setSparkieNext("moon", "Choisir mon approche");
});
el("confirm-direction").addEventListener("click", () => {
  const chosen = Array.from(directionButtons).find(button => button.dataset.direction === balanceScene.dataset.direction);
  if (!chosen) return;
  const approach = chosen.textContent.trim();
  confirmSupport("direction", approach);
  el("direction-confirmed").textContent = "Mon approche : " + approach + ".";
  const other = el("other-direction");
  other.hidden = chosen.dataset.direction === "both";
  other.dataset.target = chosen.dataset.direction === "try" ? "refine" : "try";
  setSparkieNext("seed", "Préparer mon plan");
});

const toolExplanations = {
  ai: "Une IA générative produit du texte, des images ou du code à partir d’une consigne. Elle peut proposer un résultat plausible mais faux. Relis et vérifie avant de l’utiliser.",
  git: "Git conserve l’historique des versions. Un commit enregistre un état dans ton dépôt local ; un push envoie les commits vers un dépôt distant, si tu choisis d’en utiliser un."
};
const toolButtons = document.querySelectorAll("[data-lesson]");
toolButtons.forEach(button => button.addEventListener("click", () => {
  for (const choice of toolButtons) choice.setAttribute("aria-pressed", String(choice === button));
  el("tool-explanation").textContent = toolExplanations[button.dataset.lesson];
  el("lesson-form").hidden = false;
}));

const emptySupports = {
  idea: "À poser avec Le Phare.",
  direction: "À choisir avec Le Guide.",
  plan: "À préparer avec La Pousse."
};
const supports = {};
let pendingMapSupport;
let planHasMeans = false;
let planNeedsBackup = false;

function lightSupport(node) {
  node.classList.remove("constructing");
  if (reduced.matches) return;
  void node.offsetWidth;
  node.classList.add("constructing");
}

function renderSupports() {
  for (const [support, emptyText] of Object.entries(emptySupports)) {
    const active = Boolean(supports[support]);
    document.querySelector('[data-span="' + support + '"]').classList.toggle("built", active);
    document.querySelector('[data-map="' + support + '"]').classList.toggle("built", active);
    el("map-" + support).textContent = supports[support] || emptyText;
  }
  const missingMeans = Boolean(supports.idea && supports.direction && !planHasMeans);
  const gap = el("map-gap");
  const missingSupport = planNeedsBackup || missingMeans;
  gap.hidden = !missingSupport;
  gap.textContent = planNeedsBackup
    ? "Appui fragile. Tu comptes sur un seul appareil pour un travail important. Prévois une copie sur un support séparé et vérifie que tu peux la restaurer."
    : missingMeans ? "Appui à préciser. De quel lieu, outil ou moyen as-tu besoin pour avancer ?" : "";
  document.querySelector('[data-span="plan"]').classList.toggle("needs-support", missingSupport);
  const count = Object.keys(supports).length;
  const progress = count === 0 ? "En attente d’un premier appui." : count + (count === 1 ? " repère posé sur 3." : " repères posés sur 3.");
  el("journey-status").textContent = progress + (planNeedsBackup ? " Sauvegarde à consolider." : missingMeans ? " Moyens à préciser." : "");
  document.querySelector(".mini-sprout").classList.toggle("growing", Boolean(supports.idea));
  document.querySelector(".mini-sprout").classList.toggle("supported", Boolean(supports.idea && planHasMeans && !planNeedsBackup));
}

function confirmSupport(support, text, hasMeans = false, needsBackup = false) {
  if (supports[support] === text && (support !== "plan" || (planHasMeans === hasMeans && planNeedsBackup === needsBackup))) return;
  if (support === "idea" && (supports.direction || supports.plan)) {
    delete supports.direction;
    delete supports.plan;
    planHasMeans = false;
    planNeedsBackup = false;
  }
  if (support === "direction" && supports.direction) {
    delete supports.plan;
    planHasMeans = false;
    planNeedsBackup = false;
  }
  if (support === "plan") {
    planHasMeans = hasMeans;
    planNeedsBackup = needsBackup;
  }
  supports[support] = text;
  renderSupports();
  lightSupport(document.querySelector('[data-span="' + support + '"]'));
  if (el("journey-view").hidden) pendingMapSupport = support;
  else void animateMapSupport(support);
}

async function animateMapSupport(support) {
  if (reduced.matches) return;
  const map = document.querySelector(".journey-map");
  const target = document.querySelector('[data-map="' + support + '"]');
  const layer = el("map-effects");
  const group = particles(point(document.querySelector(".map-sparkie .wisp"), "center", map), point(target, "top", map), 480, layer);
  await Promise.allSettled(group.map(({flight}) => flight.finished));
  const finished = group.every(({flight}) => flight.playState === "finished");
  group.forEach(({spark}) => spark.remove());
  if (finished && !el("journey-view").hidden) lightSupport(target);
}
function showJourney(open) {
  if (el("journey-view").hidden !== !open) {
    stopScene();
    if (open && well.classList.contains("open") && !well.classList.contains("landed")) setExpanded(false);
  }
  el("workshop-view").hidden = open;
  el("journey-view").hidden = !open;
  el("workshop-tab").setAttribute("aria-pressed", String(!open));
  el("journey-tab").setAttribute("aria-pressed", String(open));
  if (open && pendingMapSupport) {
    void animateMapSupport(pendingMapSupport);
    pendingMapSupport = undefined;
  }
}
el("workshop-tab").addEventListener("click", () => showJourney(false));
el("journey-tab").addEventListener("click", () => showJourney(true));
el("inspect-bridge").addEventListener("click", () => {
  showJourney(true);
  el("journey-title").focus();
});
document.querySelectorAll("[data-map-go]").forEach(button => button.addEventListener("click", () => {
  const facet = button.dataset.mapGo;
  showJourney(false);
  if (activeWorld === facet && well.classList.contains("open")) summon.focus();
  else openFacet(facet);
}));

const tour = {
  sparkie: ["Sparkie, le feu follet bleu", "C’est le compagnon d’accueil et l’icône de la démo. Il indique où retrouver ton idée et ouvre le volet utile quand tu lui demandes un prochain pas."],
  bridge: ["Le pont se construit", "La frise reste visible dans les deux vues. Poser l’idée fait apparaître la pousse. Choisir une approche et préparer ses appuis allument les travées du pont."],
  map: ["La carte du cheminement", "La carte réunit ton idée, ton approche et tes appuis. Les fragments de Sparkie rejoignent le dernier repère confirmé. Chaque carte permet de revenir au volet qui l’a fait apparaître."],
  gap: ["Le bout du pont reste en suspens", "Un bout ébréché signale un appui à examiner. Par exemple, si tu indiques qu’un travail important n’a de copies que sur un appareil, La Pousse te suggère une copie sur un support séparé."]
};
const tourSteps = Object.keys(tour);
const tourBubble = el("tour-bubble");
let tourAnchor;
let tourTarget;
let tourIndex = -1;
let tourReturn;

function positionTour() {
  if (!tourAnchor || !tourBubble.matches(":popover-open")) return;
  const target = tourTarget.getBoundingClientRect();
  const bubble = tourBubble.getBoundingClientRect();
  const margin = 10;
  const gap = 12;
  const boundLeft = x => Math.max(margin, Math.min(x, innerWidth - bubble.width - margin));
  const boundTop = y => Math.max(margin, Math.min(y, innerHeight - bubble.height - margin));
  let left = target.right + gap;
  let top = target.top + (target.height - bubble.height) / 2;
  if (left + bubble.width > innerWidth - margin) {
    left = target.left - gap - bubble.width;
    if (left < margin) {
      left = tourAnchor.getBoundingClientRect().left;
      top = target.bottom + gap;
      if (top + bubble.height > innerHeight - margin) top = target.top - bubble.height - gap;
    }
  }
  tourBubble.style.left = boundLeft(left) + "px";
  tourBubble.style.top = boundTop(top) + "px";
}

function showTourBubble(step, guided) {
  if (guided && (step === "map" || step === "gap")) showJourney(true);
  tourAnchor = document.querySelector('[data-tour="' + step + '"]');
  tourTarget?.classList.remove("tour-highlight");
  const targets = { sparkie: "#mark", bridge: "#inspect-bridge", map: ".map-sparkie", gap: '[data-map="plan"]' };
  tourTarget = document.querySelector(targets[step]);
  tourTarget.classList.add("tour-highlight");
  const [title, explanation] = tour[step];
  el("tour-title").textContent = title;
  el("tour-text").textContent = explanation;
  el("tour-gap-example").hidden = step !== "gap";
  el("tour-next").hidden = !guided || tourIndex === tourSteps.length - 1;
  tourTarget.scrollIntoView({ block: "nearest" });
  if (!tourBubble.matches(":popover-open")) tourBubble.showPopover();
  positionTour();
  (el("tour-next").hidden ? el("tour-close") : el("tour-next")).focus({ preventScroll: true });
}

document.querySelectorAll("[data-tour]").forEach(button => button.addEventListener("click", () => {
  tourIndex = -1;
  tourReturn = button;
  showTourBubble(button.dataset.tour, false);
}));
el("tour-start").addEventListener("click", () => {
  tourIndex = 0;
  tourReturn = el("tour-start");
  showTourBubble(tourSteps[tourIndex], true);
});
el("tour-next").addEventListener("click", () => {
  tourIndex += 1;
  showTourBubble(tourSteps[tourIndex], true);
});
el("tour-close").addEventListener("click", () => {
  tourBubble.hidePopover();
  tourReturn?.focus({ preventScroll: true });
});
tourBubble.addEventListener("toggle", () => {
  if (!tourBubble.matches(":popover-open")) tourTarget?.classList.remove("tour-highlight");
});
window.addEventListener("resize", positionTour);
window.addEventListener("scroll", positionTour, { passive: true });
