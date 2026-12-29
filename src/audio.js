// Sample playback for the recorded sounds in sound-bank.js. What to play and when is decided in game.js.
window.HometreeAudio = (() => {
  "use strict";

  // volume, minimum seconds between starts, simultaneous voices, pitch variation
  const mix = {
    rifle:[.34,.07,6,.08], machinegun:[.3,.07,5,.07], canister:[.8,.1,3,.05], bombard:[.9,.1,3,.05],
    breech:[.65,.1,3,.06], fieldgun:[.8,.1,4,.05], explosion:[.75,.09,4,.1], airburst:[.5,.09,3,.1],
    dirt:[.3,.045,5,.25], thud:[.7,.1,3,.12], flesh:[.4,.06,4,.18], melee:[.35,.12,3,.15],
    pain:[.34,.16,3,.1], death:[.46,.11,5,.1], charge:[.6,2,2,.04], tree:[.55,.15,3,.1],
    build:[.5,.05,2,.03], recruit:[.5,.05,2,.05], clear:[.55,.5,1,0],
    // The enemy's signals from across the valley.
    bugle:[.5,2,2,.02], drum:[.55,2,2,.03], horn:[.55,2,2,.03], shields:[.55,2,2,.03]
  };
  const loopMix = {march:.34, gallop:.5, crowd:.3};
  const clips = {}, loops = {}, voices = {}, last = {};
  let context, master, failed = false, enabled = true, onFail = () => {};

  const decode = data => new Promise((resolve, reject) => {
    const bytes = Uint8Array.from(atob(data), ch => ch.charCodeAt(0));
    context.decodeAudioData(bytes.buffer, resolve, reject);
  });

  function load() {
    const bank = window.HometreeSoundBank;
    for (const [name, list] of Object.entries({...bank.clips, ...window.HometreeCallBank})) {
      clips[name] = [];
      list.forEach(data => decode(data).then(buffer => clips[name].push(buffer)).catch(fail));
    }
    for (const [name, loop] of Object.entries(bank.loops)) {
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
    if (master) master.gain.value = 0;
    onFail();
  }

  // Browsers only allow audio to start after a click or key press.
  function unlock() {
    if (failed || !enabled) return;
    try {
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        const limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -14; limiter.ratio.value = 8;
        limiter.attack.value = .002; limiter.release.value = .18;
        master = context.createGain();
        master.connect(limiter); limiter.connect(context.destination);
        load();
      }
      if (context.state !== "running" && !document.hidden) context.resume().catch(fail);
    } catch (_) {
      fail();
    }
  }

  // length cuts a clip short with a fade. The returned function silences it at once.
  function play(name, {x = 900, gain = 1, rate = 1, delay = 0, length} = {}) {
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
    if (length) {
      level.gain.setValueAtTime(volume * gain, now + delay + length - .25);
      level.gain.linearRampToValueAtTime(0, now + delay + length);
      source.stop(now + delay + length);
    }
    return () => {
      level.gain.cancelScheduledValues(context.currentTime);
      level.gain.setValueAtTime(0, context.currentTime);
      source.stop();
    };
  }

  // Levels from 0 to 1 for the continuous marching, galloping and shouting beds.
  function ambience(levels, rate = 1) {
    if (!context) return;
    for (const [name, loop] of Object.entries(loops)) {
      loop.gain.gain.setTargetAtTime((levels[name] || 0) * loopMix[name], context.currentTime, .25);
      if (name === "march") loop.source.playbackRate.setTargetAtTime(rate, context.currentTime, .25);
    }
  }

  // The drum band's tune. A plain media element, so that it also plays when the game is opened from disk.
  let player, track = null, level = null;
  function music(url, volume = 0) {
    if (!url) { player?.pause(); return; }
    if (!player) { player = new Audio(); player.loop = true; }
    if (track !== url) { track = url; player.src = url; }
    // iPhones ignore an element's volume, so a hosted game routes the tune through the mixer.
    if (!level && context && !failed && location.protocol !== "file:") {
      level = context.createGain();
      context.createMediaElementSource(player).connect(level);
      level.connect(master);
    }
    if (level) level.gain.value = volume;
    else player.volume = volume;
    // Refused until the first click, and a missing file only means silence.
    if (!document.hidden) player.play().catch(() => {});
  }

  function setEnabled(value) {
    enabled = value && !failed;
    if (enabled) unlock();
    if (master) master.gain.value = enabled ? 1 : 0;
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
  for (const type of ["pointerdown", "pointerup", "keydown"]) window.addEventListener(type, unlock, true);

  return {play, ambience, music, setEnabled, unlock, onFail:handler => { onFail = handler; }};
})();
