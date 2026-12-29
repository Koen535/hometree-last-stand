"""Build src/sound-bank.js from the CC0 packs listed in CREDITS.md.

Usage: python tools/build_sounds.py <folder containing the extracted packs>
Needs: pip install numpy soundfile
"""
import base64, io, os, sys
import numpy as np
import soundfile as sf

RATE = 44100
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
rng = np.random.default_rng(1870)

files = {}
for folder, _, names in os.walk(sys.argv[1]):
    parts = folder.split(os.sep)
    if "__MACOSX" not in parts and "ogg" not in parts:
        for name in names:
            files.setdefault(name, os.path.join(folder, name))


def resample(x, factor):
    """Linear resample; factor > 1 makes the clip shorter and higher."""
    return np.interp(np.arange(0, len(x) - 1, factor), np.arange(len(x)), x)


def band(x, low=30, high=18000):
    spectrum = np.fft.rfft(x, len(x) * 2)
    freq = np.fft.rfftfreq(len(x) * 2, 1 / RATE)
    spectrum *= 1 / (1 + (low / np.maximum(freq, 1)) ** 6) / (1 + (freq / high) ** 6)
    return np.fft.irfft(spectrum)[:len(x)]


def load(name):
    data, rate = sf.read(files[name], always_2d=True)
    x = data.mean(axis=1)
    if rate > RATE:
        # Drop content above the target Nyquist before interpolating.
        spectrum = np.fft.rfft(x)
        spectrum[int(len(spectrum) * RATE / rate):] = 0
        x = np.fft.irfft(spectrum, len(x))
    return resample(x, rate / RATE) if rate != RATE else x


def normal(x, peak=.9):
    return x * peak / max(np.abs(x).max(), 1e-9)


def cut(x, length, start=0.0, fade=.35):
    """Start exactly on the attack and fade the tail."""
    x = x[int(start * RATE):]
    opening = np.abs(x[:int(RATE * 1.5)])
    attack = np.argmax(opening > opening.max() * .12)
    x = x[max(0, attack - int(.004 * RATE)):][:int(length * RATE)].copy()
    tail = max(1, int(len(x) * fade))
    x[-tail:] *= np.linspace(1, 0, tail) ** 2
    head = min(len(x), 40)
    x[:head] *= np.linspace(0, 1, head)
    return x


def mix(*parts):
    out = np.zeros(max(len(p) for p, _ in parts))
    for p, gain in parts:
        out[:len(p)] += p * gain
    return out


def segments(x, threshold=.07, gap=.22, shortest=.25, longest=1.6):
    """Split a recording of several separate hits or voices."""
    step = RATE // 100
    loud = np.array([np.abs(x[i:i + step]).max() for i in range(0, len(x), step)]) > np.abs(x).max() * threshold
    found, start, silent = [], None, 0
    for i, on in enumerate(np.append(loud, [False] * int(gap * 100 + 1))):
        if on:
            start = i if start is None else start
            silent = 0
        elif start is not None:
            silent += 1
            if silent >= gap * 100:
                length = (i - silent - start + 1) / 100
                if length >= shortest:
                    found.append(cut(x[max(0, start - 1) * step:], min(longest, length + .08), fade=.2))
                start = None
    return found


def loop(length, events):
    """Overlay (time, clip, gain) events on a circular buffer, so it repeats without a seam."""
    out = np.zeros(int(length * RATE))
    for time, clip, gain in events:
        index = (np.arange(len(clip)) + int(time * RATE)) % len(out)
        np.add.at(out, index, clip * gain)
    return normal(out, .8)


bank = {}


def add(group, *clips, peak=.9, low=35):
    bank[group] = [normal(band(c, low), peak) for c in clips]


powder = load("Black Powder.wav")
add("rifle", cut(powder, .66, .1), cut(powder, .66, .8), cut(powder, .66, 1.5),
    cut(load("M_26P.wav"), 1.0, 1.0), cut(load("B_24P.wav"), 1.0, 1.2))
add("machinegun", cut(load("L_17P.wav"), .26, .5), cut(load("L_23P.wav"), .26, .5),
    cut(load("B_24P.wav"), .26, 1.2), low=90)
add("canister", mix((cut(load("K_17P.wav"), 1.4, .8), 1), (cut(load("cannon_04.ogg"), .9), .7)),
    mix((cut(load("K_22P.wav"), 1.4, .7), 1), (cut(load("cannon_05.ogg"), .9), .7)))
add("bombard", mix((cut(load("cannon_fire_1.ogg"), 2.4), 1), (cut(load("cannon_02.ogg"), 1.6), .6)))
add("breech", cut(load("cannon_03.ogg"), .9), cut(load("cannon_04.ogg"), .9))
add("fieldgun", mix((cut(load("cannon_01.ogg"), 1.2), 1), (cut(load("M_21P.wav"), .7, .9), .45)),
    mix((cut(load("cannon_05.ogg"), .9), 1), (cut(load("M_26P.wav"), .7, 1.0), .45)))
boom = load("NenadSimic - Muffled Distant Explosion.wav")
add("explosion", mix((cut(boom, 2.0), .8), (cut(load("bang_06.ogg"), 1.3), 1)),
    mix((cut(boom, 1.8), .8), (cut(load("bang_01.ogg"), 1.0), 1)),
    mix((cut(load("cannon_hit_wall_no_splash.ogg"), 1.6), 1), (cut(load("bang_10.ogg"), 1.3), .7)))
add("airburst", cut(load("bang_02.ogg"), .8), cut(load("bang_07.ogg"), .8), peak=.75, low=120)

sand = [cut(load(f"Fantozzi-Sand{n}.flac"), .3) for n in ("L1", "L2", "L3", "R1", "R2", "R3")]
add("dirt", *[band(resample(s, 1.5), 350, 9000) for s in sand[:4]], peak=.7)
debris = load("cannon_hit_wall_no_splash.ogg")
add("thud", *[mix((band(resample(cut(debris, 1.0), r), 30, 2200), 1), (resample(sand[i], .6), .7))
              for i, r in enumerate((.8, .95))])
add("flesh", *[mix((band(resample(sand[i], .75), 60, 1100), 1), (band(load(f"hit_0{i + 1}.ogg"), 60, 1500), .7))
               for i in range(3)], peak=.8)
add("melee", *[mix((cut(load(f"metal_{n}.ogg"), .35), .6), (band(resample(sand[i], .8), 60, 1200), 1))
               for i, n in enumerate(("02", "04", "05"))], peak=.7)

grunts = segments(load("death pain grunts.wav"))
screams = [cut(load(f"slightscream-{i:02}.flac"), .8, fade=.2) for i in range(1, 16)]
add("pain", *screams[:7], peak=.7, low=90)
add("death", *grunts[:10], *screams[7:11], peak=.85, low=80)

yells = [normal(load(n)) for n in sorted(files) if n.lower().endswith(".wav") and "yell" in n.lower()]
crowd = normal(load("crowd_shouting_0.ogg"))


def charge(seed):
    pick = np.random.default_rng(seed)
    out = np.zeros(int(3.2 * RATE))
    for i in pick.choice(len(yells), 18, replace=False):
        clip = cut(yells[i], 2.3, fade=.3)
        start = int(pick.uniform(0, .7) * RATE)
        out[start:start + len(clip)] += clip[:len(out) - start] * pick.uniform(.4, 1)
    return cut(out, 3.2)


add("charge", charge(1), charge(2), peak=.85, low=110)

cloth = [cut(load(n), .3) for n in ("step_lth1.ogg", "step_lth2.ogg", "step_lth4.ogg",
                                    "step_cloth1.ogg", "step_cloth3.ogg")]
steps = [normal(s) for s in sand + cloth]
hooves = [normal(h) for h in segments(load("Trot.ogg"), .18, .05, .03, .16)][:24]
loops = {
    "march": loop(3.0, [(i * 3.0 / 66 + rng.uniform(-.02, .02), steps[rng.integers(len(steps))],
                         rng.uniform(.35, 1)) for i in range(66)]),
    "gallop": loop(3.3, [(beat * .55 + horse * .137 + offset, hooves[rng.integers(len(hooves))],
                          rng.uniform(.5, 1))
                         for horse in range(4) for beat in range(6) for offset in (0, .09, .2)]),
    "crowd": loop(6.0, [(0, crowd[RATE * 3:RATE * 9], .8)] +
                  [(float(rng.uniform(0, 6)), yells[i], float(rng.uniform(.2, .6)))
                   for i in rng.choice(len(yells), 14, replace=False)]),
}

add("tree", *[resample(cut(load(f"wooden_0{i}.ogg"), .4), .7) for i in (1, 2, 3)], peak=.8)
add("build", cut(load("wooden_02.ogg"), .4), peak=.6)
add("recruit", cut(load("chainmail1.wav"), .7), peak=.55)
add("clear", cut(load("coin2.wav"), .8), peak=.6)


def encode(x):
    buffer = io.BytesIO()
    sf.write(buffer, x.astype(np.float32), RATE, format="MP3", subtype="MPEG_LAYER_III")
    return base64.b64encode(buffer.getvalue()).decode("ascii")


lines = ["// Generated by tools/build_sounds.py from CC0 recordings (see CREDITS.md). Do not edit by hand.",
         "window.HometreeSoundBank = {", "  clips: {"]
for group, clips in bank.items():
    lines.append(f"    {group}: [" + ",".join(f'"{encode(c)}"' for c in clips) + "],")
lines += ["  },", "  loops: {"]
for name, x in loops.items():
    # Pad with wrapped audio so the player can loop one exact period despite MP3 encoder delay.
    padded = np.resize(x, len(x) + int(.3 * RATE))
    lines.append(f'    {name}: {{seconds: {len(x) / RATE:.6f}, data: "{encode(padded)}"}},')
lines += ["  }", "};", ""]

target = os.path.join(ROOT, "src", "sound-bank.js")
with open(target, "w", newline="\n") as out:
    out.write("\n".join(lines))
for group, clips in list(bank.items()) + [(k, [v]) for k, v in loops.items()]:
    lengths = " ".join(f"{len(c) / RATE:.2f}" for c in clips)
    print(f"{group:11} {len(clips):2}: {lengths}")
print(f"sound-bank.js {os.path.getsize(target) / 1024:.0f} KB; "
      f"grunts {len(grunts)}, hooves {len(hooves)}, yells {len(yells)}")
