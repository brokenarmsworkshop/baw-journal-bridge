'use strict';
const byId = id => document.getElementById(id);
const names = ['Courant', 'Aventurier', 'Technique'];
const icons = ['noir.svg', 'bleu.svg', 'blanc.svg'];
const descriptions = ['Des explications pas à pas', 'Un paysage de lumière', 'Des commandes et un journal'];
const titles = ['Choisissez votre univers', 'Au seuil du passage', 'Pilotage de l’interface'];
const controls = ['world', 'language', 'level'].map(byId);
let saved = null;
let failure = false;
try {
  const values = JSON.parse(localStorage.getItem('bridge.preferences'));
  if (Array.isArray(values) && values.length === 3 &&
      values.every((v,i) => Number.isInteger(v) && v >= 0 && v < controls[i].length)) saved = values;
} catch { failure = true; }
let [mode, language, level] = saved || [0,0,0];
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
function render() {
  const values = [mode, language, level];
  controls.forEach((select,i) => select.selectedIndex = values[i]);
  document.body.dataset.mode = mode;
  const next = 'Passer à l’univers '+names[(mode+1)%3];
  byId('cycle').title = next;
  byId('cycle').setAttribute('aria-label', next);
  byId('cycle').querySelector('img').src = icons[mode];
  byId('mode').textContent = names[mode]+' · Local';
  byId('tag').textContent = ['Bienvenue','✧   Les trois chemins   ✧','Configuration / locale'][mode];
  byId('heading').textContent = titles[mode];
  byId('lead').textContent = language === 2 ?
    'Vue : '+names[mode]+' · Données locales · Aucun accès distant.' :
    'Essayez les trois présentations. Vos outils et vos droits restent les mêmes.';
  byId('langInfo').textContent = controls[1].value;
  byId('levelInfo').textContent = controls[2].value;
  byId('warning').hidden = language !== 1;
  byId('extra').hidden = !level;
  buttons.forEach((button,i) => button.setAttribute('aria-pressed', mode === i));
  byId('keep').textContent = language === 2 ? 'Enregistrer la configuration' : 'Garder cet univers';
  const confirmed = saved && saved.every((v,i) => values[i] === v);
  byId('status').textContent = failure ? 'Stockage indisponible. Choix temporaire.' :
    confirmed ? 'Préférences enregistrées sur cet appareil.' : names[mode]+' · Aperçu temporaire';
}
function select(index) {
  mode = index;
  log('Univers affiché · '+names[index]);
  const details = document.querySelector('details');
  if (!details.contains(document.activeElement)) details.open = mode === 2;
  render();
}
byId('cycle').onclick = () => select((mode+1)%3);
byId('world').onchange = e => select(e.target.selectedIndex);
byId('prefs').onclick = () => {
  const options = byId('options');
  options.hidden = !options.hidden;
  byId('prefs').setAttribute('aria-expanded', !options.hidden);
  log(options.hidden ? 'Préférences fermées' : 'Préférences ouvertes');
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !byId('options').hidden) {
    byId('prefs').click();
    byId('prefs').focus();
  }
});
for (const el of controls.slice(1)) el.onchange = () => {
  language = controls[1].selectedIndex;
  level = controls[2].selectedIndex;
  log('Affichage · '+controls[1].value+' / '+controls[2].value);
  render();
};
byId('keep').onclick = () => {
  const values = [mode,language,level];
  try {
    localStorage.setItem('bridge.preferences', JSON.stringify(values));
    saved = values;
    failure = false;
    log('Préférences enregistrées');
  } catch {
    failure = true;
    log('Échec du stockage');
  }
  render();
};
select(mode);
