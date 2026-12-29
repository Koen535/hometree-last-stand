(() => {
  "use strict";

  const W = 1800, H = 700, TREE = 385;
  const {armies, cycle, drawSoldier, drawFallenHorse, horseFalls, drawFlag, healthBarHeight} = window.HometreeUniforms;
  const reactions = window.HometreeReactions;
  const artillery = window.HometreeArtillery;
  const maps = window.HometreeMaps;
  const walls = window.HometreeWalls;
  const works = window.HometreeWorks;
  const {list:scenarios, modifiers, get:getScenario} = window.HometreeScenarios;
  const {plan:planAttack, lanes:LANES, laneNames} = window.HometreeAttacks;
  // Order in which the files of a company fill, from the centre outwards.
  const FILES = [5,6,4,7,3,8,2,9,1,10,0,11];
  const STEP_UP = .4, SPECIAL_COOLDOWN = 45;
  // The "+" behind each company, and the one ahead of its works.
  const RECRUIT_SPOTS = LANES.map(y => ({x:496, y:y-8}));
  const WORKS_SPOTS = LANES.map(y => ({x:778, y:y-8}));
  // Attackers between these are tangled in a company's obstacle belt.
  const BELT_FROM = 675, BELT_TO = 760;
  const RECRUIT_COST = 45, REPLACE_COST = 40;
  const SHELL_SPEED = 800;
  // How each kind of enemy piece behaves. A salvo is `rounds` shots `gap` apart; it rests between salvos.
  const PIECES = {
    field:{hp:1, speed:70, stop:[1280,1480], salvos:3, rounds:2, gap:.8, rest:8, gold:40, size:1},
    mg:{hp:.7, speed:80, stop:[1150,1380], salvos:5, rounds:14, gap:.1, rest:6, gold:40, size:1},
    rocket:{hp:.8, speed:70, stop:[1180,1400], salvos:4, rounds:4, gap:.35, rest:8, gold:40, size:1.1},
    mortar:{hp:.8, speed:60, stop:[1220,1450], salvos:4, rounds:1, gap:0, rest:6, gold:45, size:1.15},
    heavy:{hp:2, speed:50, stop:[1420,1540], salvos:3, rounds:1, gap:0, rest:11, gold:90, size:1.5}
  };
  // What a bursting projectile does to men, breastworks and barricades.
  const BURSTS = {
    field:{radius:52, men:9, lethal:2, core:34, kill:130, wound:35, works:100, obstacle:110, blast:34},
    rocket:{radius:46, men:6, lethal:1, core:34, kill:130, wound:35, works:50, obstacle:60, blast:28},
    mortar:{radius:50, men:8, lethal:2, core:34, kill:130, wound:35, works:80, obstacle:90, blast:38, plunging:true},
    heavy:{radius:90, men:14, lethal:4, core:55, kill:220, wound:45, works:350, obstacle:350, blast:85, plunging:true}
  };
  // The drum band stands right behind the centre company. Larger bands fill more of these places.
  const BAND_PLACES = [["officer",582,548],["flag",556,532],["drummer",558,566],["drummer",546,510],["bugler",546,588],["drummer",522,522],["bugler",522,576]];
  const BAND_SIZE = [0,3,5,7], BAND_HP = {officer:130, flag:110, drummer:90, bugler:90};
  // On top of each scenario's own gold, so the first wave meets a gun and a firm line.
  const WAR_CHEST = 250, STARTING_MEN = 2;
  // Attackers grow tougher every wave, and faster towards the end of the campaign.
  const HP_GROWTH = .05, HP_SURGE = .006;
  // The opening waves are green troops: weaker, and hitting softer, until wave six.
  const greenness = wave => Math.min(1, .6+.08*(wave-1));
  // Each man is worth less as the armies swell, so the treasury never runs away.
  const BOUNTY_FADE = .09;
  // Places from which attackers can strike the wall: two deep along its whole length.
  const SLOT_ROWS = 10, SLOT_COLUMNS = 2;
  const slotY = slot => 464+Math.floor(slot/SLOT_COLUMNS)*20+(slot%SLOT_COLUMNS)*7;
  // The scenario's general arrives in this wave; beating it wins the battle.
  const FINAL_WAVE = 20, COUNTDOWN = 10, BOUNTY_BONUS = {veterans:1.3, march:1.25};
  const bandRanks = [
    {name:"Drummer", cost:150, volume:.3},
    {name:"Drums and bugles", cost:200, volume:.45},
    {name:"Regimental band", cost:300, volume:.6}
  ];
  const defences = {
    wire:{name:"Barbed wire", cost:80, width:42, hp:300},
    barricade:{name:"Barricade", cost:120, width:32, hp:650}
  };
  const stats = {
    infantry:{hp:75,speed:38,damage:2,gold:6},
    armored:{hp:145,speed:27,damage:4,gold:12},
    cavalry:{hp:92,speed:68,damage:3,gold:9},
    flag:{hp:100,speed:38,damage:2,gold:11},
    bugler:{hp:90,speed:38,damage:2,gold:10},
    gun:{hp:240,speed:48,damage:0,gold:40},
    boss:{hp:1500,speed:30,damage:10,gold:90},
    champion:{hp:9000,speed:16,damage:14,gold:500}
  };
  const $ = id => document.getElementById(id);
  const canvas = $("battlefield"), ctx = canvas.getContext("2d");
  let testMode = new URLSearchParams(location.search).get("test") === "1";
  let scenario = scenarios[0], weapons = scenario.arms, landscape = maps.background(scenario), paused = false;
  const rand = (a,b) => a + Math.random() * (b-a);
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const reloadText = w => w.reload < .09 ? "0.085" : w.reload.toFixed(2);
  const audio = window.HometreeAudio;
  const chants = window.HometreeChants;
  // The field officer stands behind the companies, clear of the recruiting markers and the band.
  const newOfficer = () => ({kind:"officer", x:584, y:466, hp:160, maxHp:160, melee:rand(0,1), seed:3});
  const CHANT_TIME = 3;
  const enemyArmy = () => scenario.enemy || cycle[(state.wave-1)%cycle.length];
  // Mixed armies (Peking) give each man his own uniform.
  const armyOf = e => e.crew ? e.crew : e.type==="champion" ? scenario.champion.key : scenario.enemies?.[e.id%scenario.enemies.length] || enemyArmy();
  const defenderOf = s => scenario.defenders?.[Math.floor(s.seed*7)%scenario.defenders.length] || scenario.defender;
  const spotName = () => scenario.spot.toLowerCase();
  const aSpot = () => `${/^[AEIOU]/.test(scenario.spot)?"AN":"A"} ${scenario.spot}`;
  let state, last = 0, popup = null, menuTimer, restTimer;
  const branchMenu = $("branch-menu");
  // Must match the media queries for the phone layout in style.css.
  const phone = matchMedia("(max-height:500px) and (pointer:coarse)");
  const upright = matchMedia("(orientation:portrait) and (max-width:600px) and (pointer:coarse)");
  const ui = {gold:$("gold"), health:$("health"), bar:$("health-bar"), wave:$("wave"), army:$("army"), type:$("wave-type"), phase:$("phase"), message:$("message"), count:$("battle-count"), hint:$("canvas-hint"), special:$("special")};
  // Phones show less of the field, so men and guns are drawn larger and the enemy enters at the screen's edge.
  const figureSize = () => phone.matches ? 1.55 : 1, gunSize = () => phone.matches ? 1.4 : 1;
  const fieldEdge = () => phone.matches ? Number(canvas.dataset.edge)||1200 : W;
  const modifierOf = plan => plan.modifier && {...modifiers[plan.modifier], ...scenario.modifierText?.[plan.modifier]};

  const newCover = levels => levels.map(level=>works.levels[level].hp);
  function reset() {
    if (state) { silenceBugle(); silenceChant(); }
    state = {
      gold:testMode?10000:scenario.gold+WAR_CHEST, health:100, wave:1, phase:"prep", defeated:0,
      waveDefeated:0, spawned:0, quota:0, spawnClock:0, time:0,
      branches:scenario.spots.map(([x,y]) => ({x,y,weapon:null,reload:0,since:99})), plan:planAttack(1,null,scenario),
      soldiers:[], enemies:[], projectiles:[], effects:[], fx:reactions.create(), obstacles:[],
      incoming:[], tracers:[], barrage:[], hazard:4, special:0, rapid:0, works:[0,0,0], cover:newCover([0,0,0]),
      built:0, destroyed:0, band:{level:0, tune:"march", men:[]}, hover:null, ghost:null,
      aim:{x:1200,y:500,active:false}, shake:0, sound:state?state.sound:true, volley:0, cryClock:0, callClock:5,
      countdown:0, won:false, bugles:[], officer:newOfficer(), chant:null, chants:0, chantClock:0
    };
    if (!testMode) for (let lane=0;lane<3;lane++) for (let i=0;i<STARTING_MEN;i++) enlist(lane);
    $("defeat-overlay").classList.add("hidden");
    $("victory-overlay").classList.add("hidden");
    closePopup();
    updateSound();
    updateMusic();
    $("hold-name").textContent = scenario.hold.toUpperCase();
    $("location").textContent = `${scenario.place.toUpperCase()}  /  ${scenario.year.toUpperCase()}  /  ${testMode?"FIELD TEST":"CAMPAIGN"}`;
    $("fallen-text").textContent = scenario.fallen;
    canvas.setAttribute("aria-label",`${scenario.title} battlefield. Press 1, 2 or 3 to recruit to a lane. Hover or tap a gun position to choose a weapon, open ground to build defences, and point at enemies to fire.`);
    message(scoutReport());
    sync();
  }
  function load(id, test) {
    scenario=getScenario(id); weapons=scenario.arms; landscape=maps.background(scenario); testMode=test;
    reset();
  }
  function scoutReport() {
    const modifier=modifierOf(state.plan);
    return `Scouts report: ${state.plan.name.toLowerCase()} ${state.plan.frontName}.${gunCount()?` Enemy artillery: ${battery().map(kind=>enemyPark()[kind].name).join(", ")}.`:""}${state.plan.boss?` The ${scenario.commander} leads it!`:""}${state.plan.champion?` ${scenario.champion.name} takes the field in person!`:""}${modifier?` ${modifier.name}: ${modifier.note}`:""}`;
  }
  function updateSpecial() {
    const wait=Math.ceil(state.special), ready=state.phase==="battle"&&wait<=0;
    ui.special.disabled=!ready;
    // A phone has a small round button for the thumb; wider screens name the order.
    ui.special.textContent=phone.matches ? (wait>0?`WAIT\n${wait}s`:"SPECIAL\nATTACK") : `✦ ${scenario.special.name.toUpperCase()}${wait>0?` · ${wait}s`:" · SPACE"}`;
    ui.special.classList.toggle("hidden",state.phase!=="battle");
  }
  function message(text) {
    ui.message.textContent = text;
  }
  function sync() {
    ui.gold.textContent = Math.floor(state.gold).toLocaleString();
    ui.health.textContent = Math.max(0,Math.ceil(state.health));
    ui.bar.style.width = `${Math.max(0,state.health)}%`;
    ui.wave.textContent = String(state.wave).padStart(2,"0");
    $("wave-goal").textContent = state.wave<=FINAL_WAVE&&!state.won ? `/${FINAL_WAVE}` : "";
    const army = armies[enemyArmy()];
    ui.army.textContent = army.name === "Zulu" ? "ZULU IMPI" : army.name.toUpperCase();
    const flag = $("army-flag");
    flag.setAttribute("aria-label", `${army.name} flag`);
    flag.classList.toggle("hidden", !army.flag);
    flag.getContext("2d").clearRect(0,0,flag.width,flag.height);
    drawFlag(flag.getContext("2d"), enemyArmy(), 0, 4, flag.width, flag.height-8, 0);
    const modifier = modifierOf(state.plan);
    ui.type.textContent = `/ ${state.plan.name.toUpperCase()}${modifier?` · ${modifier.name.toUpperCase()}`:""}`;
    ui.phase.textContent = state.phase === "prep" ? "PREPARATION" : state.phase === "battle" ? "BATTLE IN PROGRESS" : "THE LAST STAND";
    ui.count.textContent = state.phase === "battle" ? `${state.spawned} / ${state.quota} ARRIVED  ·  ${state.enemies.length} REMAIN` : "THE FIELD IS QUIET";
    updateSpecial();
    ui.hint.textContent = state.phase === "battle" ? `POINT TO AIM · + OR 1-3 RECRUITS · CLICK OPEN GROUND FOR DEFENCES` : `+ RECRUITS BEHIND, IMPROVES WORKS AHEAD · HOVER ${aSpot()} FOR GUNS, OPEN GROUND FOR DEFENCES, THE BAND SPOT FOR MUSIC`;
    syncStart();
    if (popup) renderPopup();
  }
  function syncStart() {
    $("start-wave").disabled = state.phase !== "prep";
    $("start-wave").querySelector("span").textContent = state.phase === "battle" ? "WAVE UNDERWAY" : state.countdown>0 ? `NEXT WAVE IN ${Math.ceil(state.countdown)}` : "BEGIN WAVE";
  }
  function sound(name,options) { if (state.sound) return audio.play(name,options); }
  function updateMusic() {
    const tune=scenario.tunes[state.band.tune];
    const playing=hasMusicians()&&tune&&state.sound&&!paused&&state.phase!=="defeat";
    audio.music(playing?`assets/music/${tune.file}.mp3`:null, playing?bandRanks[state.band.level-1].volume:0);
  }
  // Drums and beaten shields from the far side of the valley. A bugle or war horn only
  // sounds when there is a man on the field to blow it, and dies with him.
  function enemyCall(bugler) {
    const army=armies[enemyArmy()];
    const blower=bugler||state.enemies.find(e=>e.type==="bugler"&&e.hp>0&&e.x<W);
    const horn=army.zulu?"horn":army.plains||army.hat==="turban"?null:"bugle";
    const options={x:blower?blower.x:W, gain:state.phase==="battle"?1:.5};
    if (blower&&horn&&(bugler||Math.random()<.6)) {
      const stop=sound(horn,options);
      if (stop) state.bugles.push({from:blower, stop});
    } else sound(army.zulu?"shields":"drum",options);
    state.callClock=state.phase==="battle"?rand(7,12):rand(16,26);
  }
  // Cuts off every call a man is still blowing, or all of them.
  function silenceBugle(from) {
    state.bugles=state.bugles.filter(call=>{
      if (from&&call.from!==from) return true;
      call.stop(); return false;
    });
  }
  // Marching, galloping and shouting follow how many attackers are on the field.
  function updateAmbience(dt) {
    let foot=0, horse=0, total=0, cryX=0;
    if (state.phase==="battle") for (const e of state.enemies) {
      if (e.x>W+60) continue;
      total++; cryX+=e.x;
      if (e.moving) e.mounted ? horse++ : foot++;
    }
    const charging=state.phase==="battle"&&!!state.plan.shout;
    const level=(count,full)=>count?Math.min(1,.3+.7*count/full):0;
    audio.ambience({march:level(foot,50),gallop:level(horse,18),crowd:level(total,90)*(charging?1:.7)},charging?1.45:1.1);
    state.cryClock-=dt;
    if (total>8 && state.cryClock<=0) { sound("charge",{x:cryX/total}); state.cryClock=charging?rand(4,6):rand(9,14); }
    state.callClock-=dt;
    if (state.phase!=="defeat" && state.callClock<=0) enemyCall();
  }
  function updateSound() { $("sound").innerHTML = state.sound ? "♫ <span>SOUND ON</span>" : "♪ <span>SOUND OFF</span>"; }
  function spend(amount) {
    if (state.gold < amount) { message("Not enough gold. Earn more by defeating attackers."); return false; }
    state.gold -= amount; return true;
  }
  function build(index, choice) {
    const w=weapons[choice], branch=state.branches[index];
    if (!testMode && state.wave<w.wave) { message(`${w.name} unlocks at wave ${w.wave}.`); return; }
    if (branch.weapon===choice) { message(`${w.name} is already in this ${spotName()}.`); return; }
    if (!spend(w.price)) return;
    branch.weapon=choice; branch.reload=0; branch.since=99;
    message(`${w.name} ready in ${spotName()} ${index+1}. Stand tall.`);
    sound("build"); sync();
  }
  function recruit(lane) {
    if (state.phase==="defeat") return;
    if (state.soldiers.filter(s=>s.lane===lane).length>=24) { message(`The ${laneNames[lane]} company is at full strength.`); return; }
    if (!spend(RECRUIT_COST)) return;
    enlist(lane);
    message(`A man with a ${scenario.rifle.name} joins the ${laneNames[lane]} company. ${state.soldiers.length} ${state.soldiers.length===1?"brave soul":"brave souls"} enlisted.`);
    sound("recruit"); sync();
  }
  // The first free place: each file gets a kneeling man, then one standing behind him.
  function enlist(lane) {
    const company=state.soldiers.filter(s=>s.lane===lane);
    let file, row;
    for (let i=0;i<24;i++) {
      file=FILES[i>>1]; row=i%2;
      if (!company.some(s=>s.file===file&&s.row===row)) break;
    }
    state.soldiers.push({lane, file, row, hp:90, maxHp:90, reload:rand(.3,1.8), melee:rand(0,1), since:99, advance:0, seed:Math.random()*10});
  }
  const isGround = p => p.x>=walls.at(p.y)+75 && p.x<=W-20 && p.y>=455 && p.y<=650;
  const overlaps = (x,y,width) => state.obstacles.some(o=>Math.abs(o.x-x)<o.width+width && Math.abs(o.y-y)<45);
  function place(x,y,type) {
    const d=defences[type];
    if (!isGround({x,y})) { message("Place defenses on open ground in front of the works."); return false; }
    if (overlaps(x,y,d.width)) { message("Those defenses overlap. Choose another patch of ground."); return false; }
    if (!spend(d.cost)) return false;
    state.obstacles.push({x,y,width:d.width,hp:d.hp,maxHp:d.hp,type});
    state.built++; sound("build"); message(`${d.name} placed. The line holds a little stronger.`); sync();
    return true;
  }
  function hireBand() {
    const rank=bandRanks[state.band.level];
    if (!rank || !spend(rank.cost)) return;
    const before=BAND_SIZE[state.band.level++];
    for (let place=before; place<BAND_SIZE[state.band.level]; place++) musterBandsman(place);
    if (state.band.tune==="rest") state.band.tune="march";
    message(`${rank.name} mustered behind the line. ${scenario.tunes[state.band.tune].title} rings out!`);
    sound("recruit"); updateMusic(); sync();
  }
  function musterBandsman(place) {
    const [kind,x,y]=BAND_PLACES[place];
    state.band.men.push({place, kind, x, y, hp:BAND_HP[kind], maxHp:BAND_HP[kind], melee:rand(0,1), seed:place});
  }
  const bandAlive = kind => state.band.men.some(m=>m.kind===kind&&m.hp>0);
  const hasMusicians = () => bandAlive("drummer")||bandAlive("bugler");
  const fallenPlaces = () => Array.from({length:BAND_SIZE[state.band.level]},(_,place)=>place).filter(place=>!state.band.men.some(m=>m.place===place));
  function replaceBandsmen() {
    const places=fallenPlaces();
    if (state.phase==="defeat" || !places.length || !spend(places.length*REPLACE_COST)) return;
    places.forEach(musterBandsman);
    message("Fresh men take up the colours and drums.");
    sound("recruit"); updateMusic(); sync();
  }
  // The officer makes the men hit harder; the flag steadies them so they take less harm.
  const firepower = () => bandAlive("officer")?1.2:1;
  const harm = () => bandAlive("flag")?.8:1;
  const staff = () => state.officer ? [...state.band.men, state.officer] : state.band.men;
  const defendersOnField = () => [...state.soldiers, ...staff()];
  // The field officer does the shouting; the band's officer takes over if he falls.
  const speaker = () => state.officer || state.band.men.find(m=>m.kind==="officer"&&m.hp>0);
  function chant() {
    const who=speaker();
    if (!who) return;
    const {officer,lines}=chants.get(scenario.id), line=lines[state.chants++%lines.length];
    state.chant={who, line, officer, life:CHANT_TIME};
    state.chantClock=rand(8,13);
    if (state.sound) chants.say(line);
  }
  function silenceChant() { state.chant=null; chants.hush(); }
  const positionOf = d => d.kind ? d : soldierPosition(d);
  function chooseTune(key) {
    state.band.tune=key;
    message(key==="rest"?"The band rests. No bonus while silent.":`The band strikes up ${scenario.tunes[key].title}.`);
    updateMusic(); sync();
  }
  function startWave() {
    if (state.phase!=="prep") return;
    state.phase="battle"; state.countdown=0; state.quota=state.plan.roster.length; state.spawned=0; state.waveDefeated=0; state.spawnClock=0;
    const adjective=armies[enemyArmy()].name, attack=state.plan.name.toLowerCase();
    message(`${attack.startsWith(adjective.toLowerCase())?"":`${adjective} `}${attack} ${state.plan.frontName}! Point into the field to fire!`.replace(/^./,c=>c.toUpperCase()));
    state.cryClock=.8; state.special=0; state.hazard=4; rollInGuns(); enemyCall();
    // A fresh officer steps up for each wave.
    state.officer??=newOfficer(); state.chantClock=1.2; sync();
  }
  const enemyPark = () => artillery.park(enemyArmy(), scenario.id);
  // Chosen once per wave plan, so the scouts report what really turns up.
  const battery = () => state.plan.battery ??= artillery.battery(gunCount(), state.wave, enemyPark(), state.wave===FINAL_WAVE);
  // Batteries grow with the campaign. The Zulu and the Plains nations had none.
  function gunCount() {
    if (!enemyPark().field) return 0;
    const {wave, plan}=state;
    const battery=wave<5 ? 0 : wave<9 ? 1 : wave<14 ? 2 : 3;
    return Math.min(4, battery+(plan.modifier==="bombardment"||wave===FINAL_WAVE ? 1 : 0));
  }
  function rollInGuns() {
    const first=Math.floor(Math.random()*3), park=enemyPark();
    battery().forEach((kind,i)=>{
      const lane=(first+i)%3, spec=park[kind], role=PIECES[kind];
      addEnemy(90000+state.wave*10+i,"gun",lane,false,fieldEdge()+50+i*70,LANES[lane]+(i>2?-28:0)+rand(-10,10));
      const gun=state.enemies.at(-1), hp=gun.hp*role.hp;
      Object.assign(gun,{kind, spec, crew:spec.crew||enemyArmy(), hp, maxHp:hp, stop:phone.matches?fieldEdge()-rand(150,260):rand(...role.stop), reload:(kind==="heavy"?4:1.5)+i*1.3, salvos:role.salvos, rounds:0, since:99, armor:.8, speed:role.speed});
    });
  }
  function updateGun(e,dt) {
    e.since+=dt; e.hit=Math.max(0,e.hit-dt); e.moving=false;
    if (!e.salvos&&!e.rounds&&e.since>2) { // out of ammunition: limber up and go
      e.x+=e.speed*1.5*dt; e.moving=true;
      if (e.x>W+60) { e.gone=true; e.hp=0; }
      return;
    }
    if (e.x>e.stop) { e.x=Math.max(e.stop,e.x-e.speed*dt); e.moving=true; return; }
    e.reload-=dt;
    if (e.reload>0) return;
    const role=PIECES[e.kind];
    if (!e.rounds) { e.rounds=role.rounds; e.salvos--; e.target=gunTarget(); }
    if (e.kind==="mg") fireBurst(e); else fireGun(e);
    e.rounds--; e.reload=e.rounds?role.gap:role.rest;
  }
  const muzzleOf = e => {
    const offset=artillery.muzzle(e.spec.art,-.04), size=PIECES[e.kind].size*gunSize();
    return {x:e.x-offset.x*size, y:e.y, z:-offset.y*size};
  };
  // One bullet of a burst that walks across the chosen part of the line.
  function fireBurst(e) {
    const from=muzzleOf(e), step=e.rounds-PIECES.mg.rounds/2;
    let x=e.target.x+rand(-18,18), y=e.target.y+step*4+rand(-6,6);
    const block=state.obstacles.find(o=>o.type==="barricade"&&o.hp>0&&o.x<from.x&&o.x>x&&Math.abs(o.y-y)<24);
    const man=!block&&defendersOnField().find(d=>d.hp>0&&distance(positionOf(d),{x,y})<20);
    if (block) { x=block.x; y=block.y; block.hp-=4; if (block.hp<=0) state.destroyed++; }
    if (man && Math.random()<.6) {
      const at=positionOf(man);
      man.hp-=30*harm()*shelter(man); man.cause="bullet"; x=at.x; y=at.y;
      reactions.spray(state.fx,at.x,at.y,27,-1,4);
      if (Math.random()<.2) sound("pain",{x:at.x});
    } else reactions.impact(state.fx,x,y,1,-1);
    if (e.target.works) state.health=Math.max(0,state.health-.15*soft());
    state.tracers.push({x1:from.x, y1:from.y-from.z, x2:x, y2:y-(man||block?22:0), life:.07});
    e.since=0;
    if (e.rounds%2===0) sound("machinegun",{x:e.x, rate:.9, gain:.7});
  }
  // The salvo is laid on some part of the firing line, or on the works if no one holds it.
  function gunTarget() {
    const men=defendersOnField();
    if (!men.length) { const y=rand(470,640); return {x:walls.at(y)+10, y, works:true}; }
    const at=positionOf(men[Math.floor(Math.random()*men.length)]);
    return {x:at.x, y:at.y};
  }
  // x and y are the shot's track on the ground, z its height. Field guns fire flat; mortars and heavy guns lob.
  function fireGun(e) {
    const {kind}=e, from=muzzleOf(e), wild=kind==="rocket"?[60,20]:kind==="heavy"?[34,14]:[26,12];
    const to={x:e.target.x+scatter()*wild[0], y:e.target.y+scatter()*wild[1]};
    const arc=kind==="mortar"?230:kind==="heavy"?330:kind==="rocket"?60:12;
    const flight=kind==="mortar"?1.9:kind==="heavy"?2.8:Math.max(.2,distance(from,to)/(kind==="rocket"?560:SHELL_SPEED));
    state.incoming.push({kind, from, to, arc, x:from.x, y:from.y, z:from.z, works:e.target.works, t:flight, flight});
    e.since=0;
    const loud=kind==="heavy";
    reactions.smoke(state.fx,from.x,from.y-from.z,Math.PI,loud?1.8:.8);
    if (loud) state.shake=Math.max(state.shake,3);
    sound(kind==="mortar"?"bombard":"fieldgun",{x:e.x, rate:loud?.65:kind==="rocket"?1.7:1.25, gain:loud?1:.7});
  }
  // Moves a shell along its flight; a barricade standing in the way stops it.
  function flyShell(shell,dt) {
    const {from,to}=shell, before=shell.x;
    shell.t-=dt;
    const p=clamp(1-shell.t/shell.flight,0,1);
    shell.x=from.x+(to.x-from.x)*p; shell.y=from.y+(to.y-from.y)*p; shell.z=from.z*(1-p)+10*p+Math.sin(p*Math.PI)*shell.arc;
    if (shell.kind==="rocket" && Math.random()<.5) reactions.smoke(state.fx,shell.x,shell.y-shell.z,0,.12);
    const block=!BURSTS[shell.kind].plunging&&state.obstacles.find(o=>o.type==="barricade"&&o.hp>0&&before>o.x&&shell.x<=o.x&&Math.abs(o.y-shell.y)<24);
    if (block) { shell.x=block.x; shell.y=block.y; shell.works=false; shell.t=0; }
    if (shell.t<=0) shellBurst(shell);
  }
  // Only men standing behind an intact breastwork benefit from it.
  const behindWorks = d => !d.kind && !d.sortie && state.cover[d.lane]>0 ? works.levels[state.works[d.lane]] : null;
  const shelter = d => behindWorks(d)?.shelter ?? 1;
  function buildWorks(lane) {
    const next=works.upgrade(scenario.id,state.works[lane]);
    if (!next || !spend(next.cost)) return;
    state.works[lane]++; state.cover[lane]=works.levels[state.works[lane]].hp; state.built++;
    message(`${next.name} raised before the ${laneNames[lane]} company.`);
    sound("build"); sync();
  }
  // The belt slows whoever is crossing it, and wounds all but the generals.
  function entangle(e,dt) {
    const lane=LANES.findIndex(y=>Math.abs(e.y-y)<33);
    if (lane<0 || state.works[lane]<2 || e.x<BELT_FROM || e.x>BELT_TO) return 1;
    const belt=works.belt(scenario.id);
    if (e.type==="boss"||e.type==="champion") return (1+belt.slow)/2;
    e.snag=(e.snag??.5)-dt;
    if (e.snag<=0) { e.snag+=.5; damageEnemy(e,belt.hurt*.5*(e.mounted?belt.horse:1),"melee"); }
    return belt.slow;
  }
  // A shell kills the few men closest to where it bursts and wounds some more. A parapet helps less against plunging fire.
  function shellBurst(shell) {
    const burst=BURSTS[shell.kind], heavy=shell.kind==="heavy";
    const near=defendersOnField().map(d=>({d, gap:distance(positionOf(d),shell)})).filter(n=>n.d.hp>0&&n.gap<burst.radius).sort((a,b)=>a.gap-b.gap).slice(0,burst.men);
    near.forEach(({d,gap},i)=>{
      const cover=burst.plunging?(1+shelter(d))/2:shelter(d);
      d.hp-=(i<burst.lethal&&gap<burst.core?burst.kill:burst.wound)*harm()*cover; d.cause="blast"; d.blastX=shell.x; d.lean=positionOf(d).x<shell.x?-.6:.6;
    });
    if (shell.x>570&&shell.x<725) LANES.forEach((y,lane)=>{ if (Math.abs(shell.y-y)<(heavy?60:36)) state.cover[lane]=Math.max(0,state.cover[lane]-burst.works); });
    for (const o of state.obstacles) if (distance(o,shell)<o.width+(heavy?50:16)) { const stood=o.hp>0; o.hp-=burst.obstacle; if (stood&&o.hp<=0) state.destroyed++; }
    if (shell.works) state.health=Math.max(0,state.health-soft()*(heavy?3:1));
    reactions.blast(state.fx,shell.x,shell.y,burst.blast,true); state.shake=Math.max(state.shake,heavy?11:4); sound("explosion",{x:shell.x, rate:heavy?.7:1.25, gain:heavy?1:.7});
  }
  const soft = () => greenness(state.wave);
  function addEnemy(id,type,lane,mounted,x,y) {
    const modifier=state.plan.modifier, past=state.wave-1, growth=1+HP_GROWTH*past+HP_SURGE*past*past;
    const base=stats[type];
    const hp=(type==="champion"?scenario.champion.hp:type==="boss"?base.hp+150*state.wave:base.hp*growth*greenness(state.wave))*(modifier==="veterans"?1.2:1);
    // Mounted officers keep pace with the horsemen around them; the general takes his time.
    const pace=type==="champion"?base.speed:mounted?stats.cavalry.speed:base.speed;
    state.enemies.push({id,x,y,lane,type,mounted,hp,maxHp:hp,
      speed:(pace+(type==="champion"?0:Math.min(20,1.3*state.wave)))*rand(.92,1.08)*(modifier==="march"?1.2:1)*(phone.matches?.7:1),charging:false,
      attack:rand(.2,1.5),heal:rand(0,1), muster:6, hit:0, seed:rand(0,10), armor:type==="champion"?.8:type==="armored"?.6:1, volleyHits:new Set()});
  }
  function spawnEnemy() {
    const {type,lane,mounted}=state.plan.roster[state.spawned];
    addEnemy(state.spawned,type,lane,type==="champion"?scenario.champion.mounted:mounted,fieldEdge()+rand(20,state.plan.dense?150:260),LANES[lane]+rand(-16,16));
    state.spawned++;
    if (type==="champion") { message(`${scenario.champion.name}, ${scenario.champion.title.toLowerCase()}, takes the field!`); enemyCall(); }
  }
  // Releases up to 20 attackers at a time, pausing between surges.
  function spawnAttackers(dt) {
    const roster=state.plan.roster;
    if (!state.enemies.length) state.spawnClock=Math.min(state.spawnClock,1);
    state.spawnClock-=dt;
    if (state.spawnClock>0 || state.spawned>=state.quota) return;
    const surge=roster[state.spawned].surge;
    if (surge!==roster[state.spawned-1]?.surge) { if (state.plan.shout) sound("charge",{x:W}); if (surge) enemyCall(); }
    for(let i=0;i<20 && state.spawned<state.quota && roster[state.spawned].surge===surge;i++) spawnEnemy();
    state.spawnClock+=state.spawned<state.quota && roster[state.spawned].surge!==surge ? state.plan.gap : .5;
  }
  // Two ranks in each lane: the front one kneels, the second stands and fires over it.
  function soldierPosition(s) {
    const across=s.file-5.5;
    return {x:640+across*3-s.row*22, y:LANES[s.lane]+across*4.8-s.row*3};
  }
  function addEffect(x,y,kind,amount=1) {
    if (state.effects.length>300) return;
    for (let i=0;i<amount;i++) state.effects.push({x,y,kind,life:rand(.25,.55),max:.55,vx:rand(-45,45),vy:rand(-70,-5),size:rand(2,5)});
  }
  // Roughly normally distributed, limited to two deviations.
  const scatter = () => clamp((Math.random()+Math.random()+Math.random()-1.5)*2,-2,2);
  const barrelAngle = b => clamp(Math.atan2(state.aim.y-(b.y-15),state.aim.x-b.x),-.8,1.05);
  function shoot(branch) {
    const w=weapons[branch.weapon], offset=artillery.muzzle(w.art,barrelAngle(branch));
    const from={x:branch.x+offset.x*gunSize(), y:branch.y+offset.y*gunSize()};
    // Older pieces drop their shot further from where they are pointed, more so at long range.
    const reach=(w.scatter||0)*clamp((state.aim.x-from.x)/900,.35,1.4);
    const target={x:state.aim.x+scatter()*reach, y:state.aim.y+scatter()*reach*.22};
    const automatic=w.mechanic==="bullets";
    const angle=Math.atan2(target.y-from.y,target.x-from.x)+(automatic?rand(-1,1)*w.spread:0);
    const range=Math.hypot(target.x-from.x,target.y-from.y);
    const volley=++state.volley;
    // Shots that pass the target bury themselves in the ground just beyond it.
    const floor=()=>Math.max(clamp(target.y+28,500,662)+rand(-8,10),branch.y+15);
    const add=(a,kind,damage,speed,extra={})=>state.projectiles.push({x:from.x,y:from.y,px:from.x,py:from.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,kind,damage,life:3,travel:0,volley,floor:floor(),...extra});
    let smokeAngle=angle;
    if (w.mechanic==="canister") for(let i=0;i<w.pellets;i++) add(angle+rand(-.065,.065),"pellet",w.damage,w.speed);
    else if (w.mechanic==="volley") for(let i=0;i<w.pellets;i++) add(angle+rand(-1,1)*w.spread,"bullet",w.damage,w.speed*rand(.92,1.05),{volley:++state.volley});
    else if (w.mechanic==="shrapnel") add(angle,"shell",w.damage,w.speed,{burst:Math.min(1.1,Math.max(.12,(range-90)/w.speed))});
    else if (w.mechanic==="shell"||w.mechanic==="rocket") add(angle,w.mechanic==="rocket"?"rocket":"field",w.damage,w.speed,{range,target,splash:w.splash});
    else if (w.mechanic==="mortar") {
      // Choose the launch speed that drops the bomb on the target after a lofted flight.
      const at={x:Math.max(TREE+60,target.x), y:clamp(target.y,470,660)}, flight=.8+Math.abs(at.x-from.x)/1300, gravity=900;
      const vx=(at.x-from.x)/flight, vy=(at.y-from.y)/flight-gravity*flight/2;
      state.projectiles.push({x:from.x,y:from.y,px:from.x,py:from.y,vx,vy,gravity,flight,kind:"lob",damage:w.damage,splash:w.splash,target:at,life:6,travel:0,volley});
      smokeAngle=Math.atan2(vy,vx);
    }
    else add(angle,w.mechanic==="round"?"round":"bullet",w.damage,w.speed);
    branch.reload+=w.reload; branch.since=0;
    // Black powder smokes heavily; the later cordite guns barely do.
    reactions.smoke(state.fx,from.x,from.y,smokeAngle,w.smoke);
    if (!automatic) state.shake=Math.max(state.shake,1.5);
    const [name,rate]=w.sound;
    sound(name,{x:branch.x,rate});
  }
  function damageEnemy(enemy,amount,cause="bullet",direction=1) {
    if (enemy.hp<=0) return;
    // The gun shield turns most bullets.
    if (enemy.type==="gun"&&cause==="bullet") amount*=.35;
    enemy.hp-=amount*enemy.armor; enemy.hit=.12;
    if (enemy.hp<=0) {
      silenceBugle(enemy);
      const {type}=enemy, boss=type==="boss", champion=type==="champion";
      const fade=boss||champion?1:1+BOUNTY_FADE*(state.wave-1);
      const gold=Math.max(1,Math.round((PIECES[enemy.kind]?.gold??stats[type].gold)*(BOUNTY_BONUS[state.plan.modifier]||1)/fade));
      state.gold+=gold; state.defeated++; state.waveDefeated++;
      if (boss) message(`The ${scenario.commander} has fallen! +${gold} gold.`);
      if (champion) { message(`${scenario.champion.name} has fallen! +${gold} gold. Clear the field!`); state.shake=8; sound("clear"); }
      // Blasts throw the dead away from the burst; survivors are never shoved towards the tree.
      if (type==="gun") {
        message(`Enemy ${enemy.spec.name} knocked out! +${gold} gold.`);
        reactions.wreck(state.fx,enemy,armyOf(enemy),direction); state.shake=Math.max(state.shake,6); sound("explosion",{x:enemy.x});
      } else reactions.kill(state.fx,enemy,cause,direction,{kind:enemy.mounted?"cavalry":boss?"flag":champion?"infantry":type,army:armyOf(enemy),seed:enemy.seed,facing:-1,scale:champion?1.6:boss?1.45:1});
      sound("death",{x:enemy.x});
    } else if (enemy.type==="gun") {
      addEffect(enemy.x+rand(-20,20),enemy.y-rand(8,30),"hit",2);
    } else {
      reactions.hit(state.fx,enemy,cause);
      if (Math.random()<.5) sound("pain",{x:enemy.x});
    }
  }
  function explode(x,y,damage,radius) {
    for (const e of state.enemies) if (e.hp>0 && Math.hypot(e.x-x,(e.y-20)-y)<radius) damageEnemy(e,damage,"blast",e.x<x?-1:1);
    reactions.blast(state.fx,x,y,radius,y>440); state.shake=Math.max(state.shake,5); sound("explosion",{x});
  }
  function hitGround(p) {
    const y=p.floor, x=p.x-(p.y-y)*p.vx/p.vy, heavy=p.kind==="round"||p.kind==="shell";
    reactions.impact(state.fx,x,y,heavy?4:1,Math.sign(p.vx));
    if (heavy) state.shake=Math.max(state.shake,3);
    sound(heavy?"thud":"dirt",{x});
  }
  function updateProjectiles(dt) {
    for (const p of state.projectiles) {
      p.px=p.x; p.py=p.y; p.x+=p.vx*dt; p.y+=p.vy*dt; p.travel+=Math.hypot(p.vx,p.vy)*dt; p.life-=dt;
      if (p.kind==="shell") {
        p.burst-=dt;
        const grounded=p.vy>0&&p.y>=p.floor;
        if (p.burst<=0 || grounded) {
          if (grounded) { hitGround(p); p.y=p.floor; }
          const angle=Math.atan2(grounded?-p.vy*.6:p.vy,p.vx);
          for(let i=0;i<11;i++) { const a=angle+(i-5)*.045; state.projectiles.push({x:p.x,y:p.y,px:p.x,py:p.y,vx:Math.cos(a)*720,vy:Math.sin(a)*720,kind:"shrapnel",damage:p.damage,life:1.2,travel:0,volley:p.volley,floor:Math.max(p.floor,p.y)+rand(4,30)}); }
          reactions.blast(state.fx,p.x,p.y,34,false); sound("airburst",{x:p.x}); p.life=0; continue;
        }
      }
      if (p.kind==="lob") {
        p.vy+=p.gravity*dt; p.flight-=dt;
        if (p.flight<=0) { explode(p.target.x,p.target.y,p.damage,p.splash); p.life=0; }
        continue;
      }
      if (p.kind==="rocket") {
        p.y+=Math.sin(p.travel*.035+p.volley)*140*dt;
        reactions.smoke(state.fx,p.px,p.py,Math.atan2(-p.vy,-p.vx),.12);
      }
      const explosive=p.kind==="field"||p.kind==="rocket";
      if (explosive && (p.travel>=p.range || p.y>=665)) {
        // A fast shell covers a long way in one frame, so burst exactly on the target.
        const at=p.travel>=p.range?p.target:p;
        explode(at.x,Math.min(at.y,650),p.damage,p.splash); p.life=0; continue;
      }
      if (explosive || p.kind==="shell") continue;
      for (const e of state.enemies) {
        if (e.hp<=0 || e.volleyHits.has(p.volley)) continue;
        const hitX=clamp(e.x,Math.min(p.px,p.x)-12,Math.max(p.px,p.x)+12);
        const t=Math.abs(p.x-p.px)>0.01?clamp((hitX-p.px)/(p.x-p.px),0,1):0;
        const hitY=p.py+(p.y-p.py)*t;
        const big=(e.type==="champion"?1.6:e.type==="boss"?1.45:1)*figureSize();
        const gun=e.type==="gun";
        // Shots laid on a gun are fired over the heads of the infantry in front of it.
        if (p.atGun && !gun) continue;
        if (Math.abs(e.x-hitX)<(gun?30*PIECES[e.kind].size*gunSize():15*big) && Math.abs((e.y-20*big-(e.z||0))-hitY)<(e.mounted?27:20)*big) {
          e.volleyHits.add(p.volley);
          const falloff=p.kind==="pellet"?Math.max(.35,1-p.travel/1200*.65):1;
          damageEnemy(e,p.damage*falloff,p.kind==="rifle"?"bullet":p.kind); sound("flesh",{x:e.x});
          // Solid shot ploughs on through the ranks; everything else stops in the man it hits.
          if (p.kind!=="round" || (p.pierced=(p.pierced||0)+1)>=6) { p.life=0; break; }
        }
      }
      if (p.life>0 && p.vy>0 && p.y>=p.floor) { hitGround(p); p.life=0; }
    }
    state.projectiles=state.projectiles.filter(p=>p.life>0&&p.x>-50&&p.x<W+200&&p.y>-100&&p.y<H+100);
  }
  function updateSoldiers(dt) {
    const {level,tune}=state.band;
    const music=hasMusicians(), power=firepower();
    const drill=(state.rapid>0?3:state.plan.modifier==="rain"?.8:1)*(music&&tune==="march"?1+.1*level:1);
    // The anthem steadies the men and binds their wounds.
    if (music && tune==="anthem") for (const d of defendersOnField()) if (d.hp>0) d.hp=Math.min(d.maxHp,d.hp+1.2*level*dt);
    // The bandsmen and the officer only fight when an enemy is upon them.
    for (const m of staff()) {
      m.melee-=dt;
      const foe=m.melee<=0&&state.enemies.find(e=>e.hp>0 && Math.hypot(e.x-m.x,e.y-m.y)<32);
      if (foe) { damageEnemy(foe,m.kind==="officer"?20:8,"melee"); sound("melee",{x:m.x}); m.melee=1.15; }
    }
    for (const s of state.soldiers) {
      const pos=soldierPosition(s); s.reload-=dt*drill; s.melee-=dt;
      // Men turn about to fire on attackers who have got past them to the wall.
      const targets=state.enemies.filter(e=>e.hp>0 && e.type!=="gun" && (e.x>pos.x-15 || e.x<walls.at(e.y)+100) && Math.abs(e.y-pos.y)<40);
      let nearest=targets.reduce((best,e)=>!best||e.x<best.x?e:best,null);
      // With no attacker close, the standing rank turns on the nearest unlimbered gun, whichever lane it is in.
      if (!nearest || s.row===1&&nearest.x-pos.x>260) {
        const gun=state.enemies.filter(e=>e.type==="gun"&&e.hp>0&&e.x<=e.stop+1).sort((a,b)=>distance(a,pos)-distance(b,pos))[0];
        if (gun) nearest=gun;
      }
      if (!nearest) continue;
      const gap=nearest.x-pos.x, side=gap<-28?-1:1;
      s.facing=side;
      if (Math.abs(gap)<28) {
        if (s.melee<=0) { damageEnemy(nearest,20*power,"melee"); sound("melee",{x:pos.x}); s.melee=1.15; }
      } else if (s.reload<=0) {
        const targetX=nearest.x-(nearest.moving?nearest.speed*Math.max(0,gap/1000):0);
        const size=figureSize(), muzzle={x:pos.x+38*side*size, y:pos.y-(s.row?33:20)*size};
        const angle=Math.atan2(nearest.y-21*size-muzzle.y,targetX-muzzle.x)+rand(-.012,.012);
        state.projectiles.push({x:pos.x+12*side,y:muzzle.y,px:pos.x,py:muzzle.y,vx:Math.cos(angle)*1000,vy:Math.sin(angle)*1000,kind:"rifle",atGun:nearest.type==="gun",damage:24*power,life:1.4,travel:0,volley:++state.volley,floor:nearest.y+rand(0,12)});
        reactions.smoke(state.fx,muzzle.x,muzzle.y,angle,scenario.rifle.smoke);
        s.reload=rand(...scenario.rifle.reload); s.since=0; sound("rifle",{x:pos.x,rate:scenario.rifle.pitch});
      }
    }
  }
  // The general calls up his guard, and fights harder once he is wounded.
  function lead(e,dt) {
    const enraged=e.hp<e.maxHp/2;
    if (enraged&&!e.enraged) { e.enraged=true; e.speed*=1.35; message(`${scenario.champion.name} is wounded and throws in everything!`); enemyCall(); }
    e.muster-=dt;
    if (e.muster>0 || e.x>W || state.enemies.length>220) return;
    e.muster=enraged?9:13;
    for (let i=0;i<(enraged?10:6);i++) {
      const lane=i%3;
      addEnemy(state.spawned+state.enemies.length+i,i===0?"flag":i===1?"bugler":"infantry",lane,false,Math.min(W+80,e.x+rand(40,200)),LANES[lane]+rand(-16,16));
    }
    enemyCall();
  }
  // Who stands where against the wall; front places are filled first.
  function takenSlots() {
    return new Set(state.enemies.filter(e=>e.hp>0&&e.slot!==undefined).map(e=>e.slot));
  }
  // Where an attacker is headed: a place at the wall, or the crowd waiting behind those places.
  function wallGoal(e,taken) {
    const offset=e.mounted?20:0;
    if (e.type==="boss"||e.type==="champion") return {x:walls.at(e.y)+(e.type==="champion"?46:38)+offset, y:e.y, striking:true};
    if (e.slot===undefined && e.x<walls.at(e.y)+170) {
      let best=Infinity;
      for (let slot=0;slot<SLOT_ROWS*SLOT_COLUMNS;slot++) {
        const cost=slot%SLOT_COLUMNS*60+Math.abs(slotY(slot)-e.y);
        if (!taken.has(slot)&&cost<best) { best=cost; e.slot=slot; }
      }
      if (e.slot!==undefined) taken.add(e.slot);
    } else if (e.slot%SLOT_COLUMNS && !taken.has(e.slot-1)) {
      taken.delete(e.slot); taken.add(--e.slot);
    }
    if (e.slot===undefined) return {x:walls.at(e.y)+92+e.id%7*13+offset, y:e.y, striking:false};
    const y=slotY(e.slot);
    return {x:walls.at(y)+18+e.slot%SLOT_COLUMNS*27+offset, y, striking:true};
  }
  // A defender goes down: thrown back by a blade, or blown apart by a shell.
  function fallDead(man,at,kind,army) {
    const away=man.cause==="blast"&&at.x>=man.blastX?1:-1;
    reactions.kill(state.fx,at,man.cause||"melee",away,{kind,army,seed:man.seed,facing:1});
    sound("death",{x:at.x});
  }
  function updateEnemies(dt) {
    const buglers=state.enemies.filter(e=>(e.type==="bugler"||e.type==="champion")&&e.hp>0);
    const taken=takenSlots(), soft=greenness(state.wave);
    for (const e of state.enemies) {
      if (e.hp<=0) continue;
      if (e.type==="gun") { updateGun(e,dt); continue; }
      if (e.type==="bugler"&&!e.sounded&&e.x<W) { e.sounded=true; enemyCall(e); }
      e.attack-=dt; e.hit=Math.max(0,e.hit-dt); e.strike=Math.max(0,(e.strike||0)-dt); reactions.step(e,dt);
      if (e.type==="champion") lead(e,dt);
      if (e.type==="flag") {
        e.heal-=dt;
        if (e.heal<=0) { for(const ally of state.enemies) if(ally!==e&&ally.hp>0&&ally.hp<ally.maxHp&&distance(e,ally)<130) ally.hp=Math.min(ally.maxHp,ally.hp+6+.4*state.wave); e.heal=1; }
      }
      let obstacle=null;
      for (const o of state.obstacles) if(o.hp>0 && Math.abs(e.y-o.y)<30 && e.x>=o.x-10 && e.x-o.x<o.width+12 && (!obstacle||o.x>obstacle.x)) obstacle=o;
      let soldier=null, soldierX=-Infinity;
      for (const s of state.soldiers) {
        const pos=soldierPosition(s);
        if (s.hp>0 && Math.abs(e.y-pos.y)<18 && e.x>=pos.x-8 && e.x-pos.x<28 && pos.x>soldierX) { soldier=s; soldierX=pos.x; }
      }
      for (const m of staff()) if (m.hp>0 && Math.abs(e.y-m.y)<24 && Math.abs(e.x-m.x)<28 && m.x>soldierX) { soldier=m; soldierX=m.x; }
      e.moving=false; e.atWall=false;
      const drag=entangle(e,dt);
      if (e.z>0 || e.hp<=0) continue;
      if (obstacle || soldier) {
        e.slot=undefined;
        const target=obstacle && (!soldier || obstacle.x>soldierX) ? obstacle : soldier;
        if(e.attack<=0) {
          target.hp-=(e.type==="champion"?110:e.type==="boss"?60:e.type==="armored"?22:e.mounted?18:14)*soft*(target===soldier?harm()*(behindWorks(target)?.melee??1):1); e.attack=1.15; e.strike=.32;
          sound("melee",{x:e.x});
          if(target===soldier) { soldier.lean=-.25; soldier.cause=undefined; reactions.spray(state.fx,soldierX,positionOf(soldier).y,27,-1,7); if(Math.random()<.5) sound("pain",{x:soldierX,rate:1.05}); }
          else addEffect(e.x-10,e.y-18,"hit");
          if(target.hp<=0 && target.type) { state.destroyed++; addEffect(target.x,target.y-10,"explosion",5); }
        }
        continue;
      }
      const goal=wallGoal(e,taken);
      if (e.x>goal.x+1) {
        const boosted=buglers.some(b=>b!==e && Math.abs(b.x-e.x)<140 && distance(b,e)<140);
        const gait=state.plan.gait, rushing=e.x<gait.at;
        e.charging=rushing?gait.rush>1:gait.base>1.4;
        e.x=Math.max(goal.x,e.x-e.speed*(rushing?gait.rush:gait.base)*(boosted?1.35:1)*drag*dt); e.moving=true;
      }
      if (Math.abs(goal.y-e.y)>1 && e.x<walls.at(e.y)+170) { e.y+=Math.sign(goal.y-e.y)*Math.min(Math.abs(goal.y-e.y),45*dt); e.moving=true; }
      e.atWall=goal.striking && e.x<=goal.x+1;
      if(e.atWall && e.attack<=0) {
        const at=walls.at(e.y);
        state.health=Math.max(0,state.health-stats[e.type].damage*soft); e.attack=1.5; e.strike=.32;
        state.shake=Math.max(state.shake,e.type==="boss"||e.type==="champion"?5:1.5); sound("tree",{x:at});
        addEffect(at+2,e.y-22,"rubble",4);
      }
    }
    state.obstacles=state.obstacles.filter(o=>o.hp>0);
    const dead=state.soldiers.filter(s=>s.hp<=0);
    for (const s of dead) fallDead(s,soldierPosition(s),"friendly",defenderOf(s));
    state.soldiers=state.soldiers.filter(s=>s.hp>0);
    if (state.chant && state.chant.who.hp<=0) silenceChant();
    if (state.officer && state.officer.hp<=0) {
      fallDead(state.officer,state.officer,"officer",scenario.defender); state.officer=null;
      message(`${chants.get(scenario.id).officer} has fallen! Another officer comes up with the next wave.`);
    }
    const fallen=state.band.men.filter(m=>m.hp<=0);
    if (fallen.length) {
      for (const m of fallen) fallDead(m,m,m.kind,scenario.defender);
      state.band.men=state.band.men.filter(m=>m.hp>0);
      message(`The band's ${fallen[0].kind==="flag"?"flag bearer":fallen[0].kind} has fallen! Open the band to replace him.`);
      updateMusic(); if (popup) renderPopup();
    }
    // When a front-rank man falls, the man behind steps up and kneels in his place.
    for (const s of state.soldiers) if (s.row===1 && !state.soldiers.some(o=>o.lane===s.lane&&o.file===s.file&&o.row===0)) { s.row=0; s.advance=STEP_UP; }
    state.enemies=state.enemies.filter(e=>e.hp>0);
    if(state.health<=0) {
      state.phase="defeat"; silenceChant(); state.aim.active=false; $("final-wave").textContent=state.wave; $("final-defeats").textContent=state.defeated.toLocaleString(); $("defeat-overlay").classList.remove("hidden"); message(scenario.fallen); closePopup(); updateMusic(); sync();
    }
  }
  function useSpecial() {
    if (paused || state.phase!=="battle" || state.special>0) return;
    if (scenario.special.kind==="rapid") {
      if (!state.soldiers.length) { message("There are no men to give the order to."); return; }
      state.rapid=6;
      for (const s of state.soldiers) s.reload=Math.min(s.reload,rand(0,.3));
      sound("charge",{x:500});
    } else if (scenario.special.kind==="charge") {
      if (!state.soldiers.length) { message("There are no men to lead the charge."); return; }
      const front=state.soldiers.length*4;
      // The line sweeps down the slope, bowling over everything close to it.
      for (const e of state.enemies) if (e.hp>0 && e.x<760+Math.min(260,front)) damageEnemy(e,110+10*state.wave,"round",1);
      for (const s of state.soldiers) { s.sortie=1.4; s.hp=Math.min(s.maxHp,s.hp+30); }
      sound("charge",{x:600}); state.shake=4;
    } else {
      const x=state.aim.active?Math.max(TREE+110,state.aim.x):1050;
      for (let i=0;i<14;i++) state.barrage.push({x:x+rand(-220,220), y:rand(465,645), t:.3+i*.2});
      sound("fieldgun",{x:200,rate:.6});
    }
    state.special=SPECIAL_COOLDOWN; message(`${scenario.special.name}!`); updateSpecial(); chant();
  }
  // Off-map fire: the player's barrage, shells in flight and marksmen.
  function updateSupport(dt) {
    state.special=Math.max(0,state.special-dt); state.rapid=Math.max(0,state.rapid-dt);
    for (const shot of state.barrage) { shot.t-=dt; if (shot.t<=0) explode(shot.x,shot.y,130,78); }
    state.barrage=state.barrage.filter(shot=>shot.t>0);
    state.hazard-=dt;
    const exposed=state.plan.modifier==="marksmen"?defendersOnField():[];
    if (state.hazard<=0 && exposed.length) {
      const victim=exposed[Math.floor(Math.random()*exposed.length)], pos=positionOf(victim);
      victim.hp-=30*harm(); victim.cause=undefined; state.tracers.push({x1:1500, y1:330, x2:pos.x, y2:pos.y-24, life:.18});
      reactions.spray(state.fx,pos.x,pos.y,27,-1,6); sound("rifle",{x:1500}); state.hazard=rand(2.5,4);
    }
    for (const shell of state.incoming) flyShell(shell,dt);
    state.incoming=state.incoming.filter(shell=>shell.t>0);
  }
  function record(key,value) {
    try { localStorage.setItem(key,value); return true; } catch (_) { return false; }
  }
  function clearWave() {
    const saved=record("hometree-last-battle",JSON.stringify({scenario:scenario.id,wave:state.wave,army:armies[enemyArmy()].name,defeated:state.waveDefeated,obstaclesBuilt:state.built,obstaclesDestroyed:state.destroyed}));
    try {
      const key=`hometree-best-${scenario.id}`;
      record(key,Math.max(state.wave,Number(localStorage.getItem(key))||0));
    } catch (_) {}
    const bonus=80+12*Math.min(state.wave,FINAL_WAVE), final=state.wave===FINAL_WAVE;
    state.gold+=bonus; state.health=Math.min(100,state.health+10); state.wave++; state.phase="prep"; state.projectiles=[]; state.incoming=[]; state.barrage=[]; state.rapid=0; state.cover=newCover(state.works); sound("clear");
    state.plan=planAttack(state.wave,state.plan,scenario);
    if (final) return win();
    state.countdown=COUNTDOWN;
    message(`${saved?"Wave cleared!":"Wave cleared, but the battle record could not be saved."} +${bonus} gold. ${scoutReport()}`); sync();
  }
  function win() {
    state.won=true; state.aim.active=false; record(`hometree-won-${scenario.id}`,1);
    $("victory-text").textContent=`${scenario.champion.name} is beaten and ${scenario.hold} still stands.`;
    $("won-health").textContent=Math.ceil(state.health); $("won-defeats").textContent=state.defeated.toLocaleString();
    $("victory-overlay").classList.remove("hidden"); closePopup(); message(`Victory! ${scenario.title} is held.`); sync();
  }
  // After victory the player may stay and hold against endless waves.
  function holdOn() {
    $("victory-overlay").classList.add("hidden"); state.countdown=COUNTDOWN; message(`No rest for the brave. ${scoutReport()}`); sync();
  }
  function update(dt) {
    state.time+=dt;
    if (state.phase==="prep"&&state.countdown>0) {
      const before=Math.ceil(state.countdown);
      state.countdown-=dt;
      if (state.countdown<=0) startWave(); else if (Math.ceil(state.countdown)!==before) syncStart();
    }
    for (const b of state.branches) { b.reload=Math.max(state.phase==="battle"&&state.aim.active?-dt:0,b.reload-dt); b.since+=dt; if(state.phase==="battle"&&state.aim.active&&b.weapon!==null&&b.reload<=0) shoot(b); }
    for (const s of state.soldiers) { s.since+=dt; s.advance=Math.max(0,s.advance-dt); s.sortie=Math.max(0,(s.sortie||0)-dt); }
    for (const t of state.tracers) t.life-=dt;
    state.tracers=state.tracers.filter(t=>t.life>0);
    if(state.phase==="battle") {
      if ((state.chantClock-=dt)<=0) chant();
      spawnAttackers(dt);
      updateSupport(dt); updateSoldiers(dt); updateProjectiles(dt); updateEnemies(dt);
      if(state.phase==="battle"&&state.spawned===state.quota&&state.enemies.length===0) clearWave();
    }
    for(const e of state.effects) { e.life-=dt; e.x+=e.vx*dt; e.y+=e.vy*dt; e.vy+=80*dt; }
    state.effects=state.effects.filter(e=>e.life>0);
    for(const d of defendersOnField()) reactions.step(d,dt);
    if (state.chant && (state.chant.life-=dt)<=0) state.chant=null;
    reactions.update(state.fx,dt);
    updateAmbience(dt);
    state.shake=Math.max(0,state.shake-dt*10);
    if (Math.floor(state.time*4)!==Math.floor((state.time-dt)*4)) {
      ui.gold.textContent=Math.floor(state.gold).toLocaleString(); ui.health.textContent=Math.ceil(state.health); ui.bar.style.width=`${state.health}%`;
      updateSpecial();
      if(state.phase==="battle") ui.count.textContent=`${state.spawned} / ${state.quota} ARRIVED  ·  ${state.enemies.length} REMAIN`;
    }
  }
  function ellipse(c,x,y,rx,ry,color) {
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill();
  }
  function line(c,x1,y1,x2,y2,color,width=1) {
    c.strokeStyle=color; c.lineWidth=width; c.lineCap="round"; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();
  }
  function drawDefences() {
    const forest=scenario.theme==="forest";
    if(forest) drawTree(); else maps.banner(ctx,scenario,state.time);
    // Higher platforms first, so the guns below sit in front of them.
    for(const b of [...state.branches].sort((a,z)=>a.y-z.y)) {
      ellipse(ctx,b.x,b.y+5,28,8,forest?"#68563c":"#4f4a3e"); ellipse(ctx,b.x,b.y+1,28,7,forest?"#a38351":"#9d947c");
      if(b.weapon===null) { ctx.save(); if(phone.matches){ctx.translate(b.x,b.y-10);ctx.scale(1.35,1.35);ctx.translate(-b.x,10-b.y);} ctx.strokeStyle="#efe7c5"; ctx.lineWidth=2; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(b.x,b.y-10,15,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]); line(ctx,b.x-5,b.y-10,b.x+5,b.y-10,"#f8f2d9",2);line(ctx,b.x,b.y-15,b.x,b.y-5,"#f8f2d9",2); ctx.restore(); }
      else drawWeapon(b);
      if(popup?.kind==="branch"&&state.branches[popup.index]===b) { ctx.strokeStyle="#f5e4ad";ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y-12,31,0,Math.PI*2);ctx.stroke(); }
    }
  }
  function drawTree() {
    // Canopy is made of overlapping irregular crowns, with the limbs visible in front.
    const crowns=[
      [125,220,150,105,"#7e9c73"],[230,130,165,102,"#86a77b"],[350,112,150,85,"#8faf83"],
      [470,165,125,94,"#80a174"],[130,305,155,105,"#78996d"],[320,235,180,120,"#7e9d73"],
      [455,270,120,85,"#88a779"],[70,150,100,90,"#90ad80"]
    ];
    for(const [x,y,rx,ry,color] of crowns) {
      ellipse(ctx,x+5,y+9,rx,ry,"#688a65"); ellipse(ctx,x,y,rx,ry,color);
    }
    for(let i=0;i<95;i++) {
      const x=(i*83)%550, y=35+(i*47)%290;
      if(((x-240)/290)**2+((y-190)/180)**2<1) {
        ellipse(ctx,x,y,10+(i%4)*4,4+(i%3)*2,i%3===0?"#9bb68a":"#72946c");
      }
    }
    // Roots and trunk.
    ctx.fillStyle="#715a3f"; ctx.beginPath(); ctx.moveTo(121,700); ctx.bezierCurveTo(190,663,184,544,191,404); ctx.bezierCurveTo(195,300,182,242,161,182); ctx.lineTo(215,160); ctx.bezierCurveTo(225,242,246,279,262,315); ctx.bezierCurveTo(274,247,301,205,335,174); ctx.lineTo(359,185); ctx.bezierCurveTo(319,261,300,312,302,407); ctx.bezierCurveTo(302,550,300,651,365,700); ctx.closePath(); ctx.fill();
    ctx.fillStyle="#8d704a"; ctx.beginPath(); ctx.moveTo(165,700); ctx.bezierCurveTo(220,610,204,505,214,363); ctx.quadraticCurveTo(220,285,195,198); ctx.lineTo(211,194); ctx.quadraticCurveTo(239,291,253,340); ctx.quadraticCurveTo(277,269,326,211); ctx.lineTo(336,215); ctx.quadraticCurveTo(283,325,281,419); ctx.quadraticCurveTo(270,610,325,700); ctx.fill();
    ctx.fillStyle="#9f8052"; ctx.beginPath(); ctx.moveTo(210,685); ctx.quadraticCurveTo(239,533,230,392); ctx.quadraticCurveTo(242,363,253,360); ctx.quadraticCurveTo(250,549,276,700); ctx.fill();
    const limbs=[[230,540,340,530,27],[238,493,430,480,23],[215,475,305,460,24],[248,432,382,410,23],[225,409,275,385,22],[250,390,455,350,20],[245,365,342,335,20],[265,328,435,270,18],[242,307,295,260,20],[275,290,365,205,18]];
    for(const [x1,y1,x2,y2,w] of limbs) { line(ctx,x1,y1,x2,y2,"#715a3f",w+7); line(ctx,x1,y1,x2,y2,"#987a4d",w); line(ctx,x1,y1-4,x2,y2-4,"#ad8d58",3); }
    for(let i=0;i<22;i++) {
      const x=196+(i*29)%95, y=360+(i*59)%320;
      line(ctx,x,y,x-4+(i%3)*4,y+18+(i%4)*7,"#6e593e",2);
    }
    ellipse(ctx,242,478,12,23,"#6c573d"); ellipse(ctx,242,478,7,15,"#896b46"); ellipse(ctx,242,479,3,7,"#68533b");
  }
  function drawWeapon(b) {
    const w=weapons[b.weapon];
    ctx.save();ctx.translate(b.x,b.y);ctx.scale(gunSize(),gunSize());ctx.translate(-b.x,-b.y);
    artillery.draw(ctx,w.art,{x:b.x,y:b.y,angle:barrelAngle(b),since:b.since,period:w.reload,progress:1-clamp(b.reload/w.reload,0,1),time:state.time,crew:crewOf(scenario),paint:w.paint});
    ctx.restore();
    if(b.reload>0) {ctx.fillStyle="#e9e9d3";ctx.fillRect(b.x-13,b.y+12,26,3);ctx.fillStyle="#a4b181";ctx.fillRect(b.x-13,b.y+12,26*(1-clamp(b.reload/w.reload,0,1)),3);}
  }
  function uniformOf(key) {
    const a=armies[key];
    return {coat:a.coat,pants:a.pants,belt:a.strap,hat:a.hat,cap:a.capColor,band:a.band};
  }
  const crewOf = s => s.id==="hometree"?null:uniformOf(s.defender);
  // Small portraits for the menus, painted once and reused.
  const portraits=new Map();
  function portrait(key,paint) {
    if(!portraits.has(key)) {
      const c=document.createElement("canvas"); c.width=232; c.height=132;
      const g=c.getContext("2d"); g.scale(2,2); g.lineCap="round"; paint(g);
      portraits.set(key,c.toDataURL());
    }
    return portraits.get(key);
  }
  const image = source => `<img class="thumb" alt="" src="${source}">`;
  function weaponImage(id,index) {
    const s=getScenario(id), w=s.arms[index];
    return image(portrait(`${s.id}-arm-${index}`,g=>artillery.draw(g,w.art,{x:52,y:58,angle:-.06,since:99,period:w.reload,progress:1,time:0,crew:crewOf(s),paint:w.paint})));
  }
  const soldierSource = (army,kind,extra) => portrait(`${army}-${kind}`,g=>drawSoldier(g,58,62,{army,kind,facing:1,moving:false,...extra}));
  // A picture of what the upgrade from this level looks like.
  function worksImage(level) {
    return image(portrait(`works-${scenario.id}-${level}`,g=>{
      for (let i=0;i<3;i++) {
        const x=42+i*17, y=38+i*14;
        if (level) works.drawBelt(g,scenario.id,x,y,i*2); else works.drawParapet(g,scenario.id,1,x,y,i+1,true);
      }
    }));
  }
  function defenceImage(type) {
    const d=defences[type];
    return image(portrait(`defence-${type}`,g=>drawObstacle({x:58,y:52,width:d.width,hp:d.hp,maxHp:d.hp,type},g)));
  }
  function drawObstacle(o,c=ctx) {
    c.save();c.translate(o.x,o.y);
    ellipse(c,0,4,o.width+6,6,"#71896755");
    if(o.type==="wire") {
      line(c,-o.width,-4,-o.width+2,-30,"#6d614b",4); line(c,o.width,-4,o.width-2,-30,"#6d614b",4);
      c.strokeStyle="#777c70";c.lineWidth=2;
      for(let j=0;j<2;j++){c.beginPath(); for(let x=-o.width;x<=o.width;x+=3){const y=-15+j*6+Math.sin((x+o.width)*.2)*7;if(x===-o.width)c.moveTo(x,y);else c.lineTo(x,y);}c.stroke();}
      for(let x=-30;x<40;x+=15){line(c,x,-23,x+4,-17,"#777c70",1);line(c,x+4,-23,x,-17,"#777c70",1);}
    } else {
      c.fillStyle="#816c4c";c.fillRect(-o.width,-29,o.width*2,28);c.fillStyle="#a68b5e";c.fillRect(-o.width,-27,o.width*2,7);c.fillRect(-o.width,-16,o.width*2,7);
      line(c,-o.width+5,-30,-o.width+5,1,"#65563f",4);line(c,o.width-5,-30,o.width-5,1,"#65563f",4);
    }
    if(o.hp<o.maxHp){c.fillStyle="#ecebd8";c.fillRect(-22,-38,44,4);c.fillStyle="#8da574";c.fillRect(-22,-38,44*o.hp/o.maxHp,4);}
    c.restore();
  }
  // Draws a living figure with its shadow, lifted and leaning according to the latest hit.
  function drawUnit(unit,x,y,options) {
    const size=figureSize();
    ellipse(ctx,x,y+2,(options.kind==="cavalry"||options.mounted?26:13)*(options.scale||1)*size,4*size,"#2f3a2444");
    ctx.save();ctx.translate(x,y-(unit.z||0));ctx.rotate(unit.lean||0);ctx.scale(size,size);
    drawSoldier(ctx,0,0,{...options,time:state.time,seed:unit.seed});
    ctx.restore();
  }
  function paintBody(c,body,x,y) {
    const upright=Math.abs(Math.cos(body.rot)), pivot=24;
    const look={army:body.army,kind:body.kind,seed:body.seed,facing:body.facing,part:body.part,scale:body.scale,sever:body.sever,piece:body.piece,moving:false};
    c.save();
    if(body.part==="horse") {
      const middle=14*(body.scale||1);
      c.translate(x,y-body.z-middle);c.rotate(body.rot);c.translate(0,middle);
      drawFallenHorse(c,0,0,{...look,fall:body.fall,progress:body.age/horseFalls[body.fall].time});
    } else if(body.part==="bolt") {
      // The riderless horse gallops off, sometimes with its rider still caught in the stirrup.
      c.translate(x,y);
      if(body.drag) {
        c.save();c.translate(-body.facing*6,-6+Math.abs(Math.sin(body.age*17))*-3);c.rotate(-body.facing*(Math.PI/2+Math.sin(body.age*13)*.12));
        drawSoldier(c,0,0,{...look,part:"rider"});c.restore();
      }
      drawSoldier(c,0,0,{...look,part:"horse",moving:true,charging:true,time:body.age});
    } else if(body.part==="wreck") {
      // Broken wheels and the barrel lying where it fell.
      c.translate(x,y);
      line(c,-30,2,14,-9,"#5b5f45",7); line(c,-8,-14,30,-4,"#3c4046",9); line(c,30,-4,35,-3,"#1f2226",11);
      for(const [wx,wy,flat] of [[-16,-2,.35],[18,4,.55]]) {
        c.strokeStyle="#3a342a";c.lineWidth=2.5;c.beginPath();c.ellipse(wx,wy,13,13*flat,.2,0,Math.PI*1.7);c.stroke();
        for(let i=0;i<5;i++)line(c,wx,wy,wx+Math.cos(i*1.2)*12,wy+Math.sin(i*1.2)*12*flat,"#6b5a3a",1.6);
      }
    } else if(body.piece) {
      c.translate(x,y-body.z-5);c.rotate(body.rot);drawSoldier(c,0,0,look);
    } else {
      c.translate(x,y-body.z-7-(pivot-7)*upright);c.rotate(body.rot);drawSoldier(c,0,pivot,look);
    }
    c.restore();
  }
  // Once a body has come to rest it is painted once and reused, so the field can stay littered.
  function drawBody(body) {
    ctx.save();ctx.globalAlpha=clamp(body.life,0,1);
    ctx.translate(body.x,body.y);ctx.scale(figureSize(),figureSize());ctx.translate(-body.x,-body.y);
    const settled=!body.airborne&&Math.abs(body.vx)<1&&(!body.fall||body.age>=horseFalls[body.fall].time);
    if(!body.sprite&&settled) {
      const size=180*(body.scale||1);
      body.sprite=document.createElement("canvas");body.sprite.width=size;body.sprite.height=size*.75;
      paintBody(body.sprite.getContext("2d"),body,size/2,size*.55);
    }
    if(body.sprite) ctx.drawImage(body.sprite,body.x-body.sprite.width/2,body.y-body.sprite.height*.55/.75);
    else paintBody(ctx,body,body.x,body.y);
    ctx.restore();
  }
  function drawHealthBar(x,y,hp,maxHp,width=22) {
    ctx.fillStyle="#f1efdb";ctx.fillRect(x-width/2,y,width,4);
    ctx.fillStyle=hp/maxHp<.3?"#b76b55":"#789867";ctx.fillRect(x-width/2+1,y+1,(width-2)*clamp(hp/maxHp,0,1),2);
  }
  function draw() {
    ctx.save();
    if(state.shake>0)ctx.translate(rand(-state.shake,state.shake),rand(-state.shake,state.shake));
    ctx.drawImage(landscape,0,0);
    maps.ambient(ctx,scenario,state.time);
    drawDefences();
    reactions.drawStains(ctx,state.fx);
    const actors=[];
    for(const slice of walls.slices(scenario.theme,maps.material(scenario.theme),state.health))actors.push({y:slice.y,draw:()=>slice.draw(ctx)});
    drawTrenches();
    actors.push(...bandActors(), ...coverActors());
    for(const o of state.obstacles)actors.push({y:o.y,draw:()=>drawObstacle(o)});
    for(const body of state.fx.bodies)actors.push({y:body.y-(body.airborne?0:8),draw:()=>drawBody(body)});
    for(const s of state.soldiers) {
      // A bayonet sortie runs the men out in front of the line and back again.
      const p=soldierPosition(s), stepping=s.advance/STEP_UP, sortie=s.sortie?Math.sin(s.sortie/1.4*Math.PI):0;
      const x=p.x-22*stepping+sortie*200, kneel=s.row===0&&stepping<.5&&!sortie;
      // Rear-rank bars sit higher so the two ranks stay readable.
      actors.push({y:p.y,draw:()=>{drawUnit(s,x,p.y,{army:defenderOf(s),kind:sortie?"infantry":"friendly",facing:sortie?1:s.facing||1,moving:stepping>0||sortie>0,charging:sortie>0,kneel,since:s.since});drawHealthBar(x,p.y-(healthBarHeight("friendly")-(kneel?10:-3))*figureSize(),s.hp,s.maxHp,10);}});
    }
    for(const e of state.enemies)actors.push({y:e.y,draw:()=>drawEnemy(e)});
    actors.sort((a,b)=>a.y-b.y);for(const actor of actors)actor.draw();
    reactions.drawAirborne(ctx,state.fx);
    for(const p of state.projectiles) {
      if(p.kind==="lob") { ellipse(ctx,p.x,p.y,6,6,"#2f3134"); line(ctx,p.px,p.py,p.x,p.y,"#8a877a88",3); continue; }
      if(p.kind==="rocket") { line(ctx,p.x-p.vx*.04,p.y-p.vy*.04,p.x,p.y,"#4b4f55",5); ellipse(ctx,p.x-p.vx*.045,p.y-p.vy*.045,5,4,"#ffb23e"); continue; }
      ctx.strokeStyle=p.kind==="round"?"#4d5144":p.kind==="rifle"?"#eee6c6":"#f8e7ae";ctx.lineWidth=p.kind==="round"?5:p.kind==="shell"||p.kind==="field"?4:2;
      ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();
    }
    for(const t of state.tracers) line(ctx,t.x1,t.y1,t.x2,t.y2,"#f8e7aecc",1.5);
    for(const e of state.effects){ctx.globalAlpha=clamp(e.life/e.max,0,1);ellipse(ctx,e.x,e.y,e.size,e.size,e.kind==="explosion"?"#e0b66f":e.kind==="rubble"?maps.material(scenario.theme).dark:"#e9dcc0");}ctx.globalAlpha=1;
    drawWeather();
    // Enemy shells coming in, each with its shadow. Lobbed ones mark where they will fall.
    for(const shell of state.incoming) {
      const x=shell.x, y=shell.y-shell.z, heavy=shell.kind==="heavy";
      ellipse(ctx,x,shell.y,heavy?11:7,heavy?3:2,"#2f3a2455");
      if(BURSTS[shell.kind].plunging) {
        const {radius}=BURSTS[shell.kind];
        ctx.save();ctx.strokeStyle="#9c3525bb";ctx.lineWidth=2;ctx.setLineDash([6,5]);
        ctx.beginPath();ctx.ellipse(shell.to.x,shell.to.y,radius*.8,radius*.28,0,0,Math.PI*2);ctx.stroke();ctx.restore();
        ellipse(ctx,x,y,heavy?8:5,heavy?8:5,"#2f3134");
        continue;
      }
      const length=Math.min(46,shell.from.x-x), slope=(shell.to.y-shell.from.y)/(shell.to.x-shell.from.x);
      if(shell.kind==="rocket") { line(ctx,x+14,y,x,y,"#4b4f55",4); ellipse(ctx,x+16,y,5,3.5,"#ffb23e"); continue; }
      line(ctx,x+length,y+length*slope,x,y,"#f4e3b0aa",2.5); ellipse(ctx,x,y,5,3.5,"#2f3134");
    }
    drawControls();
    drawChant();
    drawChampionBar();
    if(state.phase==="prep"&&state.countdown>0) {
      ctx.save();ctx.textAlign="center";ctx.font="bold 40px Georgia";ctx.lineWidth=6;ctx.strokeStyle="#2b3324aa";
      const text=`Next wave in ${Math.ceil(state.countdown)}`;
      ctx.strokeText(text,W/2,180);ctx.fillStyle="#fbf3d2";ctx.fillText(text,W/2,180);ctx.restore();
    }
    if(state.aim.active&&state.phase==="battle") {
      const {x,y,held}=state.aim, s=held?2.2:1;
      // Twice the size on a phone, with a dark edge so it reads against sky and smoke.
      for (const [color,width] of held?[["#26362a",6],["#f4f1d8",3]]:[["#f4f1d8",1.3]]) {
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,10*s,0,Math.PI*2);ctx.stroke();
        for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) line(ctx,x+dx*6*s,y+dy*6*s,x+dx*16*s,y+dy*16*s,color,width);
      }
    }
    ctx.restore();
  }
  // The dug floor each company stands in, just behind its breastwork.
  function drawTrenches() {
    for (const lane of LANES) {
      ctx.fillStyle="#4a3a2866";ctx.beginPath();ctx.moveTo(580,lane-32);ctx.lineTo(646,lane-32);ctx.lineTo(680,lane+31);ctx.lineTo(614,lane+31);ctx.closePath();ctx.fill();
      line(ctx,580,lane-32,614,lane+31,"#c2ab7d99",3);
    }
  }
  // The breastwork in front of each company, in pieces that are knocked out as it is shelled, and the belt ahead of it.
  function coverActors() {
    return LANES.flatMap((lane,index)=>{
      const level=state.works[index];
      const actors=Array.from({length:9},(_,i)=>{
        const across=-6+i*1.5, x=661+across*3.4, y=lane+across*4.8;
        const standing=(i*5%9+.5)/9<state.cover[index]/works.levels[level].hp;
        return {y:y+2, draw:()=>works.drawParapet(ctx,scenario.id,level,x,y+3,i,standing)};
      });
      if (level>1) for (let i=0;i<5;i++) {
        const across=-5+i*2.5, x=720+across*3.4, y=lane+across*4.8;
        actors.push({y, draw:()=>works.drawBelt(ctx,scenario.id,x,y+3,i,state.time)});
      }
      return actors;
    });
  }
  // The officer's shout, in his own tongue with the meaning underneath.
  function drawChant() {
    if (!state.chant) return;
    const {who,line,officer,life}=state.chant;
    const rows=[[officer.toUpperCase(),"bold 10px Georgia","#8b6b32",13], [line.cry,"bold 17px Georgia","#2b3b28",21]];
    if (line.meaning) rows.push([line.meaning,"italic 12px Georgia","#5d6a55",16]);
    ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.globalAlpha=clamp(life*2,0,1);
    const width=Math.max(...rows.map(([text,font])=>{ctx.font=font;return ctx.measureText(text).width;}))+22;
    const height=rows.reduce((sum,row)=>sum+row[3],0)+10, head=who.y-healthBarHeight("officer")*figureSize()-8;
    ctx.translate(who.x,head);
    if (phone.matches) ctx.scale(1.3,1.3);
    ctx.fillStyle="#fbf7e6f2";ctx.strokeStyle="#b89755";ctx.lineWidth=2;
    ctx.beginPath();ctx.rect(-width/2,-height-10,width,height);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-7,-11);ctx.lineTo(0,0);ctx.lineTo(7,-11);ctx.fill();
    let y=-height-5;
    for (const [text,font,color,size] of rows) { ctx.font=font;ctx.fillStyle=color;ctx.fillText(text,0,y+size/2);y+=size; }
    ctx.restore();
  }
  function bandActors() {
    const sounding=state.band.tune!=="rest"&&state.phase!=="defeat";
    const officer=state.officer, actors=officer?[{y:officer.y,draw:()=>{
      drawUnit(officer,officer.x,officer.y,{army:scenario.defender,kind:"officer",facing:1,moving:false});
      drawHealthBar(officer.x,officer.y-healthBarHeight("officer")-3,officer.hp,officer.maxHp,14);
    }}]:[];
    return actors.concat(state.band.men.map(m=>({y:m.y,draw:()=>{
      const {kind,x,y,seed}=m, playing=sounding&&(kind==="drummer"||kind==="bugler");
      drawUnit(m,x,y,{army:scenario.defender,kind,facing:1,moving:false,playing});
      drawHealthBar(x,y-healthBarHeight(kind)-3,m.hp,m.maxHp,14);
      if(!playing)return;
      const rise=(state.time*.5+seed*.37)%1;
      ctx.globalAlpha=1-rise;ctx.fillStyle="#fbf3d2";ctx.font="bold 17px Georgia";ctx.fillText(seed%2?"♪":"♫",x+8+Math.sin(rise*7)*6,y-66-rise*36);ctx.globalAlpha=1;
    }})));
  }
  function drawPlus(x,y,label,{hot,off}) {
    ctx.save();
    if(phone.matches) { ctx.translate(x,y); ctx.scale(1.25,1.25); ctx.translate(-x,-y); }
    // In battle the buttons turn faint, so attackers beneath them stay visible.
    ctx.globalAlpha=hot?1:state.phase==="battle"?(off?.25:.45):off?.55:.88;
    ellipse(ctx,x,y,hot?17:14,hot?17:14,hot?"#fff8df":"#f4f1dcdd");
    ctx.strokeStyle=hot?"#b89755":"#415b3d";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,hot?17:14,0,Math.PI*2);ctx.stroke();
    line(ctx,x-7,y,x+7,y,"#2f4a2c",3.5);line(ctx,x,y-7,x,y+7,"#2f4a2c",3.5);
    ctx.font="bold 11px Georgia";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#2b3324cc";ctx.strokeText(label,x,y+28);ctx.fillStyle="#fbf6de";ctx.fillText(label,x,y+28);
    ctx.restore();
  }
  function drawTip(x,y,text) {
    ctx.save();ctx.font="bold 13px Georgia";
    const width=ctx.measureText(text).width+18;
    ctx.fillStyle="#f6f3e2f2";ctx.fillRect(x,y-13,width,26);ctx.strokeStyle="#b89755";ctx.lineWidth=1.5;ctx.strokeRect(x,y-13,width,26);
    ctx.fillStyle="#2f432f";ctx.textBaseline="middle";ctx.fillText(text,x+9,y+1);ctx.restore();
  }
  // Recruiting markers, the band's marker and a preview of the defence about to be built.
  function drawControls() {
    if(state.ghost&&popup?.kind==="ground") {
      const d=defences[state.ghost];
      ctx.save();ctx.globalAlpha=.6;drawObstacle({x:popup.x,y:popup.y,width:d.width,hp:d.hp,maxHp:d.hp,type:state.ghost});ctx.restore();
      if(overlaps(popup.x,popup.y,d.width)) { ctx.strokeStyle="#c0392b";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(popup.x,popup.y,d.width+12,16,0,0,Math.PI*2);ctx.stroke(); }
    }
    if(popup?.kind==="ground") { ctx.strokeStyle="#f5e4ad";ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.ellipse(popup.x,popup.y+2,38,11,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]); }
    if(state.phase==="defeat")return;
    const hover=state.hover;
    RECRUIT_SPOTS.forEach((spot,lane)=>{
      const count=state.soldiers.filter(s=>s.lane===lane).length, hot=hover?.kind==="lane"&&hover.index===lane;
      drawPlus(spot.x,spot.y,`${count}/24`,{hot,off:count>=24||state.gold<RECRUIT_COST});
      if(hot) {
        // A card showing who will be recruited.
        const x=spot.x+24, y=spot.y-70;
        ctx.save();ctx.fillStyle="#f6f3e2f2";ctx.fillRect(x,y-14,70,72);ctx.strokeStyle="#b89755";ctx.lineWidth=1.5;ctx.strokeRect(x,y-14,70,72);
        drawSoldier(ctx,x+25,y+52,{army:scenario.defender,kind:"friendly",facing:1,moving:false,time:state.time});ctx.restore();
        drawTip(x,y+72,count>=24?"Company at full strength":`Recruit · ${scenario.rifle.name} · ✦ ${RECRUIT_COST}`);
      }
    });
    WORKS_SPOTS.forEach((spot,lane)=>{
      const level=state.works[lane], next=works.upgrade(scenario.id,level), hot=hover?.kind==="works"&&hover.index===lane;
      if(next) drawPlus(spot.x,spot.y,level?"WORKS ★":"WORKS",{hot,off:state.gold<next.cost});
    });
    const {level}=state.band;
    const marker=bandMarker();
    drawPlus(marker.x,marker.y,level?`BAND ${"★".repeat(level)}`:"DRUM BAND",{hot:hover?.kind==="band"});
  }
  // An enemy field gun and its crew, laid on the defenders.
  function drawGun(e) {
    const size=PIECES[e.kind].size*gunSize();
    ellipse(ctx,e.x,e.y+2,36*size,6*size,"#2f3a2444");
    ctx.save();ctx.translate(e.x,e.y);ctx.scale(-size,size);
    artillery.draw(ctx,e.spec.art,{x:0,y:0,angle:-.04,since:e.since,period:e.kind==="mg"?.12:9,progress:clamp(e.since/3,0,1),time:state.time,crew:uniformOf(e.crew),paint:e.spec.paint});
    ctx.restore();
    drawHealthBar(e.x,e.y-62*size,e.hp,e.maxHp,44*size);
  }
  function drawEnemy(e) {
    if(e.type==="gun") return drawGun(e);
    const boss=e.type==="boss", champion=e.type==="champion", scale=champion?1.6:boss?1.45:1;
    const kind=boss?"flag":champion?"infantry":e.type;
    const top=e.y-(e.z||0)-healthBarHeight(kind,e.mounted)*scale*figureSize();
    // A blow rocks the attacker forward into whatever he is striking.
    const lunge=e.strike?Math.sin((1-e.strike/.32)*Math.PI):0;
    drawUnit(e,e.x-lunge*11,e.y,{army:armyOf(e),kind,mounted:e.mounted,charging:(e.charging&&e.moving)||(e.atWall&&!e.mounted),moving:e.moving,facing:-1,hit:e.hit,scale});
    drawHealthBar(e.x,top,e.hp,e.maxHp,champion?110:boss?70:22);
    if(boss||champion) { const name=(champion?scenario.champion.name:scenario.commander).toUpperCase(); ctx.font="bold 13px Georgia";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#2d2418";ctx.strokeText(name,e.x,top-6);ctx.fillStyle="#f6e4a8";ctx.fillText(name,e.x,top-6);ctx.textAlign="start"; }
  }
  // The general's health, large across the top of the field.
  function drawChampionBar() {
    const e=state.enemies.find(enemy=>enemy.type==="champion");
    if(!e) return;
    const width=520, x=(W-width)/2, y=44;
    ctx.save();ctx.textAlign="center";
    if(phone.matches) {
      // Fit it into the sky between the gun positions and the control bar.
      const view=canvas.getBoundingClientRect(), bar=document.querySelector(".top-actions").getBoundingClientRect(), zoom=W/view.width;
      const from=430, to=(bar.left-8-view.left)*zoom;
      ctx.translate((from+to)/2, (bar.top-view.top)*zoom);
      const fit=Math.min(1.1,(to-from)/(width+20)); ctx.scale(fit,fit); ctx.translate(-W/2,32-y);
    }
    ctx.fillStyle="#201a14dd";ctx.fillRect(x-10,y-32,width+20,62);ctx.strokeStyle="#d8b35a";ctx.lineWidth=2;ctx.strokeRect(x-10,y-32,width+20,62);
    ctx.fillStyle="#f6e4a8";ctx.font="bold 19px Georgia";ctx.fillText(scenario.champion.name.toUpperCase(),W/2,y-12);
    ctx.fillStyle="#4a2622";ctx.fillRect(x,y-4,width,13);ctx.fillStyle=e.enraged?"#e0633f":"#c23b30";ctx.fillRect(x,y-4,width*clamp(e.hp/e.maxHp,0,1),13);
    ctx.fillStyle="#d8d0bc";ctx.font="italic 12px Georgia";ctx.fillText(scenario.champion.title,W/2,y+23);
    ctx.restore();
  }
  const darkness=document.createElement("canvas"); darkness.width=W/4; darkness.height=H/4;
  function drawWeather() {
    const modifier=state.plan.modifier;
    if(state.phase!=="battle"||!modifier)return;
    if(modifier==="night") {
      // A dark veil with holes cut by lanterns, muzzle flashes and shell bursts.
      const c=darkness.getContext("2d");
      c.globalCompositeOperation="source-over";c.clearRect(0,0,W/4,H/4);c.fillStyle="rgba(10,18,44,.64)";c.fillRect(0,0,W/4,H/4);
      c.globalCompositeOperation="destination-out";
      const light=(x,y,r,strength=1)=>{const g=c.createRadialGradient(x/4,y/4,0,x/4,y/4,r/4);g.addColorStop(0,`rgba(0,0,0,${strength})`);g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect((x-r)/4,(y-r)/4,r/2,r/2);};
      light(200,430,420,.8);
      for(const y of LANES) light(620,y,170,.75);
      for(const b of state.branches) if(b.since<.15) light(b.x+60,b.y,260);
      if(state.band.men.length) light(555,550,140,.75);
      for(const s of state.soldiers) if(s.since<.1) light(soldierPosition(s).x+40,soldierPosition(s).y-25,90);
      for(const p of state.fx.puffs) if(p.ring) light(p.x,p.y,300);
      if(state.aim.active) light(state.aim.x,state.aim.y,190,.85);
      ctx.drawImage(darkness,0,0,W,H);
    } else if(modifier==="fog") {
      const g=ctx.createLinearGradient(700,0,W,0);g.addColorStop(0,"rgba(226,229,220,0)");g.addColorStop(.55,"rgba(226,229,220,.62)");g.addColorStop(1,"rgba(226,229,220,.9)");
      ctx.fillStyle=g;ctx.fillRect(700,250,W-700,H-250);
      for(let i=0;i<9;i++) ellipse(ctx,800+((i*211+state.time*14)%1100),470+(i*67)%200,130,30,"rgba(232,234,226,.3)");
    } else if(modifier==="rain") {
      ctx.fillStyle="rgba(48,62,86,.2)";ctx.fillRect(0,0,W,H);
      ctx.strokeStyle="rgba(214,226,240,.55)";ctx.lineWidth=1.2;ctx.beginPath();
      for(let i=0;i<220;i++){const x=(i*137+state.time*220)%(W+100)-50,y=(i*311+state.time*900)%H;ctx.moveTo(x,y);ctx.lineTo(x-5,y+20);}
      ctx.stroke();
    }
  }
  function frame(timestamp) {
    const dt=last?Math.min((timestamp-last)/1000,.05):0;last=timestamp;
    if(!paused&&!upright.matches)update(dt);
    draw();requestAnimationFrame(frame);
  }
  function pointerPosition(event) {
    const rect=canvas.getBoundingClientRect();
    return {x:(event.clientX-rect.left)*W/rect.width,y:(event.clientY-rect.top)*H/rect.height};
  }
  // One small menu on the battlefield serves the gun positions, open ground and the band.
  const bandMarker = () => state.band.level?{x:545,y:622}:{x:558,y:546};
  // Between waves the bandsmen themselves open the menu too; in battle they must not get in the way of aiming.
  const onBand = (p,reach) => distance(p,bandMarker())<reach || state.phase==="prep"&&state.band.men.some(m=>Math.hypot(p.x-m.x,p.y-(m.y-20))<18);
  function targetAt(p, reach) {
    const lane=RECRUIT_SPOTS.findIndex(spot=>distance(p,spot)<reach*.8);
    if (lane>=0) return {kind:"lane", index:lane};
    const front=WORKS_SPOTS.findIndex((spot,i)=>state.works[i]<2 && distance(p,spot)<reach*.8);
    if (front>=0) return {kind:"works", index:front};
    let index=-1, closest=reach;
    state.branches.forEach((b,i)=>{const d=Math.hypot(p.x-b.x,p.y-(b.y-10));if(d<closest){closest=d;index=i;}});
    if (index>=0) return {kind:"branch", index};
    if (onBand(p,reach)) return {kind:"band"};
    return isGround(p) ? {kind:"ground", x:p.x, y:p.y} : null;
  }
  function closePopup() {
    clearTimeout(menuTimer); clearTimeout(restTimer); popup=null;
    if (state) state.ghost=null;
    branchMenu.classList.add("hidden");
  }
  function scheduleClose() {
    clearTimeout(menuTimer); menuTimer=setTimeout(closePopup,400);
  }
  function openPopup(next) {
    if (state.phase==="defeat") return;
    clearTimeout(menuTimer); clearTimeout(restTimer);
    const same=popup && popup.kind===next.kind && popup.index===next.index && next.kind!=="ground";
    popup=next; state.ghost=null;
    if (!same || branchMenu.classList.contains("hidden")) renderPopup();
  }
  const option = (attribute,title,detail,disabled=false,picture="") => `<button class="branch-option" ${attribute} ${disabled?"disabled":""}>${picture}<strong>${title}</strong><small>${detail}</small></button>`;
  function popupContent() {
    if (popup.kind==="branch") {
      const b=state.branches[popup.index];
      return [`${scenario.spot} ${String(popup.index+1).padStart(2,"0")}`, "CHOOSE A WEAPON", weapons.map((w,i)=>{
        const unlocked=testMode||state.wave>=w.wave, equipped=b.weapon===i;
        return option(`data-menu-weapon="${i}"`, w.name, equipped?"EQUIPPED":unlocked?`✦ ${w.price} · ${w.detail} · ${reloadText(w)} s`:`UNLOCKS WAVE ${w.wave}`, !unlocked||equipped, weaponImage(scenario.id,i));
      }).join("")];
    }
    if (popup.kind==="works") {
      const level=state.works[popup.index], next=works.upgrade(scenario.id,level);
      const title=`${laneNames[popup.index].toUpperCase()} COMPANY`;
      if (!next) return [title, "FULLY FORTIFIED", option("disabled", "The works are complete", "Nothing more to raise here", true, worksImage(1))];
      return [title, `IMPROVE THE WORKS · ${level+1} OF 2`, option("data-works", next.name, `✦ ${next.cost} · ${next.detail}`, state.gold<next.cost, worksImage(level))];
    }
    if (popup.kind==="ground") {
      return ["OPEN GROUND", "BUILD A DEFENCE", Object.entries(defences).map(([type,d])=>option(`data-defence="${type}"`, d.name, `✦ ${d.cost} · ${d.hp} strength`, false, defenceImage(type))).join("")];
    }
    const {level,tune}=state.band, next=bandRanks[level];
    const bandsman=kind=>image(soldierSource(scenario.defender,kind));
    const hire=next?option("data-hire", level?`Enlarge: ${next.name}`:"Muster a drum band", `✦ ${next.cost} · ${level?"two more men · stronger tunes":"officer, flag and drummer"}`, false, bandsman(["officer","bugler","drummer"][level])):"";
    const fallen=fallenPlaces();
    const replace=fallen.length?option("data-replace", `Replace the fallen (${fallen.length})`, `✦ ${fallen.length*REPLACE_COST}`, false, bandsman(BAND_PLACES[fallen[0]][0])):"";
    const silent=!hasMusicians();
    const choices=level?[
      option('data-tune="march"', scenario.tunes.march.title, `MARCH · reload ${10*level}% faster${silent?" · needs a drummer":""}`, tune==="march"),
      option('data-tune="anthem"', scenario.tunes.anthem.title, `ANTHEM · heals ${(1.2*level).toFixed(1)} per second${silent?" · needs a drummer":""}`, tune==="anthem"),
      option('data-tune="rest"', "Rest the band", "SILENCE · officer and flag still help", tune==="rest")
    ].join(""):"";
    const boosts=[bandAlive("officer")&&"OFFICER +20% DAMAGE", bandAlive("flag")&&"FLAG −20% WOUNDS"].filter(Boolean).join(" · ");
    return ["THE DRUM BAND", level?boosts||bandRanks[level-1].name.toUpperCase():"BOOSTS THE FIRING LINE", choices+replace+hire];
  }
  function renderPopup() {
    const [title,subtitle,buttons]=popupContent();
    branchMenu.innerHTML=`<div class="branch-menu-title"><span>${title}</span><span>${subtitle}</span></div><div class="branch-menu-grid">${buttons}</div>`;
    branchMenu.classList.remove("hidden");
    const anchor=popup.kind==="branch"?state.branches[popup.index]:popup.kind==="band"?bandMarker():popup.kind==="works"?WORKS_SPOTS[popup.index]:popup;
    const field=canvas.getBoundingClientRect(), frame=canvas.parentElement.getBoundingClientRect();
    const scale=field.width/W, left=field.left-frame.left+anchor.x*scale, top=field.top-frame.top+anchor.y*scale;
    const width=branchMenu.offsetWidth, height=branchMenu.offsetHeight;
    // Ground menus sit above the spot so the preview stays in view; on a phone they open beside the finger.
    const beside=popup.kind==="ground"&&phone.matches, above=!beside&&popup.kind!=="branch";
    const x=beside?(left<frame.width/2?left+40:left-width-40):above?left-width/2:left+18*scale+6;
    // The band's menu clears the whole band, flag and all.
    const y=above?top-height-(popup.kind==="band"?170:45)*scale-8:top-height/2;
    branchMenu.style.left=`${clamp(x,4,Math.max(4,frame.width-width-4))}px`;
    branchMenu.style.top=`${clamp(y,4,Math.max(4,frame.height-height-4))}px`;
  }
  const reachFor = event => event.pointerType==="touch" ? Math.max(30,20*W/canvas.getBoundingClientRect().width) : 30;
  // A held finger aims, so on open ground only a tap asks for defences: one between waves, two in battle.
  let press = null, lastTap = null, aimFinger = null;
  // A finger hides what is under it. With the right thumb, the marker lands about 5 m to its left, between the hands.
  const TOUCH_LEAD = 140;
  const aimAhead = p => { if(state.phase==="battle") state.aim={x:Math.max(10,p.x-TOUCH_LEAD), y:p.y, active:true, held:true}; };
  canvas.addEventListener("pointermove",e=>{
    const p=pointerPosition(e);
    if(e.pointerType==="touch") { if(e.pointerId===aimFinger) aimAhead(p); return; }
    state.aim={...p,active:true};
    if(state.phase==="defeat")return;
    const target=targetAt(p,reachFor(e));
    state.hover=target&&target.kind!=="ground"&&target.kind!=="branch"?target:null;
    canvas.style.cursor=target&&target.kind!=="ground"?"pointer":"crosshair";
    clearTimeout(restTimer);
    if(target?.kind==="branch"||(target?.kind==="band"||target?.kind==="works")&&state.phase==="prep") return openPopup(target);
    if(popup?.kind==="ground"&&distance(popup,p)<90) return clearTimeout(menuTimer);
    if(popup) scheduleClose();
    // Resting the pointer on open ground between waves offers the defences.
    if(target?.kind==="ground"&&state.phase==="prep") restTimer=setTimeout(()=>openPopup(target),350);
  });
  canvas.addEventListener("pointerleave",e=>{
    // Lifting a finger also "leaves", and must neither lose the marker nor close the menu it has just opened.
    if(e.pointerType==="touch")return;
    state.aim.active=false;
    state.hover=null;clearTimeout(restTimer);if(popup)scheduleClose();
  });
  canvas.addEventListener("pointerdown",e=>{
    e.preventDefault(); const p=pointerPosition(e);
    press=null;
    if(state.phase==="defeat")return;
    const target=targetAt(p,reachFor(e));
    if(e.pointerType!=="touch") state.aim={...p,active:true};
    else if(!target||target.kind==="ground") { aimFinger=e.pointerId; aimAhead(p); }
    if(target?.kind==="lane") { closePopup(); recruit(target.index); }
    else if(target?.kind==="ground"&&e.pointerType==="touch") { if(popup) closePopup(); else press={target,x:e.clientX,y:e.clientY,time:e.timeStamp}; }
    else if(target) openPopup(target);
    else closePopup();
  });
  canvas.addEventListener("pointerup",e=>{
    if(e.pointerType!=="touch")return;
    if(e.pointerId===aimFinger) aimFinger=null;
    const tap=press&&e.timeStamp-press.time<300&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<12?press:null;
    press=null;
    if(!tap){lastTap=null;return;}
    const double=lastTap&&tap.time-lastTap.time<450&&Math.hypot(tap.x-lastTap.x,tap.y-lastTap.y)<40;
    lastTap=tap;
    if(state.phase==="prep"||double){lastTap=null;openPopup(tap.target);}
  });
  canvas.addEventListener("pointercancel",e=>{press=null;if(e.pointerId===aimFinger)aimFinger=null;if(e.pointerType!=="touch")state.aim.active=false;});
  branchMenu.addEventListener("pointerenter",()=>clearTimeout(menuTimer));
  branchMenu.addEventListener("pointerleave",e=>{if(e.pointerType==="touch")return;state.ghost=null;scheduleClose();});
  branchMenu.addEventListener("pointerover",e=>{state.ghost=e.target.closest("[data-defence]")?.dataset.defence||null;});
  branchMenu.addEventListener("click",e=>{
    const button=e.target.closest("button");
    if(!button||!popup)return;
    const {menuWeapon,defence,tune}=button.dataset;
    if(menuWeapon!==undefined) { const {index}=popup; closePopup(); build(index,Number(menuWeapon)); }
    else if(defence) { if(place(popup.x,popup.y,defence)) closePopup(); }
    else if(tune) chooseTune(tune);
    else if("hire" in button.dataset) hireBand();
    else if("replace" in button.dataset) replaceBandsmen();
    else if("works" in button.dataset) { const {index}=popup; closePopup(); buildWorks(index); }
  });
  $("start-wave").addEventListener("click",startWave);
  $("sound").addEventListener("click",()=>{state.sound=!state.sound;if(!state.sound)chants.hush();audio.setEnabled(state.sound);updateSound();updateMusic();if(state.sound)sound("build");});
  audio.onFail(()=>{state.sound=false;updateSound();updateMusic();});
  $("restart").addEventListener("click",()=>{reset();});
  $("replay").addEventListener("click",()=>{reset();});
  $("hold-on").addEventListener("click",holdOn);
  ui.special.addEventListener("click",useSpecial);
  window.addEventListener("keydown",e=>{
    if(paused)return;
    if(e.key===" "&&state.phase==="battle"){e.preventDefault();if(!e.repeat)useSpecial();}
    if("123".includes(e.key)&&e.key&&!e.repeat) recruit(Number(e.key)-1);
    if(e.key==="Escape")closePopup();
  });
  window.HometreeGame={
    load,
    weaponImage,
    closePopup,
    pause(on){paused=on;if(on){chants.hush();if(!state.aim.held)state.aim.active=false;aimFinger=null;closePopup();audio.ambience({march:0,gallop:0,crowd:0});}updateMusic();},
    get testMode(){return testMode;},
    get current(){return scenario.id;}
  };
  reset();requestAnimationFrame(frame);
})();
