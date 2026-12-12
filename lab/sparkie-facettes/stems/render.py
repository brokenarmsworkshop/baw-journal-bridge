"""Render aligned stems with FluidSynth and a local GM sample bank."""
import ctypes as c
from pathlib import Path
import subprocess
import sys
import tempfile
import wave

RATE = 44100
BEAT = 60 / 96
DURATION = 42
STEMS = ("graine", "appuis", "voix", "gestes", "agents", "resolution")
ROOT = Path(__file__).parent
bank = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/sounds/sf2/TimGM6mb.sf2"
lib = c.CDLL("libfluidsynth.so.3")


def bind(name, result, *args):
    function = getattr(lib, name)
    function.restype = result
    function.argtypes = args
    return function


ptr, integer = c.c_void_p, c.c_int
new_settings = bind("new_fluid_settings", ptr)
set_number = bind("fluid_settings_setnum", integer, ptr, c.c_char_p, c.c_double)
new_synth = bind("new_fluid_synth", ptr, ptr)
load_bank = bind("fluid_synth_sfload", integer, ptr, c.c_char_p, integer)
program = bind("fluid_synth_program_change", integer, ptr, integer, integer)
control = bind("fluid_synth_cc", integer, ptr, integer, integer, integer)
note_on = bind("fluid_synth_noteon", integer, ptr, integer, integer, integer)
note_off = bind("fluid_synth_noteoff", integer, ptr, integer, integer)
write = bind("fluid_synth_write_s16", integer, ptr, integer, ptr, integer, integer, ptr, integer, integer)
delete_synth = bind("delete_fluid_synth", None, ptr)
delete_settings = bind("delete_fluid_settings", None, ptr)

CHORDS = [(50, 57, 65, 69), (46, 53, 62, 65), (53, 60, 67, 69), (48, 55, 62, 64)]
MELODY = [(69, 74, 76), (77, 74, 72), (69, 72, 81), (79, 76, 72)]
PROGRAMS = (46, 0, 42, 48, 52, 73, 60)
events = {stem: [] for stem in STEMS}


def note(stem, channel, pitch, beat, length, velocity):
    events[stem].append((round(beat * BEAT * RATE), 1, channel, pitch, velocity))
    events[stem].append((round((beat + length) * BEAT * RATE), 0, channel, pitch, 0))


for bar in range(16):
    beat = bar * 4
    chord = CHORDS[bar % 4]
    melody = MELODY[bar % 4]
    for pitch, delay, length, velocity in zip(melody, (0, 1.5, 2.5), (1.3, .7, 1.4), (76, 63, 69)):
        note("graine", 0, pitch, beat + delay, length, velocity)
    if 4 <= bar <= 15:
        for index, pitch in enumerate(chord[:3]):
            note("appuis", 3 if index else 2, pitch, beat + index * .12, 3.78 - index * .12, 60 if bar < 8 else 67)
    if 4 <= bar <= 15 and bar % 2 == 0:
        note("voix", 4, chord[2], beat + .3, 5.2, 55)
        note("voix", 4, chord[3], beat + 1.2, 4.1, 50)
    if 6 <= bar <= 10:
        for offset in (0, 1.5, 2.5, 3.5):
            note("gestes", 9, 75 if offset % 2 else 41, beat + offset, .15, 54 if bar < 8 else 66)
    if 6 <= bar <= 11:
        note("agents", 2, chord[1], beat + .1, 2.55, 86)
        note("agents", 2, chord[1] + (3 if bar % 2 == 0 else 5), beat + 2.73, 1.15, 80)
        note("agents", 3, chord[3], beat + (1.6 if bar < 8 else .25), 2.15, 70)
        if 8 <= bar <= 10:
            note("agents", 6, chord[1] + 12, beat + .3, 1.15, 72)
            note("agents", 6, chord[3], beat + 2.5, 1.12, 65)

# Une sauvegarde locale puis un versement prennent place sur la grille.
for beat, pitches in [(28, (60, 67)), (36, (62, 69, 74))]:
    for index, pitch in enumerate(pitches):
        note("gestes", 0, pitch, beat + index * .25, .48, 89 - index * 6)
# La fin de la tâche résout le motif. Une ligne nouvelle reste sur le thème final.
for pitch, delay in [(69, 0), (65, .65), (62, 1.3)]:
    note("resolution", 2, pitch, 48 + delay, 1.0, 88)
for beat, pitch in [(50, 74), (53, 72), (57, 69), (61, 74)]:
    note("resolution", 5, pitch, beat, 1.9, 69)


def render(stem):
    settings = new_settings()
    set_number(settings, b"synth.sample-rate", RATE)
    set_number(settings, b"synth.gain", .27)
    synth = new_synth(settings)
    try:
        if load_bank(synth, bank.encode(), 1) < 0:
            raise RuntimeError(f"Unable to load {bank}")
        for channel, instrument in enumerate(PROGRAMS):
            program(synth, channel, instrument)
            control(synth, channel, 10, (50, 64, 55, 75, 64, 80, 68)[channel])
        with tempfile.TemporaryDirectory() as temporary:
            wav = Path(temporary) / "stem.wav"
            with wave.open(str(wav), "wb") as file:
                file.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
                cursor = 0
                end = int(DURATION * RATE)
                for frame, on, channel, pitch, velocity in sorted(events[stem] + [(end, 0, 0, 0, 0)]):
                    remaining = frame - cursor
                    while remaining:
                        n = min(remaining, 4096)
                        data = (c.c_short * (n * 2))()
                        write(synth, n, data, 0, 2, data, 1, 2)
                        file.writeframesraw(bytes(data))
                        remaining -= n
                    if frame < end:
                        if on:
                            note_on(synth, channel, pitch, velocity)
                        else:
                            note_off(synth, channel, pitch)
                    cursor = frame
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-c:a", "libvorbis",
                            "-q:a", "5", str(ROOT / f"{stem}.ogg")], check=True)
    finally:
        delete_synth(synth)
        delete_settings(settings)


for name in STEMS:
    render(name)
