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

function point(node, side = "center") {
  const area = stage.getBoundingClientRect();
  const box = node.getBoundingClientRect();
  return { x: box.left + box.width / 2 - area.left, y: (side === "top" ? box.top : box.top + box.height / 2) - area.top };
}

function particles(from, to, travel) {
  const layer = el("effects");
  const { paths, stagger } = worlds[activeWorld];
  return paths.map(([side, lift], index) => {
    const spark = document.createElement("i");
    spark.className = "particle";
    const size = index === 0 ? 9 : 6;
    Object.assign(spark.style, { width: size + "px", height: size + "px", left: from.x - size / 2 + "px", top: from.y - size / 2 + "px" });
    layer.append(spark);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const midpointX = Math.max(19, Math.min(stage.clientWidth - 19, from.x + dx * .33 + side));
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

const logoModes = ["tutor", "simple", "woven", "solid", "energy"];
const logoLabels = ["Pont-tuteur", "Pont simple", "Pont tissé", "Logo noir", "Pont bleu"];
let logoMode = 0;
el("logo-mode").addEventListener("click", () => {
  const mark = el("mark");
  mark.classList.remove("is-" + logoModes[logoMode]);
  logoMode = (logoMode + 1) % logoModes.length;
  mark.classList.add("is-" + logoModes[logoMode]);
  el("logo-mode").textContent = logoLabels[(logoMode + 1) % logoModes.length];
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
  try: "Mon approche : je commence par un petit essai pour voir ce qui fonctionne.",
  refine: "Mon approche : je commence par préciser ce que je veux obtenir."
};
const directionButtons = document.querySelectorAll("[data-direction]");
const balanceScene = document.querySelector(".balance-scene");
for (const [form, field] of [["guiding-form", "guiding-idea"], ["beacon-form", "beacon-guiding-idea"]]) {
  el(form).addEventListener("submit", event => {
    event.preventDefault();
    const idea = el(field).value.trim();
    if (!idea) return;
    el("guiding-idea").value = idea;
    el("beacon-guiding-idea").value = idea;
    el("guiding-note").textContent = "Ton idée directrice : « " + idea + " »";
    el("beacon-note").textContent = "Ton idée directrice : « " + idea + " »";
    el("direction-choices").hidden = false;
    el("direction-note").textContent = "";
    delete balanceScene.dataset.direction;
    for (const button of directionButtons) button.setAttribute("aria-pressed", "false");
  });
}
directionButtons.forEach(button => button.addEventListener("click", () => {
  const { direction } = button.dataset;
  balanceScene.dataset.direction = direction;
  for (const choice of directionButtons) choice.setAttribute("aria-pressed", String(choice === button));
  el("direction-note").textContent = directions[direction];
}));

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
  if (el("beacon-guiding-idea").value.trim()) setSparkieNext("moon", "Choisir mon approche");
});
el("guiding-form").addEventListener("submit", () => {
  if (el("guiding-idea").value.trim()) setSparkieNext("moon", "Choisir mon approche");
});
directionButtons.forEach(button => button.addEventListener("click", () => {
  setSparkieNext("seed", "Préparer mon plan");
}));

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
