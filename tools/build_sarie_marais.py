"""Render the traditional Sarie Marais melody with CC0 brass and drum samples.

Usage: python tools/build_sarie_marais.py [sample cache]
Requires numpy and soundfile. See CREDITS.md for sources and licences.
"""
import re
import sys
import tempfile
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf

RATE = 32000
ROOT = Path(__file__).resolve().parent.parent
CACHE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(tempfile.gettempdir()) / "last-stand-sarie"
SAMPLES = {
    "trumpet": "Brass/Trumpet/sus/Sum_SHTrumpet_sus_C5_v3_rr1.wav",
    "trombone": "Brass/Tenor%20Trombone/sus/tenortbn_sus_C3_v3_1.wav",
    "bassdrum": "Percussion/BDrumNewhit_v2_rr1_Sum.wav",
    "snare": "VSCO%201%20Percussion/drums/snare/drum3_marching/snare3_mp_1.wav",
}
BASE = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/52ceb8232052f43e60090dbdccc6eff7d0252ac2/"

# Traditional melody in D major, with a pickup; each bar pairs with a chord root.
BARS = [
    ("A2", "D"), ("dd de", "D"), ("fe dc", "D"), ("B2 B2", "G"), ("e3 d", "G"),
    ("c2 cB", "A"), ("A2 g2", "A"), ("f4-", "D"), ("f2 A2", "D"),
    ("dd de", "D"), ("fe dc", "D"), ("B2 B2", "G"), ("e3 d", "G"),
    ("c2 cB", "A"), ("A2 e2", "A"), ("d4-", "D"), ("d2 f2", "D"),
    ("gg gg", "G"), ("g2 ag", "G"), ("f2 fe", "D"), ("d4", "D"),
    ("d2 de", "D"), ("f2 a2", "D"), ("e4-", "A"), ("e2 A2", "A"),
    ("dd de", "D"), ("fe dc", "D"), ("B2 B2", "G"), ("e3 d", "G"),
    ("c2 cB", "A"), ("A2 e2", "A"), ("d4-", "D"), ("d2", "D"),
]
NOTES = {"A": 69, "B": 71, "c": 73, "d": 74, "e": 76, "f": 78, "g": 79, "a": 81}
CHORDS = {"D": (50, 54, 57), "G": (43, 47, 50), "A": (45, 49, 52)}
EIGHTH = 60 / 112 / 2


def load_sample(name):
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / (name + ".wav")
    if not path.exists():
        request = urllib.request.Request(BASE + SAMPLES[name], headers={"User-Agent": "TheLastStandGame/1.0"})
        with urllib.request.urlopen(request, timeout=90) as response:
            path.write_bytes(response.read())
    samples, rate = sf.read(path, always_2d=True)
    mono = samples.mean(axis=1)
    if not np.any(mono):
        raise ValueError(f"{path} contains no audio")
    return mono / np.max(np.abs(mono)), rate


def note_events():
    events, starts = [], []
    now = 0
    for notation, chord in BARS:
        starts.append((now, chord))
        for token in re.findall(r"[A-Ga-g]\d*-?", notation):
            pitch = NOTES[token[0]]
            duration = int(token[1:].rstrip("-") or "1")
            if events and events[-1][3]:
                if events[-1][1] != pitch:
                    raise ValueError("A tied note must have the same pitch")
                start, _, length, _ = events[-1]
                events[-1] = (start, pitch, length + duration, token.endswith("-"))
            else:
                events.append((now, pitch, duration, token.endswith("-")))
            now += duration
    if events[-1][3]:
        raise ValueError("The melody ends with an unresolved tie")
    return events, starts, now


def add_note(out, sample, sample_rate, at, duration, pitch, original_pitch, gain):
    count = int((duration + .07) * RATE)
    positions = np.arange(count) * sample_rate / RATE * 2 ** ((pitch - original_pitch) / 12)
    voice = np.interp(positions, np.arange(len(sample)), sample, right=0)
    attack = min(count, int(.025 * RATE))
    release = min(count, int(.09 * RATE))
    voice[:attack] *= np.linspace(0, 1, attack)
    voice[-release:] *= np.linspace(1, 0, release)
    start = int(at * RATE)
    end = min(start + count, len(out))
    out[start:end] += voice[:end - start] * gain


def main():
    samples = {name: load_sample(name) for name in SAMPLES}
    events, bars, length = note_events()
    duration = length * EIGHTH
    out = np.zeros(int((duration * 2 + 1) * RATE))
    for repeat in range(2):
        offset = repeat * duration
        for at, pitch, units, _ in events:
            add_note(out, *samples["trumpet"], offset + at * EIGHTH, units * EIGHTH * .94, pitch, 72, .46)
            add_note(out, *samples["trombone"], offset + at * EIGHTH, units * EIGHTH * .94, pitch - 12, 48, .12)
        for index, (at, chord) in enumerate(bars):
            stop = bars[index + 1][0] if index + 1 < len(bars) else length
            for beat in range(at, stop, 2):
                time = offset + beat * EIGHTH
                root, third, fifth = CHORDS[chord]
                pitch = root if (beat - at) % 4 == 0 else fifth
                add_note(out, *samples["trombone"], time, EIGHTH * 1.65, pitch, 48, .23)
                add_note(out, *samples["trombone"], time + EIGHTH, EIGHTH * .72, third, 48, .09)
                add_note(out, *samples["snare"], time, .15, 60, 60, .12)
                if (beat - at) % 4 == 0:
                    add_note(out, *samples["bassdrum"], time, .22, 60, 60, .20)
    for delay, gain in ((.09, .12), (.19, .08)):
        shift = int(delay * RATE)
        out[shift:] += out[:-shift].copy() * gain
    fade = int(.5 * RATE)
    out[:fade] *= np.linspace(0, 1, fade)
    out[-fade:] *= np.linspace(1, 0, fade)
    out *= .85 / np.max(np.abs(out))
    dest = ROOT / "assets" / "music" / "sarie-marais-march.mp3"
    sf.write(dest, out.astype(np.float32), RATE, format="MP3", subtype="MPEG_LAYER_III")
    print(f"{dest}: {len(out) / RATE:.1f} seconds")


if __name__ == "__main__":
    main()
