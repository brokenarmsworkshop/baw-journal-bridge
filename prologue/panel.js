'use strict';
const byId = id => document.getElementById(id);
const names = ['Courant', 'Aventurier', 'Technique'];
const icons = ['noir.svg', 'bleu.svg', 'blanc.svg'];
const descriptions = ['Des explications pas à pas', 'Un paysage de lumière', 'Des commandes et un journal'];
const titles = ['Choisissez votre univers', 'Au seuil du passage', 'Pilotage de l’interface'];
let saved = null;
let failure = false;
try {
  const raw = JSON.parse(localStorage.getItem('bridge.preferences'));
  // Les anciens réglages globaux de langage et de détail ne pilotent plus la vue.
  const value = Array.isArray(raw) ? raw[0] : raw?.mode;
  if (Number.isInteger(value) && names[value]) saved = value;
} catch { failure = true; }
let mode = saved ?? 0;
const buttons = names.map((name,i) => {
  const button = document.createElement('button');
  const img = document.createElement("img");
  img.src = icons[i]; img.alt = ""; img.width = img.height = 36;
  const span = document.createElement("span");
  const label = document.createElement("strong");
  const note = document.createElement("small");
  label.textContent = name; note.textContent = descriptions[i];
  span.append(label,note); button.append(img,span);
  button.onclick = () => select(i);
  byId('choices').append(button);
  return button;
});
function log(message) {
  const list = document.querySelector('ol');
  const item = document.createElement('li');
  item.textContent = message;
  list.prepend(item);
  if (list.children.length > 10) list.lastChild.remove();
}
const texts = {
  lead: [
    ['Essayez les trois univers.', 'Choisissez une carte pour voir la différence. Vous pouvez revenir à tout moment. Vos outils et vos droits restent les mêmes.'],
    ['Trois chemins, un même voyage.', 'Changer de chemin préserve vos outils et vos droits.'],
    ['Vue locale · Droits inchangés', 'Les trois vues utilisent les mêmes commandes. Le changement de vue ne demande aucune permission et ne contacte aucun service.']
  ],
  hint: [
    ['Comment garder mon choix ?', 'Appuyez sur « Garder cet univers ». Votre choix sera repris à la prochaine ouverture sur cet appareil. Sans confirmation, vous restez en aperçu.'],
    ['L’arche ouvre le prochain passage.', 'Touchez l’arche en haut pour changer de monde. Courant vous donne les explications détaillées.'],
    ['Stockage local · Écriture manuelle', 'Seul l’univers confirmé est écrit dans bridge.preferences. Le journal garde au maximum dix événements en mémoire pendant l’ouverture du panneau.']
  ]
};
const expanded = names.map(() => new Set());
const tip = byId('tip');
let timer;
function hideTip() {
  clearTimeout(timer);
  tip.hidden = true;
}
function help(el, message) {
  function show() {
    hideTip();
    timer = setTimeout(() => {
      const r = el.getBoundingClientRect();
      tip.textContent = message();
      tip.hidden = false;
      tip.style.left = Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left))+'px';
      tip.style.top = (r.top > tip.offsetHeight+12 ? r.top-tip.offsetHeight-6 : r.bottom+6)+'px';
    },350);
  }
  el.onpointerenter = e => { if (e.pointerType === 'mouse') show(); };
  el.onfocus = () => { if (el.matches(':focus-visible')) show(); };
  el.onpointerleave = el.onblur = hideTip;
}
document.addEventListener('click',hideTip,true);
document.addEventListener('keydown',e => { if (e.key === 'Escape') hideTip(); });
window.addEventListener('scroll',hideTip,true);
window.addEventListener('resize',hideTip);
function drawZone(id) {
  const button = byId(id);
  const [short,detail] = texts[id][mode];
  const open = expanded[mode].has(id);
  button.querySelector('span').textContent = short;
  button.setAttribute('aria-expanded',open);
  const action = mode === 1 ? (open ? 'Masquer la traduction' : 'Traduire les runes') : (open ? 'Replier' : 'En savoir plus');
  button.setAttribute('aria-label',short+' · '+action);
  const more = byId(id+'-more');
  more.textContent = mode === 1 ? short+' '+detail : detail;
  more.hidden = !open;
}
for (const id of Object.keys(texts)) {
  const button = byId(id);
  button.onclick = () => {
    const set = expanded[mode];
    if (set.has(id)) set.delete(id);
    else set.add(id);
    drawZone(id);
    log((mode === 1 ? 'Traduction' : 'Détail')+(set.has(id) ? ' · affiché' : ' · replié'));
  };
  help(button,() => mode === 1 ? (expanded[mode].has(id) ? 'Masquer cette traduction' : 'Traduire cette inscription') :
    expanded[mode].has(id) ? 'Replier cette explication' : id === 'lead' ? 'Afficher ce qui change avec l’univers' : 'Afficher les règles de sauvegarde');
}
help(byId('cycle'),() => byId('cycle').getAttribute('aria-label'));
help(byId('heading'),() => 'L’arche en haut permet aussi de changer d’univers.');
help(byId('mode'),() => 'Le panneau fonctionne sur cet appareil, sans connexion externe.');
help(byId('keep'),() => 'Mémoriser ce choix sur cet appareil.');
help(byId('status'),() => failure ? 'Le navigateur refuse le stockage local.' : saved === mode ? 'Ce choix sera repris à la réouverture.' : 'Confirmez votre choix pour le retrouver.');
help(document.querySelector('summary'),() => 'Voir les dix dernières actions de ce panneau.');
buttons.forEach((b,i) => help(b,() => ['Lire les explications en français clair','Explorer les inscriptions et leurs traductions','Consulter les états et les commandes locales'][i]));
function render() {
  document.body.dataset.mode = mode;
  syncScenery();
  byId('cycle').setAttribute('aria-label','Passer à l’univers '+names[(mode+1)%3]);
  byId('cycle').querySelector('img').src = icons[mode];
  byId('mode').textContent = names[mode]+' · Local';
  byId('tag').textContent = ['Bienvenue','✧   Les trois chemins   ✧','Configuration / locale'][mode];
  byId('heading').textContent = titles[mode];
  Object.keys(texts).forEach(drawZone);
  buttons.forEach((button,i) => button.setAttribute('aria-pressed',mode === i));
  byId('keep').textContent = mode === 2 ? 'Enregistrer la vue' : 'Garder cet univers';
  byId('status').textContent = failure ? 'Stockage indisponible. Choix temporaire.' :
    saved === mode ? 'Univers enregistré sur cet appareil.' : names[mode]+' · Aperçu temporaire';
}
function select(index) {
  mode = index;
  log('Univers affiché · '+names[index]);
  document.querySelector('details').open = false;
  render();
}
byId('cycle').onclick = () => select((mode+1)%3);
byId('keep').onclick = () => {
  try {
    localStorage.setItem('bridge.preferences', JSON.stringify({mode}));
    saved = mode;
    failure = false;
    log('Univers enregistré');
  } catch {
    failure = true;
    log('Échec du stockage');
  }
  render();
};
// Le décor ne se joue que dans le panneau Aventurier visible.
let inView = false;
const quietTime = 15000;
const schedule = new Map([['rabbit',13000],['leavesEyes',45000],['canopyEyes',90000],['reflection',180000],['butterfly',300000],['giant',420000]]);
const pending = new Map();
let busy = null;
let generation = 0;
let availableAt = 0;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function freeScene() {
  return !busy && performance.now() >= availableAt && !motion.matches;
}
function playScene(id) {
  const target = byId(id);
  const token = ++generation;
  busy = target;
  clearTimeout(pending.get(id));
  pending.delete(id);
  byId('sky').classList.remove('fishing');
  target.classList.add(id === 'jump' ? 'leaping' : 'playing');
  const effects = target.getAnimations({subtree:true});
  Promise.allSettled(effects.map(a=>a.finished)).then(()=>{
    if (generation !== token || busy !== target) return;
    target.classList.remove('playing','leaping');
    busy = null;
    availableAt = performance.now() + quietTime;
  });
}
function plan(id,delay) {
  pending.set(id,setTimeout(()=>{
    if (freeScene()) playScene(id);
    else plan(id,busy ? 500 : Math.max(1,availableAt-performance.now()));
  },delay));
}
motion.addEventListener('change',syncScenery);
function syncScenery() {
  const sky = byId('sky');
  const awake = mode === 1 && inView && !document.hidden;
  if (awake && !motion.matches) {
    if (sky.classList.contains('awake')) return;
    sky.classList.add('awake');
    for (const [id,delay] of schedule) plan(id,delay);
  } else {
    for (const timer of pending.values()) clearTimeout(timer);
    pending.clear();
    if (busy) busy.classList.remove('playing','leaping');
    busy = null;
    sky.classList.remove('awake','fishing');
  }
}
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncScenery();
}, {threshold:0}).observe(byId('sky'));
document.addEventListener('visibilitychange',syncScenery);
select(mode);

// Une seule loterie par sortie, jamais par mouvement.
const water = byId('water');
const jump = byId('jump');
const scene = byId('sky');
let lastX = 200;
function followWater(event) {
  // Garder le saut et les deux rides intacts jusqu’à la dernière animation.
  if (!scene.classList.contains('awake') || !freeScene()) return;
  const point = new DOMPoint(event.clientX,event.clientY)
    .matrixTransform(water.getScreenCTM().inverse());
  lastX = Math.min(350,Math.max(50,point.x));
  byId('shoal').setAttribute('transform', 'translate('+point.x+' '+Math.max(142,point.y)+')');
  scene.classList.add('fishing');
}
water.onpointerenter = water.onpointermove = followWater;
water.onpointercancel = () => scene.classList.remove('fishing');
water.onpointerleave = () => {
  if (!scene.classList.contains('fishing')) return;
  scene.classList.remove('fishing');
  if (Math.random() < 1/6 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Le poisson repart vers le centre depuis le dernier halo.
    const direction = lastX > 200 ? -1 : 1;
    jump.setAttribute('transform','translate('+lastX+' 0) scale('+direction+' 1) translate(-173 0)');
    playScene('jump');
  }
};
for (const hideout of scene.querySelectorAll('[data-hideout]')) {
  hideout.onpointerenter = () => {
    if (scene.classList.contains('awake') && freeScene() && Math.random() < 1/6)
      playScene(hideout.dataset.hideout);
  };
}
