// Sample playback for the recorded sounds in the generated banks. What to play and when is decided in game.js.
window.HometreeAudio = (() => {
  "use strict";

  // volume, minimum seconds between starts, simultaneous voices, pitch variation
  const mix = {
    rifle:[.34,.07,6,.08], smokeless:[.34,.07,6,.08], mosin:[.34,.07,6,.08], bolt:[.2,.35,2,.1], machinegun:[.3,.07,5,.07], pistol:[.3,.09,4,.08], canister:[.8,.1,3,.05], bombard:[.9,.1,3,.05],
    whiz:[.3,.13,3,.12], ricochet:[.2,.3,2,.12], incoming:[.45,.3,3,.08],
    breech:[.65,.1,3,.06], fieldgun:[.8,.1,4,.05], explosion:[.75,.09,4,.1], airburst:[.5,.09,3,.1],
    dirt:[.3,.045,5,.25], thud:[.7,.1,3,.12], flesh:[.34,.06,4,.14], melee:[.34,.12,3,.1],
    pain:[.34,.16,3,.1], death:[.46,.11,5,.1], charge:[.6,2,2,.04], tree:[.55,.15,3,.1],
    build:[.5,.05,2,.03], recruit:[.5,.05,2,.05], clear:[.55,.5,1,0],
    // The enemy's signals from across the valley.
    bugle:[.5,2,2,.02], drum:[.55,2,2,.03], horn:[.55,2,2,.03], shields:[.55,2,2,.03],
    // Wildlife, heard from a distance.
    ...Object.fromEntries(["owl","greatowl","rooster","dove","cuckoo","crow","gull","eagle","jackal","coyote","hyena","dog","creak"]
      .map(name => [name, [.24,1,2,.05]]))
  };
  const loopMix = {march:.34, gallop:.5, crowd:.3, wind:.3, birds:.45, crickets:.3, cicadas:.3, jungle:.45, frogs:.4, desert:.35, lapping:.55, waves:.4};
  const clips = {}, loops = {}, voices = {}, last = {};
  // The band has its own output: through the battle limiter, gunfire ducked it to near silence.
  const DUCK = .75;
  let context, master, band, failed = false, enabled = true, onFail = () => {};

  const decodeBytes = bytes => new Promise((resolve, reject) => context.decodeAudioData(bytes, resolve, reject));
  const decode = data => decodeBytes(Uint8Array.from(atob(data), ch => ch.charCodeAt(0)).buffer);

  function load() {
    const bank = window.HometreeSoundBank, field = window.HometreeFieldBank, nature = window.HometreeNatureBank;
    for (const [name, list] of Object.entries({...bank.clips, ...window.HometreeCallBank, ...window.HometreeRifleBank, ...field.clips, ...nature.clips})) {
      clips[name] = [];
      list.forEach(data => decode(data).then(buffer => clips[name].push(buffer)).catch(fail));
    }
    for (const [name, loop] of Object.entries({...bank.loops, ...field.loops, ...nature.loops})) {
      decode(loop.data).then(buffer => {
        const source = context.createBufferSource(), gain = context.createGain();
        source.buffer = buffer; source.loop = true;
        source.loopStart = .1; source.loopEnd = .1 + loop.seconds;
        gain.gain.value = 0;
        source.connect(gain); gain.connect(master); source.start();
        loops[name] = {source, gain};
      }).catch(fail);
    }
  }

  function fail() {
    if (failed) return;
    failed = true; enabled = false;
    if (master) master.gain.value = band.gain.value = 0;
    onFail();
  }

  // Browsers only allow audio to start after a click or key press.
  function unlock() {
    if (failed || !enabled) return;
    try {
      // Without this an iPhone's silent switch mutes the whole game.
      if (navigator.audioSession) navigator.audioSession.type = "playback";
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        const limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -14; limiter.ratio.value = 8;
        limiter.attack.value = .002; limiter.release.value = .18;
        master = context.createGain();
        master.connect(limiter); limiter.connect(context.destination);
        band = context.createGain();
        band.connect(context.destination);
        load();
        cue();
      }
      // A refused resume is not fatal: the next tap tries again.
      if (context.state !== "running" && !document.hidden) context.resume().catch(() => {});
    } catch (_) {
      fail();
    }
  }

  // The returned function silences the clip at once.
  function play(name, {x = 900, gain = 1, rate = 1, delay = 0} = {}) {
    if (!enabled || !context || context.state !== "running") return;
    const list = clips[name];
    if (!list || !list.length) return;
    const [volume, gap, limit, spread] = mix[name];
    const now = context.currentTime;
    if (now - (last[name] ?? -9) < gap || (voices[name] || 0) >= limit) return;
    last[name] = now; voices[name] = (voices[name] || 0) + 1;
    const source = context.createBufferSource(), level = context.createGain();
    source.buffer = list[Math.floor(Math.random() * list.length)];
    source.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * spread);
    level.gain.value = volume * gain;
    source.connect(level);
    if (context.createStereoPanner) {
      const pan = context.createStereoPanner();
      pan.pan.value = Math.max(-.75, Math.min(.75, x / 900 - 1));
      level.connect(pan); pan.connect(master);
    } else {
      level.connect(master);
    }
    source.onended = () => { voices[name]--; };
    source.start(now + delay);
    return () => {
      level.gain.value = 0;
      source.stop();
    };
  }

  // Levels from 0 to 1 for the continuous beds: the armies on the march and the countryside round them.
  function ambience(levels, rate = 1) {
    if (!context) return;
    for (const [name, loop] of Object.entries(loops)) {
      loop.gain.gain.setTargetAtTime((levels[name] || 0) * loopMix[name], context.currentTime, .25);
      if (name === "march") loop.source.playbackRate.setTargetAtTime(rate, context.currentTime, .25);
    }
  }

  // The drum band's tune. A hosted game plays it through the mixer, because iPhones refuse to start a
  // media element outside a tap. A game opened from disk cannot fetch the file and uses an element.
  // Gated K-weighted track loudness, normalized to the quietest recording without amplifying peaks.
  const musicGain = {
    "belgium-anthem":.6850, "britain-anthem":.8419, "britain-march":.7265, "dutch-songs":.8429, "forest-march":1,
    "france-anthem":.7547, "france-march":.9016, "germany-anthem":.6242, "germany-march":.8618,
    "ottoman-anthem":.8941, "ottoman-march":.8170, "punjab-march":.9398, "russia-anthem":.5608,
    "russia-march":.8752, "sarie-marais-march":.6450, "scotland-lament":.6685, "scotland-march":.8735, "spain-anthem":.8135,
    "spain-march":.8749, "transvaal-anthem":.9657, "usa-anthem":.9082, "usa-march":.8640
  };
  const BAND_VOLUME = .8;
  const fromDisk = location.protocol === "file:";
  let player, track = null, wanted = false, loudness = 0, tune = null, playing = null, offset = 0;

  function stopTune() {
    if (!playing) return;
    offset = (offset + context.currentTime - playing.started) % playing.source.buffer.duration;
    playing.source.stop();
    playing = null;
    master.gain.value = enabled ? 1 : 0;
  }

  function cue() {
    if (fromDisk || !wanted || !context || failed) return;
    if (tune?.url !== track) {
      const next = tune = {url:track};
      // A missing file only means silence.
      fetch(track).then(response => response.ok ? response.arrayBuffer() : Promise.reject())
        .then(decodeBytes).then(buffer => { next.buffer = buffer; cue(); })
        .catch(() => { if (tune === next) tune = null; });
      return;
    }
    if (!tune.buffer) return;
    if (!playing) {
      const source = context.createBufferSource(), level = context.createGain();
      source.buffer = tune.buffer; source.loop = true;
      source.connect(level); level.connect(band);
      source.start(0, offset);
      playing = {source, level, started:context.currentTime};
      master.gain.value = enabled ? DUCK : 0;
    }
    playing.level.gain.value = loudness;
  }

  function music(url, volume = 0) {
    const name = url?.slice(url.lastIndexOf("/") + 1).replace(/\.mp3(?:[?#].*)?$/, "");
    const gain = name ? musicGain[name] : 1;
    if (name && gain === undefined) console.warn(`No band loudness measurement for ${name}`);
    wanted = !!url; loudness = volume * (gain ?? 1) * BAND_VOLUME;
    if (!url) { stopTune(); player?.pause(); return; }
    const changed = url !== track;
    if (changed) { stopTune(); track = url; offset = 0; }
    if (!fromDisk) { cue(); return; }
    if (!player) { player = new Audio(); player.loop = true; }
    if (changed) player.src = url;
    player.volume = loudness;
    // Refused until the first click.
    if (!document.hidden) player.play().catch(() => {});
  }

  function setEnabled(value) {
    enabled = value && !failed;
    if (enabled) unlock();
    if (master) {
      master.gain.value = !enabled ? 0 : playing ? DUCK : 1;
      band.gain.value = enabled ? 1 : 0;
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (player && track) {
      if (document.hidden) { player.resume = !player.paused; player.pause(); }
      else if (player.resume) player.play().catch(() => {});
    }
    if (!context || failed) return;
    (document.hidden ? context.suspend() : context.resume()).catch(() => {});
  });
  // iOS only starts sound when a touch ends, not when it begins.
  for (const type of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) window.addEventListener(type, unlock, true);

  return {play, ambience, music, setEnabled, unlock, onFail:handler => { onFail = handler; }};
})();
