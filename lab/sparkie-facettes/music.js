"use strict";

const musicScenes = {
  dream: "Songeuse",
  question: "Interrogative",
  turn: "Péripétie",
  fragile: "Appui fragile"
};

const actionMotifs = {
  question: [[76, 0, .22], [83, .25, .48]],
  turn: [[72, 0, .22], [76, .11, .26], [84, .25, .55]],
  fragile: [[65, 0, .44], [59, .25, .53]],
  pace: [[60, 0, .16], [67, .13, .16], [72, .24, .18], [79, .33, .38]],
  calm: [[79, 0, .27], [76, .16, .32], [72, .36, .62]]
};

// All arrangements use the same phrase and pulse. Scene changes only fade the ornaments.

class SparkieMusic {
  constructor(context, onState, onScene, { output = context.destination, volume = .56, light = false } = {}) {
    this.context = context;
    this.volume = volume;
    this.light = light;
    this.onState = onState;
    this.onScene = onScene;
    this.scene = "dream";
    this.sceneBeats = 0;
    this.sceneMix = { dream: 1, question: 0, turn: 0, fragile: 0 };
    this.master = context.createGain();
    this.master.gain.value = 0;
    this.master.connect(output);
    this.pulses = [];
    this.beat = 0;
    this.tempo = 68;
    this.nextBeat = 0;
    this.timer = null;
    this.state = null;
  }

  start() {
    if (this.timer !== null) return;
    void this.context.resume().catch(() => {});
    const now = this.context.currentTime;
    this.pulses = [];
    this.tempo = 68;
    this.beat = 0;
    this.nextBeat = now + .06;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.volume, now, .11);
    this.publishState("Ambiance calme");
    this.setScene("dream");
    this.sceneMix = { dream: 1, question: 0, turn: 0, fragile: 0 };
    this.timer = setInterval(() => this.schedule(), 36);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    const now = this.context.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0, now, .045);
  }

  activity() {
    if (this.timer === null) return;
    this.pulses.push(performance.now());
    if (this.pulses.length > 12) this.pulses.shift();
  }

  calm() {
    this.pulses = [];
    this.setScene("dream");
  }

  setScene(scene, beats = 0) {
    this.scene = scene;
    this.sceneBeats = beats;
    this.onScene(musicScenes[scene]);
  }

  markAction(action) {
    const at = this.context.currentTime + .025;
    for (const [pitch, delay, length] of actionMotifs[action]) {
      this.pluck(pitch, at + delay, length, .22);
    }
  }

  pluck(pitch, at, length, volume) {
    this.note(pitch, at, length, volume, "triangle", undefined, .009);
    this.note(pitch + 12, at, length * .35, volume * .33, "sine", undefined, .006);
  }

  bowedBass(pitch, at, length) {
    const tone = this.context.createOscillator();
    const filter = this.context.createBiquadFilter();
    const envelope = this.context.createGain();
    tone.type = "sawtooth";
    tone.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    filter.type = "lowpass";
    filter.frequency.value = 490;
    filter.Q.value = .6;
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.linearRampToValueAtTime(.105, at + length * .24);
    envelope.gain.linearRampToValueAtTime(.0001, at + length);
    tone.connect(filter).connect(envelope).connect(this.master);
    tone.onended = () => { tone.disconnect(); filter.disconnect(); envelope.disconnect(); };
    tone.start(at);
    tone.stop(at + length + .01);
  }

  publishState(state) {
    if (this.state === state) return;
    this.state = state;
    this.onState(state);
  }

  schedule() {
    const now = this.context.currentTime;
    if (this.context.state !== "running") return;
    this.pulses = this.pulses.filter(at => performance.now() - at < 5200);
    const energy = Math.min(1, Math.max(0, (this.pulses.length - 2) / 5));
    const target = 68 + energy * (this.light ? 22 : 58);
    this.publishState(energy >= .4 ? "Tempo soutenu" : this.tempo > 74 ? "Retour au calme" : "Ambiance calme");
    if (this.nextBeat < now - .2) this.nextBeat = now + .035;
    while (this.nextBeat < now + .115) {
      this.tempo += (target - this.tempo) * .2;
      const duration = 60 / this.tempo;
      const intensity = Math.min(1, Math.max(0, (this.tempo - 68) / 58));
      for (const scene of Object.keys(this.sceneMix)) {
        const target = scene === this.scene ? 1 : 0;
        this.sceneMix[scene] += (target - this.sceneMix[scene]) * .38;
      }
      this.playBeat(this.beat, this.nextBeat, duration, intensity);
      if (this.sceneBeats > 0) {
        this.sceneBeats -= 1;
        if (this.sceneBeats === 0) this.setScene("dream");
      }
      this.nextBeat += duration;
      this.beat += 1;
    }
  }

  playBeat(beat, at, duration, intensity) {
    const phrase = [76, 79, 81, null, 79, 74, 76, null, 72, 76, 79, 76, 74, 71, 72, null];
    const chords = [[48, 55, 62], [45, 52, 60], [41, 48, 57], [43, 50, 59]];
    const position = beat % phrase.length;
    const chord = chords[Math.floor(position / 4)];
    if (this.light) {
      // Sparse phrases leave a whole measure of space in alternate cycles.
      if (Math.floor(beat / 16) % 2 === 1 && position >= 12) return;
      if (position === 0 || position === 8) this.note(chord[0], at, duration * 1.8, .045, "sine");
      if ([0, 3, 5, 9, 13].includes(position)) {
        const pitch = phrase[position] ?? chord[1] + 24;
        this.note(pitch, at, duration * .7, .07, "sine");
      }
      return;
    }
    if (position % 4 === 0) {
      this.note(chord[0], at, duration * 1.65, .12, "sine");
      this.note(chord[1], at + .07, duration * 1.12, .057, "triangle");
      this.note(chord[2], at + .12, duration * 1.6, .039, "sine");
      this.pluck(chord[1] + 12, at + .16, duration * .54, .06);
    }
    if (position % 4 === 0 || (intensity > .35 && position % 4 === 2)) {
      this.bowedBass(position % 4 === 0 ? chord[0] : chord[1], at + .06, duration * 1.78);
    }
    if (phrase[position] !== null) {
      this.note(phrase[position], at, duration * .83, .14, "sine");
      this.note(phrase[position] + 12, at + .014, duration * .28, .024, "sine");
    }
    const { dream, question, turn, fragile } = this.sceneMix;
    if (dream > .1 && position % 8 === 6) this.note(chord[2] + 24, at + duration * .51, duration * .65, dream * .035, "sine");
    if (question > .1 && position % 4 === 2) {
      this.note(chord[1] + 24, at + duration * .36, duration * .26, question * .065, "triangle");
      this.note(chord[2] + 12, at + duration * .7, duration * .2, question * .044, "sine");
    }
    if (turn > .1 && position % 4 === 0) {
      chord.forEach((pitch, index) => this.note(pitch + 24, at + duration * (.18 + .19 * index), duration * .32, turn * .088, "triangle"));
    }
    if (fragile > .1 && position % 4 === 3) {
      this.note(chord[0] - 12, at + duration * .12, duration * 1.16, fragile * .075, "sine");
      this.note(chord[1] + 18, at + duration * .44, duration * .55, fragile * .038, "triangle");
    }
    const pulse = Math.max(0, intensity - .12);
    if (pulse > 0) {
      this.pluck(chord[position % chord.length] + 12, at + duration * .49, duration * .36, pulse * .21);
      if (position % 2 === 0) this.note(33, at, .11, intensity * .11, "sine", 24);
      else this.note(88, at + .025, .055, intensity * .037, "triangle", 69);
    }
  }

  note(midi, at, length, volume, type, descend, attack = .035) {
    const tone = this.context.createOscillator();
    const envelope = this.context.createGain();
    const freq = pitch => 440 * 2 ** ((pitch - 69) / 12);
    tone.type = type;
    tone.frequency.setValueAtTime(freq(midi), at);
    if (descend) tone.frequency.exponentialRampToValueAtTime(freq(descend), at + length * .76);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), at + Math.min(attack, length * .32));
    envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
    tone.connect(envelope).connect(this.master);
    tone.onended = () => { tone.disconnect(); envelope.disconnect(); };
    tone.start(at);
    tone.stop(at + length + .01);
  }
}
