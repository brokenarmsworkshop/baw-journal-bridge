"use strict";

const musicScenes = {
  dream: "Songeuse",
  question: "Interrogative",
  turn: "Péripétie",
  fragile: "Appui fragile"
};

const phrases = [
  [76, 79, 81, null, 79, 74, 76, null, 72, 76, 79, 76, 74, 71, 72, null],
  [76, null, 79, 84, 81, 79, 76, null, 77, 76, 72, null, 74, 76, 79, null],
  [81, 79, 76, 79, 84, null, 81, 76, 79, 77, 76, 72, 74, null, 71, null],
  [76, 79, 81, 84, 83, 79, 76, null, 77, 76, 72, 76, 74, 71, 72, null]
];

// Each arrangement plays the same score on one continuous beat grid.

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
    this.bus = light ? this.master : this.createRoom();
    this.pulses = [];
    this.projectVoices = { github: 0, chatgpt: 0, choir: 0 };
    this.voiceMix = { github: 0, chatgpt: 0, choir: 0 };
    this.projectStage = 1;
    this.stageMix = 1;
    this.gitBeats = 0;
    this.beat = 0;
    this.tempo = 68;
    this.nextBeat = 0;
    this.timer = null;
    this.state = null;
  }

  createRoom() {
    const bus = this.context.createGain();
    bus.connect(this.master);
    const reverb = this.context.createConvolver();
    const length = Math.floor(this.context.sampleRate * .85);
    const impulse = this.context.createBuffer(2, length, this.context.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const samples = impulse.getChannelData(channel);
      for (let index = 0; index < length; index += 1) {
        samples[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 3;
      }
    }
    reverb.buffer = impulse;
    const wet = this.context.createGain();
    wet.gain.value = .17;
    bus.connect(reverb).connect(wet).connect(this.master);
    return bus;
  }

  start() {
    if (this.timer !== null) return;
    void this.context.resume().catch(() => {});
    const now = this.context.currentTime;
    this.pulses = [];
    this.tempo = 68;
    this.beat = 0;
    this.stageMix = this.projectStage;
    this.gitBeats = 0;
    this.voiceMix = { ...this.projectVoices };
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

  pluck(pitch, at, length, volume) {
    this.note(pitch, at, length, volume, "triangle", undefined, .009);
    this.note(pitch + 12, at, length * .35, volume * .33, "sine", undefined, .006);
  }

  bowedBass(pitch, at, length, level, brightness) {
    const tone = this.context.createOscillator();
    const filter = this.context.createBiquadFilter();
    const envelope = this.context.createGain();
    tone.type = "sawtooth";
    tone.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    filter.type = "lowpass";
    filter.frequency.value = brightness;
    filter.Q.value = .6;
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.linearRampToValueAtTime(level, at + length * .24);
    envelope.gain.linearRampToValueAtTime(.0001, at + length);
    const vibrato = this.context.createOscillator();
    const depth = this.context.createGain();
    vibrato.frequency.value = 4.7;
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(8, at + length * .42);
    vibrato.connect(depth).connect(tone.detune);
    vibrato.start(at);
    vibrato.stop(at + length + .01);
    tone.connect(filter).connect(envelope).connect(this.bus);
    tone.onended = () => {
      tone.disconnect();
      filter.disconnect();
      envelope.disconnect();
      vibrato.disconnect();
      depth.disconnect();
    };
    tone.start(at);
    tone.stop(at + length + .01);
  }

  setProjectVoices(voices) {
    this.projectVoices = voices;
  }

  setProjectStage(stage) {
    this.projectStage = stage;
  }

  markGitSave() {
    this.gitBeats = 4;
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
      for (const voice of Object.keys(this.voiceMix)) {
        this.voiceMix[voice] += (this.projectVoices[voice] - this.voiceMix[voice]) * .36;
      }
      this.stageMix += (this.projectStage - this.stageMix) * .27;
      this.playBeat(this.beat, this.nextBeat, duration, intensity);
      this.gitBeats = Math.max(0, this.gitBeats - 1);
      if (this.sceneBeats > 0) {
        this.sceneBeats -= 1;
        if (this.sceneBeats === 0) this.setScene("dream");
      }
      this.nextBeat += duration;
      this.beat += 1;
    }
  }

  playBeat(beat, at, duration, intensity) {
    const phrase = phrases[this.light ? 0 : Math.floor(beat / 16) % phrases.length];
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
    const count = position % 4;
    const { dream, question, turn, fragile } = this.sceneMix;
    const density = Math.max(this.stageMix, question * .55, turn, fragile * .6, intensity * .8);
    if (count === 0) {
      this.note(chord[0], at, duration * (1.65 + fragile), .12, "sine");
      this.note(chord[1], at + duration * .08, duration * 1.12, .057 * density * (1 - fragile * .6), "triangle");
      this.note(chord[2], at + duration * .14, duration * 1.6, .039 * density * (1 - fragile * .65), "sine");
    }

    if (count === 0 || (count === 2 && turn + intensity > .26)) {
      const bass = count === 0 ? chord[0] : chord[1];
      this.bowedBass(bass, at + duration * .05, duration * (1.72 + fragile * .85 - intensity * .44),
        .105 * (.15 + density * .85) + fragile * .06 + turn * .025, 510 + turn * 340 - fragile * 155);
    }

    const pitch = phrase[position];
    if (pitch !== null && (count === 0 || count === 2 || density > .2)) {
      const start = at + duration * question * (count % 2 === 0 ? .03 : .23);
      this.note(pitch, start, duration * (.85 - question * .42 - turn * .25), .09 + density * .05, "sine");
      this.note(pitch + 12, start, duration * .25, .024 * (1 - fragile * .85), "sine");
    }

    // On the same chord, the plucked section shifts between downbeat, syncopation and arpeggio.
    const pluck = (pitch, offset, length, level) => {
      if (level > .008) this.pluck(pitch, at + duration * offset, duration * length, level);
    };
    if (count === 0) pluck(chord[1] + 12, .18, .54, dream * density * .07);
    if (count % 2 === 1) pluck(chord[2] + 12, .57, .34, question * .18);
    pluck(chord[count % chord.length] + 12, 0, .38, turn * .15);
    pluck(chord[(count + 1) % chord.length] + 12, .49, .28, turn * .13 + intensity * .15);
    const { github, chatgpt, choir } = this.voiceMix;
    const saved = this.gitBeats / 4;
    if (saved > 0) pluck(chord[count % chord.length] + 12, 0, .54, saved * .16);
    if (choir > .025 && count === 0) {
      // Stagger the chord and let its quiet upper partials bloom behind the theme.
      chord.forEach((pitch, index) => {
        const entry = at + duration * (.08 + index * .12);
        this.note(pitch + 12, entry, duration * 3.65, choir * .052, "triangle", undefined, .38);
        this.note(pitch + 24, entry + .04, duration * 3.32, choir * .024, "sine", undefined, .47);
      });
    }
    if (github > .025 && (count === 0 || count === 3)) {
      pluck(chord[count === 0 ? 0 : 1] + 12, .53, .36, github * .13);
    }
    if (chatgpt > .025 && count === 1) {
      this.note(chord[2] + 24, at + duration * .29, duration * 1.24, chatgpt * .084, "sine", undefined, .12);
      this.note(chord[2] + 36, at + duration * .29, duration * .85, chatgpt * .014, "sine", undefined, .13);
    }
    const wood = Math.max(turn * .072, intensity * .085) * (1 - fragile);
    if (wood > .012 && count % 2 === 1) {
      this.note(72, at + duration * .04, .075, wood, "triangle", 59, .004);
      this.note(91, at + duration * .045, .032, wood * .28, "sine", 84, .003);
    }
    if (count === 2 && fragile > .08) {
      this.note(chord[1] + 1, at, duration * 1.72, fragile * .095, "triangle");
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
    tone.connect(envelope).connect(this.bus);
    tone.onended = () => { tone.disconnect(); envelope.disconnect(); };
    tone.start(at);
    tone.stop(at + length + .01);
  }
}
