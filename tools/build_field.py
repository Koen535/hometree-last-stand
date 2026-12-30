"""Build src/field-bank.js: gunshots, bullets, steel, shells and the sounds of the countryside.

Usage: python tools/build_field.py <download folder>
Fetches the CC0 recordings listed in CREDITS.md from Freesound, unless already there.
Needs: pip install numpy soundfile
"""
import base64, io, os, sys, urllib.request
import numpy as np
import soundfile as sf

RATE = 44100
AIR_RATE = 22050
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

# name: (Freesound sound id, uploader id)
SOURCES = {
    "musket1": (234869, 3883507), "musket5": (662875, 14530623), "booming": (438579, 2524442),
    "enfield": (450853, 612689), "reverb": (486063, 2524442),
    "whiz1": (855248, 71257), "whiz2": (886465, 9839964), "whiz3": (730351, 15855556), "ricochet": (30932, 15696),
    "clash1": (326868, 4077311), "clash2": (364531, 3908740), "clash3": (471095, 9856191),
    "stabs": (399616, 7386498), "chicken": (870739, 18412227), "body": (411122, 1424100),
    "shell": (486026, 2524442),
    "gun": (702245, 14083205), "report": (186947, 545448), "heavy": (441373, 6142149), "cannon": (187767, 71257),
    "salvo": (239137, 71257), "blast": (621003, 5487341), "boom": (853281, 9129912),
    "mg1": (854641, 71257), "mg2": (212607, 1654571), "mg3": (212601, 1654571),
    "revolver": (541818, 9250976), "far": (879283, 19512113), "shellfire": (209769, 2012390),
    "wind": (215853, 1661766), "birds": (547901, 7529214), "crickets": (479041, 1661766),
}

folder = sys.argv[1]
os.makedirs(folder, exist_ok=True)


def load(name):
    path = os.path.join(folder, name + ".mp3")
    if not os.path.exists(path):
        sound, user = SOURCES[name]
        url = f"https://cdn.freesound.org/previews/{sound // 1000}/{sound}_{user}-hq.mp3"
        request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        data = urllib.request.urlopen(request, timeout=60).read()
        with open(path, "wb") as out:
            out.write(data)
    data, rate = sf.read(path, always_2d=True)
    x = data.mean(axis=1)
    return np.interp(np.arange(0, len(x) - 1, rate / RATE), np.arange(len(x)), x) if rate != RATE else x


def band(x, low=40, high=18000):
    spectrum = np.fft.rfft(x, len(x) * 2)
    freq = np.fft.rfftfreq(len(x) * 2, 1 / RATE)
    spectrum *= 1 / (1 + (low / np.maximum(freq, 1)) ** 6) / (1 + (freq / high) ** 6)
    return np.fft.irfft(spectrum)[:len(x)]


def normal(x, peak=.9):
    return x * peak / max(np.abs(x).max(), 1e-9)


def cut(name, start, length, peak=.9, fade=.45, low=40, high=18000):
    """Start on the attack at or after `start` seconds and fade the tail."""
    x = load(name)[int(start * RATE):int((start + length + .3) * RATE)]
    attack = np.argmax(np.abs(x) > np.abs(x).max() * .12)
    x = x[max(0, attack - int(.004 * RATE)):][:int(length * RATE)]
    x = band(x, low, high)
    tail = max(1, int(len(x) * fade))
    x[-tail:] *= np.linspace(1, 0, tail) ** 2
    x[:40] *= np.linspace(0, 1, 40)
    return normal(x, peak)


def loop(name, start, length, level):
    """A stretch of outdoor recording whose end is cross-faded into its start."""
    fade = int(1.5 * RATE)
    size = int(length * RATE)
    x = band(load(name)[int(start * RATE):int(start * RATE) + size + fade], 120, 10000)
    out = x[:size].copy()
    ramp = np.linspace(0, np.pi / 2, fade)
    out[:fade] = out[:fade] * np.sin(ramp) + x[size:size + fade] * np.cos(ramp)
    out *= level / np.sqrt(np.mean(out ** 2))
    out = np.clip(out, -.9, .9)
    return np.interp(np.arange(0, len(out), RATE / AIR_RATE), np.arange(len(out)), out)


# The whistle ends where the shell lands, so it is cut by time and not by its attack.
whistle = band(load("shell")[int(6.45 * RATE):int(7.75 * RATE)], 200)
whistle *= np.concatenate([np.linspace(0, 1, int(.5 * RATE)) ** 2, np.ones(len(whistle) - int(.5 * RATE))])
whistle[-800:] *= np.linspace(1, 0, 800)

bank = {
    # Black powder: heavy, booming reports.
    "rifle": [cut("booming", 2.8, 1.3), cut("booming", 7.5, 1.3), cut("booming", 16.8, 1.3),
              cut("musket1", .6, 1.2), cut("musket5", 1.05, 1.2)],
    # Smokeless: a sharper crack with the echo of open country.
    "smokeless": [cut("enfield", 0, 1.3)] + [cut("reverb", at, 1.2) for at in (.25, 3.6, 7.2, 10.5)],
    "whiz": [cut("whiz1", 0, .2, .8, low=300)] + [cut("whiz2", at, .7, .8, low=200) for at in (.05, 1.15, 2.6)]
            + [cut("whiz3", at, .4, .8, low=200) for at in (1.4, 3.0)],
    "ricochet": [cut("ricochet", at, .5, .8, low=200) for at in (0, .5, .95, 1.6)],
    "melee": [cut("clash1", 0, .7, .8), cut("clash2", 0, .7, .8), cut("clash3", .95, .7, .8),
              cut("stabs", .95, .35), cut("stabs", 3.75, .35), cut("body", 0, .6)],
    "flesh": [cut("chicken", at, .25, .85, low=70, high=3500) for at in (0, 3.1, 4.8, 6.6)],
    "incoming": [normal(whistle, .8)],
    # Guns: quick-firing field pieces crack, black-powder cannon roar, machine guns are cut one round at a time.
    "fieldgun": [cut("gun", 0, 1.6), cut("report", 0, 1.05)],
    "canister": [cut("blast", 0, 1.6), cut("salvo", 3.0, 1.7)],
    "bombard": [cut("cannon", 0, 2.4), cut("salvo", 0, 2.4), cut("cannon", 6.2, 2.4)],
    "breech": [cut("boom", 0, .7), cut("report", 0, .9), cut("heavy", 0, .5)],
    "machinegun": [cut(name, 0, .24, .85, .7, low=90) for name in ("mg1", "mg2", "mg3")],
    "pistol": [cut("revolver", at, .6, .8, low=90) for at in (0, .95, 1.85, 2.9)],
    "explosion": [cut("far", 0, 2.2), cut("shellfire", 3.7, 2.0), cut("shellfire", 7.75, 2.0)],
    "airburst": [cut("heavy", 0, .5, .75, low=150), cut("report", 0, .8, .75, low=150)],
}
loops = {
    "wind": loop("wind", 264, 16, .11),
    "birds": loop("birds", 92, 18, .06),
    "crickets": loop("crickets", 228, 10, .08),
}


def encode(x, rate=RATE):
    buffer = io.BytesIO()
    sf.write(buffer, x.astype(np.float32), rate, format="MP3", subtype="MPEG_LAYER_III")
    return base64.b64encode(buffer.getvalue()).decode("ascii")


lines = ["// Generated by tools/build_field.py from CC0 recordings (see CREDITS.md). Do not edit by hand.",
         "window.HometreeFieldBank = {", "  clips: {"]
for group, clips in bank.items():
    lines.append(f"    {group}: [" + ",".join(f'"{encode(c)}"' for c in clips) + "],")
lines += ["  },", "  loops: {"]
for name, x in loops.items():
    # Pad with wrapped audio so the player can loop one exact period despite MP3 encoder delay.
    padded = np.resize(x, len(x) + int(.3 * AIR_RATE))
    lines.append(f'    {name}: {{seconds: {len(x) / AIR_RATE:.6f}, data: "{encode(padded, AIR_RATE)}"}},')
lines += ["  }", "};", ""]

target = os.path.join(ROOT, "src", "field-bank.js")
with open(target, "w", newline="\n") as out:
    out.write("\n".join(lines))
for group, clips in bank.items():
    print(f"{group:10} " + " ".join(f"{len(c) / RATE:.2f}" for c in clips))
print(f"field-bank.js {os.path.getsize(target) / 1024:.0f} KB")
