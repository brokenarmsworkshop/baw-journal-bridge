"""Render five aligned 24-second tracks from the credited source recordings."""
from pathlib import Path
import subprocess
import sys

import numpy as np

RATE = 44100
LENGTH = RATE * 24
ROOT = Path(sys.argv[1])


def load(name):
    result = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(ROOT / (name + ".wav")), "-ac", "2",
         "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True
    )
    return np.frombuffer(result.stdout, "<f4").reshape(-1, 2)


def ramp(sound, attack, release):
    length = len(sound)
    ticks = np.arange(length) / RATE
    envelope = np.minimum(1, ticks / attack) * np.minimum(1, (length - 1 - np.arange(length)) / RATE / release)
    return sound * envelope[:, None]


def place(track, sound, start, gain, pan=0):
    indexes = (round(start * RATE) + np.arange(len(sound))) % len(track)
    track[indexes] += sound * gain * np.array([1 - max(0, pan), 1 + min(0, pan)])


def export(name, data):
    if np.max(np.abs(data)) >= 1:
        raise ValueError(f"{name} clips")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE),
                    "-ac", "2", "-i", "-", "-c:a", "libvorbis", "-q:a", "5",
                    str(Path(__file__).with_name(name + ".ogg"))],
                   input=data.astype("<f4").tobytes(), check=True)


def blank(length=LENGTH):
    return np.zeros((length, 2))


def pitch(sound, shift, seconds):
    points = np.arange(round(seconds * RATE)) * 2 ** (shift / 12)
    return np.column_stack([np.interp(points, np.arange(len(sound)), side, right=0) for side in sound.T])


cello = {38: "D2", 41: "F2", 45: "A2", 48: "C3", 52: "E3", 55: "G3", 59: "B3", 62: "D4"}
takes = {key: load("cello-" + sample) for key, sample in cello.items()}


def bowed(track, target, time, length, gain, pan=0):
    source = min(takes, key=lambda key: abs(key - target))
    sample = pitch(takes[source], target - source, length)
    place(track, ramp(sample, .29, .46), time, gain, pan)


wind = load("wind")
# Place the overlap at the loop boundary and use complementary ramps.
air = wind[23 * RATE:48 * RATE].copy()
blend = np.linspace(0, 1, RATE, endpoint=False)[:, None]
air[:RATE] = air[:RATE] * blend + air[LENGTH:] * (1 - blend)
air = air[:LENGTH] * .33
human, supports, agent, gestures = (blank() for _ in range(4))
humming = load("hum")
wood = load("wood")
for bar, (root, third, fifth, melody) in enumerate([(38, 53, 57, 62), (46, 50, 53, 65),
                                                   (41, 52, 60, 67), (48, 52, 55, 60)] * 2):
    at = bar * 3
    bowed(supports, root, at, 3.4, .44, -.14)
    bowed(supports, fifth, at + .24, 3.0, .28, .36)
    bowed(supports, third, at + .63, 2.58, .25, -.36)
    bowed(agent, melody, at + .14, 1.77, .70, .12)
    bowed(agent, melody + (2 if bar % 2 == 0 else -3), at + 1.78, 1.48, .54, .12)
    if bar % 2 == 0:
        clip = humming[round(8.06 * RATE):round(9.0 * RATE)]
        place(human, ramp(pitch(clip, (62 if bar % 4 == 0 else 65) - 63.3, .81), .10, .19), at + .25, 1.65)
        clip = humming[round(3.12 * RATE):round(4.05 * RATE)]
        place(human, ramp(pitch(clip, (60 if bar % 4 == 0 else 62) - 59.6, .75), .09, .22), at + 1.25, 1.55)
    for position, gain in [(0, .45), (1.125, .30), (2.25, .48)]:
        place(gestures, ramp(wood[:round(.32 * RATE)], .004, .09), at + position, gain, -.21)
ending = blank(3 * RATE)
for target, at, duration in [(65, 0, .80), (64, .70, .78), (62, 1.35, 1.55)]:
    bowed(ending, target, at, duration, .62)
for name, data in [("air", air), ("human", human), ("supports", supports), ("agent", agent),
                   ("gestures", gestures), ("ending", ending)]:
    export(name, data)
