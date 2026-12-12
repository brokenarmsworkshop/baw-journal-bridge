"use strict";

const byId = id => document.getElementById(id);
const tracks = [
  ["graine", "Mélodie · la graine", .90],
  ["appuis", "Cordes et basse · appuis", .67],
  ["voix", "Chœur · humains", .83],
  ["gestes", "Percussions · actions", .87],
  ["agents", "Cordes et cuivres · agent", .9],
  ["resolution", "Résolution · nouvelle travée", .92]
];
const cues = [
  [0, "seed", "Une idée apparaît."],
  [16, "base", "Les appuis prennent forme. Le collectif entre dans le thème."],
  [24, "work", "Codex travaille en fond. Le rythme des gestes s’installe.", { tasks: 1 }],
  [28, "work", "Enregistrement local pendant la tâche.", { local: 1 }],
  [32, "work", "La tâche s’intensifie.", {}],
  [36, "work", "Versement Git pendant la tâche.", { git: 1 }],
  [44, "work", "Les gestes se calment. Le travail de fond continue."],
  [48, "growth", "La tâche se termine. Une nouvelle travée reste dans le thème.", { tasks: 0 }],
];
const beatLength = 60 / 96;
const duration = 42;
const play = byId("play");
const restart = byId("stop");
const status = byId("status");
const mixer = new Map();
let audio, master, loading, sources = [];
let offset = 0, startedAt = null, frame, solo = "";

for (const [id, label, volume] of tracks) {
  const row = document.createElement("div");
  row.className = "track";
  const name = document.createElement("label");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = true;
  name.append(checkbox, label);
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Solo";
  button.setAttribute("aria-label", "Solo " + label);
  const download = document.createElement("a");
  download.href = id + ".ogg";
  download.download = "";
  download.textContent = "OGG";
  download.setAttribute("aria-label", "Télécharger " + label);
  row.append(name, button, download);
  byId("stems").append(row);
  mixer.set(id, { checkbox, button, volume, download });
  checkbox.addEventListener("change", updateMix);
  button.addEventListener("click", () => { solo = solo === id ? "" : id; updateMix(); });
}
updateMix();

function updateMix() {
  for (const [id, track] of mixer) {
    track.button.setAttribute("aria-pressed", String(solo === id));
    const active = solo ? solo === id : track.checkbox.checked;
    track.gain?.gain.setTargetAtTime(active ? track.volume : 0, audio.currentTime, .035);
  }
}

async function prepare() {
  if (!audio) {
    audio = new AudioContext();
    master = audio.createGain();
    master.gain.value = 2.2;
    master.connect(audio.destination);
  }
  await audio.resume();
  loading ??= Promise.all([...mixer.values()].map(async track => {
    const response = await fetch(track.download.href);
    if (!response.ok) throw new Error("Piste indisponible");
    track.buffer = await audio.decodeAudioData(await response.arrayBuffer());
    track.gain = audio.createGain();
    track.gain.connect(master);
  })).catch(error => { loading = undefined; throw error; });
  await loading;
  updateMix();
}

function elapsed() {
  return startedAt === null ? offset : Math.min(duration, Math.max(offset, audio.currentTime - startedAt + offset));
}

function showAt(seconds) {
  const tally = { local: 0, git: 0, tasks: 0 };
  let chapter = "seed", caption = "Le projet attend sa première note.";
  for (const [beat, step, label, changes] of cues) {
    if (beat * beatLength > seconds) break;
    chapter = step;
    caption = label;
    Object.assign(tally, changes);
  }
  if (byId("event").textContent !== caption) byId("event").textContent = caption;
  let built = true;
  for (const node of byId("map").querySelectorAll("li")) {
    const current = node.dataset.chapter === chapter;
    node.toggleAttribute("data-built", built);
    if (current) { node.setAttribute("aria-current", "step"); built = false; }
    else node.removeAttribute("aria-current");
  }
  for (const [id, value] of Object.entries(tally)) {
    if (byId(id).value !== String(value)) byId(id).value = String(value);
  }
  byId("progress").value = seconds;
  byId("time").textContent = Math.floor(seconds) + " / 42 s";
}

function pause() {
  offset = elapsed();
  startedAt = null;
  for (const source of sources) { source.stop(); source.disconnect(); }
  sources = [];
  cancelAnimationFrame(frame);
  play.textContent = offset >= duration ? "Réécouter" : "Reprendre";
}

function tick() {
  const seconds = elapsed();
  showAt(seconds);
  if (seconds >= duration) pause();
  else frame = requestAnimationFrame(tick);
}

async function start() {
  play.disabled = true;
  restart.disabled = true;
  status.textContent = "Chargement des six pistes…";
  try {
    await prepare();
    if (offset >= duration) offset = 0;
    startedAt = audio.currentTime + .075;
    sources = [...mixer.values()].map(track => {
      const source = audio.createBufferSource();
      source.buffer = track.buffer;
      source.connect(track.gain);
      source.start(startedAt, offset);
      return source;
    });
    play.textContent = "Pause";
    status.textContent = "";
    restart.disabled = false;
    tick();
  } catch {
    status.textContent = "La scène n’a pas pu démarrer. Recharge la page ou écoute les pistes séparément.";
  } finally {
    play.disabled = false;
  }
}

play.addEventListener("click", () => { if (startedAt === null) void start(); else pause(); });
restart.addEventListener("click", () => { if (startedAt !== null) pause(); offset = 0; void start(); });
byId("blind").addEventListener("click", event => {
  const hidden = byId("map").hidden = !byId("map").hidden;
  event.currentTarget.setAttribute("aria-pressed", String(hidden));
  event.currentTarget.textContent = hidden ? "Afficher la carte" : "Masquer la carte";
});
