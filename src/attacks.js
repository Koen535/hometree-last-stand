// Plans each wave's assault: who comes, down which lane, in which surge and at what pace.
window.HometreeAttacks = (() => {
  "use strict";

  const lanes = window.HometreeGround.lanes, laneNames = ["upper", "middle", "lower"];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];

  // gait: speed multiplier on approach, and after reaching x = at.
  const styles = {
    line:{name:"Line advance", surges:4, gap:6, gait:{base:1, rush:1, at:0}},
    cavalry:{name:"Cavalry charge", surges:3, gap:7, gait:{base:.9, rush:1.55, at:1350}, mounted:true},
    banzai:{name:"Banzai charge", surges:5, gap:5, gait:{base:1.8, rush:1.8, at:0}, shout:true},
    bayonet:{name:"Bayonet charge", surges:2, gap:11, gait:{base:.85, rush:1.9, at:1250}, shout:true, dense:true},
    grenadier:{name:"Grenadier column", surges:3, gap:8, gait:{base:1, rush:1.35, at:850}, dense:true},
    great:{name:"Great infantry charge", surges:4, gap:5, gait:{base:1.65, rush:1.65, at:0}, shout:true},
    combined:{name:"Combined assault", surges:4, gap:7, gait:{base:1, rush:1.5, at:1000}},
    impi:{name:"Impi rush", surges:4, gap:6, gait:{base:1.25, rush:1.75, at:950}, shout:true},
    horns:{name:"Horns of the buffalo", surges:3, gap:7, gait:{base:1.2, rush:1.85, at:1150}, shout:true, front:4},
    shogitai:{name:"Shōgitai sword rush", surges:4, gap:5, gait:{base:1.6, rush:2.1, at:950}, shout:true, swords:true},
    // Fewer men, who dash up in loose order and fight it out with their rifles before they close.
    skirmish:{name:"Light infantry skirmish line", surges:3, gap:6, gait:{base:2.4, rush:2.4, at:0}, light:true}
  };
  // Where light infantry take their turn, clear of the great charges and the commanders.
  const LIGHT_WAVES = [3, 8, 13, 17];

  // How surge number i is shared between the three lanes. Every surge comes down all of them;
  // a front only says where the weight falls.
  const fronts = [
    {name:"along the whole line", weights:() => [1/3, 1/3, 1/3]},
    {name:"along the whole line, heaviest on the upper flank", weights:() => [.44, .31, .25]},
    {name:"along the whole line, heaviest on the lower flank", weights:() => [.25, .31, .44]},
    {name:"along the whole line, heaviest in the centre", weights:() => [.29, .42, .29]},
    {name:"in a pincer, heaviest on both flanks", weights:() => [.38, .24, .38]},
    {name:"along the whole line, the weight rolling from lane to lane", weights:(i, start) => [0, 1, 2].map(l => l === (start + i) % 3 ? .44 : .28)}
  ];

  function styleFor(wave) {
    if (wave % 6 === 0) return "great";
    if (wave % 6 === 1) return wave === 1 ? "line" : "combined";
    return ["cavalry", "banzai", "bayonet", "grenadier"][wave % 6 - 2];
  }

  // A historical battle opens with its own deck in order, then draws from it at random; every sixth wave is a charge.
  function deckStyle(wave, deck, previousKey, skirmishes) {
    if (wave % 6 === 0) return "great";
    const opening = deck[wave - 1 - Math.floor((wave - 1) / 6) - skirmishes];
    return opening || pick(deck.filter(key => key !== previousKey));
  }

  function plan(wave, previous, scenario) {
    const skirmishes = scenario.light ? LIGHT_WAVES.filter(w => w < wave).length : 0;
    const key = scenario.light && LIGHT_WAVES.includes(wave) ? "skirmish"
      : scenario.deck ? deckStyle(wave, scenario.deck, previous?.key, skirmishes) : styleFor(wave);
    // A mounted wave is smaller: each rider is faster and hits harder. Early waves come in numbers, later ones grow gently.
    // Over the first eight waves each battle is weighted to what its own arsenal can stop.
    const finalAssault = wave === 20 ? scenario.finalAssault : null;
    const weight = (1 + ((scenario.strength ?? 1) - 1) * Math.min(1, wave / 8)) * (finalAssault?.strength ?? 1);
    const style = styles[key], quota = Math.round((30 + 9 * wave + .45 * wave * wave) * weight * (style.mounted ? .65 : style.light ? .55 : 1));
    // The opening wave covers every lane; later ones never repeat the previous front.
    const front = style.front ?? (wave === 1 ? 0 : pick(fronts.map((_, i) => i).filter(i => i !== previous?.front)));
    const start = Math.floor(rand(0, 3)), roster = [];
    for (let surge = 0; surge < style.surges; surge++) {
      const size = Math.floor(quota * (surge + 1) / style.surges) - Math.floor(quota * surge / style.surges);
      const weights = fronts[front].weights(surge, start), sent = [0, 0, 0];
      for (let i = 0; i < size; i++) {
        // Deal each man to the lane furthest below its share, so all three arrive together.
        const owed = weights.map((w, l) => w * (i + 1) - sent[l] + Math.random() * .01), lane = owed.indexOf(Math.max(...owed));
        sent[lane]++;
        let type = "infantry", mounted = !!style.mounted;
        if (mounted) type = "cavalry";
        else if (key === "grenadier" && wave >= 3 && Math.random() < (finalAssault?.armoredChance ?? .3)) type = "armored";
        else if ((key === "line" || key === "combined") && wave >= 3 && Math.random() < (finalAssault?.armoredChance ?? .16)) type = "armored";
        if (scenario.cavalry && key === "combined" && lane !== 1 && Math.random() < .5) { type = "cavalry"; mounted = true; }
        else if (scenario.cavalry && key === "line" && wave >= 2 && Math.random() < .1) { type = "cavalry"; mounted = true; }
        // Sappers come on foot with shovels and grenades.
        if (type === "infantry" && wave >= 3 && Math.random() < .09) type = "sapper";
        // Every surge is led by standard bearers (healing), officers (rallying) and buglers (speed).
        if (style.light || style.swords) type = "infantry";
        else if (i % 35 === 4) type = "flag";
        else if (i % 35 === 14) type = "bugler";
        else if (i % 35 === 8 && wave >= 4) type = "officer";
        roster.push({surge, lane, type, mounted, light:!!style.light, swords:!!style.swords});
      }
    }
    // Wave 20 is the final assault, led by the historic general. Every other fifth wave a lesser commander comes.
    const champion = wave === 20;
    const boss = !champion && wave % 5 === 0;
    const middle = Math.floor(roster.length / 2);
    if (boss && !scenario.commandersPerWave) Object.assign(roster[scenario.fort ? 0 : middle], {type:"boss", mounted:false, light:false, swords:false});
    if (champion) Object.assign(roster[middle], {type:"champion", lane:scenario.commandersPerWave?1:front === 1 ? 0 : front === 2 ? 2 : 1, mounted:!!scenario.champion.mounted, light:false, swords:false});
    const commanders=scenario.commandersPerWave?.[wave] || 0;
    for (let i=0;i<commanders;i++) {
      const index=middle+i+(champion?1:0);
      Object.assign(roster[index], {type:"boss", lane:commanders===1?roster[index].lane:commanders===2?i*2:i,
        mounted:false, light:false, swords:false, commanderName:i?scenario.supportCommander:scenario.commander});
    }
    // Night comes with the time of day rather than by chance.
    const modifier = scenario.modifiers && wave >= 3 && Math.random() < .6 ? pick(scenario.modifiers.filter(m => m !== "night" && m !== previous?.modifier)) : null;
    // Snipers come up early to find their places; foredeck marksmen join later and in smaller numbers.
    let snipers = scenario.foredeckSnipers ? scenario.foredeckSnipers.filter(firstWave=>wave>=firstWave).length
      : scenario.ship ? 0 : (wave >= 3) + (wave >= 7) + (wave >= 12) + (wave >= 17) + (modifier === "marksmen" ? 2 : 0);
    const first = Math.floor(rand(0, 3));
    for (const man of roster) {
      if (!snipers) break;
      if (man.type === "infantry" || man.type === "cavalry") Object.assign(man, {type:"sniper", mounted:false, light:false, swords:false, lane:(first + snipers--) % 3});
    }
    if (scenario.mission) {
      for (let surge=0;surge<style.surges;surge++) {
        const warriors=roster.filter(man=>man.surge===surge&&man.type==="infantry");
        if (warriors.length) Object.assign(warriors[0],{firebrand:true,lane:0});
        for (let i=8;i<warriors.length;i+=9) warriors[i].type="armored";
      }
    }
    const share = [0, 1, 2].map(l => roster.filter(e => e.lane === l).length / roster.length);
    return {key, ...style, gap:style.gap+(finalAssault?.extraSurgeDelay ?? 0), name:scenario.names?.[key] || style.name, front, frontName:fronts[front].name, roster, share, boss, champion, modifier};
  }

  return {plan, lanes, laneNames};
})();
