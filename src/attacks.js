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
    horns:{name:"Horns of the buffalo", surges:3, gap:7, gait:{base:1.2, rush:1.85, at:1150}, shout:true, front:4}
  };

  // Which lanes surge number i strikes.
  const fronts = [
    {name:"along the whole line", lanes:() => [0, 1, 2]},
    {name:"on the upper flank", lanes:i => i % 3 === 2 ? [1] : [0]},
    {name:"on the lower flank", lanes:i => i % 3 === 2 ? [1] : [2]},
    {name:"through the centre", lanes:i => i % 3 === 2 ? [0, 2] : [1]},
    {name:"in a pincer on both flanks", lanes:() => [0, 2]},
    {name:"rolling from lane to lane", lanes:(i, start) => [(start + i) % 3]}
  ];

  function styleFor(wave) {
    if (wave % 6 === 0) return "great";
    if (wave % 6 === 1) return wave === 1 ? "line" : "combined";
    return ["cavalry", "banzai", "bayonet", "grenadier"][wave % 6 - 2];
  }

  // A historical battle opens with its own deck in order, then draws from it at random; every sixth wave is a charge.
  function deckStyle(wave, deck, previousKey) {
    if (wave % 6 === 0) return "great";
    const opening = deck[wave - 1 - Math.floor((wave - 1) / 6)];
    return opening || pick(deck.filter(key => key !== previousKey));
  }

  function plan(wave, previous, scenario) {
    const key = scenario.deck ? deckStyle(wave, scenario.deck, previous?.key) : styleFor(wave);
    // A mounted wave is smaller: each rider is faster and hits harder. Early waves come in numbers, later ones grow gently.
    // Over the first eight waves each battle is weighted to what its own arsenal can stop.
    const weight = 1 + ((scenario.strength ?? 1) - 1) * Math.min(1, wave / 8);
    const style = styles[key], quota = Math.round((22 + 6.5 * wave + .42 * wave * wave) * weight * (style.mounted ? .65 : 1));
    // The opening wave covers every lane; later ones never repeat the previous front.
    const front = style.front ?? (wave === 1 ? 0 : pick(fronts.map((_, i) => i).filter(i => i !== previous?.front)));
    const start = Math.floor(rand(0, 3)), roster = [];
    for (let surge = 0; surge < style.surges; surge++) {
      const size = Math.floor(quota * (surge + 1) / style.surges) - Math.floor(quota * surge / style.surges);
      const struck = fronts[front].lanes(surge, start);
      for (let i = 0; i < size; i++) {
        // A few stragglers wander into other lanes.
        const lane = Math.random() < .08 ? Math.floor(rand(0, 3)) : struck[i % struck.length];
        let type = "infantry", mounted = !!style.mounted;
        if (mounted) type = "cavalry";
        else if (key === "grenadier" && wave >= 3 && Math.random() < .3) type = "armored";
        else if ((key === "line" || key === "combined") && wave >= 3 && Math.random() < .16) type = "armored";
        if (scenario.cavalry && key === "combined" && lane !== 1 && Math.random() < .5) { type = "cavalry"; mounted = true; }
        else if (scenario.cavalry && key === "line" && wave >= 2 && Math.random() < .1) { type = "cavalry"; mounted = true; }
        // Sappers come on foot with shovels and grenades.
        if (type === "infantry" && wave >= 3 && Math.random() < .09) type = "sapper";
        // Every surge is led by standard bearers (healing), officers (rallying) and buglers (speed).
        if (i % 35 === 4) type = "flag";
        else if (i % 35 === 14) type = "bugler";
        else if (i % 35 === 8 && wave >= 4) type = "officer";
        roster.push({surge, lane, type, mounted});
      }
    }
    // Wave 20 is the final assault, led by the historic general. Every other fifth wave a lesser commander comes.
    const champion = wave === 20;
    const boss = !champion && wave % 5 === 0;
    const middle = Math.floor(roster.length / 2);
    if (boss) Object.assign(roster[middle], {type:"boss", mounted:false});
    if (champion) Object.assign(roster[middle], {type:"champion", lane:front === 1 ? 0 : front === 2 ? 2 : 1, mounted:!!scenario.champion.mounted});
    const modifier = scenario.modifiers && wave >= 3 && Math.random() < .6 ? pick(scenario.modifiers.filter(m => m !== previous?.modifier)) : null;
    const share = [0, 1, 2].map(l => roster.filter(e => e.lane === l).length / roster.length);
    return {key, ...style, name:scenario.names?.[key] || style.name, front, frontName:fronts[front].name, roster, share, boss, champion, modifier};
  }

  return {plan, lanes, laneNames};
})();
