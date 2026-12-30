"""Download the period marches and calls listed in CREDITS.md and prepare them.

Usage: python tools/build_music.py [cache folder]
Needs: pip install numpy soundfile
Writes assets/music/*.mp3 (the drum band's tunes) and src/call-bank.js (distant enemy bugles, drums and horns).
"""
import base64, io, json, os, sys, tempfile, time, urllib.parse, urllib.request
import numpy as np
import soundfile as sf

RATE = 32000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), "hometree-music")
UA = {"User-Agent": "HometreeGame/1.0 (hobby game; public domain music)"}
rng = np.random.default_rng(1914)

# name: (file on Commons or full URL, start second, length)
TUNES = {
    "britain-anthem": ("United States Navy Band - God Save the Queen.oga", 0, 70),
    "britain-march": ("'Rule, Britannia!' (United States Army Strings).oga", 0, 80),
    "scotland-march": ("https://upload.wikimedia.org/wikipedia/commons/5/52/Scotland_the_Brave_-_United_States_Air_Force_Pipe_Band.oga", 0, 90),
    "scotland-lament": ("https://upload.wikimedia.org/wikipedia/commons/5/5d/The_Mist_Covered_Mountains_-_Pipe_Band_-_United_States_Air_Force_Reserve_Band.mp3", 0, 90),
    "transvaal-anthem": ("https://upload.wikimedia.org/wikipedia/commons/7/71/Transvaalse_Volkslied.ogg", 0, 75),
    "dutch-songs": ("https://archive.org/download/loc-jukebox-120647-national-songs-of-holland/jukebox-120647_national-songs-of-holland.mp3", 0, 180),
    "france-anthem": ("La Marseillaise (1914 Recording).ogg", 0, 90),
    "france-march": ("Beaufort regiment de sambre et 1909 cd 1001.ogg", 0, 90),
    "ottoman-anthem": ("Hamidiye March by Nedjib Pasha.ogg", 0, 90),
    "ottoman-march": ("Plevna March.ogg", 0, 90),
    "russia-anthem": ("God Save the Tsar 1903.opus", 0, 90),
    "russia-march": ("Farewell of Slavianka.ogg", 0, 90),
    "germany-anthem": ("Heil Dir Im Siegerkranz (1913).wav", 0, 90),
    "germany-march": ("Preußens Gloria.wav", 0, 90),
    "belgium-anthem": ("La Brabançonne.ogg", 0, 70),
    "forest-march": ("CC0-CH - Anker-Orchester - Alte Kameraden - Carl Teike - Anker-5387-10815.flac", 0, 90),
    "usa-anthem": ("\"The Star-Spangled Banner\" performed by the United States Navy Band.mp3", 0, 80),
    "usa-march": ("Star Spangled Banner 1854.ogg", 0, 74),
    "spain-anthem": ("Marcha Real (1915).ogg", 0, 80),
    # A full address is fetched as it stands: Library of Congress National Jukebox, recorded 1907.
    "spain-march": ("https://archive.org/download/loc-jukebox-6866-c-diz/jukebox-6866_c-diz.mp3", 0, 90),
    "punjab-march": ("https://archive.org/download/78_punjaub-march_regimental-band-of-hm-welsh-guards-chas-payne-andrew-harris_gbia3035068a/PUNJAUB%20MARCH%20-%20REGIMENTAL%20BAND%20OF%20H.M.%20WELSH%20GUARDS.mp3", 0, 90),
    # Japanese marches: a 1906 Sun 78 (Great 78 Project) and a 1923 Victor recording (National Jukebox).
    "japan-anthem": ("https://archive.org/download/78_japanese-national-march_gbia0307118a/JAPANESE%20NATIONAL%20MARCH.mp3", 0, 90),
    "japan-march": ("https://archive.org/download/loc-jukebox-67552-japanese-naval-march/jukebox-67552_japanese-naval-march.mp3", 0, 90),
}
CALLS = {
    "charge-call": "Segnali - Carica ossia Tacco.ogg",
    "assembly-call": "Assembly bugle call.ogg",
    "drums": "Militarydrumbeat.ogg",
}


def fetch(url):
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as response:
                return response.read()
        except OSError as error:
            if attempt == 5:
                raise
            print("  retrying after", error)
            time.sleep(15 * (attempt + 1))


def source(title):
    """Decode a recording to mono at RATE, keeping a cached copy of the download."""
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, "".join(c if c.isalnum() or c in ".-" else "_" for c in title))
    if not os.path.exists(path):
        url = title
        if not title.startswith("https://"):
            query = urllib.parse.urlencode({"action": "query", "format": "json", "titles": "File:" + title,
                                            "prop": "imageinfo", "iiprop": "url"})
            pages = json.loads(fetch("https://commons.wikimedia.org/w/api.php?" + query))["query"]["pages"]
            url = next(iter(pages.values()))["imageinfo"][0]["url"]
        data = fetch(url)
        with open(path, "wb") as out:
            out.write(data)
        time.sleep(3)
    data, rate = sf.read(path, always_2d=True)
    x = data.mean(axis=1)
    if rate > RATE:
        spectrum = np.fft.rfft(x)
        spectrum[int(len(spectrum) * RATE / rate):] = 0
        x = np.fft.irfft(spectrum, len(x))
    return np.interp(np.arange(0, len(x) - 1, rate / RATE), np.arange(len(x)), x)


def trim(x, start, length):
    x = x[int(start * RATE):]
    loud = np.abs(x) > np.abs(x[:RATE * 30]).max() * .06
    x = x[max(0, np.argmax(loud) - RATE // 20):][:int(length * RATE)].copy()
    fade = min(len(x), RATE * 2)
    x[-fade:] *= np.linspace(1, 0, fade)
    x[:400] *= np.linspace(0, 1, 400)
    return x


def band(x, low, high):
    spectrum = np.fft.rfft(x, len(x) * 2)
    freq = np.fft.rfftfreq(len(x) * 2, 1 / RATE)
    spectrum *= 1 / (1 + (low / np.maximum(freq, 1)) ** 4) / (1 + (freq / high) ** 4)
    return np.fft.irfft(spectrum)[:len(x)]


def normal(x, peak=.9):
    return x * peak / max(np.abs(x).max(), 1e-9)


def distant(x):
    """Heard from across the valley: dulled, with a couple of echoes and a soft reverberant tail."""
    x = band(x, 180, 2300)
    out = np.zeros(len(x) + int(1.6 * RATE))
    out[:len(x)] += x
    for delay, gain in ((.19, .42), (.41, .26), (.73, .15)):
        start = int(delay * RATE)
        out[start:start + len(x)] += band(x, 200, 1500) * gain
    tail = int(1.2 * RATE)
    impulse = rng.standard_normal(tail) * np.exp(-np.linspace(0, 6, tail))
    size = len(out) + tail
    wet = np.fft.irfft(np.fft.rfft(out, size) * np.fft.rfft(impulse, size))[:len(out)]
    return normal(out + normal(wet, np.abs(out).max() * .35), .8)


def tone(freq, seconds, harmonics, wobble=0):
    t = np.arange(int(seconds * RATE)) / RATE
    bend = 1 - .12 * np.exp(-t * 14) + wobble * np.sin(t * 34)
    phase = 2 * np.pi * np.cumsum(freq * bend) / RATE
    x = sum(gain * np.sin(phase * (i + 1)) for i, gain in enumerate(harmonics))
    envelope = np.minimum(1, t / .09) * np.minimum(1, (seconds - t) / .25)
    return normal(x * envelope)


def horn():
    """The ox horns that signalled the impi: two long blasts and a higher answer."""
    parts = [(0, tone(146, 1.5, [1, .7, .5, .25, .12], .006)), (1.8, tone(146, 1.1, [1, .7, .5, .25, .12], .006)),
             (2.7, tone(196, 1.4, [.8, .5, .3, .15], .008))]
    out = np.zeros(int(4.4 * RATE))
    for at, clip in parts:
        out[int(at * RATE):int(at * RATE) + len(clip)] += clip
    return out


def shields():
    """Stabbing spears beaten on cowhide shields, with a deep drum beneath."""
    t = np.arange(int(.3 * RATE)) / RATE
    slap = band(rng.standard_normal(len(t)), 250, 1800) * np.exp(-t * 34)
    thump = np.sin(2 * np.pi * 72 * t) * np.exp(-t * 16)
    hit = normal(normal(slap) * .8 + thump)
    out = np.zeros(int(4.2 * RATE))
    for beat in range(9):
        at = int((beat * .44 + (.12 if beat % 3 == 2 else 0)) * RATE)
        for _ in range(7):
            start = at + int(rng.uniform(0, .03) * RATE)
            out[start:start + len(hit)] += hit * rng.uniform(.4, 1)
    return normal(out)


def encode(x, rate=RATE):
    buffer = io.BytesIO()
    sf.write(buffer, x.astype(np.float32), rate, format="MP3", subtype="MPEG_LAYER_III")
    return buffer.getvalue()


music = os.path.join(ROOT, "assets", "music")
os.makedirs(music, exist_ok=True)
missing = []
for name, (title, start, length) in TUNES.items():
    if os.path.exists(os.path.join(music, name + ".mp3")):
        continue  # delete the file to rebuild it
    try:
        x = trim(source(title), start, length)
    except Exception as error:  # Commons rate limits; a later run picks up what is left
        missing.append(name)
        print(f"{name:16} skipped: {error}")
        continue
    loudness = np.sqrt(np.mean(x ** 2))
    x = np.tanh(x * .16 / max(loudness, 1e-9))  # even out old and new recordings
    data = encode(normal(x, .85))
    with open(os.path.join(music, name + ".mp3"), "wb") as out:
        out.write(data)
    print(f"{name:16} {len(x) / RATE:5.1f}s {len(data) // 1024} KB")

charge = trim(source(CALLS["charge-call"]), 0, 6)
assembly = trim(source(CALLS["assembly-call"]), 0, 8)
drums = source(CALLS["drums"])
calls = {
    "bugle": [distant(charge), distant(assembly)],
    "drum": [distant(trim(drums, 0, 4.5)), distant(trim(drums, 12, 4.5))],
    "horn": [distant(horn())],
    "shields": [distant(shields())],
}
lines = ["// Generated by tools/build_music.py (see CREDITS.md). Do not edit by hand.", "window.HometreeCallBank = {"]
for name, clips in calls.items():
    encoded = ",".join('"' + base64.b64encode(encode(c)).decode("ascii") + '"' for c in clips)
    lines.append(f"  {name}: [{encoded}],")
    print(f"{name:16}", " ".join(f"{len(c) / RATE:.1f}s" for c in clips))
lines += ["};", ""]
with open(os.path.join(ROOT, "src", "call-bank.js"), "w", newline="\n") as out:
    out.write("\n".join(lines))
