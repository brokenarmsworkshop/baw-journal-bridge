"use strict";

const byId = id => document.getElementById(id);
const tracks = new Map([
  ["air", { level: .31 }],
  ["human", { level: 1 }],
  ["supports", { level: 1 }],
  ["agent", { level: 1 }],
  ["gestures", { level: .8 }],
  ["ending", { level: 1 }]
]);
const play = byId("play");
const status = byId("status");
const state = { grow: false, human: true, gesture: false, agent: false, saves: 0 };
let audio, output, startAt, pendingEnding, frame;
let playing = false;

async function decodeTracks() {
  const buffers = await Promise.all([...tracks.keys()].map(async name => {
    const response = await fetch(name + ".ogg");
    if (!response.ok) throw new Error("Piste indisponible");
    return audio.decodeAudioData(await response.arrayBuffer());
  }));
  [...tracks.values()].forEach((track, index) => {
    track.buffer = buffers[index];
    track.gain = audio.createGain();
    track.gain.gain.value = 0;
    track.gain.connect(output);
  });
}

function update() {
  for (const id of ["grow", "human", "gesture", "agent"]) {
    byId(id).setAttribute("aria-pressed", String(state[id]));
  }
  byId("base").toggleAttribute("data-built", state.grow);
  if (state.agent) byId("work").setAttribute("aria-current", "step");
  else byId("work").removeAttribute("aria-current");
  byId("work").textContent = state.agent ? "Agent au travail" : "Agent au repos";
  byId("grow").textContent = state.grow ? "Revenir au projet naissant" : "Confirmer les appuis";
  byId("agent").textContent = state.agent ? "Terminer la tâche" : "Lancer une tâche";
  byId("event").textContent = (state.grow ? "Projet consolidé." : "Projet naissant.") +
    (state.agent ? " Tâche en fond." : " Aucune tâche active.");
  byId("saves").value = String(state.saves);
  if (!audio || !tracks.get("air").gain) return;
  const active = { air: true, human: state.human, supports: state.grow, agent: state.agent, gestures: state.gesture };
  for (const [name, track] of tracks) {
    if (name === "ending") continue;
    track.gain.gain.setTargetAtTime(active[name] ? track.level : 0, audio.currentTime, .35);
  }
  tracks.get("ending").gain.gain.value = 1;
}

function startTrack(name, at, loop = false, offset = 0, duration) {
  const track = tracks.get(name);
  const source = audio.createBufferSource();
  source.buffer = track.buffer;
  source.loop = loop;
  source.connect(track.gain);
  if (duration === undefined) source.start(at, offset);
  else source.start(at, offset, duration);
  source.onended = () => source.disconnect();
  return source;
}

function nextBeat(interval = .75) {
  return startAt + Math.max(0, Math.ceil((audio.currentTime + .025 - startAt) / interval)) * interval;
}

function tick() {
  byId("progress").value = Math.max(0, audio.currentTime - startAt) % 24;
  if (playing) frame = requestAnimationFrame(tick);
}

play.addEventListener("click", async () => {
  play.disabled = true;
  try {
    if (!audio) {
      audio = new AudioContext();
      output = audio.createGain();
      output.gain.value = .75;
      output.connect(audio.destination);
    }
    if (playing) {
      await audio.suspend();
      playing = false;
      cancelAnimationFrame(frame);
      play.textContent = "Reprendre";
      return;
    }
    await audio.resume();
    if (startAt === undefined) {
      status.textContent = "Chargement des prises…";
      await decodeTracks();
      startAt = audio.currentTime + .05;
      for (const name of ["air", "human", "supports", "agent", "gestures"]) {
        startTrack(name, startAt, true);
      }
    }
    playing = true;
    update();
    status.textContent = "";
    play.textContent = "Pause";
    tick();
  } catch {
    status.textContent = "La lecture n’a pas démarré. Les pistes restent accessibles ci-dessous.";
  } finally {
    play.disabled = false;
  }
});

for (const id of ["grow", "human", "gesture", "agent"]) {
  byId(id).addEventListener("click", () => {
    state[id] = !state[id];
    if (id === "agent" && startAt !== undefined) {
      if (state.agent && pendingEnding) {
        pendingEnding.stop();
        pendingEnding = undefined;
      } else if (!state.agent && playing) {
        const ending = startTrack("ending", nextBeat(3));
        pendingEnding = ending;
        ending.addEventListener("ended", () => { if (pendingEnding === ending) pendingEnding = undefined; }, { once: true });
      }
    }
    update();
  });
}

byId("save").addEventListener("click", () => {
  state.saves += 1;
  update();
  if (!playing) return;
  const hit = audio.createBufferSource();
  hit.buffer = tracks.get("gestures").buffer;
  hit.connect(output);
  hit.start(nextBeat(), 0, .30);
  hit.onended = () => hit.disconnect();
});
update();
