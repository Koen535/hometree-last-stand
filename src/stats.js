// Battle reports: what every gun and unit did, wave by wave, kept on the device so they can be shared for balancing.
window.HometreeStats = (() => {
  "use strict";

  const KEY = "last-stand-reports", KEEP = 20;
  const build = document.currentScript?.src.split("?v=")[1] || "";
  const round = n => Math.round(n * 10) / 10;
  const share = (part, whole) => whole ? round(part / whole * 100) : 0;
  const add = (bag, key, amount) => bag[key] = (bag[key] || 0) + amount;
  const sum = (waves, pick) => waves.reduce((total, w) => total + pick(w), 0);
  let match = null, wave = null, prep = null;

  const quiet = () => ({spent:{}, recruited:0});

  function stored() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (error) { console.warn("Could not read battle reports.",error); return []; }
  }
  function save() {
    if (!match?.waves.length) return;
    const others = stored().filter(m => m.id !== match.id);
    try { localStorage.setItem(KEY, JSON.stringify([...others, summarise(match)].slice(-KEEP))); } catch (error) { console.warn("Could not save battle report.",error); }
  }

  function begin(info) {
    match = {id:`${info.scenario}-${Date.now()}`, started:new Date().toISOString(), build, ...info, outcome:"in progress", waves:[]};
    wave = null; prep = quiet();
  }
  function waveStart(info) {
    wave = {...info, spent:prep.spent, recruitedBefore:prep.recruited, recruited:0, seconds:0, enemies:{count:0, hp:0, byType:{}}, advancePct:0, crossedWire:0, reachedLine:0,
      dealt:{}, defenderRoles:{}, enemyClasses:{}, shots:{}, taken:{}, worksDamage:{}, fortDamage:{}, goldFromKills:0, goldBonus:0};
    prep = quiet();
  }
  function waveEnd(result, info) {
    if (!wave) return;
    match.waves.push({...wave, seconds:round(wave.seconds), result, end:info});
    wave = null; save();
  }
  function finish(outcome) {
    match.outcome = outcome; save();
  }

  // Between waves purchases are held over and counted with the wave they prepare for.
  const spent = (item, gold) => add((wave || prep).spent, item, gold);
  const recruited = men => (wave || prep).recruited += men;
  const tick = dt => { if (wave) wave.seconds += dt; };
  function spawned(type, hp) {
    if (!wave) return;
    wave.enemies.count++; wave.enemies.hp += Math.round(hp); add(wave.enemies.byType, type, 1);
  }
  function advance(progress) { if (wave) wave.advancePct = Math.max(wave.advancePct, Math.round(progress * 100)); }
  function passed(mark) { if (wave) wave[mark]++; }
  const shot = source => { if (wave) add(wave.shots, source, 1); };
  function dealt(source, damage, killed, atGun, role) {
    if (!wave) return;
    const hit = (bag,key) => {
      const entry = bag[key] ??= {damage:0, hits:0, kills:0, onGuns:0};
      entry.damage += damage; entry.hits++;
      if (killed) entry.kills++;
      if (atGun) entry.onGuns += damage;
    };
    hit(wave.dealt,source);
    if (role) hit(wave.defenderRoles,role);
  }
  function enemyClass(name) {
    return wave.enemyClasses[name] ??= {damage:0,kills:0,worksDamage:0,fortDamage:0};
  }
  function taken(source, damage, killed, attackerClass) {
    if (!wave) return;
    const entry = wave.taken[source] ??= {damage:0, kills:0};
    entry.damage += damage;
    if (killed) entry.kills++;
    if (attackerClass) { const attacker=enemyClass(attackerClass); attacker.damage+=damage; if(killed)attacker.kills++; }
  }
  function works(source, damage, attackerClass) {
    if (!wave || damage<=0) return;
    add(wave.worksDamage,source,damage);
    if (attackerClass) enemyClass(attackerClass).worksDamage+=damage;
  }
  function fort(source, damage, attackerClass) {
    if (!wave || damage<=0) return;
    add(wave.fortDamage,source,damage);
    if (attackerClass) enemyClass(attackerClass).fortDamage+=damage;
  }
  const bounty = gold => { if (wave) wave.goldFromKills += gold; };
  const bonus = gold => { if (wave) wave.goldBonus += gold; };
  function classTotals(waves,key,fields) {
    const totals={};
    for (const w of waves) for (const [name,values] of Object.entries(w[key]||{})) {
      const entry=totals[name]??=Object.fromEntries(fields.map(field=>[field,0]));
      for (const field of fields) entry[field]+=values[field]||0;
    }
    for (const entry of Object.values(totals)) for (const field of fields) entry[field]=round(entry[field]);
    return totals;
  }

  // Totals over the whole match, and one comparable line per wave.
  function summarise(m) {
    const total = sum(m.waves, w => Object.values(w.dealt).reduce((t, e) => t + e.damage, 0));
    const sources = [...new Set(m.waves.flatMap(w => [...Object.keys(w.dealt), ...Object.keys(w.shots), ...Object.keys(w.guns || {})]))];
    const units = sources.map(name => {
      const damage = sum(m.waves, w => w.dealt[name]?.damage || 0);
      const shots = sum(m.waves, w => w.shots[name] || 0);
      // Seconds in battle summed over every gun of this pattern that was mounted.
      const gunSeconds = sum(m.waves, w => ((w.guns?.[name] || 0) + (w.end?.guns?.[name] || 0)) / 2 * w.seconds);
      const gold = sum(m.waves, w => w.spent[name] || 0) + (prep?.spent[name] || 0);
      return {name, damage:Math.round(damage), sharePct:share(damage, total), kills:sum(m.waves, w => w.dealt[name]?.kills || 0),
        shots, damagePerShot:shots ? round(damage / shots) : null, gunSeconds:Math.round(gunSeconds),
        damagePerGunSecond:gunSeconds ? round(damage / gunSeconds) : null, goldSpent:gold, damagePerGold:gold ? round(damage / gold) : null};
    }).sort((a, b) => b.damage - a.damage);
    const waves = m.waves.map(w => {
      const done = Object.entries(w.dealt), whole = done.reduce((t, [, e]) => t + e.damage, 0);
      return {wave:w.wave, attack:w.attack, result:w.result, seconds:w.seconds, enemies:w.enemies.count, enemyHp:w.enemies.hp,
        damageSharePct:Object.fromEntries(done.sort((a, b) => b[1].damage - a[1].damage).map(([name, e]) => [name, share(e.damage, whole)])),
        damageDealt:Math.round(whole), damageTaken:Math.round(Object.values(w.taken).reduce((t, e) => t + e.damage, 0)),
        goldEarned:w.goldFromKills + w.goldBonus, goldSpent:Object.values(w.spent).reduce((t, gold) => t + gold, 0),
        menStart:w.men, menLost:w.men + w.recruited - w.end.men, menEnd:w.end.men,
        fortStart:w.fort, fortEnd:w.end.fort, advancePct:w.advancePct, crossedWire:w.crossedWire, reachedLine:w.reachedLine,
        enemyClasses:w.enemyClasses||{}, defenderRoles:w.defenderRoles||{}};
    });
    const {waves:detail, ...header} = m;
    const enemyFire = {};
    for (const w of detail) for (const [name, e] of Object.entries(w.taken)) {
      const entry = enemyFire[name] ??= {damage:0, kills:0};
      entry.damage += Math.round(e.damage); entry.kills += e.kills;
    }
    const enemyClasses=classTotals(detail,"enemyClasses",["damage","kills","worksDamage","fortDamage"]);
    const defenderRoles=classTotals(detail,"defenderRoles",["damage","hits","kills","onGuns"]);
    return {...header, summary:{damageTotal:Math.round(total), units, enemyFire, enemyClasses, defenderRoles, waves}, detail};
  }

  // Sends the report to the share sheet on phones that accept files, otherwise downloads it.
  function saveFile(data, name) {
    const text = JSON.stringify(data, null, 1);
    const file = new File([text], name, {type:"application/json"});
    if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({files:[file]})) {
      navigator.share({files:[file], title:name}).catch(() => {});
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file); link.download = name;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }
  const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
  function saveMatch() {
    if (match?.waves.length) saveFile(summarise(match), `last-stand-${match.scenario}-${stamp()}.json`);
  }
  function saveAll() { saveFile(stored(), `last-stand-all-reports-${stamp()}.json`); }

  return {begin, waveStart, waveEnd, finish, spent, recruited, tick, spawned, advance, passed, shot, dealt, taken,
    works, fort, bounty, bonus, saveMatch, saveAll, count:() => stored().length};
})();
