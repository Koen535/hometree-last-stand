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
      dealt:{}, defenderRoles:{}, enemyClasses:{}, specialAttacks:{}, shots:{}, taken:{}, worksDamage:{}, fortDamage:{}, goldFromKills:0, goldBonus:0};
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
  function dealt(source, damage, killed, atGun, role, targetClass, special) {
    if (!wave) return;
    const hit = (bag,key) => {
      const entry = bag[key] ??= {damage:0, hits:0, kills:0, onGuns:0};
      entry.damage += damage; entry.hits++;
      if (killed) entry.kills++;
      if (atGun) entry.onGuns += damage;
      if (targetClass) {
        const target = (entry.targets ??= {})[targetClass] ??= {damage:0,hits:0,kills:0};
        target.damage += damage; target.hits++;
        if (killed) target.kills++;
      }
    };
    hit(wave.dealt,source);
    if (role) hit(wave.defenderRoles,role);
    if (targetClass) {
      const target=enemyClass(targetClass);
      target.damageTaken+=damage; target.hitsTaken++;
      if (killed) target.deaths++;
    }
    if (special) {
      const entry=specialEntry(special.name);
      hit(wave.specialAttacks,special.name);
      entry[special.assisted?"assistedDamage":"directDamage"]+=damage;
    }
  }
  function enemyClass(name) {
    return wave.enemyClasses[name] ??= {damage:0,kills:0,worksDamage:0,fortDamage:0,damageTaken:0,hitsTaken:0,deaths:0};
  }
  function specialEntry(name) {
    return wave.specialAttacks[name] ??= {uses:0,damage:0,directDamage:0,assistedDamage:0,hits:0,kills:0,onGuns:0};
  }
  function specialUsed(name,kind) {
    if (!wave) return;
    const entry=specialEntry(name);
    entry.uses++; entry.kind=kind;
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
      if (values.kind) entry.kind=values.kind;
      for (const [target,hit] of Object.entries(values.targets||{})) {
        const taken=(entry.targets??={})[target]??={damage:0,hits:0,kills:0};
        for (const field of ["damage","hits","kills"]) taken[field]+=hit[field]||0;
      }
    }
    for (const entry of Object.values(totals)) {
      for (const field of fields) entry[field]=round(entry[field]);
      for (const target of Object.values(entry.targets||{})) target.damage=round(target.damage);
    }
    return totals;
  }
  function damageBreakdown(bag,total,classes) {
    return Object.fromEntries(Object.entries(bag).map(([name,entry])=>[name,{
      ...entry,sharePct:share(entry.damage,total),
      ...(entry.uses!==undefined?{damagePerUse:entry.uses?round(entry.damage/entry.uses):null}:{}),
      targets:Object.fromEntries(Object.entries(entry.targets||{}).map(([target,hit])=>[target,{
        ...hit,sourceSharePct:share(hit.damage,entry.damage),classSharePct:share(hit.damage,classes[target]?.damageTaken||0)
      }]))
    }]));
  }
  function enemyBreakdown(classes,total) {
    const values=Object.values(classes), whole=field=>values.reduce((t,e)=>t+(e[field]||0),0);
    const dealt=whole("damage"), works=whole("worksDamage"), fort=whole("fortDamage");
    return Object.fromEntries(Object.entries(classes).map(([name,entry])=>[name,{
      ...entry,damageTakenSharePct:share(entry.damageTaken||0,total),damageDealtSharePct:share(entry.damage,dealt),
      worksDamageSharePct:share(entry.worksDamage,works),fortDamageSharePct:share(entry.fortDamage,fort)
    }]));
  }

  // Totals over the whole match, and one comparable line per wave.
  function summarise(m) {
    const total = sum(m.waves, w => Object.values(w.dealt).reduce((t, e) => t + e.damage, 0));
    const enemyClasses=classTotals(m.waves,"enemyClasses",["damage","kills","worksDamage","fortDamage","damageTaken","hitsTaken","deaths"]);
    const defenderRoles=damageBreakdown(classTotals(m.waves,"defenderRoles",["damage","hits","kills","onGuns"]),total,enemyClasses);
    const specialAttacks=damageBreakdown(classTotals(m.waves,"specialAttacks",["uses","damage","directDamage","assistedDamage","hits","kills","onGuns"]),total,enemyClasses);
    const sourceDamage=damageBreakdown(classTotals(m.waves,"dealt",["damage","hits","kills","onGuns"]),total,enemyClasses);
    const sources = [...new Set(m.waves.flatMap(w => [...Object.keys(w.dealt), ...Object.keys(w.shots), ...Object.keys(w.guns || {})]))];
    const units = sources.map(name => {
      const damage = sum(m.waves, w => w.dealt[name]?.damage || 0);
      const shots = sum(m.waves, w => w.shots[name] || 0);
      // Seconds in battle summed over every gun of this pattern that was mounted.
      const gunSeconds = sum(m.waves, w => ((w.guns?.[name] || 0) + (w.end?.guns?.[name] || 0)) / 2 * w.seconds);
      const gold = sum(m.waves, w => w.spent[name] || 0) + (prep?.spent[name] || 0);
      return {name, damage:Math.round(damage), sharePct:share(damage, total), kills:sum(m.waves, w => w.dealt[name]?.kills || 0),
        shots, damagePerShot:shots ? round(damage / shots) : null, gunSeconds:Math.round(gunSeconds),
        damagePerGunSecond:gunSeconds ? round(damage / gunSeconds) : null, goldSpent:gold, damagePerGold:gold ? round(damage / gold) : null,
        targets:sourceDamage[name]?.targets||{}};
    }).sort((a, b) => b.damage - a.damage);
    const waves = m.waves.map(w => {
      const done = Object.entries(w.dealt), whole = done.reduce((t, [, e]) => t + e.damage, 0);
      return {wave:w.wave, attack:w.attack, result:w.result, seconds:w.seconds, enemies:w.enemies.count, enemyHp:w.enemies.hp,
        damageSharePct:Object.fromEntries(done.sort((a, b) => b[1].damage - a[1].damage).map(([name, e]) => [name, share(e.damage, whole)])),
        damageDealt:Math.round(whole), damageTaken:Math.round(Object.values(w.taken).reduce((t, e) => t + e.damage, 0)),
        goldEarned:w.goldFromKills + w.goldBonus, goldSpent:Object.values(w.spent).reduce((t, gold) => t + gold, 0),
        menStart:w.men, menLost:w.men + w.recruited - w.end.men, menEnd:w.end.men,
        fortStart:w.fort, fortEnd:w.end.fort, advancePct:w.advancePct, crossedWire:w.crossedWire, reachedLine:w.reachedLine,
        enemyClasses:enemyBreakdown(w.enemyClasses||{},whole),
        defenderRoles:damageBreakdown(w.defenderRoles||{},whole,w.enemyClasses||{}),
        specialAttacks:damageBreakdown(w.specialAttacks||{},whole,w.enemyClasses||{}),
        damageBySource:damageBreakdown(w.dealt,whole,w.enemyClasses||{})};
    });
    const {waves:detail, ...header} = m;
    const enemyFire = {};
    for (const w of detail) for (const [name, e] of Object.entries(w.taken)) {
      const entry = enemyFire[name] ??= {damage:0, kills:0};
      entry.damage += Math.round(e.damage); entry.kills += e.kills;
    }
    return {...header, summary:{damageTotal:Math.round(total), units, enemyFire,
      enemyClasses:enemyBreakdown(enemyClasses,total), defenderRoles, specialAttacks, waves}, detail};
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

  return {begin, waveStart, waveEnd, finish, spent, recruited, tick, spawned, advance, passed, shot, dealt, taken, specialUsed,
    works, fort, bounty, bonus, saveMatch, saveAll, count:() => stored().length};
})();
