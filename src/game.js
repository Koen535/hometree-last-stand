(() => {
  "use strict";

  const W = 1800, H = 700, TREE = 385;
  const {armies, cycle, drawDropped, drawSoldier, drawGrenade, drawFallenHorse, drawHorsePart, horseFalls, drawFlag, drawStandard, healthBarHeight} = window.HometreeUniforms;
  const reactions = window.HometreeReactions;
  const artillery = window.HometreeArtillery;
  const maps = window.HometreeMaps;
  const ship = window.HometreeShip, camp = window.HometreeCamp;
  const mission = window.HometreeRorke;
  const walls = window.HometreeWalls;
  const fortress = window.HometreeLiege;
  const works = window.HometreeWorks;
  const report = window.HometreeStats;
  const {list:scenarios, modifiers, get:getScenario} = window.HometreeScenarios;
  const {plan:planAttack, lanes:LANES, laneNames} = window.HometreeAttacks;
  const GROUND = window.HometreeGround, LANE_GAP = LANES[1]-LANES[0];
  // The strip of open ground attackers may walk.
  const FIELD = [LANES[0]-20, Math.min(650, LANES[2]+LANE_GAP*.4)];
  // Distances across a company, written for the desktop file spacing and widened with it.
  const spread = distance => distance*GROUND.step/7;
  // Order in which the files of a company fill, from the centre outwards.
  const FILES = [5,6,4,7,3,8,2,9,1,10,0,11];
  const STEP_UP = .4, SPECIAL_COOLDOWN = 20;
  // The "+" behind each company, and the one ahead of its works.
  const RECRUIT_SPOTS = LANES.map(y => ({x:496, y:y-8}));
  const WORKS_SPOTS = LANES.map(y => ({x:778, y:y-8}));
  // Attackers slow down once past BELT_FROM; each obstacle belt starts that SLOW_STEP farther out in its lane.
  const BELT_FROM = 675, SLOW_STEP = 90;
  // The breastwork stands a little ahead of the firing line, clear of the men's bodies.
  const WORKS_AT = 712;
  const CLOSE_PACE = .4, UPHILL = .84;
  const rowsIn = lane => Math.max(0,state.works[lane]-works.walls);
  // Generals shrug off half of each belt; sappers cross it like ordinary infantry.
  const slowFrom = e => {
    const y=e.y-(e.drop||0), lane=nearestLane(y), rows=rowsIn(lane), heavy=e.type==="boss"||e.type==="champion";
    const reach=rows ? beltX(y,lane,rows)+20-BELT_FROM : 0;
    return BELT_FROM+reach*(heavy?.5:1);
  };
  const pastFieldLine = e => scenario.fort && (e.pastFieldLine ||= e.x <= fortress.FIELD_LINE);
  const coreAssault = () => scenario.fort && !standing();
  const closePace = e => coreAssault() ? fortress.CORE_ADVANCE : pastFieldLine(e) ? 1 : (e.slowed ||= e.x <= slowFrom(e)) ? CLOSE_PACE : 1;
  // Obstacle rows bow out in an arc round the front of a machine-gun nest, so the wire never runs through it.
  const roundNests = (x,y) => {
    const nests=scenario.camp||scenario.fort?camp.NESTS:scenario.mission?[mission.spots[0]]:scenario.ship?state.branches.filter(g=>g.x>walls.at(g.y)).map(g=>[g.x,g.y]):[];
    return nests.reduce((at,[nx,ny])=>{
      const radius=66*gunSize()+22*figureSize();
      return Math.max(at,nx+Math.sqrt(Math.max(0,radius**2-(y-ny)**2)));
    },x);
  };
  const beltX = (y,lane,row) => roundNests(BELT_FROM+SLOW_STEP-20
    +(scenario.ship?shipLine(y)-640:scenario.mission?mission.lineAt(y)-WORKS_AT+45*figureSize():lineLean(y,lane))+35,y)+(row-1)*SLOW_STEP;
  const RECRUIT_COST = 45, RECRUIT_CAP = 16, RECRUIT_SPEED = 90, REPLACE_COST = 40;
  // Attackers bring only light field guns and machine guns, and unlimber them as soon as they reach the field.
  // They fire as fast as the defenders' guns of the same pattern, for `supply` seconds, then run out of ammunition.
  const PIECES = {
    field:{hp:1, speed:70, stop:[1470,1520], supply:24, gold:40, size:1},
    mg:{hp:.7, speed:80, stop:[1455,1505], supply:18, gold:40, size:1},
    howitzer:{hp:1.3, speed:55, stop:[1510,1550], supply:36, gold:70, size:1.05},
    bertha:{hp:1, speed:45, stop:[1350,1380], supply:Infinity, gold:150, size:1.25}
  };
  // Where the defenders' guns stand in a camp, light howitzers are brought up to hunt them over the line.
  const COUNTER = {
    waves:[4,6,9,11,13,15,17,19,20], second:12, scatter:[18,90], gunDamage:.3,
    spec:{name:"155 mm Rimailho howitzer", art:"howitzer", reload:6, damage:85, splash:62, smoke:1.8, sound:["canister",.7], paint:{}, counter:true}
  };
  // Snipers lie up far behind the assault, out of rifle range, and pick off single men.
  // A sniper's hit kills outright, so he misses more often than he hits.
  const SNIPER = {spot:[1400,1640], rounds:24, odds:.2, first:[1,2], wait:[2.2,2.8]};
  // How hard enemy fire hits breastworks and the tree, for each point of its damage.
  const SIEGE = {works:1.5, tree:.025, damage:1.6};
  // The drum band stands right behind the centre company. Larger bands fill more of these places.
  const BAND_PLACES = [["officer",582,3],["flag",556,-13],["drummer",558,21],["drummer",546,-35],["bugler",546,43],["drummer",522,-23],["bugler",522,31]].map(([kind,x,offset])=>[kind,x,LANES[1]+spread(offset)]);
  const BAND_SIZE = [0,3,5,7], BAND_HP = {officer:130, flag:110, drummer:90, bugler:90, piper:90};
  const heroPosition = () => ({x:scenario.fort?304:520, y:scenario.fort
    ? Math.max(LANES[1]-spread(75),GROUND.wallTop+18+spread(44)) : LANES[1]-spread(75)});
  // The hero's bodyguard: picked men, twice a rifleman's match, posted round him.
  const GUARD_POSTS = [[22,-24],[22,24],[-20,-44],[-20,44]], GUARD_COST = 90, GUARD_HP = 180;
  // On top of each scenario's own gold, so the first wave meets a gun and a firm line.
  const WAR_CHEST = 250, STARTING_MEN = 2;
  // Attackers grow a little tougher each wave until wave eleven; after that only their numbers grow.
  const HP_GROWTH = .03, HP_PLATEAU = 10;
  // The opening waves are green troops: a little weaker, and hitting softer, until wave five.
  const greenness = wave => Math.min(1, .8+.05*(wave-1));
  // From wave eleven the attackers tire: each wave they hit a little softer.
  const WEARY = .035, weariness = wave => 1-WEARY*clamp(wave-10,0,10);
  // Each man is worth less as the armies swell, so the treasury never runs away.
  const BOUNTY_FADE = .1;
  // The armies march in greater numbers, so each man pays that much less.
  const CROWD = 1.25;
  // Places from which attackers can strike the wall: two deep along its whole length.
  const SLOT_ROWS = 10, SLOT_COLUMNS = 2;
  const slotY = slot => GROUND.slotTop+Math.floor(slot/SLOT_COLUMNS)*GROUND.slotStep+(slot%SLOT_COLUMNS)*7;
  // The scenario's general arrives in this wave; beating it wins the battle.
  const FINAL_WAVE = 20, COUNTDOWN = 10, BOUNTY_BONUS = {veterans:1.3, march:1.25};
  const bandRanks = [
    {name:"Drummer", cost:150, volume:.6},
    {name:"Drums and bugles", cost:200, volume:.7},
    {name:"Regimental band", cost:300, volume:.8}
  ];
  const stats = {
    infantry:{hp:75,speed:70,damage:2,gold:6},
    armored:{hp:145,speed:52,damage:4,gold:12},
    cavalry:{hp:92,speed:128,damage:3,gold:9},
    flag:{hp:100,speed:70,damage:2,gold:11},
    bugler:{hp:90,speed:70,damage:2,gold:10},
    gun:{hp:240,speed:48,damage:0,gold:40},
    boss:{hp:1500,speed:52,damage:10,gold:90},
    sapper:{hp:105,speed:66,damage:4,gold:13},
    officer:{hp:130,speed:70,damage:3,gold:20},
    sniper:{hp:70,speed:80,damage:3,gold:18},
    champion:{hp:9000,speed:30,damage:14,gold:500}
  };
  const $ = id => document.getElementById(id);
  const canvas = $("battlefield"), ctx = canvas.getContext("2d");
  let scenario = scenarios[0], weapons = scenario.arms, landscape = maps.scenery(scenario), paused = false, manualPaused = false, mapPaused = false;
  // Seconds for fog, dust or rain to roll in or clear.
  const WEATHER_TURN = {fog:7, dust:7, rain:7};
  // How far each weather has set in, 0 to 1, and the same eased for drawing; night follows the time of day.
  const setIn = {fog:0, dust:0, rain:0}, air = {night:0, ...setIn};
  let airClock = 0, skyShade = "", day;
  // Each wave brings the next time of day, which comes on gradually over this many seconds.
  const DAY_TURN = 40;
  // Shell holes linger for half a minute, then fade back into the field.
  const CRATER = {stays:30, fade:8};
  const craters = [];
  const rand = (a,b) => a + Math.random() * (b-a);
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const reloadText = w => w.reload < .09 ? "0.085" : w.reload.toFixed(2);
  const audio = window.HometreeAudio;
  // The field officer stands behind the companies, clear of the recruiting markers and the band.
  const newOfficer = () => ({kind:"officer", x:584, y:LANES[0]-9, hp:160, maxHp:160, melee:rand(0,1), seed:3});
  const enemyArmy = () => scenario.enemy || cycle[(state.wave-1)%cycle.length];
  // Mixed armies (Peking) give each man his own uniform.
  const armyOf = e => e.crew ? e.crew : e.type==="champion" ? scenario.champion.key : scenario.enemies?.[e.id%scenario.enemies.length] || enemyArmy();
  const defenderOf = s => scenario.defenders?.[Math.floor(s.seed*7)%scenario.defenders.length] || scenario.defender;
  const spotName = () => scenario.spot.toLowerCase();
  // Enemy officers drive on everyone near them; the rallying does not stack with a bugle call.
  const RALLY = {radius:170, pace:1.7}, BUGLE_PACE = 1.35;
  // The final rush with the bayonet: it starts once their rounds are fired, or `from` this far short of the works.
  const CHARGE = {from:330, pace:1.7, cap:2.3, ready:.7};
  const CHARGERS = new Set(["infantry","armored","cavalry","officer"]);
  // Seconds a bayonet or lance thrust is on screen.
  const STRIKE = .5, APPEAR = .6;
  const stabbing = unit => unit.strike ? 1-unit.strike/STRIKE : undefined;
  // About one Zulu in seven carried a captured or traded Martini-Henry.
  const ZULU_GUNS = 1.5;
  // Sappers join the assault and stop only to lob their grenades.
  const SAPPER = {bombs:3, range:[170,260]};
  const GRENADE = {radius:40, wound:195, men:4, works:135};
  const ASSAULT_ARMOR = {light:.6,shogitai:.6};
  // Companies hold their fire until the enemy is within effective range; only guns reach farther.
  const RIFLE_SPEED = 1000, RIFLE_RANGE = 500, RIFLE_DAMAGE = 24;
  // Positions firing small arms; like the riflemen they can't harm a shielded gun.
  const SMALL_ARMS = new Set(["squad","scout","sharps","colts"]);
  // How long a barrage shell's whistle lasts before it bursts.
  const BARRAGE_WHISTLE = 1.2;
  // Blasts weaken towards their edge: full force within this share of the radius, this much at the rim.
  const FALLOFF = {core:.4, edge:.5};
  // Guns standing on an open deck can be fought for: this much punishment each takes.
  const DECK_GUN = {hp:320, great:460, lure:150, front:30};
  let state, last = 0, popup = null, menuTimer;
  // After the fort falls the victors celebrate for this long before the results appear.
  const CELEBRATION = {results:5, men:40};
  const branchMenu = $("branch-menu");
  // Must match the media queries for the phone layout in style.css.
  const phone = matchMedia("(max-height:500px) and (pointer:coarse)");
  const upright = matchMedia("(orientation:portrait) and (max-width:600px) and (pointer:coarse)");
  const ui = {gold:$("gold"), health:$("health"), bar:$("health-bar"), wave:$("wave"), army:$("army"), type:$("wave-type"), message:$("message"), count:$("battle-count"), special:$("special")};
  // Phone screens are small, so men and guns are drawn larger there.
  const figureSize = () => GROUND.figure, gunSize = () => GROUND.gun;
  // Weather is shown in the sky rather than announced.
  const WEATHERS = new Set(["fog","rain"]);
  const modifierOf = plan => plan.modifier && !WEATHERS.has(plan.modifier) && {...modifiers[plan.modifier], ...scenario.modifierText?.[plan.modifier]};
  // The weather over the field: only while a wave is being fought. Some fogs are dust.
  const weatherNow = () => {
    const modifier=state.phase==="battle" ? state.plan.modifier : null;
    if (modifier==="fog" && scenario.modifierText?.fog?.name==="Dust cloud") return "dust";
    return WEATHERS.has(modifier) ? modifier : null;
  };
  function turnWeather() {
    const now=performance.now(), passed=Math.min((now-airClock)/1000,.1), weather=weatherNow();
    airClock=now;
    if (paused) { day=maps.hour(scenario,state.clock); return; }
    for (const kind in setIn) {
      const step=passed/WEATHER_TURN[kind];
      setIn[kind]=clamp(setIn[kind]+(weather===kind?step:-step),0,1);
      air[kind]=setIn[kind]*setIn[kind]*(3-2*setIn[kind]);
    }
    state.clock=Math.min(state.wave-1,state.clock+passed/DAY_TURN);
    day=maps.hour(scenario,state.clock); air.night=day.night;
    // The sky above the painted field is the same colour as its top edge.
    const shade=maps.sky(air,day);
    if (shade!==skyShade) canvas.parentElement.style.backgroundColor=skyShade=shade;
  }

  const newCover = levels => levels.map(level=>works.levels[level].hp);
  function reset() {
    if (state) silenceBugle();
    state = {
      gold:scenario.gold+WAR_CHEST, health:100, wave:1, phase:"prep", defeated:0,
      waveDefeated:0, spawned:0, summoned:0, quota:0, spawnClock:0, time:0,
      branches:(scenario.fort?fortress.spots:scenario.spots).map(([x,y]) => ({x,y,weapon:null,reload:0,since:99})), plan:planAttack(1,null,scenario),
      cupolas:scenario.fort?fortress.CUPOLAS.map(([x,y],i) => ({x,y,hp:fortress.CUPOLA.hp,maxHp:fortress.CUPOLA.hp,reload:i*1.6,since:99})):[],
      soldiers:[], enemies:[], projectiles:[], effects:[], fx:reactions.create(),
      tracers:[], barrage:[], special:0, rapid:0, works:[0,0,0], cover:newCover([0,0,0]),
      band:{level:0, tune:"march", men:[]}, hover:null,
      hospital:scenario.mission?{patients:mission.PATIENTS,saved:0,lost:0,burning:false,fireClock:mission.FIRE_INTERVAL,party:null,embers:[]}:null,
      aim:{x:1200,y:500,active:false}, shake:0, sound:state?state.sound:true, volley:0, cryClock:0,       callClock:5, wildClock:2,
      countdown:0, clock:0, won:false, bugles:[], officer:newOfficer(), grenades:[], hero:null, heroUsed:false, guard:[], party:null, victory:null,
      counter:[], balloon:null, balloonWrecks:[], fires:{}
    };
    for (let lane=0;lane<3;lane++) for (let i=0;i<STARTING_MEN;i++) enlist(lane,false,!!scenario.mission&&i===1);
    // The Jäger and the mission garrison have already prepared their first line.
    if (scenario.camp || scenario.mission) { state.works=[1,1,1]; state.cover=newCover(state.works); }
    for (const [spot,choice] of scenario.start||[]) mount(state.branches[spot],choice);
    report.begin({scenario:scenario.id, title:scenario.title, mode:"campaign", balance:balanceSheet()});
    $("defeat-overlay").classList.add("hidden");
    $("victory-overlay").classList.add("hidden");
    manualPaused=false;
    syncPause();
    closePopup();
    updateSound();
    updateMusic();
    // The same name and year as the battle's label on the war map.
    $("hold-name").textContent = scenario.title;
    $("hold-year").textContent = scenario.at ? scenario.year.replace(/^[A-Za-z]+ /,"") : "LEGEND";
    for (const kind in setIn) setIn[kind]=air[kind]=0;
    craters.length=0;
    $("fallen-text").textContent = scenario.fallen;
    canvas.setAttribute("aria-label",`${scenario.title} battlefield. Press 1, 2 or 3 to recruit to a lane${scenario.fort||scenario.mission?", or 4, 5 or 6 to man its rampart":""}. Hover or tap a gun position to choose a weapon, and point at enemies to fire.`);
    message("");
    sync();
  }
  // The numbers a report was fought with, so reports from different versions can be told apart.
  const balanceSheet = () => ({hpGrowth:HP_GROWTH, hpPlateau:HP_PLATEAU, weary:WEARY, bountyFade:BOUNTY_FADE, crowd:CROWD, strength:scenario.strength, rifleDamage:RIFLE_DAMAGE, rifle:scenario.rifle.name,
    enemies:stats, grenades:{...GRENADE}, assaultArmor:{...ASSAULT_ARMOR}, protection:works.levels.map(level=>1-level.shelter),
    companyCap:scenario.companyCap||RECRUIT_CAP, commanderReload:scenario.commanderReload,
    commandersPerWave:scenario.commandersPerWave, finalAssault:scenario.finalAssault,
    hospital:scenario.mission?{patients:mission.PATIENTS,fireInterval:mission.FIRE_INTERVAL,extinguishCost:mission.EXTINGUISH_COST,rescueReward:mission.REWARD}:undefined,
    missionDefense:scenario.mission?{frontCap:scenario.companyCap,wallCap:scenario.companyCap,wallRanks:2,frontRangedProtection:0,wallProtectionByLevel:works.levels.map(level=>1-level.shelter),frontGatlingPositions:1,rearArtilleryPositions:mission.spots.length-1}:undefined,
    foredeckSnipers:scenario.foredeckSnipers?{waves:scenario.foredeckSnipers,rounds:SNIPER.rounds,hitChance:SNIPER.odds,reload:SNIPER.wait}:undefined,
    special:{...scenario.special,cooldown:SPECIAL_COOLDOWN}, healing:{song:"anthem",hpPerSecondPerBandLevel:1.2,automaticRecovery:false},
    fort:scenario.fort?{cupola:{...fortress.CUPOLA},bertha:{hp:fortress.BERTHA.hp,hpPerWave:fortress.BERTHA.perWave,damage:fortress.BERTHA.damage,reload:fortress.BERTHA.spec.reload,escort:fortress.BERTHA.escort,stop:PIECES.bertha.stop},
      enemyFieldGun:{...enemyPark().field,damageMultiplier:SIEGE.damage}, machineGunsPersistent:true,
      rangedProtection:1-fortress.SHELTER,coreFireProtection:1-fortress.CORE_FIRE,fortressGunsIndestructible:true,
      undefendedAdvancePace:fortress.CORE_ADVANCE,companyCap:scenario.companyCap}:undefined,
    finalBoss:{hp:scenario.champion.hp, armor:scenario.champion.armor??.9, meleeReload:scenario.champion.reload, commandPost:scenario.champion.commandPost,
      brigadeInterval:scenario.champion.reinforcements?.interval, brigadeSize:scenario.champion.reinforcements?.men,
      armoredBrigades:!!scenario.champion.reinforcements?.armored, brigadeArmor:scenario.champion.reinforcements?.armor},
    arms:weapons.map(({name,price,reload,damage,mechanic,splash,pellets,wave})=>({name,price,reload,damage,mechanic,splash,pellets,unlocks:wave}))});
  // How the field stands, for the report at the start and end of a wave.
  function muster() {
    const guns={};
    for (const b of state.branches) if (b.weapon!==null) guns[weapons[b.weapon].name]=(guns[weapons[b.weapon].name]||0)+1;
    return {men:state.soldiers.length, fort:Math.round(state.health), gold:Math.floor(state.gold), guns, works:[...state.works],
      band:state.band.men.length, hero:!!state.hero, guard:state.guard.length,
      cupolas:scenario.fort?state.cupolas.map(c=>Math.round(c.hp)):undefined,
      hospital:state.hospital?{patients:state.hospital.patients,saved:state.hospital.saved,lost:state.hospital.lost,
        carrying:!!state.hospital.party?.carrying,burning:state.hospital.burning}:undefined};
  }
  function load(id) {
    scenario=getScenario(id); weapons=scenario.arms; landscape=maps.scenery(scenario);
    reset();
  }
  function updateSpecial() {
    const wait=Math.ceil(state.special), ready=!paused&&state.phase==="battle"&&wait<=0;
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
    ui.type.textContent = `· ${state.plan.name.toUpperCase()}${modifier?` · ${modifier.name.toUpperCase()}`:""}`;
    ui.count.classList.toggle("hidden",state.phase!=="battle");
    syncCount();
    updateSpecial();
    syncHospital();
    syncStart();
    $("pause").disabled=mapPaused||!["prep","battle","victory"].includes(state.phase);
    document.querySelector(".battle-frame").classList.toggle("party", !!state.party);
    if (popup) renderPopup();
  }
  function syncCount() {
    ui.count.textContent = `${state.enemies.length} ON THE FIELD · ${state.quota-state.spawned} TO COME`;
  }
  function syncStart() {
    $("start-wave").disabled = paused || state.phase !== "prep";
    $("start-wave").querySelector("span").textContent = state.phase === "battle" ? "WAVE UNDERWAY" : state.countdown>0 ? `NEXT WAVE IN ${Math.ceil(state.countdown)}` : "BEGIN WAVE";
  }
  function sound(name,options) { if (state.sound) return audio.play(name,options); }
  function updateMusic() {
    const tune=scenario.tunes[state.band.tune];
    const playing=(hasMusicians()||state.victory)&&tune&&state.sound&&!paused&&state.phase!=="defeat";
    audio.music(playing?`assets/music/${tune.file}.mp3`:null, playing?bandRanks[Math.max(0,state.band.level-1)].volume:0);
  }
  function syncPause() {
    paused=manualPaused||mapPaused;
    airClock=performance.now();
    const button=$("pause");
    button.setAttribute("aria-pressed",String(manualPaused));
    button.setAttribute("aria-label",manualPaused?"Resume game":"Pause game");
    button.title=manualPaused?"Resume (P or Escape)":"Pause (P or Escape)";
    button.textContent=manualPaused?"▶":"Ⅱ";
    button.disabled=mapPaused||!["prep","battle","victory"].includes(state.phase);
    canvas.inert=manualPaused;
    ui.special.inert=manualPaused;
    if (paused) {
      state.aim.active=false; aimFinger=null; closePopup();
      audio.ambience({march:0,gallop:0,crowd:0});
    }
    updateMusic(); updateSpecial(); syncStart();
    syncHospital();
  }
  function togglePause() {
    if (mapPaused || !["prep","battle","victory"].includes(state.phase)) return;
    manualPaused=!manualPaused; syncPause();
    $("pause").focus();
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
  // What each land sounds like: beds that play throughout, and calls heard now and then at dawn, by day or after dark.
  const land=(wind,day,night,dawn,noon,dark)=>({wind,day,night,calls:{dawn,day:noon,night:dark}});
  const FARMLAND=land(.55,{birds:1},{crickets:.6},["rooster","cuckoo"],["cuckoo","crow"],["owl","owl","dog"]);
  const FOREST=land(.6,{birds:1},{crickets:.6},["cuckoo"],["cuckoo","crow"],["owl","owl","greatowl"]);
  const SOUNDSCAPES={
    kotetsu:land(.6,{lapping:1,waves:.7},{lapping:1,waves:.7},["gull"],["gull","creak","gull"],["creak","creak","owl"]),
    lorraine:FARMLAND, mons:FARMLAND, liege:FARMLAND, morhange:FARMLAND, forest:FOREST, tannenberg:FOREST,
    pennsylvania:land(.5,{birds:.8,cicadas:.5},{crickets:1},["rooster"],["crow"],["greatowl","dog"]),
    crimea:land(.9,{birds:.3},{crickets:.5},["gull","rooster"],["gull","gull","crow"],["owl","dog"]),
    liaodong:land(.9,{cicadas:.3},{frogs:.6},["gull","rooster"],["gull","gull","crow"],["dog","owl"]),
    shandong:land(.8,{birds:.3,cicadas:.6},{frogs:1},["gull","rooster"],["gull","crow"],["dog","owl"]),
    peking:land(.35,{cicadas:1},{frogs:.5,crickets:.6},["rooster","dove"],["crow","dove"],["dog","dog","owl"]),
    balkan:land(.6,{birds:.4,cicadas:.7},{crickets:1},["rooster","dove"],["eagle","crow"],["owl","jackal"]),
    baler:land(.3,{jungle:1},{frogs:1,crickets:.5},["rooster","dove"],["dove"],["dog"]),
    sudan:land(.3,{desert:1},{desert:.6,crickets:.3},["dove"],["eagle"],["jackal","jackal","hyena"]),
    elherri:land(.3,{desert:.8,cicadas:.2},{desert:.5,crickets:.5},["rooster","dove"],["eagle"],["jackal","jackal","owl"]),
    samana:land(.8,{desert:.7},{desert:.3,crickets:.6},["dove"],["eagle","eagle","crow"],["jackal","owl"]),
    natal:land(.6,{birds:.3,cicadas:.9},{crickets:1,frogs:.4},["dove","rooster"],["dove","eagle"],["hyena","jackal"]),
    paardenberg:land(.55,{cicadas:.8},{crickets:.8,frogs:.6},["dove"],["dove","crow"],["jackal","hyena","owl"]),
    alamo:land(.5,{birds:.3,cicadas:.8},{crickets:1},["rooster","dove"],["eagle","crow"],["coyote","coyote","greatowl"]),
    bighorn:land(.85,{birds:.4,cicadas:.5},{crickets:.8},["eagle"],["eagle","crow"],["coyote","coyote","greatowl"])
  };
  const soundscape=()=>SOUNDSCAPES[scenario.theme]||FARMLAND;
  // The beds cross over as the light goes: the night ones start to come in with sundown.
  function countryside() {
    const weather=weatherNow(), {wind,day:light,night:dark}=soundscape();
    const night=clamp((air.night-.25)/.6,0,1), evening=Math.max(night,state.clock%4>1.5?day.glow*.6:0);
    const levels={wind:weather==="dust"||weather==="rain"?1:wind};
    const quiet=(state.phase==="battle"?.4:1)*(weather?.5:1);
    for (const [name,level] of Object.entries(light)) levels[name]=level*(1-Math.max(night,evening*.7))*quiet;
    for (const [name,level] of Object.entries(dark)) levels[name]=Math.max(levels[name]||0,level*evening);
    return levels;
  }
  function wildlife(dt) {
    state.wildClock-=dt;
    if (state.wildClock>0) return;
    const hour=state.clock%4, dark=air.night>.5;
    state.wildClock=dark?rand(3,7):rand(5,11);
    if (state.phase==="defeat"||weatherNow()==="rain") return;
    const pool=soundscape().calls[dark?"night":hour<.6||hour>3.5?"dawn":"day"];
    sound(pool[Math.random()*pool.length|0],{x:rand(0,W),gain:state.phase==="battle"?.7:1});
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
    audio.ambience({march:level(foot,50),gallop:level(horse,18),crowd:level(total,90)*(charging?1:.7),...countryside()},charging?1.45:1.1);
    wildlife(dt);
    state.cryClock-=dt;
    if (total>8 && state.cryClock<=0) { sound("charge",{x:cryX/total}); state.cryClock=charging?rand(4,6):rand(9,14); }
    state.callClock-=dt;
    if (state.phase!=="defeat" && state.callClock<=0) enemyCall();
  }
  function updateSound() { $("sound").setAttribute("aria-pressed", String(state.sound)); }
  function spend(amount,item) {
    if (state.gold < amount) { message("Not enough gold. Earn more by defeating attackers."); return false; }
    state.gold -= amount; report.spent(item,amount); return true;
  }
  const damaged = branch => branch.hp<branch.maxHp;
  function mount(branch,choice) {
    Object.assign(branch, {weapon:choice, reload:0, since:99});
    if (embedded()) { branch.hp=branch.maxHp=weapons[choice].splash ? DECK_GUN.great : DECK_GUN.hp; branch.seed=choice; }
  }
  // The firing line takes machine guns; the rear positions take artillery.
  const frontGun = index => scenario.mission ? index===0 : scenario.ship ? state.branches[index].x>walls.at(state.branches[index].y) : index<camp.NESTS.length;
  const fits=(index,choice)=>!(scenario.ship||scenario.camp||scenario.fort||scenario.mission) || (weapons[choice].mechanic==="bullets")===frontGun(index);
  function build(index, choice) {
    const w=weapons[choice], branch=state.branches[index];
    if (!fits(index,choice)) { message("That weapon does not fit this position."); return; }
    if (state.wave<w.wave) { message(`${w.name} unlocks at wave ${w.wave}.`); return; }
    if (branch.weapon===choice && !damaged(branch)) { message(`${w.name} is already in this ${spotName()}.`); return; }
    if (!spend(w.price,w.name)) return;
    mount(branch,choice);
    message(`${w.name} ready in ${spotName()} ${index+1}. Stand tall.`);
    sound("build"); sync();
  }
  // Aboard ship, and on the Morhange heights, the guns are part of the field: they can be hit and lost.
  const embedded = () => scenario.ship || scenario.camp || scenario.fort || scenario.mission;
  const deckGuns = () => embedded() ? state.branches.filter(b=>b.weapon!==null&&b.hp>0) : [];
  // Guns up on the stern or back in the camp, behind the wall, can't be rushed with a blade.
  const fortressGun = gun => scenario.fort && state.branches.indexOf(gun)>=camp.NESTS.length;
  const openGuns = () => deckGuns().filter(g=>g.x>walls.at(g.y)&&!fortressGun(g));
  const rearGuns = () => deckGuns().filter(g=>g.x<=walls.at(g.y));
  // Aboard ship the three companies make one slanting line, with room between them for the guns.
  const shipLine = y => 640+(y-LANES[1])*.15;
  const SHIP_GAP = 64, NEST_GAP = 52;
  // A gun set into the line shares the cover of whichever neighbouring company has the better works.
  function emplacementLane(g) {
    const above=Math.max(0,LANES.findIndex(y=>y>g.y)-1);
    return state.works[above+1]>state.works[above] ? above+1 : above;
  }
  // Everything an attacker may shoot at or cut down: the men, and guns left in the open.
  const targetsOnDeck = () => [...defendersOnField(), ...(scenario.camp ? openGuns() : deckGuns().filter(g=>!fortressGun(g)))];
  function loseGuns() {
    if (!embedded()) return;
    for (const b of state.branches) {
      if (b.weapon===null || b.hp>0) continue;
      const w=weapons[b.weapon];
      reactions.wreck(state.fx,{x:b.x,y:b.y,face:1,spec:{art:w.art,paint:w.paint}},scenario.defender,-1);
      b.weapon=null; state.shake=Math.max(state.shake,6); sound("explosion",{x:b.x});
      message(`The ${w.name} has been ${b.x<=walls.at(b.y)&&scenario.camp?"knocked out":"overrun and wrecked"}!`);
      if (popup) renderPopup();
    }
  }
  // Newcomers come out of the fort and walk to their post.
  const walkOut = unit => Object.assign(unit, {post:{x:unit.x, y:unit.y}, x:walls.at(unit.y)-20});
  function deployHero() {
    const hero=scenario.hero;
    if (state.phase==="defeat" || state.heroUsed) return;
    if (!spend(hero.cost,hero.name)) return;
    state.heroUsed=true;
    state.hero=walkOut({kind:"hero", ...heroPosition(), hp:180, maxHp:180, reload:0, melee:0, since:99, seed:3});
    message(`${hero.name} joins behind the line. ${hero.call}: ${hero.detail} while alive.`);
    sound("recruit"); sync();
  }
  const fallenGuards = () => GUARD_POSTS.map((_,place)=>place).filter(place=>!state.guard.some(g=>g.place===place));
  function callGuard() {
    const places=fallenGuards();
    if (state.phase==="defeat" || !(state.hero?.hp>0) || !places.length || !spend(places.length*GUARD_COST,"Bodyguard")) return;
    for (const place of places) {
      const [dx,dy]=GUARD_POSTS[place], at=heroPosition();
      state.guard.push(walkOut({kind:"guard", place, x:at.x+dx, y:at.y+spread(dy), hp:GUARD_HP, maxHp:GUARD_HP, reload:rand(.3,1.8), melee:rand(0,1), since:99, seed:place*2.7+1}));
    }
    message(`${places.length===1?"A picked man takes":`${places.length} picked men take`} post beside ${scenario.hero.name}.`);
    sound("recruit"); sync();
  }
  // Liège mans a smaller field company, and a second one on the fort's rampart.
  const companyCap = () => scenario.companyCap||RECRUIT_CAP;
  const company = (lane,rampart=false) => state.soldiers.filter(s=>s.lane===lane&&!!s.rampart===rampart);
  // Liège's field-company buttons sit in the ditch, clear of the rampart garrison.
  const recruitSpots = () => scenario.mission ? LANES.map(y=>({x:mission.lineAt(y)+120,y:y-8})) : scenario.fort ? RECRUIT_SPOTS.map(({y})=>({x:556,y})) : RECRUIT_SPOTS;
  const worksSpots = () => scenario.mission ? LANES.map(y=>({x:mission.lineAt(y)+200,y:y-8})) : WORKS_SPOTS;
  const rampartSpot = lane => ({x:scenario.mission?mission.lineAt(LANES[lane])-150:322, y:LANES[lane]-8});
  function recruit(lane,rampart=false) {
    if (state.phase==="defeat") return;
    const missing=companyCap()-company(lane,rampart).length, name=`${laneNames[lane]} ${rampart?"rampart garrison":"company"}`;
    if (!missing) { message(`The ${name} is at full strength.`); return; }
    const count=Math.min(missing,Math.floor(state.gold/RECRUIT_COST));
    if (!count) { message("Not enough gold. Earn more by defeating attackers."); return; }
    if (!spend(count*RECRUIT_COST,rampart?"Rampart riflemen":"Riflemen")) return;
    for (let i=0;i<count;i++) enlist(lane,true,rampart);
    report.recruited(count);
    message(`${count} ${count===1?"man with a":"men with a"} ${scenario.rifle.name} ${count===1?"joins":"join"} the ${name}${count<missing?" · more gold needed to fill it":""}.`);
    sound("recruit"); sync();
  }
  // Each newcomer takes a free place well away from his comrades: the kneeling rank spreads
  // across the front first, then the standing rank fills in behind it.
  function enlist(lane,walking=false,rampart=false) {
    const men=company(lane,rampart), cap=companyCap();
    let file, row=0;
    if (rampart) {
      file=(scenario.mission?mission.ORDER:fortress.ORDER).find(file=>!men.some(s=>s.file===file));
      if (scenario.mission) row=Math.floor(file/4);
    } else if (scenario.mission) file=mission.ORDER.find(file=>!men.some(s=>s.file===file));
    else {
      // Liège has four files; Miyako spreads five across the ship's available frontage.
      const files=scenario.fort?[4,5,3,6]:scenario.ship?[0,3,5,8,11]:FILES.slice(0,cap/2);
      const open=row=>files.filter(file=>!men.some(s=>s.row===row&&s.file===file));
      row=open(0).length?0:1;
      const taken=men.filter(s=>s.row===row).map(s=>s.file);
      const room=file=>(taken.length?Math.min(...taken.map(other=>Math.abs(other-file))):0)+Math.random()*.9;
      file=open(row).map(file=>({file,score:room(file)})).sort((a,b)=>b.score-a.score)[0].file;
    }
    const soldier={lane, file, row, hp:90, maxHp:90, reload:rand(.3,1.8), melee:rand(0,1), since:99, advance:0, seed:Math.random()*10};
    if (rampart) soldier.rampart=true;
    if (walking) { const at=soldierSlot(soldier); soldier.arrival={x:rampart?at.x-90:walls.at(at.y)-20,y:at.y}; }
    state.soldiers.push(soldier);
  }
  function hireBand() {
    const rank=bandRanks[state.band.level];
    if (!rank || !spend(rank.cost,"Band")) return;
    const before=BAND_SIZE[state.band.level++];
    for (let place=before; place<BAND_SIZE[state.band.level]; place++) musterBandsman(place);
    if (state.band.tune==="rest") state.band.tune="march";
    message(`${scenario.piper&&state.band.level===1?"Piper":rank.name} mustered behind the line. ${scenario.tunes[state.band.tune].title} rings out!`);
    sound("recruit"); updateMusic(); sync();
  }
  function musterBandsman(place) {
    const [,x,y]=BAND_PLACES[place], kind=bandKind(place);
    // Liège's band plays on the fort's apron, behind the lower two lanes.
    const at=scenario.fort?{x:x-222, y:y+(LANES[2]-LANES[1])/2}:{x,y};
    state.band.men.push(walkOut({place, kind, ...at, hp:BAND_HP[kind], maxHp:BAND_HP[kind], melee:rand(0,1), seed:place}));
  }
  const bandKind = place => scenario.piper && place===2 ? "piper" : BAND_PLACES[place][0];
  const bandAlive = kind => state.band.men.some(m=>m.kind===kind&&m.hp>0);
  const hasMusicians = () => bandAlive("drummer")||bandAlive("bugler")||bandAlive("piper");
  const fallenPlaces = () => Array.from({length:BAND_SIZE[state.band.level]},(_,place)=>place).filter(place=>!state.band.men.some(m=>m.place===place));
  function replaceBandsmen() {
    const places=fallenPlaces();
    if (state.phase==="defeat" || !places.length || !spend(places.length*REPLACE_COST,"Band")) return;
    places.forEach(musterBandsman);
    message("Fresh men take up the colours and instruments.");
    sound("recruit"); updateMusic(); sync();
  }
  // The officer makes the men hit harder; the flag steadies them so they take less harm.
  const heroBonus = kind => state.hero?.hp>0 && scenario.hero.bonus===kind;
  const firepower = () => (bandAlive("officer")?1.2:1)*(heroBonus("power")?1.15:1);
  const harm = () => (bandAlive("flag")?.8:1)*(heroBonus("resilience")?.85:1);
  const defenderRole = source => source===scenario.hero.name?"hero":source==="Bodyguard"?"bodyguard":source==="Riflemen"||source==="Riflemen bayonets"?"riflemen":null;
  const directSpecial = source => source===scenario.special.name?{name:source,assisted:false}:null;
  const staff = () => [...state.band.men, ...[state.officer,state.hero].filter(Boolean), ...state.guard];
  const defendersOnField = () => [...state.soldiers, ...staff()];
  const staffWeapon = m => (m.kind==="hero"?scenario.hero.sidearm:m.kind==="guard"?scenario.hero.guardSidearm:null) || scenario.rifle.art;
  const guardArmy = () => scenario.hero.guardArmy || scenario.hero.army || scenario.defender;
  const bandArmy = kind => scenario.camp&&kind==="officer"?guardArmy():scenario.defender;
  const colonel = e => e.type==="boss" && !!scenario.commanderSidearm;
  // The hero is not deliberately singled out while another defender is available.
  const screened = men => {
    const others=men.filter(({d})=>d.kind!=="hero");
    return others.length ? others : men;
  };
  // The fortress cannot be harmed while a single defender still stands before it.
  const standing = () => defendersOnField().some(d=>d.hp>0);
  const positionOf = d => d.kind || d.weapon!==undefined ? d : soldierPosition(d);
  function chooseTune(key) {
    state.band.tune=key;
    message(key==="rest"?"The band rests. No bonus while silent.":`The band strikes up ${scenario.tunes[key].title}.`);
    updateMusic(); sync();
  }
  function startWave() {
    if (paused || state.phase!=="prep") return;
    state.phase="battle"; state.countdown=0; state.quota=state.plan.roster.length; state.spawned=0; state.waveDefeated=0; state.spawnClock=0;
    const adjective=armies[enemyArmy()].name, attack=state.plan.name.toLowerCase();
    message(`${attack.startsWith(adjective.toLowerCase())?"":`${adjective} `}${attack} ${state.plan.frontName}! Point into the field to fire!`.replace(/^./,c=>c.toUpperCase()));
    state.cryClock=.8; state.special=0; state.warned=false;
    report.waveStart({wave:state.wave, attack:state.plan.name, modifier:state.plan.modifier||null, ...muster()});
    rollInGuns(); enemyCall();
    // A fresh officer steps up for each wave.
    state.officer??=walkOut(newOfficer()); sync();
  }
  const enemyPark = () => artillery.park(enemyArmy(), scenario.id);
  // Chosen once per wave plan, so the scouts report what really turns up.
  const battery = () => state.plan.battery ??= artillery.battery(gunCount(), state.wave, enemyPark(), scenario.battery);
  // Batteries grow to the army's full strength by wave fourteen. Some armies had none.
  function gunCount() {
    if (!enemyPark().field) return 0;
    const {wave, plan}=state, {field, mg, from}=scenario.battery, most=field+mg;
    const grown=wave<from ? 0 : 1+Math.floor((wave-from+1)*most/(15-from));
    return Math.min(most, grown+(plan.modifier==="bombardment"||wave===FINAL_WAVE ? 1 : 0));
  }
  function rollInGuns() {
    const first=Math.floor(Math.random()*3), park=enemyPark(), guns=battery(), doubled=guns.length>3;
    guns.forEach((kind,i)=>{
      // A second gun in a lane unlimbers behind and beside the first.
      const lane=(first+i)%3, spec=park[kind], role=PIECES[kind], second=i>2;
      const offset=doubled ? (second?-30:24) : 0;
      addEnemy(90000+state.wave*10+i,"gun",lane,false,W+10+lane*8+(second?30:0),LANES[lane]+offset+rand(-6,6));
      const gun=state.enemies.at(-1), hp=gun.hp*role.hp;
      const stop=role.stop[0]+(second?35:0)+rand(-10,10);
      Object.assign(gun,{lane, kind, spec, crew:spec.crew||enemyArmy(), hp, maxHp:hp, stop, reload:.3+i*.15, supply:role.supply, aimed:0, since:99, armor:1, speed:role.speed});
      if (scenario.camp) gun.y+=camp.DROP;
      report.spawned(`gun: ${spec.name}`,hp);
    });
    if (scenario.camp) rollInHowitzers();
  }
  function rollInHowitzers() {
    const {wave}=state;
    if (!(wave>FINAL_WAVE ? wave%2 : COUNTER.waves.includes(wave))) return;
    const count=wave>COUNTER.second ? 2 : 1, first=Math.floor(Math.random()*3), role=PIECES.howitzer, {spec}=COUNTER;
    for (let i=0;i<count;i++) {
      const lane=(first+i*2)%3;
      addEnemy(95000+wave*10+i,"gun",lane,false,W+30+i*40,LANES[lane]+camp.DROP+rand(20,34));
      const gun=state.enemies.at(-1), hp=gun.hp*role.hp;
      Object.assign(gun,{lane, kind:"howitzer", spec, crew:enemyArmy(), hp, maxHp:hp, stop:role.stop[0]+i*22, reload:1+i*2.5, supply:role.supply, aimed:0, since:99, armor:1, speed:role.speed});
      report.spawned(`gun: ${spec.name}`,hp);
    }
    // The balloon goes up with them: while it floats, their shells find the guns.
    if (!state.balloon) state.balloon={x:camp.STATION.x+260, y:camp.STATION.y+50, hp:240, maxHp:240, dying:0};
  }
  const spotted = () => state.balloon && !state.balloon.dying && state.balloon.x<=camp.STATION.x+30;
  // A howitzer lobs its shell high over both lines, at a gun in the camp if one is left.
  function lobCounter(e) {
    const guns=rearGuns(), from=muzzleOf(e), scatterBy=COUNTER.scatter[spotted()?0:1];
    if (!guns.includes(e.counterTarget)) e.counterTarget=guns.length ? guns[Math.floor(Math.random()*guns.length)] : null;
    const mark=e.counterTarget || gunTarget(e.lane);
    const to={x:mark.x+scatter()*scatterBy*.7, y:mark.y+scatter()*scatterBy*.25};
    state.counter.push({from, to, target:e.counterTarget, x:from.x, y:from.y, vx:-1, vy:-1, t:0, flight:2.6, lane:e.lane, works:!guns.length&&mark.works, enemyClass:attackingClass(e), heard:false});
    e.since=0;
    reactions.smoke(state.fx,from.x,from.y,Math.PI+.8,e.spec.smoke);
    const [name,rate]=e.spec.sound;
    sound(name,{x:e.x, rate, gain:.8});
  }
  function updateCounter(dt) {
    for (const s of state.counter) {
      s.t+=dt;
      const p=clamp(s.t/s.flight,0,1), x=s.from.x+(s.to.x-s.from.x)*p, y=s.from.y+(s.to.y-s.from.y)*p-Math.sin(p*Math.PI)*(s.bertha?340:270);
      s.vx=x-s.x; s.vy=y-s.y; s.x=x; s.y=y;
      if (!s.heard && s.flight-s.t<=BARRAGE_WHISTLE) {
        s.heard=true;
        if (!s.special||s.special.kind==="barrage") sound("incoming",{x:s.to.x});
      }
      if (p>=1) {
        if (s.special) specialLands(s);
        else if (s.bertha) berthaLands(s);
        else counterLands(s);
      }
    }
    state.counter=state.counter.filter(s=>s.t<s.flight);
  }
  function counterLands({to,lane,works,target,enemyClass="howitzer"}) {
    const {damage,splash,name}=COUNTER.spec;
    for (const {unit:g,off} of blastTargets(rearGuns(),to,splash,positionOf)) {
      if (g===target) { hurt(g,g.maxHp*COUNTER.gunDamage,name,enemyClass); g.cause="blast"; }
      else wound(g,damage*blastForce(off),"blast",name,enemyClass);
      g.since=Math.max(g.since,.01);
    }
    shellLands({damage, splash, source:name, lane, works, enemyClass, siege:SIEGE.tree},to);
    if (to.x<TREE+90) crater(to.x,to.y,splash,true);
    const tent=camp.nearestTent(to.x,to.y);
    if (tent>=0 && !(state.time-state.fires[tent]<14)) state.fires[tent]=state.time;
  }
  function damageBalloon(amount,source="Other") {
    const b=state.balloon;
    if (!b || b.dying) return;
    report.dealt(source,Math.min(b.hp,amount),b.hp<=amount,false,defenderRole(source),"balloon",directSpecial(source));
    b.hp-=amount;
    if (b.hp>0) return;
    b.dying=.01; state.gold+=40; report.bounty(40); state.shake=6; sound("explosion",{x:b.x, rate:.8});
    message("The observation balloon goes up in flames! The howitzers are firing blind. +40 gold.");
  }
  // Is a point within the balloon's gasbag?
  const onBalloon = (x,y,margin=0) => { const b=state.balloon; return !!b&&!b.dying&&Math.hypot((x-b.x)/(50+margin),(y-b.y)/(24+margin))<1; };
  function updateBalloon(dt) {
    const b=state.balloon;
    if (!b) return;
    if (b.dying) {
      b.dying+=dt; b.y+=(30+b.dying*80)*dt;
      if (b.y>camp.HORIZON+20) {
        b.y=camp.HORIZON+20; b.crashed=true; state.balloonWrecks.push(b);
        addEffect(b.x,b.y,"explosion",20); state.balloon=null;
      }
      return;
    }
    b.x=Math.max(camp.STATION.x,b.x-110*dt); b.y=Math.max(camp.STATION.y,b.y-20*dt);
  }
  function updateGun(e,dt) {
    e.since+=dt; e.hit=Math.max(0,e.hit-dt); e.moving=false;
    const persistent=scenario.camp || scenario.fort&&e.kind==="mg";
    const move = x => {
      e.wheelTurn=(e.wheelTurn||0)+(e.x-x)/(13*PIECES[e.kind].size*gunSize()*1.1);
      e.x=x; e.moving=true;
    };
    if (e.spec.bertha && e.x<W) {
      e.escortWait-=dt;
      if (e.escortWait<=0) { gather(e,fortress.BERTHA.escort); e.escortWait+=fortress.BERTHA.escort.interval; }
    }
    if (!persistent&&e.supply<=0&&e.since>2) { // out of ammunition: limber up and go
      move(e.x+e.speed*1.5*dt);
      if (e.x>W+60) { e.gone=true; e.hp=0; }
      return;
    }
    if (e.x>e.stop) { move(Math.max(e.stop,e.x-e.speed*dt)); return; }
    if (e.spec.bertha) { e.reload-=dt; if (e.reload<=0) lobBertha(e); return; }
    // The battery holds its fire until every piece is unlimbered, then fires in salvoes.
    e.opened||=!state.enemies.some(o=>o.type==="gun"&&!o.spec.bertha&&o.hp>0&&o.supply>0&&o.x>o.stop);
    if (!e.opened) return;
    e.reload-=dt;
    if (e.reload>0 || !persistent&&e.supply<=0) return;
    if (e.spec.counter) { lobCounter(e); if (!persistent) e.supply-=e.spec.reload; e.reload=e.spec.reload+rand(-.6,.6); return; }
    // The layer shifts to another man every second or two.
    if (e.aimed<=0) { e.target=gunTarget(e.lane); e.aimed=1.5; }
    fireGun(e);
    const {reload}=e.spec;
    e.aimed-=reload; if (!persistent) e.supply-=reload; e.reload=Math.max(0,e.reload+reload);
  }
  const muzzleOf = e => {
    const offset=artillery.muzzle(e.spec.art,-.04), size=PIECES[e.kind].size*gunSize();
    return {x:e.x-offset.x*size, y:e.y+offset.y*size};
  };
  // Once no infantry stands before the fort in a lane, the guns can lay straight on its walls.
  const undefended = lane => !state.soldiers.some(s=>s.lane===lane&&s.hp>0);
  // Guns normally fire down their own lane; at Liège they seek remaining defenders before the core.
  function gunTarget(lane) {
    let men=screened(defendersOnField().filter(d=>d.hp>0 && nearestLane(positionOf(d).y)===lane).map(d=>({d,pos:positionOf(d)})));
    if (scenario.fort && !men.length) men=screened(defendersOnField().filter(d=>d.hp>0).map(d=>({d,pos:positionOf(d)})));
    if ((!scenario.fort && undefended(lane)) || !men.length) {
      // On the heights the camp's batteries have to be knocked out before the French can touch the position behind.
      const guns=scenario.camp?rearGuns():[];
      if (guns.length) {
        const g=guns.reduce((a,b)=>Math.abs(b.y-LANES[lane])<Math.abs(a.y-LANES[lane])?b:a);
        return {x:g.x, y:g.y, guns:true};
      }
      const y=LANES[lane]+rand(-GROUND.jitter,GROUND.jitter); return {x:scenario.fort?fortress.CORE_EDGE:walls.at(y)+10, y, works:true};
    }
    const {pos:at}=men[Math.floor(Math.random()*men.length)];
    return {x:at.x, y:at.y};
  }
  // Laid and scattered like the defenders' pieces: shells burst at their mark, bullets are aimed at the chest.
  function fireGun(e) {
    // The Morhange heights meet the French shells without the usual besieger's weight.
    const w={...e.spec, damage:e.spec.damage*(scenario.camp?1:SIEGE.damage)}, from=muzzleOf(e), mark=e.target;
    // A machine gun can't reach over the crest into the camp.
    if (mark.guns && w.mechanic==="bullets") return;
    const aim={x:mark.x, y:mark.y-(w.mechanic==="shell"?6:22)*figureSize()};
    const reach=(w.scatter||0)*clamp(distance(from,aim)/900,.35,1.4);
    const target={x:aim.x+scatter()*reach, y:aim.y+scatter()*reach*.22};
    const angle=launch(w,from,target,()=>mark.y+rand(4,30),{hostile:true, works:mark.works, atGuns:mark.guns, siege:SIEGE.tree/(w.pellets||1), lane:e.lane, ground:mark.y, source:e.spec.name, enemyClass:attackingClass(e)});
    e.since=0;
    reactions.smoke(state.fx,from.x,from.y,angle,w.smoke);
    const [name,rate]=w.sound;
    sound(name,{x:e.x, rate, gain:.7});
  }
  // An intact breastwork covers everyone behind it, the band and officers included, but not men out in front.
  const inFort = d => {
    if (!scenario.fort || d.sortie) return false;
    const at=positionOf(d);
    return at.x<=walls.at(at.y)+20;
  };
  function shelter(d) {
    if (inFort(d)) return fortress.SHELTER;
    if (d.sortie||d.arrival||d.post||d.rescue) return 1;
    if (scenario.mission && d.weapon===undefined && !d.kind && !d.rampart) return 1;
    // Guns in the camp stand beyond the shelter of the works.
    const lane=d.lane??(d.weapon===undefined?nearestLane(d.y):scenario.camp&&d.x<=walls.at(d.y)?-1:emplacementLane(d));
    return state.cover[lane]>0 ? works.levels[state.works[lane]].shelter : 1;
  }
  function buildWorks(lane) {
    const next=works.upgrade(scenario.id,state.works[lane]);
    if (!next || !spend(next.cost,"Defences")) return;
    state.works[lane]++; state.cover[lane]=works.levels[state.works[lane]].hp;
    message(`${next.name} raised before the ${laneNames[lane]} company.`);
    sound("build"); sync();
  }
  // Enemy fire is softened for green troops, by the flag and by breastworks, which are no help hand to hand.
  function hurt(d,damage,source,attackerClass) {
    if (fortressGun(d)) return;
    report.taken(source,Math.min(Math.max(d.hp,0),damage),d.hp>0&&d.hp<=damage,attackerClass);
    d.hp-=damage;
  }
  const wound = (d,damage,cause,source,attackerClass) => { hurt(d,damage*soft()*harm()*shelter(d),source,attackerClass); d.cause=cause; };
  function batter(lane,damage,source,attackerClass) {
    const before=state.cover[lane];
    state.cover[lane]=Math.max(0,before-damage); report.works(source,before-state.cover[lane],attackerClass);
  }
  function damageFort(damage,source,attackerClass) {
    if (scenario.fort && standing()) return;
    const before=state.health;
    state.health=Math.max(0,before-damage);
    report.fort(source,before-state.health,attackerClass);
  }
  function lostCupola(c) {
    const at=fortress.heart(c);
    reactions.blast(state.fx,at.x,at.y,70,true); state.shake=8; sound("explosion",{x:at.x, rate:.7});
    if (state.cupolas.some(o=>o.hp>0)) message("A cupola is shattered! It cannot be repaired.");
  }
  // Enemy shells use the same blast limit as the defenders' shells and batter the works.
  function shellLands(p,at) {
    const targets=p.atGuns ? [...targetsOnDeck(), ...rearGuns()] : targetsOnDeck();
    for (const {unit:d,off} of blastTargets(targets,at,p.splash,positionOf)) {
      wound(d,p.damage*blastForce(off),"blast",p.source,p.enemyClass); d.blastX=at.x; d.lean=positionOf(d).x<at.x?-.6:.6;
    }
    if (at.x>570&&at.x<725) LANES.forEach((y,lane)=>{ if (Math.abs(at.y-y)<spread(55)) batter(lane,p.damage*SIEGE.works,p.source,p.enemyClass); });
    if (p.works && undefended(p.lane)) damageFort(p.damage*p.siege*soft()*(scenario.fort?fortress.CORE_FIRE:1),p.source,p.enemyClass);
    reactions.blast(state.fx,at.x,at.y,p.splash*.7,true); state.shake=Math.max(state.shake,4); sound("explosion",{x:at.x, rate:1.25, gain:.7});
    crater(at.x,at.y,p.splash);
    p.life=0;
  }
  // Enemy fire meets the men of the line, nearest first.
  function strikeLine(p,men) {
    if (p.kind==="field") {
      if (p.travel>=p.range || p.y>=665) shellLands(p,p.travel>=p.range?p.target:p);
      return;
    }
    const size=figureSize();
    for (const {d,pos} of men) {
      if (d.hp<=0 || p.mark&&d!==p.mark || d.volleyHits?.has(p.volley) || pos.x<p.x-10*size || pos.x>p.px+10*size) continue;
      const t=Math.abs(p.x-p.px)>.01?clamp((pos.x-p.px)/(p.x-p.px),0,1):0;
      if (Math.abs(pos.y-22*size-(p.py+(p.y-p.py)*t))>18*size) continue;
      (d.volleyHits??=new Set()).add(p.volley);
      // The hero survives one sniper's bullet, but not a second.
      if (p.kill) {
        const protectedFort=inFort(d), damage=d.kind==="hero"?d.maxHp/2:protectedFort?d.maxHp:d.hp;
        hurt(d,damage*(protectedFort?fortress.SHELTER:1),p.source,p.enemyClass); d.cause="bullet";
      }
      else wound(d,p.damage*(p.kind==="pellet"?pelletForce(p):1),"bullet",p.source,p.enemyClass);
      if (d.weapon!==undefined) { reactions.impact(state.fx,pos.x,pos.y-22*size,1,-1); if (Math.random()<.4) sound("ricochet",{x:pos.x}); }
      else { reactions.spray(state.fx,pos.x,pos.y,27,-1,4); if (Math.random()<.2) sound("pain",{x:pos.x}); }
      if (p.kind!=="round" || (p.pierced=(p.pierced||0)+1)>=6) { p.life=0; return; }
    }
    // With no infantry left in the lane the fire is turned on the fort itself.
    if (p.works && p.x<=(scenario.fort?fortress.CORE_EDGE:walls.at(p.ground)+10)) { if (undefended(p.lane)) damageFort(p.damage*p.siege*soft()*(scenario.fort?fortress.CORE_FIRE:1),p.source,p.enemyClass); reactions.impact(state.fx,p.x,p.y,1,-1); p.life=0; }
    else if (p.vy>0 && p.y>=p.floor) { hitGround(p); p.life=0; }
  }
  const soft = () => greenness(state.wave)*weariness(state.wave);
  const blastForce = off => 1-(1-FALLOFF.edge)*clamp((off-FALLOFF.core)/(1-FALLOFF.core),0,1);
  const BLAST_VICTIMS = 5;
  function blastTargets(units,at,radius,position) {
    return units.filter(unit=>unit.hp>0)
      .map(unit=>({unit,off:distance(position(unit),at)/radius}))
      .filter(hit=>hit.off<1).sort((a,b)=>a.off-b.off).slice(0,BLAST_VICTIMS);
  }
  const pelletForce = p => Math.max(.35,1-p.travel/1200*.65);
  function addEnemy(id,type,lane,mounted,x,y) {
    const modifier=state.plan.modifier, growth=1+HP_GROWTH*Math.min(state.wave-1,HP_PLATEAU);
    const base=stats[type];
    const hp=(type==="champion"?scenario.champion.hp:type==="boss"?base.hp+150*state.wave:base.hp*growth*greenness(state.wave))*(modifier==="veterans"?1.2:1);
    // Mounted officers keep pace with the horsemen around them; the general takes his time.
    const pace=type==="champion"?(scenario.champion.speed??base.speed):mounted?stats.cavalry.speed:base.speed;
    const speed=(pace+(type==="champion"?0:Math.min(20,1.3*state.wave)))*rand(.92,1.08)*(modifier==="march"?1.2:1);
    if (type!=="gun") report.spawned(type,hp);
    state.enemies.push({id,x,y,lane,type,mounted,hp,maxHp:hp,
      speed,baseSpeed:speed,charging:false,
      attack:rand(.2,1.5),heal:rand(0,1), muster:rand(2,7), hit:0, seed:rand(0,10), armor:type==="champion"?(scenario.champion.armor??.9):type==="armored"?.75:type==="sniper"?.7:1, volleyHits:new Set()});
  }
  function spawnEnemy() {
    let {type,lane,mounted,light,swords,commanderName,firebrand}=state.plan.roster[state.spawned];
    if (type==="boss"&&scenario.fort) { rollInBertha(lane); return; }
    // Leaders keep their own armor and equipment, not the surrounding assault's.
    if (type==="boss"||type==="champion") { light=false; swords=false; }
    if (type==="flag" && armies[armyOf({id:state.spawned,type})].noStandards) type="infantry";
    // Warriors without shovels or grenades stay ordinary foot.
    if (type==="sapper") { const army=armies[armyOf({id:state.spawned,type})]; if (army.zulu||army.plains||army.noSappers) type="infantry"; }
    // A sniper needs a firearm: borrow a man from an allied army that has them, or send a spearman forward.
    let marksman;
    if (type==="sniper" && bladesOnly(armyOf({id:state.spawned,type}))) {
      marksman=scenario.enemies?.find(key=>!bladesOnly(key));
      if (!marksman) type="infantry";
    }
    // They come across the whole breadth of the field, not in three files.
    // Light infantry spread within their own lane rather than marching in ranks.
    const floor=FIELD[1]-(scenario.camp?camp.DROP*.7:0);
    const y=clamp(LANES[lane]+rand(light ? -.4 : -.6, light ? .4 : .6)*LANE_GAP, FIELD[0], floor);
    addEnemy(state.spawned,type,lane,type==="champion"?scenario.champion.mounted:mounted,W+rand(20,light?480:state.plan.dense?150:260),y);
    if (marksman) state.enemies.at(-1).crew=marksman;
    if (scenario.ship) {
      const enemy=state.enemies.at(-1);
      if (scenario.foredeckSnipers && type==="sniper") Object.assign(enemy, {
        x:W+rand(10,120), y:clamp(y-ship.HEIGHT,ship.DECK-ship.HEIGHT+10,668-ship.HEIGHT-10),
        spot:rand(ship.RAIL+55,ship.RAIL+120), crew:scenario.light, foredeck:true
      });
      else Object.assign(enemy, {x:W+rand(10,120), z:ship.HEIGHT, boarding:true});
    }
    if (light || type==="sniper"&&scenario.camp) {
      const army=typeof scenario.light==="string" ? scenario.light : scenario.light[enemyArmy()];
      Object.assign(state.enemies.at(-1), {light:true, crew:army});
      if (light&&type!=="sniper") state.enemies.at(-1).armor=Math.min(state.enemies.at(-1).armor,ASSAULT_ARMOR.light);
    }
    if (swords) Object.assign(state.enemies.at(-1),{crew:"shogitai",armor:Math.min(state.enemies.at(-1).armor,ASSAULT_ARMOR.shogitai)});
    if (firebrand) state.enemies.at(-1).firebrand=true;
    if (type==="boss" && scenario.commanderArmy) state.enemies.at(-1).crew=scenario.commanderArmy;
    if (type==="boss" && commanderName) state.enemies.at(-1).commanderName=commanderName;
    if (type==="champion" && scenario.champion.commandPost!==undefined) {
      Object.assign(state.enemies.at(-1),{x:scenario.champion.commandPost,y:LANES[lane],muster:0,appear:APPEAR});
    }
    if (type==="champion" && scenario.champion.reinforcements?.advancing) state.enemies.at(-1).muster=0;
    state.spawned++;
    if (type==="champion") { message(`${scenario.champion.name}, ${scenario.champion.title.toLowerCase()}, takes the field!`); enemyCall(); }
  }  // Releases up to 20 attackers at a time, pausing between surges.
  // The Germans send no commander against Liège: the siege howitzer itself comes up.
  function rollInBertha(lane) {
    const {BERTHA}=fortress, hp=BERTHA.hp+BERTHA.perWave*state.wave;
    addEnemy(state.spawned,"gun",lane,false,W+40,LANES[lane]+rand(-10,20));
    Object.assign(state.enemies.at(-1),{lane, kind:"bertha", spec:BERTHA.spec, crew:enemyArmy(), hp, maxHp:hp, stop:rand(...PIECES.bertha.stop), reload:2.5, escortWait:0, supply:PIECES.bertha.supply, aimed:0, since:99, armor:1, speed:PIECES.bertha.speed});
    report.spawned(`gun: ${BERTHA.spec.name}`,hp);
    state.spawned++;
    message("Big Bertha rolls into the field! Destroy her before she wrecks the cupolas."); enemyCall();
  }
  // Her great shell climbs over both lines and comes down on a cupola.
  function lobBertha(e) {
    const intact=state.cupolas.map((c,i)=>i).filter(i=>state.cupolas[i].hp>0);
    if (!intact.length) return;
    if (!intact.includes(e.cupolaTarget)) e.cupolaTarget=intact[0];
    const cupola=e.cupolaTarget, from=muzzleOf(e), at=fortress.heart(state.cupolas[cupola]);
    const to={x:at.x+rand(-14,14), y:at.y+rand(-6,6)};
    state.counter.push({from, to, cupola, bertha:true, x:from.x, y:from.y, vx:-1, vy:-1, t:0, flight:fortress.BERTHA.flight, heard:false});
    e.since=0; e.reload=e.spec.reload+rand(-.5,.5);
    reactions.smoke(state.fx,from.x,from.y,Math.PI+.9,e.spec.smoke); state.shake=Math.max(state.shake,4);
    const [name,rate]=e.spec.sound;
    sound(name,{x:e.x, rate, gain:1});
  }
  function berthaLands({to,cupola}) {
    const c=state.cupolas[cupola];
    reactions.blast(state.fx,to.x,to.y,95,true); state.shake=Math.max(state.shake,9); sound("explosion",{x:to.x, rate:.6});
    if (c.hp<=0) return;
    const before=c.hp;
    c.hp=Math.max(0,c.hp-fortress.BERTHA.damage);
    report.fort(fortress.BERTHA.spec.name,(before-c.hp)*100/(fortress.CUPOLA.hp*state.cupolas.length),"bigBertha");
    if (c.hp<=0) lostCupola(c);
  }
  // The fort's own howitzers throw their shells over the garrison to wherever the player aims.
  function fireCupolas(dt) {
    const {damage,splash,reload,name}=fortress.CUPOLA;
    for (const c of state.cupolas) {
      c.since+=dt;
      if (c.hp<=0) continue;
      const ready=state.phase==="battle"&&state.aim.active;
      c.reload=Math.max(ready?-dt:0,c.reload-dt);
      if (!ready||c.reload>0) continue;
      const from=fortress.muzzle(c), target={x:state.aim.x+scatter()*40, y:state.aim.y+scatter()*10};
      launch({mechanic:"mortar",damage,splash},from,target,()=>0,{source:name});
      report.shot(name); c.reload+=reload; c.since=0;
      reactions.smoke(state.fx,from.x,from.y,fortress.CUPOLA.angle,1.8); state.shake=Math.max(state.shake,3);
      sound("fieldgun",{x:c.x, rate:.6});
    }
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
  function soldierSlot(s) {
    if (scenario.mission) return mission.slot(s);
    if (s.rampart) return fortress.slot(s);
    const across=s.file-(scenario.fort?4.5:5.5);
    if (scenario.ship) {
      const y=LANES[s.lane]+across*(LANES[1]-LANES[0]-SHIP_GAP)/11-s.row*3;
      return {x:shipLine(y)-s.row*38, y};
    }
    // The Jäger close up to leave room for the machine-gun nests between their companies.
    const spacing=scenario.camp?(LANE_GAP-NEST_GAP)/8:scenario.fort?(LANE_GAP-NEST_GAP)/4:GROUND.step, y=LANES[s.lane]+across*spacing-s.row*3;
    // The ranks follow the slant of their breastwork, each man a little out of true.
    return {x:(scenario.fort?fortress.FIELD_LINE:640)+lineLean(y,s.lane)+(s.file*7+s.row*3)%5-2-s.row*22, y};
  }
  // How far the line in front of a company has swung back or forward at this height.
  const lineLean = (y,lane) => (y-LANES[lane])*3.4/GROUND.step;
  const soldierPosition = s => s.rescue || s.arrival || soldierSlot(s);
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
    // Shots that pass the target bury themselves in the ground just beyond it.
    const floor=()=>Math.max(clamp(target.y+28,LANES[0]+25,662)+rand(-8,10),branch.y+15);
    const smokeAngle=launch(w,from,target,floor,{source:w.name, smallArm:SMALL_ARMS.has(w.art)});
    report.shot(w.name);
    branch.reload+=w.reload; branch.since=0;
    // Black powder smokes heavily; the later cordite guns barely do.
    reactions.smoke(state.fx,from.x,from.y,smokeAngle,w.smoke);
    if (w.mechanic!=="bullets") state.shake=Math.max(state.shake,1.5);
    const [name,rate]=w.sound;
    // Riflemen on the works sound like the companies in front of them.
    if (w.art==="squad"||w.art==="scout") sound("rifle",{x:branch.x, rate:scenario.rifle.pitch});
    else sound(name,{x:branch.x,rate});
  }
  // Sends one discharge on its way. Guns of both sides fire through here, so their shot behaves alike.
  function launch(w,from,target,floor,tag) {
    const automatic=w.mechanic==="bullets";
    const angle=Math.atan2(target.y-from.y,target.x-from.x)+(automatic?rand(-1,1)*w.spread:0);
    const range=Math.hypot(target.x-from.x,target.y-from.y);
    const volley=++state.volley;
    const add=(a,kind,damage,speed,extra={})=>state.projectiles.push({x:from.x,y:from.y,px:from.x,py:from.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,kind,damage,life:3,travel:0,volley,floor:floor(),...tag,...extra});
    let smokeAngle=angle;
    if (w.mechanic==="canister") for(let i=0;i<w.pellets;i++) add(angle+rand(-.065,.065),"pellet",w.damage,w.speed);
    else if (w.mechanic==="volley") for(let i=0;i<w.pellets;i++) add(angle+rand(-1,1)*w.spread,"bullet",w.damage,w.speed*rand(.92,1.05),{volley:++state.volley});
    else if (w.mechanic==="shrapnel") add(angle,"shell",w.damage,w.speed,{burst:Math.min(1.1,Math.max(.12,(range-90)/w.speed))});
    else if (w.mechanic==="shell"||w.mechanic==="rocket") add(angle,w.mechanic==="rocket"?"rocket":"field",w.damage,w.speed,{range,target,splash:w.splash});
    else if (w.mechanic==="mortar") {
      // Choose the launch speed that drops the bomb on the target after a lofted flight.
      const at={x:Math.max(TREE+60,target.x), y:clamp(target.y,LANES[0]-5,660)}, flight=.8+Math.abs(at.x-from.x)/1300, gravity=900;
      const vx=(at.x-from.x)/flight, vy=(at.y-from.y)/flight-gravity*flight/2;
      state.projectiles.push({x:from.x,y:from.y,px:from.x,py:from.y,vx,vy,gravity,flight,kind:"lob",damage:w.damage,splash:w.splash,target:at,life:6,travel:0,volley,...tag});
      smokeAngle=Math.atan2(vy,vx);
    }
    else add(angle,w.mechanic==="round"?"round":"bullet",w.damage,w.speed,{pierce:w.pierce});
    return smokeAngle;
  }
  function damageEnemy(enemy,amount,cause="bullet",direction=1,source="Other",special=null) {
    if (enemy.hp<=0) return;
    // Steel shields turn most bullets.
    if (enemy.type==="gun"&&cause==="bullet") amount*=.5;
    report.dealt(source,Math.min(enemy.hp,amount*enemy.armor),enemy.hp<=amount*enemy.armor,enemy.type==="gun",defenderRole(source),attackingClass(enemy),special||directSpecial(source));
    enemy.hp-=amount*enemy.armor; enemy.hit=.12;
    if (enemy.hp<=0) {
      silenceBugle(enemy);
      const {type}=enemy, boss=type==="boss", champion=type==="champion";
      const fade=boss||champion?1:(1+BOUNTY_FADE*(state.wave-1))*(type==="gun"||type==="sniper"?1:CROWD);
      const gold=Math.max(1,Math.round((PIECES[enemy.kind]?.gold??stats[type].gold)*(BOUNTY_BONUS[state.plan.modifier]||1)*(enemy.brigade?.25:1)/fade));
      state.gold+=gold; state.defeated++; state.waveDefeated++; report.bounty(gold);
      if (boss) message(`The ${enemy.commanderName||scenario.commander} has fallen! +${gold} gold.`);
      if (champion) { message(`${scenario.champion.name} has fallen! +${gold} gold. Clear the field!`); state.shake=8; sound("clear"); }
      // Blasts throw the dead away from the burst; survivors are never shoved towards the tree.
      if (type==="gun") {
        message(`Enemy ${enemy.spec.name} knocked out! +${gold} gold.`);
        reactions.wreck(state.fx,enemy,armyOf(enemy),direction); state.shake=Math.max(state.shake,6); sound("explosion",{x:enemy.x});
      } else reactions.kill(state.fx,enemy,cause,direction,{kind:enemy.mounted?"cavalry":enemyKind(enemy),army:armyOf(enemy),seed:enemy.seed,facing:-1,scale:champion?1.6:boss?1.45:1,rifle:isZuluGunner(enemy),weapon:colonel(enemy)?scenario.commanderSidearm:isSwordsman(enemy)?"katana":undefined,mounted:enemy.mounted,dramatic:boss||champion});
      sound("death",{x:enemy.x});
    } else if (enemy.type==="gun") {
      addEffect(enemy.x+rand(-20,20),enemy.y-rand(8,30),"hit",2);
    } else {
      reactions.hit(state.fx,enemy,cause);
      if (Math.random()<.5) sound("pain",{x:enemy.x});
    }
  }
  // An enemy officer is drawn apart from the defenders' own.
  const drawnAs = type => type==="officer"?"captain":type==="sniper"?"infantry":type;
  // The Morhange colonel and Miyako's boarding commander fight without a standard.
  const enemyKind = e => e.type==="boss" ? (colonel(e)?"captain":armies[armyOf(e)].master?"infantry":"flag") : e.type==="champion" ? "infantry" : drawnAs(e.type);
  function explode(x,y,damage,radius,source) {
    for (const {unit:e,off} of blastTargets(state.enemies,{x,y},radius,e=>({x:e.x,y:e.y-20}))) {
      damageEnemy(e,damage*blastForce(off),"blast",e.x<x?-1:1,source);
    }
    reactions.blast(state.fx,x,y,radius,y>LANES[0]-45); state.shake=Math.max(state.shake,5); sound("explosion",{x});
    if (onBalloon(x,y,radius*.6)) damageBalloon(damage,source);
    crater(x,y,radius);
  }
  // Only high-explosive shells and bombs dig a hole: small pom-poms, grenades and air bursts don't.
  function crater(x,y,splash,behind=false) {
    if (!(splash>=48) || y<LANES[0]-30 || x<TREE+90&&!behind || scenario.ship) return;
    const r=clamp(splash*.28,13,32)*rand(.85,1.15);
    // A second hit in the same spot only freshens the hole, so dense fire doesn't turn the ground black.
    const old=craters.find(o=>Math.hypot(o.x-x,(o.y-y)*2)<Math.max(r,o.r)*.8);
    if (old) { old.born=state.time; return; }
    const art=document.createElement("canvas"); art.width=Math.ceil(r*4.6); art.height=Math.ceil(r*2.2);
    paintCrater(art.getContext("2d"),art.width/2,art.height/2,r);
    craters.push({x,y,r,art,born:state.time});
  }
  function drawCraters() {
    while (craters.length && state.time-craters[0].born>=CRATER.stays+CRATER.fade) craters.shift();
    for (const o of craters) {
      ctx.globalAlpha=clamp((CRATER.stays+CRATER.fade-(state.time-o.born))/CRATER.fade,0,1);
      if (ctx.globalAlpha>0) ctx.drawImage(o.art,o.x-o.art.width/2,o.y+4-o.art.height/2);
    }
    ctx.globalAlpha=1;
  }
  function paintCrater(c,x,y,r) {
    const oval=(color,px,py,rx,ry)=>{c.fillStyle=color;c.beginPath();c.ellipse(px,py,rx,ry,0,0,Math.PI*2);c.fill();};
    // Thrown earth all round, a raised lip catching the light, and a dark hollow.
    oval("rgba(96,76,48,.28)",x,y,r*1.7,r*.68);
    for (let i=0;i<22;i++) {
      const a=rand(0,Math.PI*2), d=rand(1,2.1)*r;
      oval(i%3?"rgba(84,64,40,.55)":"rgba(176,150,104,.6)",x+Math.cos(a)*d,y+Math.sin(a)*d*.4,rand(1,3),rand(.8,1.8));
    }
    oval("#9a7f55",x,y,r*1.12,r*.45);
    oval("#b59a6b",x,y-r*.07,r*1.02,r*.38);
    const bowl=c.createRadialGradient(x,y+r*.05,0,x,y+r*.05,r);
    bowl.addColorStop(0,"#2e241a"); bowl.addColorStop(.6,"#4a3a27"); bowl.addColorStop(1,"#6e5737");
    oval(bowl,x,y+r*.02,r*.86,r*.3);
    c.strokeStyle="rgba(214,190,140,.7)"; c.lineWidth=1.4; c.beginPath(); c.ellipse(x,y+r*.02,r*.86,r*.3,0,.15*Math.PI,.85*Math.PI); c.stroke();
  }
  function hitGround(p) {
    const y=p.floor, x=p.x-(p.y-y)*p.vx/p.vy, heavy=p.kind==="round"||p.kind==="shell";
    reactions.impact(state.fx,x,y,heavy?4:1,Math.sign(p.vx));
    if (heavy) state.shake=Math.max(state.shake,3);
    sound(heavy?"thud":"dirt",{x});
    if (!heavy && Math.random()<.1) sound("ricochet",{x});
  }
  function updateProjectiles(dt) {
    let line;
    // The historical general stops whatever strikes him, so he is checked before the men around him.
    const generals=state.enemies.filter(e=>e.type==="champion"&&e.hp>0);
    const foes=generals.length?[...generals,...state.enemies]:state.enemies;
    for (const p of state.projectiles) {
      p.px=p.x; p.py=p.y; p.x+=p.vx*dt; p.y+=p.vy*dt; p.travel+=Math.hypot(p.vx,p.vy)*dt; p.life-=dt;
      if (p.kind==="shell") {
        p.burst-=dt;
        const grounded=p.vy>0&&p.y>=p.floor;
        if (p.burst<=0 || grounded) {
          if (grounded) { hitGround(p); p.y=p.floor; }
          const angle=Math.atan2(grounded?-p.vy*.6:p.vy,p.vx);
          for(let i=0;i<11;i++) { const a=angle+(i-5)*.045; state.projectiles.push({x:p.x,y:p.y,px:p.x,py:p.y,vx:Math.cos(a)*720,vy:Math.sin(a)*720,kind:"shrapnel",damage:p.damage,hostile:p.hostile,source:p.source,enemyClass:p.enemyClass,works:p.works,siege:p.siege,lane:p.lane,ground:p.ground,life:1.2,travel:0,volley:p.volley,floor:Math.max(p.floor,p.y)+rand(4,30)}); }
          reactions.blast(state.fx,p.x,p.y,34,false); sound("airburst",{x:p.x}); p.life=0; continue;
        }
      }
      if (p.kind==="lob") {
        p.vy+=p.gravity*dt; p.flight-=dt;
        if (p.flight<=0) { explode(p.target.x,p.target.y,p.damage,p.splash,p.source); p.life=0; }
        continue;
      }
      if (p.kind==="rocket") {
        p.y+=Math.sin(p.travel*.035+p.volley)*140*dt;
        reactions.smoke(state.fx,p.px,p.py,Math.atan2(-p.vy,-p.vx),.12);
      }
      if (p.hostile) {
        // Enemy bullets whizz past as they reach the defences.
        if (p.kind!=="shell" && !p.whizzed && p.x<TREE+450) { p.whizzed=true; if (Math.random()<.6) sound("whiz",{x:p.x}); }
        line??=targetsOnDeck().map(d=>({d, pos:positionOf(d)})).sort((a,b)=>b.pos.x-a.pos.x);
        if (p.kind!=="shell") strikeLine(p,line);
        continue;
      }
      const explosive=p.kind==="field"||p.kind==="rocket";
      if (explosive && (p.travel>=p.range || p.y>=665)) {
        // A fast shell covers a long way in one frame, so burst exactly on the target.
        const at=p.travel>=p.range?p.target:p;
        explode(at.x,Math.min(at.y,650),p.damage,p.splash,p.source); p.life=0; continue;
      }
      if (explosive || p.kind==="shell") continue;
      if (state.balloon && !state.balloon.dying) {
        const t=clamp((state.balloon.x-p.px)/(p.x-p.px||1),0,1);
        if (onBalloon(p.px+(p.x-p.px)*t,p.py+(p.y-p.py)*t)) { damageBalloon(p.damage,p.source); addEffect(state.balloon.x+rand(-30,30),state.balloon.y+rand(-10,10),"hit",2); p.life=0; continue; }
      }
      for (const e of foes) {
        if (e.hp<=0 || e.volleyHits.has(p.volley)) continue;
        const hitX=clamp(e.x,Math.min(p.px,p.x)-12,Math.max(p.px,p.x)+12);
        const t=Math.abs(p.x-p.px)>0.01?clamp((hitX-p.px)/(p.x-p.px),0,1):0;
        const hitY=p.py+(p.y-p.py)*t;
        const big=(e.type==="champion"?1.6:e.type==="boss"?1.45:1)*figureSize();
        const gun=e.type==="gun", general=e.type==="champion";
        // His whole figure catches bullets, from boots to hat.
        const middle=general?28:20, reachY=general?28:e.mounted?27:20;
        // Rifles can engage Bertha, but other shielded guns require heavier weapons.
        if (gun && e.kind!=="bertha" && (p.kind==="rifle" || p.smallArm)) continue;
        if (Math.abs(e.x-hitX)<(gun?30*PIECES[e.kind].size*gunSize():15*big) && Math.abs((e.y-middle*big-(e.z||0))-hitY)<reachY*big) {
          e.volleyHits.add(p.volley);
          const falloff=p.kind==="pellet"?pelletForce(p):1;
          damageEnemy(e,p.damage*falloff,p.kind==="rifle"?"bullet":p.kind,1,p.source,p.specialAttack); sound(gun&&p.kind!=="round"?"ricochet":"flesh",{x:e.x});
          // Solid shot ploughs on through the ranks and machine-gun rounds pass into a second man; the rest stop in the man they hit.
          if ((p.pierced=(p.pierced||0)+1) >= (p.kind==="round"?6:p.pierce||1) || gun || general) { p.life=0; break; }
        }
      }
      if (p.life>0 && p.vy>0 && p.y>=p.floor) { hitGround(p); p.life=0; }
    }
    state.projectiles=state.projectiles.filter(p=>p.life>0&&p.x>-50&&p.x<W+200&&p.y>-100&&p.y<H+100);
  }
  function healDefenders(dt) {
    if (!hasMusicians() || state.band.tune!=="anthem") return;
    const healing=1.2*state.band.level*dt;
    for (const d of [...defendersOnField(),...deckGuns()]) if (d.hp>0) d.hp=Math.min(d.maxHp,d.hp+healing);
    // The fort's cupolas can't be repaired.
    if (state.health>0&&!scenario.fort) state.health=Math.min(100,state.health+healing);
  }
  function updateSoldiers(dt) {
    const {level,tune}=state.band;
    const music=hasMusicians(), power=firepower(), muzzleReach=scenario.rifle.art==="longrifle"?62:52;
    const drill=(state.rapid>0?3:state.plan.modifier==="rain"?.8:1)*(music&&tune==="march"?1+.1*level:1)*(heroBonus("drill")?1.15:1);
    // The bandsmen and the officer only fight when an enemy is upon them.
    for (const m of staff()) {
      if (m.hp<=0) continue;
      m.melee-=dt; m.strike=Math.max(0,(m.strike||0)-dt);
      const foe=m.melee<=0&&state.enemies.find(e=>e.hp>0 && e.type!=="gun" && Math.abs(e.y-m.y)<24 && Math.abs(e.x-m.x)<meleeGap(e)+3);
      if (foe) { damageEnemy(foe,m.kind==="hero"?24:m.kind==="guard"?40:m.kind==="officer"?20:8,"melee",1,m.kind==="hero"?scenario.hero.name:m.kind==="guard"?"Bodyguard":"Officer and band"); sound("melee",{x:m.x}); m.melee=1.15; m.strike=STRIKE; }
    }
    // The hero and his guard stand back of the line and pick their own marks.
    const marksman = (man,damage,pace,source) => {
      man.reload-=pace; man.since+=dt;
      // From the fort they fire over the rampart, so their reach is measured from further back.
      const target=state.enemies.filter(e=>e.hp>0&&e.x>man.x+28&&e.type!=="gun"&&e.x-man.x<RIFLE_RANGE+(scenario.fort?336:120))
        .reduce((best,e)=>!best||distance(man,e)<distance(man,best)?e:best,null);
      if (!target || man.reload>0 || man.post) return;
      const sidearm=staffWeapon(man)==="c96"||staffWeapon(man)==="revolver";
      const size=figureSize(), muzzle={x:man.x+(sidearm?35:muzzleReach)*size,y:man.y-(sidearm?36:37)*size};
      // Aimed from where the round starts, so a mark closer than the muzzle isn't shot at backwards.
      const angle=Math.atan2(target.y-21*size-muzzle.y,target.x-man.x-12)+rand(-.012,.012);
      state.projectiles.push({x:man.x+12,y:muzzle.y,px:man.x,py:muzzle.y,vx:Math.cos(angle)*RIFLE_SPEED,vy:Math.sin(angle)*RIFLE_SPEED,kind:"rifle",damage,life:1.8,travel:0,source,volley:++state.volley,floor:target.y+rand(0,12),
        specialAttack:state.rapid>0&&man.kind==="guard"?{name:scenario.special.name,assisted:true}:null});
      reactions.smoke(state.fx,muzzle.x,muzzle.y,angle,scenario.rifle.smoke);
      man.reload=rand(...scenario.rifle.reload); report.shot(source); man.since=0; sound("rifle",{x:man.x,rate:scenario.rifle.pitch});
    };
    // Quick-firing rifles hit a little lighter, so no nation's line is in a class of its own.
    const weight=Math.sqrt((scenario.rifle.reload[0]+scenario.rifle.reload[1])/4);
    if (state.hero?.hp>0) marksman(state.hero,36*power,dt,scenario.hero.name);
    for (const g of state.guard) if (g.hp>0) marksman(g,2*RIFLE_DAMAGE*weight*power,dt*drill,"Bodyguard");
    for (const s of state.soldiers) {
      if (s.arrival || s.rescue) continue;
      const pos=soldierPosition(s); s.reload-=dt*drill; s.melee-=dt; s.strike=Math.max(0,(s.strike||0)-dt);
      // Men turn about to fire on attackers who have got past them to the wall.
      // The rampart fires from a height and reaches farther.
      const reach=RIFLE_RANGE+(s.rampart?170:0);
      const targets=state.enemies.filter(e=>e.hp>0 && (e.type!=="gun"||e.kind==="bertha") && (e.x>pos.x-15 || e.hunting || e.x<walls.at(e.y)+100) && e.x-pos.x<reach && Math.abs(e.y-pos.y)<LANE_GAP*.45+GROUND.step);
      let nearest=targets.reduce((best,e)=>!best||e.x<best.x?e:best,null);
      // Every third man keeps his sights on a general commanding from behind his men.
      if (s.file%3===0 && !(nearest && Math.abs(nearest.x-pos.x)<meleeGap(nearest)+3)) {
        const general=state.enemies.find(e=>e.hp>0&&e.type==="champion"&&scenario.champion.commandPost!==undefined&&e.x>pos.x&&e.x-pos.x<reach);
        if (general) nearest=general;
      }
      if (!nearest) continue;
      const gap=nearest.x-pos.x, side=gap<-12?-1:1;
      s.facing=side;
      if (Math.abs(gap)<meleeGap(nearest)+3) {
        if (s.melee<=0) { damageEnemy(nearest,20*power,"melee",1,"Riflemen bayonets"); sound("melee",{x:pos.x}); s.melee=1.15; s.strike=STRIKE; }
      } else if (s.reload<=0) {
        const targetX=nearest.x-(nearest.moving?nearest.speed*Math.max(0,gap/1000):0);
        const size=figureSize(), muzzle={x:pos.x+muzzleReach*side*size, y:pos.y-(s.row?37:24)*size};
        const angle=Math.atan2(nearest.y-21*size-muzzle.y,targetX-pos.x-12*side)+rand(-.012,.012);
        // Quick-firing rifles hit a little lighter (weight), so no nation's line is in a class of its own.
        state.projectiles.push({x:pos.x+12*side,y:muzzle.y,px:pos.x,py:muzzle.y,vx:Math.cos(angle)*RIFLE_SPEED,vy:Math.sin(angle)*RIFLE_SPEED,kind:"rifle",damage:RIFLE_DAMAGE*weight*power,life:1.4,travel:0,source:"Riflemen",volley:++state.volley,floor:nearest.y+rand(0,12),
          specialAttack:state.rapid>0?{name:scenario.special.name,assisted:true}:null});
        reactions.smoke(state.fx,muzzle.x,muzzle.y,angle,scenario.rifle.smoke);
        s.reload=rand(...scenario.rifle.reload); report.shot("Riflemen"); s.since=0; sound("rifle",{x:pos.x,rate:scenario.rifle.pitch});
      }
    }
  }
  // The general fights harder once he is wounded.
  function lead(e) {
    if (e.hp<e.maxHp/2&&!e.enraged) { e.enraged=true; e.speed*=1.35; if (scenario.champion.special) e.baseSpeed*=1.35; message(`${scenario.champion.name} is wounded and throws in everything!`); enemyCall(); }
  }
  function bossSpecial(e,dt) {
    const special=e.type==="boss"?scenario.commanderSpecial:scenario.champion.special;
    if (!special || e.hp<=0 || e.x>W-40 || e.boarding || e.z>0) return;
    e.specialWait??=special.first;
    e.specialWait-=dt;
    if (e.specialWait>0) return;
    if (special.kind==="sweep"&&!targetsOnDeck().some(d=>d.hp>0&&distance(e,positionOf(d))<special.range)) return;
    const marks=special.kind==="volley"?screened(targetsOnDeck().filter(d=>d.hp>0).map(d=>({d,pos:positionOf(d)})))
      .sort((a,b)=>distance(e,a.pos)-distance(e,b.pos)).slice(0,special.count||3):[];
    if (special.kind==="volley"&&!marks.length) return;
    e.specialWait=special.cooldown*(e.enraged?.7:1);
    const warn=(to,lane,flight,from=e) => {
      from={x:from.x,y:from.y};
      state.counter.push({from,to,x:from.x,y:from.y,vx:-1,vy:0,t:0,flight,lane,works:to.works,special,attacker:e,enemyClass:attackingClass(e),heard:false});
    };
    if (special.kind==="barrage") {
      const lanes=e.type==="champion"?LANES.map((_,lane)=>lane):[e.lane];
      for (let salvo=0;salvo<(special.salvos||1);salvo++) for (const lane of lanes) {
        const mark=gunTarget(lane), to={x:mark.x+rand(-12,12),y:mark.y+rand(-6,6),works:mark.works};
        warn(to,lane,2.6+lane*.3+salvo*.6,{x:W+100,y:LANES[lane]-180});
      }
    } else if (special.kind==="volley") {
      for (const {pos} of marks) warn({x:pos.x,y:pos.y},nearestLane(pos.y),1.5);
    } else {
      warn({x:e.x,y:e.y},e.lane,1.5);
    }
    message(`${e.type==="champion"?scenario.champion.name:scenario.commander} prepares ${special.name}! Watch the red marks!`);
    sound(special.kind==="barrage"?"fieldgun":"charge",{x:e.x,rate:.65});
  }
  function specialLands(s) {
    const {special,attacker:e}=s;
    if (special.kind==="barrage") {
      shellLands({...special,source:special.name,lane:s.lane,works:s.works,enemyClass:s.enemyClass,atGuns:true,siege:SIEGE.tree},s.to);
      return;
    }
    if (e.hp<=0) return;
    if (special.kind==="volley") {
      enemyShot(e,[{pos:s.to}],35,1,{damage:special.damage,source:special.name});
    } else if (special.kind==="charge") {
      for (const ally of state.enemies) if (ally.hp>0&&ally.type!=="gun"&&distance(e,ally)<special.range) {
        ally.fury=Math.max(ally.fury||0,special.duration); ally.attack=0;
      }
      sound("charge",{x:e.x});
    } else if (special.kind==="sweep") {
      for (const {unit:d,off} of blastTargets(targetsOnDeck(),s.to,special.range,positionOf)) {
        hurt(d,special.damage*blastForce(off)*soft()*harm(),special.name,s.enemyClass); d.lean=-.4;
      }
      e.strike=STRIKE;
      state.tracers.push({x1:s.to.x-special.range,y1:s.to.y-25,x2:s.to.x+special.range,y2:s.to.y-25,life:.25});
      reactions.impact(state.fx,s.to.x,s.to.y-25,3,-1); sound("melee",{x:e.x});
    }
  }
  // Now and then a commander halts, raises his sword and more men gather round him.
  const SUMMONS = {
    officer:{men:[2,3], wait:[11,20], times:2},
    boss:{men:[3,5], wait:[8,15], times:4},
    champion:{men:[6,8], wait:[9,16], times:Infinity}
  };
  const SUMMON_TIME=1.2;
  function summon(e,dt) {
    const call=e.type==="champion"&&scenario.champion.reinforcements||SUMMONS[e.type];
    if (call?.advancing) return false;
    if (!call || e.x>W-60 || e.x<BELT_FROM) { e.summon=0; return false; }
    if (!e.summon) {
      e.muster-=dt;
      if (e.muster>0 || e.calls>=call.times || state.enemies.length>220) return false;
      e.summon=SUMMON_TIME; sound("charge",{x:e.x});
    }
    const before=e.summon;
    e.summon-=dt; e.stance="summon";
    if (before>SUMMON_TIME/2 && e.summon<=SUMMON_TIME/2) gather(e,call);
    if (e.summon<=0) { e.summon=0; e.muster=rand(...call.wait)*(e.enraged?.7:1); }
    return true;
  }
  function gather(e,call) {
    const champion=e.type==="champion", brigade=champion&&scenario.champion.commandPost!==undefined, advancing=champion&&call.advancing;
    const count=Math.round(rand(...call.men))+(e.enraged?brigade?1:2:0), turn=rand(0,Math.PI*2);
    e.calls=(e.calls||0)+1;
    for (let i=0;i<count;i++) {
      const angle=turn+i/count*Math.PI*2, id=10000+state.summoned++;
      const x=clamp(e.x+(brigade?rand(60,130):Math.cos(angle)*rand(advancing?55:38,advancing?130:75)), BELT_FROM, W+80);
      const y=brigade?clamp(e.y-(e.drop||0)+rand(-45,45), ...FIELD)+(scenario.camp?camp.drop(x):0):clamp(e.y+Math.sin(angle)*rand(advancing?40:22,advancing?80:48), ...FIELD);
      // Every other brigade brings a standard, a bugle or an officer in turn.
      const leader=brigade&&i===0&&e.calls%2===1 ? ["flag","bugler","officer"][(e.calls>>1)%3]
        : advancing&&i===0&&e.calls%4===1 ? ["flag","bugler","officer"][Math.floor(e.calls/4)%3] : null;
      let type=brigade ? leader||(call.armored?"armored":"infantry") : advancing?leader||"infantry" : champion?i===0?"flag":i===1?"bugler":call.armored?"armored":"infantry":"infantry";
      if (type==="flag" && armies[armyOf({id,type})].noStandards) type="infantry";
      addEnemy(id,type,nearestLane(y-(scenario.camp?camp.drop(x):0)),false,x,y);
      const man=state.enemies[state.enemies.length-1];
      man.appear=APPEAR;
      if (scenario.camp) man.drop=camp.drop(x);
      // The brigade comes in at the run behind steel breastplates, and pays little for its dead.
      if (brigade) Object.assign(man,{brigade:true,storm:true,armor:Math.min(man.armor,call.armor??1)});
      else if (advancing) man.brigade=true;
      addEffect(x,y-4,"dust",7);
    }
    if (e.type!=="officer"&&(!(brigade||call.advancing)||e.calls%8===1)) { message(`${champion?scenario.champion.name:`The ${e.commanderName||scenario.commander}`} calls up more men!`); enemyCall(); }
  }
  // Behind his attack the general rides up and down the line, sending men forward all the while.
  const PACING=45;
  function command(e,dt) {
    const call=scenario.champion.reinforcements, y=e.y-(e.drop||0);
    if (y>=LANES[2]) e.beat=-1; else if (y<=LANES[0] || !e.beat) e.beat=1;
    e.y+=e.beat*PACING*dt; e.lane=nearestLane(y); e.moving=true;
    e.muster-=dt;
    if (e.muster<=0) { e.muster+=call.interval; gather(e,call); }
    if (e.muster>call.interval-.4) e.stance="summon";
  }
  // Men fighting hand to hand stand a bayonet's length apart; horsemen need more room.
  const meleeGap = e => (e.mounted?64:e.type==="boss"||e.type==="champion"?60:52)*figureSize();
  // Who stands where against the wall; front places are filled first.
  function takenSlots() {
    return new Set(state.enemies.filter(e=>e.hp>0&&e.slot!==undefined).map(e=>e.slot));
  }
  // Where an attacker is headed: a place at the wall, or the crowd waiting behind those places.
  function wallGoal(e,taken) {
    if (scenario.fort && !standing()) return {x:fortress.CORE_EDGE, y:e.y, striking:true};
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
    const away=(man.cause==="blast"||man.cause==="cleave")&&at.x>=man.blastX?1:-1;
    reactions.kill(state.fx,at,man.cause||"melee",away,{kind,army,seed:man.seed,facing:1,weapon:kind==="friendly"?staffWeapon(man):undefined});
    sound("death",{x:at.x});
  }
  // Within range most riflemen run straight at the line, firing from the hip; a few halt, fire and then charge.
  const nearestLane = y => LANES.reduce((best,at,i)=>Math.abs(at-y)<Math.abs(LANES[best]-y)?i:best,0);
  // Attackers halt inside the defenders' rifle range, so a firefight runs both ways.
  const VOLLEY = {rounds:1, damage:18, odds:.42, range:[430,500], halt:.3, source:"Enemy rifles"};
  const HIP_FIRE = {rounds:1, odds:.25, first:[.1,.6]};
  // Light infantry hold their own lane under rifle fire until its defenders are gone.
  const SKIRMISH = {damage:32, odds:.75, range:[280,490], pause:[.4,1.2], source:"Light infantry"};
  const isZuluGunner = e => (e.type==="sniper" || e.type==="infantry" && e.seed<ZULU_GUNS) && !!armies[armyOf(e)].zulu;
  const bladesOnly = key => !!armies[key].blade && !armies[key].firearms;
  const attackingClass = e => e.type==="gun" ? e.kind==="mg"?"machineGun":e.kind==="howitzer"?"howitzer":e.kind==="bertha"?"bigBertha":"fieldArtillery"
    : e.type==="champion"?"finalBoss":e.type==="boss"?"commander":e.type==="sniper"?"sniper":e.firebrand?"firebrand":e.crew==="shogitai"?"shogitai":e.mounted&&e.type==="infantry"?"cavalry":e.light?"lightInfantry":e.type;
  const isSwordsman = e => { const a=armies[armyOf(e)]; return !!a.master || (e.type==="infantry"||e.type==="armored") && !e.mounted && !!a.swordsmen && (!!a.allSwords||e.seed>=5); };
  const hidden = e => e.type==="sniper" && !e.moving && e.x<W;
  function updateSniper(e,dt,line) {
    e.moving=false; e.stance="aim";
    const spent=e.rounds===0;
    const alone=state.spawned>=state.quota && !state.enemies.some(o=>o.hp>0&&o.type!=="sniper"&&o.type!=="gun");
    e.idle=alone?(e.idle||0)+dt:0;
    if (spent&&e.aim<=0 || e.idle>8) e.leaving=true;
    if (e.leaving) {
      e.x+=e.baseSpeed*dt; e.moving=true; e.face=1; e.stance="march";
      if (e.x>W+40) { e.gone=true; e.hp=0; }
      return;
    }
    e.spot??=rand(...SNIPER.spot); e.face=-1;
    if (e.x>e.spot) { e.x=Math.max(e.spot,e.x-e.baseSpeed*dt); e.moving=true; e.stance="march"; return; }
    if (!state.warned) { state.warned=true; message(e.foredeck?"Enemy marksmen are firing from the raised foredeck! Turn your guns on them.":"Enemy snipers are taking cover far back! Turn your guns on them."); }
    e.rounds??=SNIPER.rounds; e.aim??=rand(...SNIPER.first); e.aim-=dt;
    if (e.aim>0 || spent) return;
    const men=screened(line.filter(({d})=>d.hp>0&&d.weapon===undefined));
    if (!men.length) return;
    // Officers and bandsmen are the prize.
    const leaders=men.filter(({d})=>d.kind&&d.kind!=="guard");
    const pool=leaders.length&&Math.random()<.3?leaders:men;
    const {d,pos}=pool[Math.floor(Math.random()*pool.length)], size=figureSize();
    const from={x:e.x-30*size, y:e.y-19*size};
    const rise=Math.random()<SNIPER.odds?22:rand(46,70);
    const angle=Math.atan2(pos.y-rise*size-from.y,pos.x-from.x);
    state.projectiles.push({x:from.x,y:from.y,px:from.x,py:from.y,vx:Math.cos(angle)*RIFLE_SPEED*1.5,vy:Math.sin(angle)*RIFLE_SPEED*1.5,kind:"rifle",hostile:true,mark:d,ground:pos.y,kill:true,life:1.4,travel:0,source:"Snipers",enemyClass:attackingClass(e),volley:++state.volley,floor:pos.y+rand(0,12)});
    reactions.smoke(state.fx,from.x,from.y,Math.PI,.5);
    sound("rifle",{x:e.x, rate:.75, gain:.9});
    e.rounds--; e.aim=rand(...SNIPER.wait); e.flash=.09; e.shotAt=state.time;
  }
  // Seconds a rifleman needs to work his bolt, or ram home the next ball, after a shot.
  const reloadTime = e => armies[armyOf(e)].arm==="musket" ? 2.3 : 1.35;
  function openFire(e,dt,line) {
    if (e.type!=="infantry"&&e.type!=="armored" || e.mounted || e.x>W-40 || isSwordsman(e)) return false;
    // After his last round he still works the action before he charges.
    if (e.rounds===0 && !e.light) {
      if (!(state.time-e.shotAt<reloadTime(e))) return false;
      e.stance="aim"; return true;
    }
    const army=armies[armyOf(e)];
    if (army.zulu ? !isZuluGunner(e) : army.irregular && !army.firearms) return false;
    const fire=e.light?SKIRMISH:VOLLEY;
    e.range??=rand(...fire.range);
    const lane=e.light?e.lane:nearestLane(e.y);
    if (e.light && undefended(lane)) { if (!e.storm) rush(e); return false; }
    // A man already levelling his rifle isn't put off by being knocked back a pace.
    const reach=e.range+(e.aim===undefined?0:60);
    const inReach=line.filter(({d,pos})=>d.hp>0 && e.x-pos.x>28 && e.x-pos.x<reach);
    // Only regular infantry may switch to the lane next door.
    const inLane=i=>inReach.filter(({d,pos})=>e.light ? d.kind===undefined&&d.weapon===undefined&&d.lane===i : nearestLane(pos.y)===i);
    const ahead=inLane(lane);
    const beside=[lane-1,lane+1].filter(i=>LANES[i]!==undefined).sort((a,b)=>Math.abs(LANES[a]-e.y)-Math.abs(LANES[b]-e.y));
    const men=screened(e.light?ahead:ahead.length?ahead:beside.map(inLane).find(found=>found.length)||[]);
    if (!men.length) return false;
    e.halts??=e.light||Math.random()<VOLLEY.halt;
    if (!e.halts) {
      if (!e.storm) rush(e);
      e.hipRounds??=HIP_FIRE.rounds; e.aim??=rand(...HIP_FIRE.first); e.aim-=dt;
      if (e.aim<=0 && e.hipRounds>0) { enemyShot(e,men,20,HIP_FIRE.odds,VOLLEY); e.hipRounds--; }
      return false;
    }
    e.stance="aim";
    if (!e.light) e.rounds??=fire.rounds;
    e.aim??=rand(.4,1.3); e.aim-=dt;
    if (e.aim>0) return true;
    enemyShot(e,men,kneels(e)?24:35,fire.odds,fire);
    if (!e.light) e.rounds--;
    e.aim=reloadTime(e)+rand(...(fire.pause||[.2,.7]));
    return true;
  }
  function enemyShot(e,men,height,odds,{damage,source}) {
    const {pos}=men[Math.floor(Math.random()*men.length)], size=figureSize();
    const from={x:e.x-30*size, y:e.y-height*size};
    // A wild shot goes over their heads.
    const rise=Math.random()<odds?22:rand(46,75);
    const angle=Math.atan2(pos.y-rise*size-from.y,pos.x-from.x);
    state.projectiles.push({x:from.x,y:from.y,px:from.x,py:from.y,vx:Math.cos(angle)*RIFLE_SPEED,vy:Math.sin(angle)*RIFLE_SPEED,kind:"rifle",hostile:true,ground:pos.y,damage,life:1.4,travel:0,source,enemyClass:attackingClass(e),volley:++state.volley,floor:pos.y+rand(0,12)});
    reactions.smoke(state.fx,from.x,from.y,Math.PI,.4);
    sound("rifle",{x:e.x, rate:.92, gain:.7});
    e.flash=.09; e.shotAt=state.time;
  }
  function rush(e) {
    e.storm=true;
    if (!(state.time<state.shoutAt)) { sound("charge",{x:e.x}); state.shoutAt=state.time+3; }
  }
  // Some men go down on one knee to shoot.
  const kneels = e => e.seed%3<(e.light?2:1);
  // Once their rounds are fired, or close to the works, attackers level their bayonets and rush the line.
  function storm(e,dt) {
    if (e.storm || !CHARGERS.has(e.type) || e.x>W-40) return false;
    if (e.light) { if (undefended(e.lane)) rush(e); return false; }
    const fired=e.rounds===0;
    if (!fired && (e.light || e.x-walls.at(e.y)>CHARGE.from)) return false;
    if (fired && !armies[armyOf(e)].zulu) {
      e.ready??=CHARGE.ready; e.ready-=dt;
      if (e.ready>0) { e.stance="ready"; return true; }
    }
    rush(e);
    return false;
  }
  // Sappers halt short of the line and lob their grenades into it.
  function throwBombs(e,dt,line) {
    if (e.type!=="sapper" || e.bombs===0 || e.x>W-40) return false;
    e.range??=rand(...SAPPER.range);
    const near=(x,y)=>e.x-x>40 && e.x-x<e.range && Math.abs(y-e.y)<LANE_GAP*.5;
    // A machine gun or field piece within reach is what they are after; the nests sit between two lanes.
    const guns=openGuns().filter(g=>e.x-g.x>40 && e.x-g.x<e.range && Math.abs(g.y-e.y)<LANE_GAP*.6);
    const marks=guns.length ? guns : line.filter(({d,pos})=>d.hp>0&&near(pos.x,pos.y)).map(n=>n.pos);
    if (!marks.length) { e.aim=undefined; return false; }
    e.bombs??=SAPPER.bombs; e.aim??=rand(.6,1.4); e.aim-=dt;
    if (e.aim>0) return true;
    const mark=marks[Math.floor(Math.random()*marks.length)], size=figureSize();
    const to={x:mark.x+rand(-20,20), y:mark.y+rand(-10,10)}, from={x:e.x-10*size, y:e.y};
    const flight=.55+distance(from,to)/600;
    state.grenades.push({from,to,x:from.x,y:from.y,z:50*size,type:armies[armyOf(e)].grenade,enemyClass:attackingClass(e),t:flight,flight,fuse:.3});
    e.bombs--; e.aim=rand(2.2,3.2);
    return true;
  }
  function flyGrenade(g,dt) {
    if (g.t>0) {
      g.t-=dt;
      const p=clamp(1-g.t/g.flight,0,1);
      g.x=g.from.x+(g.to.x-g.from.x)*p; g.y=g.from.y+(g.to.y-g.from.y)*p; g.z=50*figureSize()*(1-p)+Math.sin(p*Math.PI)*75;
      return;
    }
    // It lies fizzing for a moment before it bursts.
    g.fuse-=dt;
    if (g.fuse>0) return;
    g.done=true;
    const near=targetsOnDeck().map(d=>({d, gap:distance(positionOf(d),g)})).filter(n=>n.d.hp>0&&n.gap<GRENADE.radius).sort((a,b)=>a.gap-b.gap).slice(0,GRENADE.men);
    for (const {d} of near) { hurt(d,GRENADE.wound*soft()*harm()*shelter(d),"Grenades",g.enemyClass); d.cause="blast"; d.blastX=g.x; d.lean=positionOf(d).x<g.x?-.4:.4; }
    if (g.x>570&&g.x<725) batter(nearestLane(g.y),GRENADE.works*soft(),"Grenades",g.enemyClass);
    reactions.blast(state.fx,g.x,g.y,24,true); state.shake=Math.max(state.shake,2.5); sound("explosion",{x:g.x, rate:1.45, gain:.55});
  }
  // Attackers drift about as they march, so the three lanes run into one front.
  function wander(e,dt) {
    if (e.x<walls.at(e.y)+200 || e.x>W) return;
    e.home??=e.y-(e.drop||0); e.roam??={y:e.home, t:0};
    e.roam.t-=dt;
    if (e.roam.t<=0) e.roam={y:clamp(e.home+rand(-.35,.35)*LANE_GAP,...FIELD), t:rand(2,6)};
    e.y+=clamp(e.roam.y+(e.drop||0)-e.y,-16*closePace(e)*dt,16*closePace(e)*dt);
    if (e.light && !e.storm) e.y=clamp(e.y,LANES[e.lane]-LANE_GAP*.44+(e.drop||0),LANES[e.lane]+LANE_GAP*.44+(e.drop||0));
  }
  // An attacker who has got past the companies hunts down whoever still stands before he can touch the walls.
  const BREAKTHROUGH = {line:BELT_FROM};
  function hunt(e,dt) {
    e.hunting=false;
    // Once through he stays on the hunt, or he would dither back and forth across the line.
    if (!e.broke && e.x>BREAKTHROUGH.line) return false;
    e.broke=true;
    let prey=null, near=Infinity;
    for (const d of defendersOnField()) {
      if (d.hp<=0) continue;
      const pos=positionOf(d), gap=distance(e,pos);
      if (gap<near) { prey=pos; near=gap; }
    }
    if (!prey) return false;
    e.hunting=true; e.slot=undefined; e.face=prey.x>e.x?1:-1;
    const dx=prey.x-e.face*(meleeGap(e)-4)-e.x, dy=prey.y-e.y, gap=Math.hypot(dx,dy);
    const step=Math.min(gap,e.baseSpeed*closePace(e)*dt);
    if (gap) { e.x+=dx/gap*step; e.y+=dy/gap*step; e.moving=true; if (pastFieldLine(e)) e.charging=true; }
    return true;
  }
  // Boarders run along the raised foredeck and leap down onto the main deck.
  function board(e,dt) {
    e.stance=undefined; e.moving=true; e.face=-1; e.vz=0;
    if (e.leap===undefined) {
      e.z=ship.HEIGHT; e.x-=e.speed*1.8*dt;
      if (e.x<=ship.RAIL+40) { e.x=ship.RAIL+40; e.leap=0; }
      return;
    }
    const k=Math.min(1,(e.leap+=dt/.6));
    e.x=ship.RAIL+40-130*k; e.z=ship.HEIGHT*(1-k)+220*k*(1-k);
    if (k>=1) { e.boarding=false; e.z=0; addEffect(e.x,e.y-2,"dust",4); }
  }
  // An attacker goes for a gun only when it is what stands right in front of him: nobody nearer, and not off to one side.
  function raid(e,dt) {
    if (e.light && !e.storm) return false;
    if (e.type==="sniper" || e.type==="sapper" && e.bombs!==0) return false;
    let prey=null, near=DECK_GUN.lure;
    for (const s of state.soldiers) if (s.hp>0) near=Math.min(near,distance(e,soldierPosition(s)));
    for (const g of openGuns()) { const gap=distance(e,g); if (gap<near && g.x<e.x && Math.abs(g.y-e.y)<DECK_GUN.front) { near=gap; prey=g; } }
    if (!prey) return false;
    const dx=prey.x+meleeGap(e)-6-e.x, dy=prey.y-e.y, gap=Math.hypot(dx,dy), step=Math.min(gap,e.baseSpeed*(e.storm?CHARGE.pace:1)*dt);
    if (gap) { e.x+=dx/gap*step; e.y+=dy/gap*step; e.moving=true; e.charging=!!e.storm; }
    e.face=-1; e.slot=undefined;
    return true;
  }
  function updateEnemies(dt) {
    const line=targetsOnDeck().map(d=>({d, pos:positionOf(d)}));
    const buglers=state.enemies.filter(e=>(e.type==="bugler"||e.type==="champion")&&e.hp>0);
    const officers=state.enemies.filter(e=>e.type==="officer"&&e.hp>0);
    const taken=takenSlots(), harshness=soft();
    for (const e of state.enemies) {
      if (e.hp<=0) continue;
      if (e.type==="gun") { updateGun(e,dt); continue; }
      // Men coming up the Morhange heights climb from the lower ground beyond.
      if (scenario.camp) { const fall=camp.drop(e.x); e.y+=fall-(e.drop||0); e.drop=fall; }
      if (e.type==="bugler"&&!e.sounded&&e.x<W) { e.sounded=true; enemyCall(e); }
      if (e.type==="officer"&&!e.sounded&&e.x<W) { e.sounded=true; message("An enemy officer is urging his men on. Bring him down!"); sound("charge",{x:e.x}); }
      e.rallied=officers.some(o=>o!==e&&distance(o,e)<RALLY.radius);
      e.attack-=dt; e.hit=Math.max(0,e.hit-dt); e.strike=Math.max(0,(e.strike||0)-dt); e.flash=Math.max(0,(e.flash||0)-dt); reactions.step(e,dt);
      e.fury=Math.max(0,(e.fury||0)-dt);
      if (e.type==="champion") lead(e);
      if (e.type==="champion"||e.type==="boss") bossSpecial(e,dt);
      const reinforcements=e.type==="champion"&&scenario.champion.reinforcements;
      if (reinforcements?.advancing && e.x<W) {
        e.muster-=dt;
        while (e.muster<=0) { e.muster+=reinforcements.interval; gather(e,reinforcements); }
      }
      e.appear=Math.max(0,(e.appear||0)-dt);
      if (e.firebrand && firebrandAttack(e,dt)) continue;
      if (e.boarding) { board(e,dt); continue; }
      if (e.type==="sniper") { if (!(e.z>0)) updateSniper(e,dt,line); continue; }
      if (e.type==="flag") {
        e.heal-=dt;
        if (e.heal<=0) { for(const ally of state.enemies) if(ally!==e&&ally.hp>0&&ally.hp<ally.maxHp&&distance(e,ally)<130) ally.hp=Math.min(ally.maxHp,ally.hp+6); e.heal=1; }
      }
      if (e.type==="champion"&&scenario.champion.commandPost!==undefined) {
        e.moving=false; e.atWall=false; e.stance=undefined; e.face=-1;
        const post=scenario.champion.commandPost;
        if (e.x>post) { e.x=Math.max(post,e.x-e.speed*dt); e.moving=true; }
        else { e.x=post; command(e,dt); }
        continue;
      }
      let soldier=null, soldierX=-Infinity;
      const reach=meleeGap(e);
      for (const s of state.soldiers) {
        const pos=soldierPosition(s);
        if (s.hp>0 && Math.abs(e.y-pos.y)<24 && e.x>=pos.x-(e.hunting?reach:8) && e.x-pos.x<reach && pos.x>soldierX) { soldier=s; soldierX=pos.x; }
      }
      for (const m of staff()) if (m.hp>0 && Math.abs(e.y-m.y)<24 && Math.abs(e.x-m.x)<reach && m.x>soldierX) { soldier=m; soldierX=m.x; }
      if (!scenario.fort || standing()) for (const g of openGuns()) if (Math.abs(e.y-g.y)<24 && e.x>=g.x-8 && e.x-g.x<reach && g.x>soldierX) { soldier=g; soldierX=g.x; }
      e.moving=false; e.atWall=false; e.stance=undefined; e.running=false;
      if (closePace(e)<1) e.charging=false;
      if (e.z>0 || e.hp<=0) continue;
      report.advance(clamp((W-e.x)/(W-walls.at(e.y)),0,1));
      if (!e.crossed && e.x<BELT_FROM) { e.crossed=true; report.passed("crossedWire"); }
      if (!e.reached && e.x<700) { e.reached=true; report.passed("reachedLine"); }
      if (soldier) {
        const cleave=e.type==="boss"?scenario.commanderCleave:e.type==="champion"?scenario.champion.cleave:0;
        e.slot=undefined;
        if (cleave&&summon(e,dt)) continue;
        e.summon=0;
        const side=e.x<soldierX?-1:1; e.face=-side;
        // Anyone who has pushed in too close gives ground until there is room to thrust.
        if (Math.abs(e.x-soldierX)<reach-6) e.x+=clamp(soldierX+side*(reach-4)-e.x,-40*dt,40*dt);
        if(e.attack<=0) {
          if (colonel(e) && !e.revolverFired) {
            enemyShot(e,[{pos:positionOf(soldier)}],35,1,{damage:36,source:"Colonel's revolver"});
            e.revolverFired=true; e.attack=1.15; continue;
          }
          const damage=colonel(e)&&soldier.weapon===undefined ? 180
            : (e.type==="champion"?scenario.champion.melee:e.type==="boss"?scenario.commanderMelee:e.type==="armored"?22:e.mounted?18:14)*harshness*harm();
          const victims=cleave&&soldier.weapon===undefined ? [
            {d:soldier,pos:positionOf(soldier)},
            ...line.filter(({d,pos})=>d!==soldier&&d.hp>0&&d.weapon===undefined&&Math.abs(pos.x-e.x)<reach+16*figureSize()&&Math.abs(pos.y-e.y)<42*figureSize())
              .sort((a,b)=>distance(e,a.pos)-distance(e,b.pos))
          ].slice(0,cleave) : [{d:soldier,pos:positionOf(soldier)}];
          for (const {d} of victims) {
            hurt(d,damage*(e.fury>0?1.5:1),"Enemy blades",attackingClass(e));
            if (cleave&&d.weapon===undefined) { d.cause="cleave"; d.blastX=e.x; d.lean=-side*.4; }
          }
          if (cleave) {
            state.tracers.push({x1:e.x-reach*.8,y1:e.y-45*figureSize(),x2:e.x-8*figureSize(),y2:e.y+8*figureSize(),life:.18});
            state.shake=Math.max(state.shake,2);
          }
          e.attack=e.type==="champion"?scenario.champion.reload:e.type==="boss"?scenario.commanderReload:1.15; e.strike=STRIKE;
          sound("melee",{x:e.x});
          if (soldier.weapon!==undefined) reactions.impact(state.fx,soldierX,soldier.y-18,2,-1);
          else { if(!cleave){soldier.lean=-.25; soldier.cause=undefined;} reactions.spray(state.fx,soldierX,positionOf(soldier).y,27,-1,7); if(Math.random()<.5) sound("pain",{x:soldierX,rate:1.05}); }
        }
        continue;
      }
      if (hunt(e,dt)) continue;
      e.face=-1;
      if (summon(e,dt) || (!scenario.fort || standing()) && raid(e,dt)) continue;
      if (colonel(e) && !e.revolverFired) {
        const men=screened(line.filter(({d,pos})=>d.hp>0&&d.weapon===undefined&&nearestLane(pos.y)===nearestLane(e.y)&&e.x-pos.x>28&&e.x-pos.x<RIFLE_RANGE));
        if (men.length) {
          enemyShot(e,men,35,1,{damage:36,source:"Colonel's revolver"});
          e.revolverFired=true; e.attack=1.15;
        }
      }
      if ((!e.storm || e.halts===false) && openFire(e,dt,line) || throwBombs(e,dt,line) || storm(e,dt)) continue;
      const goal=wallGoal(e,taken);
      if (e.x>goal.x+1) {
        const boosted=buglers.some(b=>b!==e && Math.abs(b.x-e.x)<140 && distance(b,e)<140);
        const gait=state.plan.gait, rushing=e.x<gait.at;
        // Skirmishers run with their rifles up; only the final rush is made with levelled bayonets.
        e.running=e.light && !e.storm && closePace(e)===1;
        e.charging=closePace(e)===1 && !e.running && (e.storm || e.rallied || (rushing?gait.rush>1:gait.base>1.4));
        let pace=(rushing?gait.rush:gait.base)*(e.rallied?1:boosted?BUGLE_PACE:1);
        if (e.storm) pace=Math.min(CHARGE.cap,Math.max(pace*1.25,CHARGE.pace));
        if (e.rallied) pace*=RALLY.pace;
        if (e.fury>0) pace*=1.5;
        // No two skirmishers run alike, and they jink as they come.
        if (e.running) { pace*=.8+(e.seed%1)*.4; e.y=clamp(e.y+Math.sin(state.time*2.6+e.seed*3)*40*dt,Math.max(FIELD[0],LANES[e.lane]-LANE_GAP*.44)+(e.drop||0),Math.min(FIELD[1],LANES[e.lane]+LANE_GAP*.44)+(e.drop||0)); }
        if (scenario.camp && e.x>camp.CREST && e.x<camp.FOOT) pace*=UPHILL;
        if (e.charging && e.storm && Math.random()<dt*3) addEffect(e.x+10,e.y-2,"dust");
        if (closePace(e)===1) {
          e.x=Math.max(goal.x,pastFieldLine(e)?goal.x:slowFrom(e),e.x-e.speed*pace*dt); e.moving=true;
          if (closePace(e)===1) wander(e,dt); else e.charging=false;
        }
      }
      if (closePace(e)<1) {
        const dx=Math.min(0,goal.x-e.x), dy=e.x<walls.at(e.y)+170?goal.y-e.y:0, gap=Math.hypot(dx,dy);
        const step=Math.min(gap,e.baseSpeed*closePace(e)*(e.fury>0&&!coreAssault()?1.5:1)*dt);
        if (gap>1) { e.x+=dx/gap*step; e.y+=dy/gap*step; e.moving=true; }
      } else if (Math.abs(goal.y-e.y)>1 && e.x<walls.at(e.y)+170) { e.y+=Math.sign(goal.y-e.y)*Math.min(Math.abs(goal.y-e.y),45*dt); e.moving=true; }
      e.atWall=goal.striking && e.x<=goal.x+1;
      if(e.atWall && e.attack<=0 && !standing()) {
        const at=scenario.fort?fortress.CORE_EDGE:walls.at(e.y);
        damageFort((e.type==="champion"?scenario.champion.siege:e.type==="boss"?scenario.commanderSiege:stats[e.type].damage)*harshness*(e.fury>0?1.5:1),"Enemy blades",attackingClass(e)); e.attack=1.5; e.strike=STRIKE;
        state.shake=Math.max(state.shake,e.type==="boss"||e.type==="champion"?5:1.5); sound("tree",{x:at});
        addEffect(at+2,e.y-22,"rubble",4);
      }
    }
    const dead=state.soldiers.filter(s=>s.hp<=0);
    for (const s of dead) fallDead(s,soldierPosition(s),"friendly",defenderOf(s));
    state.soldiers=state.soldiers.filter(s=>s.hp>0);
    loseGuns();
    if (state.officer && state.officer.hp<=0) {
      fallDead(state.officer,state.officer,"officer",bandArmy("officer")); state.officer=null;
      message("Your officer has fallen! Another comes up with the next wave.");
    }
    if (state.hero && state.hero.hp<=0) {
      fallDead(state.hero,state.hero,"friendly",scenario.hero.army||scenario.defender);
      state.hero=null;
      message(`${scenario.hero.name} has fallen. ${scenario.hero.call} is lost for this battle.`);
      if (popup) renderPopup();
    }
    const guards=state.guard.filter(g=>g.hp<=0);
    if (guards.length) {
      for (const g of guards) fallDead(g,g,"friendly",guardArmy());
      state.guard=state.guard.filter(g=>g.hp>0);
      if (popup) renderPopup();
    }
    const fallen=state.band.men.filter(m=>m.hp<=0);
    if (fallen.length) {
      for (const m of fallen) fallDead(m,m,m.kind,bandArmy(m.kind));
      state.band.men=state.band.men.filter(m=>m.hp>0);
      message(`The band's ${fallen[0].kind==="flag"?"flag bearer":fallen[0].kind} has fallen! Open the band to replace him.`);
      updateMusic(); if (popup) renderPopup();
    }
    // When a front-rank man falls, the man behind steps up and kneels in his place.
    for (const s of state.soldiers) if (!s.rampart && s.row===1 && !state.soldiers.some(o=>o.lane===s.lane&&!o.rampart&&o.file===s.file&&o.row===0)) { s.row=0; s.advance=s.arrival?0:STEP_UP; }
    state.enemies=state.enemies.filter(e=>e.hp>0);
    if(state.health<=0 || scenario.fort && state.cupolas.every(c=>c.hp<=0)) storming();
  }
  // The fort has fallen: the victors crowd in, cheer and raise their colours before the results show.
  function storming() {
    if (state.hospital) updateHospital(0);
    report.waveEnd("lost",muster()); report.finish(state.won?"victory, then fell":"defeat");
    state.phase="defeat"; state.aim.active=false; state.hover=null;
    if (state.hospital) $("fallen-text").textContent=`${scenario.fallen} Hospital patients saved: ${state.hospital.saved}; lost to fire or during rescue: ${state.hospital.lost}.`;
    state.projectiles=[]; state.grenades=[]; state.barrage=[]; state.tracers=[];
    $("final-wave").textContent=state.wave; $("final-defeats").textContent=state.defeated.toLocaleString();
    const y=LANES[1]+10, pole={x:walls.at(y)+110, y};
    state.party={t:0, pole, army:enemyArmy(), cheers:0, hats:[]};
    silenceBugle();
    const types=["infantry","infantry","infantry","armored","flag","infantry","officer","bugler"];
    let id=state.spawned+1;
    while (state.enemies.filter(e=>e.type!=="gun").length<CELEBRATION.men) {
      const lane=id%3, type=types[id%types.length];
      addEnemy(id, type==="flag"&&armies[armyOf({id,type})].noStandards?"infantry":type, lane, false, W+rand(0,120), clamp(LANES[lane]+rand(-.6,.6)*LANE_GAP,...FIELD));
      id++;
    }
    // Everyone gets a place in the crowd around the flagpole.
    const crowd=state.enemies.filter(e=>e.type!=="gun").sort((a,b)=>a.x-b.x);
    crowd.forEach((e,i)=>{
      const x=walls.at(y)+30+(i%10)*30+Math.floor(i/10)*14+rand(-10,10);
      const spot={x, y:clamp(LANES[0]+((i*7)%10)/9*(FIELD[1]-LANES[0])+rand(-8,8),...FIELD)};
      if (Math.abs(spot.x-pole.x)<24 && Math.abs(spot.y-pole.y)<30) spot.x+=48;
      e.party={...spot, speed:Math.max(180,Math.abs(e.x-spot.x)/rand(1.8,3))};
      e.hunting=false; e.atWall=false; e.stance=undefined; e.strike=0; e.flash=0; e.z=0; e.lean=0;
    });
    message(scenario.fallen); closePopup(); updateMusic(); sync();
  }
  function celebrate(dt) {
    const party=state.party, before=party.t;
    party.t+=dt;
    for (const e of state.enemies) {
      const goal=e.party;
      if (!goal) continue;
      const dx=goal.x-e.x, dy=goal.y-e.y, gap=Math.hypot(dx,dy), step=Math.min(gap,goal.speed*dt);
      e.moving=gap>1;
      if (e.moving) { e.x+=dx/gap*step; e.y+=dy/gap*step; e.face=dx<0?-1:1; e.z=0; continue; }
      if (!goal.arrived) { goal.arrived=true; e.face=Math.sign(party.pole.x-e.x)||-1; }
      e.z=Math.max(0,Math.sin(party.t*7+e.seed*2))*(e.seed%2<1?9:3)*figureSize();
      if (e.seed%3<1.2 && Math.random()<dt*.35) party.hats.push({x:e.x, y:e.y-40*figureSize(), vx:rand(-30,30), vy:rand(-190,-130), floor:e.y, spin:rand(-8,8), color:armies[armyOf(e)].coat});
    }
    for (const hat of party.hats) { hat.x+=hat.vx*dt; hat.y+=hat.vy*dt; hat.vy+=220*dt; }
    party.hats=party.hats.filter(hat=>hat.vy<0||hat.y<hat.floor);
    for (const [at,call] of [[.2,"charge"],[1.3,"call"],[2.2,"charge"],[3.8,"charge"],[5.5,"charge"],[8,"charge"]]) {
      if (before<at && party.t>=at) { if (call==="call") enemyCall(); else sound("charge",{x:party.pole.x}); }
    }
    if (before<CELEBRATION.results && party.t>=CELEBRATION.results) $("defeat-overlay").classList.remove("hidden");
  }
  function drawFlagpole() {
    const {pole,army,t}=state.party, height=250, top=pole.y-height;
    const rise=clamp((t-1)/3,0,1), eased=rise*rise*(3-2*rise);
    ellipse(ctx,pole.x,pole.y+3,22,6,"#2f3a2455");
    line(ctx,pole.x,pole.y+2,pole.x,top,"#5f4a2f",7); line(ctx,pole.x-2,pole.y,pole.x-2,top,"#9b7b50",2);
    ellipse(ctx,pole.x,top-6,7,7,"#d9b354");
    line(ctx,pole.x+5,top,pole.x+5,pole.y-30,"#e8e2cf",1);
    drawStandard(ctx,army,pole.x+5,pole.y-95-(height-99)*eased,124,80,state.time*6);
  }
  function drawVictoryTitle() {
    const {t}=state.party;
    if (t<1.2) return;
    const text=`${scenario.hold.toUpperCase()} ${/s$/i.test(scenario.hold)?"HAVE":"HAS"} FALLEN`;
    ctx.save(); ctx.globalAlpha=clamp((t-1.2)/.6,0,1); ctx.textAlign="center"; ctx.font="bold 46px Georgia";
    ctx.lineWidth=8; ctx.strokeStyle="#2b1d14cc"; ctx.strokeText(text,W/2,150); ctx.fillStyle="#f6e4a8"; ctx.fillText(text,W/2,150); ctx.restore();
  }
  function useSpecial() {
    if (paused || state.phase!=="battle" || state.special>0) return;
    if (scenario.special.kind==="rapid") {
      if (!state.soldiers.length) { message("There are no men to give the order to."); return; }
      state.rapid=6;
      for (const s of state.soldiers) s.reload=Math.min(s.reload,rand(0,.3));
      sound("charge",{x:500});
    } else if (scenario.special.kind==="charge") {
      const line=state.soldiers.filter(s=>!s.arrival);
      if (!line.length) { message("There are no men in position to lead the charge."); return; }
      const front=line.length*4;
      // The line sweeps down the slope, bowling over everything close to it.
      for (const e of state.enemies) if (e.hp>0 && e.x<760+Math.min(260,front)) damageEnemy(e,110+10*state.wave,"round",1,scenario.special.name);
      for (const s of state.soldiers) if (!s.arrival) s.sortie=1.4;
      sound("charge",{x:600}); state.shake=4;
    } else {
      const x=state.aim.active?Math.max(TREE+110,state.aim.x):1050;
      for (let i=0;i<14;i++) state.barrage.push({x:x+rand(-220,220), y:rand(LANES[0]-10,645), t:BARRAGE_WHISTLE+i*.2});
      sound("fieldgun",{x:200,rate:.6});
    }
    report.specialUsed(scenario.special.name,scenario.special.kind);
    state.special=SPECIAL_COOLDOWN; message(`${scenario.special.name}!`); updateSpecial();
  }
  function syncHospital() {
    const h=state.hospital, panel=$("hospital-panel");
    panel.classList.toggle("hidden",!h||!["prep","battle"].includes(state.phase));
    if (!h) return;
    $("hospital-status").textContent=`${h.burning?"FIRE · ":""}HOSPITAL ${h.patients} · SAVED ${h.saved} · LOST ${h.lost}`;
    const rescue=$("hospital-rescue"), fire=$("hospital-fire");
    rescue.textContent=h.party?(h.party.repeat?"RECALL RESCUERS":"RETURNING"):"EVACUATE · 2 RIFLEMEN";
    rescue.disabled=paused||(!h.party&&(state.phase!=="battle"||!h.patients))||!!h.party&&!h.party.repeat;
    rescue.title=h.party?"Recall the rescue party":"During a wave, send two riflemen to carry patients for 60 gold each";
    fire.textContent=`EXTINGUISH · ✦ ${mission.EXTINGUISH_COST}`;
    fire.disabled=paused||!h.burning||state.gold<mission.EXTINGUISH_COST;
  }
  function rescuePatients() {
    const h=state.hospital;
    if (!h || paused || !["prep","battle"].includes(state.phase)) return;
    if (h.party) {
      h.party.repeat=false;
      if (!h.party.carrying) h.party.stage="return";
      message("The rescue party will return to the firing line."); syncHospital(); return;
    }
    if (state.phase!=="battle" || !h.patients) return;
    const men=state.soldiers.filter(s=>s.hp>0&&!s.arrival&&!s.rescue).sort((a,b)=>a.lane-b.lane).slice(0,2);
    if (men.length<2) { message("Two riflemen in position are needed to evacuate the hospital."); return; }
    for (const s of men) s.rescue={...soldierSlot(s)};
    h.party={men,stage:"hospital",repeat:true,carrying:false,wait:0};
    message("Two riflemen leave the firing line to carry patients to the storehouse."); syncHospital();
  }
  function extinguishHospital() {
    const h=state.hospital;
    if (!h || paused || !["prep","battle"].includes(state.phase) || !h.burning) return;
    if (!spend(mission.EXTINGUISH_COST,"Hospital fire")) return;
    h.burning=false; h.fireClock=mission.FIRE_INTERVAL;
    message("The hospital fire is out. Watch for more torchbearers."); sync();
  }
  function firebrandAttack(e,dt) {
    const h=state.hospital;
    if (!h || e.brandThrown || h.burning || !h.patients || e.x>850) return false;
    if (e.brandWindup===undefined) { e.brandWindup=1.5; message("A torchbearer is preparing to set the hospital alight!"); }
    e.moving=false; e.stance="summon"; e.brandWindup-=dt;
    if (e.brandWindup<=0) {
      e.brandThrown=true; h.embers.push({from:{x:e.x,y:e.y-45*figureSize()},time:2,flight:2});
    }
    return true;
  }
  function updateHospital(dt) {
    const h=state.hospital;
    for (const ember of h.embers) {
      ember.time-=dt;
      if (ember.time<=0 && !h.burning) {
        h.burning=true; h.fireClock=mission.FIRE_INTERVAL;
        message("The hospital is burning! Evacuate patients or extinguish the fire.");
      }
    }
    h.embers=h.embers.filter(ember=>ember.time>0);
    if (h.burning && h.patients) {
      h.fireClock-=dt;
      while (h.fireClock<=0 && h.patients) {
        h.fireClock+=mission.FIRE_INTERVAL; h.patients--; h.lost++;
        message("A patient was lost in the hospital fire!");
      }
    }
    const p=h.party;
    if (p) {
      if (p.stage!=="return" && p.men.some(s=>s.hp<=0||!state.soldiers.includes(s))) {
        if (p.carrying) { p.carrying=false; h.lost++; }
        p.repeat=false; p.stage="return"; message("The rescue party has been hit!");
      }
      const alive=p.men.filter(s=>s.hp>0&&state.soldiers.includes(s));
      let arrived=true;
      for (const [i,s] of alive.entries()) {
        const base=p.stage==="hospital"?mission.HOSPITAL:p.stage==="store"?mission.STORE:soldierSlot(s);
        const target=p.stage==="return"?base:{x:base.x+(i?10:-10),y:base.y}, pos=s.rescue;
        const dx=target.x-pos.x, dy=target.y-pos.y, gap=Math.hypot(dx,dy), step=Math.min(gap,RECRUIT_SPEED*dt);
        if (gap>1) { pos.x+=dx/gap*step; pos.y+=dy/gap*step; s.facing=dx<0?-1:1; }
        if (gap>step+1) arrived=false;
      }
      if (arrived) {
        if (p.stage==="hospital") {
          p.wait+=dt;
          if (p.wait>=1.5) {
            if (h.patients) { h.patients--; p.carrying=true; p.stage="store"; }
            else p.stage="return";
            p.wait=0;
          }
        } else if (p.stage==="store") {
          h.saved++; p.carrying=false; state.gold+=mission.REWARD;
          message(`A patient reached the storehouse! +${mission.REWARD} gold.`);
          p.stage=p.repeat&&h.patients?"hospital":"return";
        } else {
          for (const s of alive) delete s.rescue;
          h.party=null; message("The rescue party has returned to the firing line.");
        }
      }
    }
    syncHospital();
  }
  // Off-map fire: the player's barrage and grenades in flight.
  function updateSupport(dt) {
    state.special=Math.max(0,state.special-dt); state.rapid=Math.max(0,state.rapid-dt);
    for (const shot of state.barrage) {
      shot.t-=dt;
      if (!shot.heard && shot.t<=BARRAGE_WHISTLE) { shot.heard=true; sound("incoming",{x:shot.x}); }
      if (shot.t<=0) explode(shot.x,shot.y,130,78,scenario.special.name);
    }
    state.barrage=state.barrage.filter(shot=>shot.t>0);
    for (const g of state.grenades) flyGrenade(g,dt);
    state.grenades=state.grenades.filter(g=>!g.done);
  }
  function record(key,value) {
    try { localStorage.setItem(key,value); return true; } catch (_) { return false; }
  }
  function clearWave() {
    if (state.hospital) updateHospital(0);
    const saved=record("hometree-last-battle",JSON.stringify({scenario:scenario.id,wave:state.wave,army:armies[enemyArmy()].name,defeated:state.waveDefeated}));
    try {
      const key=`hometree-best-${scenario.id}`;
      record(key,Math.max(state.wave,Number(localStorage.getItem(key))||0));
    } catch (_) {}
    const bonus=90+10*Math.min(state.wave,FINAL_WAVE), final=state.wave===FINAL_WAVE;
    state.gold+=bonus; report.bonus(bonus); report.waveEnd("cleared",muster());
    state.wave++; state.phase="prep"; state.projectiles=[]; state.grenades=[]; state.barrage=[]; state.counter=[]; state.rapid=0; state.cover=newCover(state.works); sound("clear");
    state.plan=planAttack(state.wave,state.plan,scenario);
    if (final) return win();
    state.countdown=COUNTDOWN;
    message(`${saved?"Wave cleared!":"Wave cleared, but the battle record could not be saved."} +${bonus} gold.`); sync();
  }
  function win() {
    state.won=true; state.phase="victory"; state.aim.active=false;
    state.victory={t:0,tune:state.band.tune,shown:false}; state.band.tune="anthem";
    record(`hometree-won-${scenario.id}`,1); report.finish("victory");
    $("victory-text").textContent=`${scenario.champion.name} is beaten and ${scenario.hold} still stands.`;
    if (state.hospital) $("victory-text").textContent+=` Hospital patients saved: ${state.hospital.saved}; lost: ${state.hospital.lost}.`;
    $("won-health").textContent=Math.ceil(state.health); $("won-defeats").textContent=state.defeated.toLocaleString();
    closePopup(); message(`Victory! ${scenario.title} is held.`); updateMusic(); sync();
  }
  // After victory the player may stay and hold against endless waves.
  function holdOn() {
    $("victory-overlay").classList.add("hidden");
    state.band.tune=state.victory.tune; state.victory=null; state.phase="prep";
    state.countdown=COUNTDOWN; message("No rest for the brave."); updateMusic(); sync();
  }
  function update(dt) {
    if (paused) return;
    state.time+=dt;
    if (state.victory&&!state.victory.shown) {
      state.victory.t+=dt;
      if (state.victory.t>=CELEBRATION.results) {
        state.victory.shown=true; $("victory-overlay").classList.remove("hidden");
      }
    }
    if (state.phase==="prep"&&state.countdown>0) {
      const before=Math.ceil(state.countdown);
      state.countdown-=dt;
      if (state.countdown<=0) startWave(); else if (Math.ceil(state.countdown)!==before) syncStart();
    }
    for (const b of state.branches) { b.reload=Math.max(state.phase==="battle"&&state.aim.active?-dt:0,b.reload-dt); b.since+=dt; if(state.phase==="battle"&&state.aim.active&&b.weapon!==null&&b.reload<=0) shoot(b); }
    for (const s of state.soldiers) {
      s.since+=dt; s.advance=Math.max(0,s.advance-dt); s.sortie=Math.max(0,(s.sortie||0)-dt);
      if (s.arrival&&!state.victory) {
        const target=soldierSlot(s), gap=distance(s.arrival,target), step=Math.min(gap,RECRUIT_SPEED*dt);
        if (gap) { s.arrival.x+=(target.x-s.arrival.x)*step/gap; s.arrival.y+=(target.y-s.arrival.y)*step/gap; }
        if (step>=gap) s.arrival=null;
      }
    }
    for (const m of staff()) {
      if (!m.post || state.victory) continue;
      const gap=distance(m,m.post), step=Math.min(gap,RECRUIT_SPEED*dt);
      if (gap) { m.x+=(m.post.x-m.x)*step/gap; m.y+=(m.post.y-m.y)*step/gap; }
      if (step>=gap) delete m.post;
    }
    for (const t of state.tracers) t.life-=dt;
    state.tracers=state.tracers.filter(t=>t.life>0);
    if(state.party) celebrate(dt);
    if(state.phase==="prep"||state.phase==="battle") healDefenders(dt);
    if(state.phase==="battle") {
      report.tick(dt);
      spawnAttackers(dt);
      updateSupport(dt); updateSoldiers(dt); updateProjectiles(dt); updateEnemies(dt);
      if (state.phase==="battle") updateCounter(dt);
      if (state.phase==="battle" && (state.health<=0 || scenario.fort && state.cupolas.every(c=>c.hp<=0))) storming();
      if(state.phase==="battle"&&state.spawned===state.quota&&state.enemies.length===0&&!state.counter.length&&!state.hospital?.embers.length) clearWave();
    }
    if (state.hospital && (state.phase==="prep"||state.phase==="battle")) updateHospital(dt);
    updateBalloon(dt);
    fireCupolas(dt);
    for(const e of state.effects) { e.life-=dt; e.x+=e.vx*dt; e.y+=e.vy*dt; e.vy+=80*dt; }
    state.effects=state.effects.filter(e=>e.life>0);
    for(const d of defendersOnField()) reactions.step(d,dt);
    reactions.update(state.fx,dt);
    updateAmbience(dt);
    state.shake=Math.max(0,state.shake-dt*10);
    if (Math.floor(state.time*4)!==Math.floor((state.time-dt)*4)) {
      ui.gold.textContent=Math.floor(state.gold).toLocaleString(); ui.health.textContent=Math.ceil(state.health); ui.bar.style.width=`${state.health}%`;
      updateSpecial();
      if(state.phase==="battle") syncCount();
    }
  }
  function ellipse(c,x,y,rx,ry,color) {
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill();
  }
  function line(c,x1,y1,x2,y2,color,width=1) {
    c.strokeStyle=color; c.lineWidth=width; c.lineCap="round"; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();
  }
  function drawShell(c,p) {
    const angle=Math.atan2(p.vy,p.vx);
    c.save(); c.translate(p.x,p.y); c.rotate(angle);
    line(c,-24,0,-7,0,"#ddd5ba88",2);
    c.fillStyle="#434a4b"; c.beginPath(); c.moveTo(-8,-4); c.lineTo(4,-4); c.quadraticCurveTo(10,-3,13,0);
    c.quadraticCurveTo(10,3,4,4); c.lineTo(-8,4); c.closePath(); c.fill();
    line(c,-5,-3,4,-3,"#a4a9a0",1);
    c.fillStyle="#ba9154"; c.fillRect(-6,-4,2,8);
    c.restore();
  }
  function drawDefences() {
    const forest=scenario.theme==="forest";
    if(forest) drawTree(); else if(!state.party) maps.banner(ctx,scenario,state.time); else {
      // The defenders' colours come down, and the victors' go up.
      const t=state.party.t;
      if(t<1.1) maps.banner(ctx,scenario,state.time,scenario.defender,t*60);
      else maps.banner(ctx,scenario,state.time,state.party.army,66*(1-clamp((t-1.1)/1.6,0,1)),drawStandard);
    }
    // Higher platforms first, so the guns below sit in front of them.
    for(const b of [...state.branches].sort((a,z)=>a.y-z.y)) {
      if(!scenario.camp&&!scenario.fort) { ellipse(ctx,b.x,b.y+5,28,8,forest?"#68563c":"#4f4a3e"); ellipse(ctx,b.x,b.y+1,28,7,forest?"#a38351":"#9d947c"); }
      if(b.weapon===null) { ctx.save(); if(phone.matches){ctx.translate(b.x,b.y-10);ctx.scale(1.35,1.35);ctx.translate(-b.x,10-b.y);} ctx.strokeStyle="#efe7c5"; ctx.lineWidth=2; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(b.x,b.y-10,15,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]); line(ctx,b.x-5,b.y-10,b.x+5,b.y-10,"#f8f2d9",2);line(ctx,b.x,b.y-15,b.x,b.y-5,"#f8f2d9",2); ctx.restore(); }
      else if(!embedded()) drawWeapon(b);
      if(popup?.kind==="branch"&&state.branches[popup.index]===b) { ctx.strokeStyle="#f5e4ad";ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y-12,31,0,Math.PI*2);ctx.stroke(); }
    }
    if(scenario.fort) for (const [x,y] of camp.NESTS) camp.nest(ctx,x,y,gunSize());
    if(scenario.camp) {
      for (const [x,y] of camp.NESTS) camp.nest(ctx,x,y,gunSize());
      camp.smoke(ctx,state.time);
      for (const [index,at] of Object.entries(state.fires)) if (state.time-at<14) camp.fire(ctx,+index,state.time,state.time-at);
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
    artillery.draw(ctx,w.art,{x:b.x,y:b.y,angle:barrelAngle(b),since:b.since,period:w.reload,progress:1-clamp(b.reload/w.reload,0,1),time:state.time,army:scenario.defender,figure:figureSize()/gunSize(),paint:w.paint});
    ctx.restore();
    if(b.reload>0) {ctx.fillStyle="#e9e9d3";ctx.fillRect(b.x-13,b.y+12,26,3);ctx.fillStyle="#a4b181";ctx.fillRect(b.x-13,b.y+12,26*(1-clamp(b.reload/w.reload,0,1)),3);}
  }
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
    return image(portrait(`${s.id}-arm-${index}`,g=>artillery.draw(g,w.art,{x:52,y:58,angle:-.06,since:99,period:w.reload,progress:1,time:0,army:s.defender,paint:w.paint})));
  }
  const soldierSource = (army,kind,extra) => portrait(`${army}-${kind}-${extra?.weapon || ""}${extra?.elite?"-elite":""}`,g=>drawSoldier(g,58,62,{army,kind,facing:1,moving:false,...extra}));
  // A picture of what the upgrade from this level looks like.
  function worksImage(level) {
    return image(portrait(`works-${scenario.id}-${level}`,g=>{
      for (let i=0;i<3;i++) {
        const x=42+i*17, y=38+i*14;
        const rows=level+1-works.walls;
        if (rows<1) works.drawParapet(g,scenario.id,level+1,x,y,i+1,true);
        for (let row=0;row<rows;row++) works.drawBelt(g,scenario.id,x+(row-(rows-1)/2)*20,y,i*2);
      }
    }));
  }
  // Draws a living figure with its shadow, lifted and leaning according to the latest hit.
  function drawUnit(unit,x,y,options) {
    const size=figureSize();
    ellipse(ctx,x,y+2,(options.kind==="cavalry"||options.mounted?26:13)*(options.scale||1)*size,4*size,"#2f3a2444");
    ctx.save();ctx.translate(x,y-(unit.z||0));ctx.rotate((unit.lean||0)+(options.running?.16*(options.facing||-1):0));ctx.scale(size,size);
    // The stride is carried from frame to frame, so the legs don't jump when a march turns into a charge.
    const now=state.time, pace=options.charging?12:options.running?14:7;
    unit.stride=(unit.stride??now*pace)+clamp(now-(unit.strideAt??now),0,.1)*pace; unit.strideAt=now;
    const celebrating=state.victory&&!unit.type;
    const cheering=celebrating&&!["drummer","bugler","piper"].includes(options.kind);
    drawSoldier(ctx,0,0,{...options,...(celebrating?{moving:false,stab:undefined}:{}),...(cheering?{pose:"cheer"}:{}),time:now,stride:unit.stride,seed:unit.seed});
    ctx.restore();
  }
  function paintBody(c,body,x,y) {
    const upright=Math.abs(Math.cos(body.rot)), pivot=24;
    const look={army:body.army,kind:body.kind,weapon:body.weapon,seed:body.seed,facing:body.facing,part:body.part,scale:body.scale,sever:body.sever,piece:body.piece,unarmed:body.unarmed,grasp:body.act,kneel:body.kneeling,moving:false};
    c.save();
    if(body.part==="horse") {
      const middle=14*(body.scale||1);
      c.translate(x,y-body.z-middle);c.rotate(body.rot);c.translate(0,middle);
      drawFallenHorse(c,0,0,{...look,fall:body.fall,lost:body.lost,progress:body.age/horseFalls[body.fall].time});
    } else if(body.part==="horsepiece") {
      c.translate(x,y-body.z-4);c.rotate(body.rot);drawHorsePart(c,body.army,body.piece,body.scale);
    } else if(body.part==="bolt") {
      // The riderless horse gallops off, sometimes with its rider still caught in the stirrup.
      c.translate(x,y);
      if(body.drag) {
        c.save();c.translate(-body.facing*6,-6+Math.abs(Math.sin(body.age*17))*-3);c.rotate(-body.facing*(Math.PI/2+Math.sin(body.age*13)*.12));
        drawSoldier(c,0,0,{...look,part:"rider"});c.restore();
      }
      drawSoldier(c,0,0,{...look,part:"horse",moving:true,charging:true,time:body.age});
    } else if(body.part==="wreck") {
      // The knocked-out piece, facing the way it was laid and sized like the living gun.
      c.translate(x,y);c.scale((body.face||-1)*gunSize()/figureSize(),gunSize()/figureSize());
      artillery.wreck(c,body.art,body.paint);
    } else if(body.part==="item") {
      c.translate(x,y-body.z-3);c.rotate(body.rot);drawDropped(c,body,body.army,body.scale);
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
    const settled=!body.airborne&&Math.abs(body.vx)<1&&(!body.fall||body.age>=horseFalls[body.fall].time)&&(!body.act||body.fell);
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
    turnWeather();
    maps.paintSky(ctx,scenario,air,state.time,day);
    ctx.drawImage(landscape.land,0,0);
    if (scenario.ship) { ship.water(ctx,state.time); }
    maps.haze(ctx,air);
    ctx.drawImage(landscape.front,0,0);
    if (scenario.fort) fortress.core(ctx,maps.material(scenario.theme),state.health);
    if (state.hospital?.burning) mission.flames(ctx,mission.HOSPITAL.x-125,mission.HOSPITAL.y-95,state.time,1.3);
    drawCraters();
    maps.ambient(ctx,scenario,state.time,1-Math.max(...Object.values(air)));
    if (state.balloon) {
      const b=state.balloon;
      camp.balloon(ctx,b,state.time);
      if (!b.dying) { ctx.save(); ctx.textAlign="center"; ctx.font="bold 12px Georgia"; ctx.lineWidth=3; ctx.strokeStyle="#2b2318"; ctx.fillStyle="#ffe9a8"; ctx.strokeText("SPOTTER · SHOOT IT DOWN",b.x,b.y-42); ctx.fillText("SPOTTER · SHOOT IT DOWN",b.x,b.y-42); ctx.restore(); }
    }
    // The fort's parapet is drawn among the men below, so it stands in front of the garrison.
    if (!scenario.fort) for(const slice of walls.slices(scenario.theme,maps.material(scenario.theme),state.health))slice.draw(ctx);
    drawDefences();
    reactions.drawStains(ctx,state.fx);
    const actors=[];
    if (scenario.fort) {
      actors.push(...fortress.parapet(ctx,maps.material(scenario.theme),state.health));
      for (const c of state.cupolas) actors.push({y:c.y,draw:()=>fortress.cupola(ctx,c,state.time)});
    }
    for (const b of state.balloonWrecks) actors.push({y:b.y,draw:()=>camp.balloon(ctx,b,state.time)});
    if (scenario.camp) camp.HORSES.forEach(([,y],index)=>actors.push({y,draw:()=>camp.horses(ctx,state.time,index)}));
    actors.push(...bandActors(), ...coverActors());
    if (state.hospital?.party?.carrying) {
      const men=state.hospital.party.men.filter(s=>s.hp>0&&s.rescue);
      if (men.length===2) {
        const x=(men[0].rescue.x+men[1].rescue.x)/2, y=(men[0].rescue.y+men[1].rescue.y)/2;
        actors.push({y:y+1,draw:()=>{line(ctx,x-14,y-14,x+14,y-14,"#6b4a2d",4);ellipse(ctx,x,y-18,12,5,"#e8dfc7");ellipse(ctx,x+9,y-20,4,4,"#caa784");}});
      }
    }
    // Guns on the open deck stand among the men, so they are sorted with them.
    for(const b of deckGuns()) actors.push({y:b.y+(scenario.fort&&b.x<walls.at(b.y)+20?20:0),draw:()=>{ drawWeapon(b); if(damaged(b)) drawHealthBar(b.x,b.y-48*gunSize(),b.hp,b.maxHp,44); }});
    if(state.hero) {
      const h=state.hero;
      actors.push({y:h.y,draw:()=>{
        drawUnit(h,h.x,h.y,{army:scenario.hero.army||scenario.defender,kind:"friendly",weapon:scenario.hero.sidearm||scenario.rifle.art,facing:1,moving:!!h.post,pose:h.post?"march":undefined,since:h.since,stab:stabbing(h)});
        drawHealthBar(h.x,h.y-healthBarHeight("friendly")*figureSize()-8,h.hp,h.maxHp,22);
        ctx.save();ctx.textAlign="center";ctx.font="bold 13px Georgia";ctx.fillStyle="#f8e2a2";ctx.strokeStyle="#283426";ctx.lineWidth=3;
        ctx.strokeText("★ "+scenario.hero.name,h.x,h.y-healthBarHeight("friendly")*figureSize()-14);
        ctx.fillText("★ "+scenario.hero.name,h.x,h.y-healthBarHeight("friendly")*figureSize()-14);ctx.restore();
      }});
    }
    for (const g of state.guard) actors.push({y:g.y,draw:()=>{
      drawUnit(g,g.x,g.y,{army:guardArmy(),kind:"friendly",elite:true,pose:g.post?"march":undefined,weapon:staffWeapon(g),facing:1,moving:!!g.post,since:g.since,stab:stabbing(g)});
      drawHealthBar(g.x,g.y-(healthBarHeight("friendly")+3)*figureSize(),g.hp,g.maxHp,10);
    }});
    for(const body of state.fx.bodies)actors.push({y:body.y-(body.airborne?0:8),draw:()=>drawBody(body)});
    for(const s of state.soldiers) {
      // A bayonet sortie runs the men out in front of the line and back again.
      const p=soldierPosition(s), stepping=s.advance/STEP_UP, sortie=s.sortie?Math.sin(s.sortie/1.4*Math.PI):0;
      const x=p.x-22*stepping+sortie*200, kneel=!s.rampart&&!s.arrival&&!s.rescue&&s.row===0&&stepping<.5&&!sortie;
      // Rear-rank bars sit higher so the two ranks stay readable.
      actors.push({y:p.y,draw:()=>{drawUnit(s,x,p.y,{army:defenderOf(s),kind:sortie?"infantry":"friendly",pose:s.arrival||s.rescue?"march":undefined,weapon:scenario.rifle.art,facing:sortie?1:s.facing||1,moving:!!s.arrival||!!s.rescue||stepping>0||sortie>0,charging:sortie>0,kneel,since:s.since,stab:stabbing(s)});drawHealthBar(x,p.y-(healthBarHeight("friendly")-(kneel?10:-3))*figureSize(),s.hp,s.maxHp,10);}});
    }
    for(const e of state.enemies)actors.push({y:e.y,draw:()=>drawEnemy(e)});
    if(state.party)actors.push({y:state.party.pole.y,draw:drawFlagpole});
    actors.sort((a,b)=>a.y-b.y);for(const actor of actors)actor.draw();
    reactions.drawAirborne(ctx,state.fx);
    if (state.hospital) for (const ember of state.hospital.embers) {
      const t=1-ember.time/ember.flight, x=ember.from.x+(mission.HOSPITAL.x-ember.from.x)*t;
      const y=ember.from.y+(mission.HOSPITAL.y-110-ember.from.y)*t-Math.sin(Math.PI*t)*100;
      mission.torch(ctx,x,y,state.time,.8);
    }
    for(const p of state.projectiles) {
      if(p.kind==="lob"||p.kind==="shell"||p.kind==="field") { drawShell(ctx,p); continue; }
      if(p.kind==="rocket") { line(ctx,p.x-p.vx*.04,p.y-p.vy*.04,p.x,p.y,"#4b4f55",5); ellipse(ctx,p.x-p.vx*.045,p.y-p.vy*.045,5,4,"#ffb23e"); continue; }
      ctx.strokeStyle=p.kind==="round"?"#4d5144":p.kind==="rifle"?"#eee6c6":"#f8e7ae";ctx.lineWidth=p.kind==="round"?5:2;
      ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();
    }
    for(const t of state.tracers) line(ctx,t.x1,t.y1,t.x2,t.y2,"#f8e7aecc",1.5);
    if (state.phase==="battle") for (const s of state.counter) {
      if (s.flight-s.t<1.7) camp.mark(ctx,s.to.x,s.to.y,state.time);
      if (!s.special||s.special.kind==="barrage") drawShell(ctx,s);
    }
    for(const g of state.grenades) {
      ellipse(ctx,g.x,g.y,6,2,"#2f3a2455");
      ctx.save();ctx.translate(g.x,g.y-(g.t>0?g.z:4));ctx.scale(figureSize()*1.2,figureSize()*1.2);
      drawGrenade(ctx,g.type,0,0,g.t>0?-state.time*9:1.4,state.time);ctx.restore();
    }
    for(const e of state.effects){ctx.globalAlpha=clamp(e.life/e.max,0,1);ellipse(ctx,e.x,e.y,e.size,e.size,e.kind==="explosion"?"#e0b66f":e.kind==="rubble"?maps.material(scenario.theme).dark:"#e9dcc0");}ctx.globalAlpha=1;
    if(state.party) for(const hat of state.party.hats) {
      ctx.save();ctx.translate(hat.x,hat.y);ctx.rotate(state.time*hat.spin);
      ellipse(ctx,0,2,9,3,"#2a241e");ctx.fillStyle=hat.color;ctx.fillRect(-5,-6,10,8);ctx.restore();
    }
    drawGlow(day.glow);
    for (const kind in air) drawWeather(kind,air[kind]);
    drawControls();
    drawChampionBar();
    if(state.party) drawVictoryTitle();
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
  // The breastwork in front of each company, in pieces that are knocked out as it is shelled, and the belt ahead of it.
  function coverActors() {
    // Two overlapping courses close the gaps, so the cover reads as one solid wall.
    const piece=(lane,i,pieces,x,y,height=1)=>{
      const level=state.works[lane], standing=(i*5%pieces+.5)/pieces<state.cover[lane]/works.levels[level].hp;
      const size=(level>1?1.45:1.3)*figureSize()/1.3*height;
      return {y:y+2, draw:()=>{
        works.drawParapet(ctx,scenario.id,level,x-2,y-4,i*2,standing,size);
        works.drawParapet(ctx,scenario.id,level,x,y+3,i*2+1,standing,size);
      }};
    };
    // The breastwork is painted before the men behind it, so their rifles lie across its top instead of passing through.
    const behind=actor=>({...actor, y:actor.y-60});
    // Aboard ship the wall runs unbroken across the deck and bows out around each gun set into it.
    // The fortress guns on Liège's rampart are set into its parapet, not into a sandbag horseshoe.
    const posts=embedded() ? (scenario.fort?state.branches.slice(0,camp.NESTS.length):state.branches).filter(b=>b.x>walls.at(b.y)) : [];
    const emplacements=posts.flatMap(g=>{
      const lane=emplacementLane(g);
      if (!state.works[lane]) return [];
      const bags=[[-28,-38],[-15,-38],[-2,-38],[14,-38],[30,-35],[43,-26],[47,-13],[48,0],[47,13],[43,26],[30,35],[14,38],[-2,38],[-15,38],[-28,38]];
      // Wide and low enough for the gun to fire over it.
      return bags.map(([dx,dy],i)=>{
        const bag=piece(lane,i,bags.length,g.x+dx*gunSize(),g.y+dy*gunSize(),.65);
        return dx<-10 ? behind(bag) : bag;
      });
    });
    return emplacements.concat(LANES.flatMap((lane,index)=>{
      const level=state.works[index];
      // A wider company needs more pieces in its line.
      const [pieces,stakes]=GROUND.handset?[17,11]:[11,7];
      const half=(LANES[1]-LANES[0])/2;
      const frontage=scenario.mission ? mission.frontage(index) : scenario.ship ? {from:index?(LANES[index-1]+lane)/2:lane-half*.9,
        to:index<2?(lane+LANES[index+1])/2:Math.min(660,lane+half*.7)} : null;
      let wall=[];
      if (level && (scenario.ship||scenario.mission)) {
        const {from,to}=frontage;
        const count=Math.ceil((to-from)/13);
        wall=Array.from({length:count},(_,i)=>({i,y:from+(i+.5)*(to-from)/count}))
          .filter(({y})=>!posts.some(g=>Math.abs(g.y-y)<34)).map(({i,y})=>behind(piece(index,i,count,scenario.mission?mission.lineAt(y):shipLine(y)+WORKS_AT-640,y)));
      } else if (level) wall=Array.from({length:pieces},(_,i)=>{
        const across=-6+i*12/(pieces-1), y=lane+across*GROUND.step;
        return !posts.some(g=>Math.abs(g.y-y)<34) && behind(piece(index,i,pieces,WORKS_AT+lineLean(y,index),y));
      }).filter(Boolean);
      const actors=wall;
      const drop=x=>scenario.camp?camp.drop(x):0;
      const files=frontage ? Array.from({length:Math.ceil((frontage.to-frontage.from)/13)},(_,i)=>
        frontage.from+(i+.5)*(frontage.to-frontage.from)/Math.ceil((frontage.to-frontage.from)/13))
        : Array.from({length:stakes},(_,i)=>lane+(-5+i*10/(stakes-1))*GROUND.step);
      // Each belt stands just inside the ground where it first slows the attackers.
      for (let row=1;row<=level-works.walls;row++) for (let i=0;i<files.length;i++) {
        const y=files[i], x=beltX(y,index,row);
        actors.push({y, draw:()=>works.drawBelt(ctx,scenario.id,x,y+drop(x)+3,i,state.time,figureSize())});
      }
      return actors;
    }));
  }
  function bandActors() {
    const sounding=state.band.tune!=="rest"&&state.phase!=="defeat";
    const officer=state.officer, actors=officer?[{y:officer.y,draw:()=>{
      drawUnit(officer,officer.x,officer.y,{army:bandArmy("officer"),kind:"officer",facing:1,moving:!!officer.post,stab:stabbing(officer)});
      drawHealthBar(officer.x,officer.y-healthBarHeight("officer")-3,officer.hp,officer.maxHp,14);
    }}]:[];
    return actors.concat(state.band.men.map(m=>({y:m.y,draw:()=>{
      const {kind,x,y,seed}=m, playing=sounding&&(!m.post||state.victory)&&(kind==="drummer"||kind==="bugler"||kind==="piper");
      drawUnit(m,x,y,{army:bandArmy(kind),kind,facing:1,moving:!!m.post,playing});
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
  // Recruiting markers and the band's marker.
  function drawControls() {
    if(state.phase==="defeat")return;
    const hover=state.hover, cap=companyCap();
    const recruiting=(spot,lane,rampart)=>{
      const count=company(lane,rampart).length, hot=hover?.kind===(rampart?"rampart":"lane")&&hover.index===lane;
      drawPlus(spot.x,spot.y,`${rampart?(scenario.mission?"WALL ":"RAMPART "):scenario.mission?"FRONT ":""}${count}/${cap}`,{hot,off:count>=cap||state.gold<RECRUIT_COST});
      if(hot) {
        // A card showing who will be recruited.
        const x=spot.x+24, y=spot.y-70;
        ctx.save();ctx.fillStyle="#f6f3e2f2";ctx.fillRect(x,y-14,70,72);ctx.strokeStyle="#b89755";ctx.lineWidth=1.5;ctx.strokeRect(x,y-14,70,72);
        drawSoldier(ctx,x+25,y+52,{army:scenario.defender,kind:"friendly",weapon:scenario.rifle.art,facing:1,moving:false,time:state.time});ctx.restore();
        const hire=Math.min(cap-count,Math.floor(state.gold/RECRUIT_COST));
        drawTip(x,y+72,count>=cap?"Company at full strength":hire?`Recruit ${hire} · ✦ ${hire*RECRUIT_COST}`:`Not enough gold · ✦ ${RECRUIT_COST} each`);
      }
    };
    recruitSpots().forEach((spot,lane)=>recruiting(spot,lane,false));
    if (scenario.fort||scenario.mission) LANES.forEach((y,lane)=>recruiting(rampartSpot(lane),lane,true));
    worksSpots().forEach((spot,lane)=>{
      const level=state.works[lane], next=works.upgrade(scenario.id,level), hot=hover?.kind==="works"&&hover.index===lane;
      if(next) drawPlus(spot.x,spot.y,level?`WORKS ${"★".repeat(level)}`:"WORKS",{hot,off:state.gold<next.cost});
    });
    const {level}=state.band;
    const marker=bandMarker();
    drawPlus(marker.x,marker.y,level?`BAND ${"★".repeat(level)} + HERO`:"BAND + HERO",{hot:hover?.kind==="band"});
  }
  // An enemy field gun and its crew, laid on the defenders.
  function drawGun(e) {
    const size=PIECES[e.kind].size*gunSize();
    ellipse(ctx,e.x,e.y+2,36*size,6*size,"#2f3a2444");
    ctx.save();ctx.translate(e.x,e.y);ctx.scale(-size,size);
    artillery.draw(ctx,e.spec.art,{x:0,y:0,angle:-.04,since:e.since,period:e.spec.reload,progress:clamp(e.since/e.spec.reload,0,1),time:state.time,army:e.crew,figure:figureSize()/size,paint:e.spec.paint,wheelTurn:e.wheelTurn||0});
    ctx.restore();
    drawHealthBar(e.x,e.y-62*size,e.hp,e.maxHp,44*size);
  }
  // A ring spreading from an officer shows how far his voice carries.
  function drawRally(e) {
    const grow=(state.time*.7+e.seed*.1)%1;
    ctx.save();ctx.strokeStyle="#ffd75e";ctx.lineWidth=2;ctx.globalAlpha=.55*(1-grow);
    ctx.beginPath();ctx.ellipse(e.x,e.y,20+grow*(RALLY.radius-20),(20+grow*(RALLY.radius-20))*.35,0,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
  function drawEnemy(e) {
    if(e.type==="gun") return drawGun(e);
    const boss=e.type==="boss", champion=e.type==="champion", scale=champion?1.6:boss?1.45:1;
    const kind=enemyKind(e);
    const top=e.y-(e.z||0)-healthBarHeight(kind,e.mounted)*scale*figureSize();
    const facing=e.face||-1;
    // Brief halts and nudges don't snap his legs straight and back again.
    if(e.moving) e.movedAt=state.time;
    const moving=state.time-e.movedAt<.15;
    // A sapper raises his grenade just before he lets fly, and swings his shovel at close quarters.
    const sniping=!state.party&&hidden(e);
    const pose=state.party&&!e.moving?"cheer":e.type!=="sapper"?e.stance:e.strike||e.atWall?"dig":e.aim<.6&&e.bombs>0&&!e.moving?"throw":"carry";
    if((e.type==="officer"||e.fury>0)&&!state.party) drawRally(e);
    if(e.appear) ctx.globalAlpha=1-e.appear/APPEAR;
    drawUnit(e,e.x,e.y,{army:armyOf(e),kind,weapon:colonel(e)?scenario.commanderSidearm:isSwordsman(e)?"katana":undefined,pose,since:(colonel(e)||pose==="aim")&&e.shotAt!==undefined?state.time-e.shotAt:undefined,mounted:e.mounted,kneel:pose==="aim"&&(sniping||kneels(e)),rifle:!state.party&&!e.storm&&!e.atWall&&(e.type==="sniper"||isZuluGunner(e)),charging:pose===undefined&&((e.charging&&moving)||(e.atWall&&!e.mounted)),moving,running:e.running&&moving,facing,hit:e.hit,flash:e.flash>0?1:0,scale,stab:stabbing(e)});
    if(e.firebrand&&!e.brandThrown&&!state.party) mission.torch(ctx,e.x+8*figureSize(),e.y-12*figureSize(),state.time,figureSize());
    ctx.globalAlpha=1;
    if(state.party) return;
    if(sniping&&!e.foredeck) drawHide(e);
    drawHealthBar(e.x,top,e.hp,e.maxHp,champion?110:boss?70:22);
    if(e.rallied&&e.moving&&closePace(e)===1) for(const dx of [-5,2]) { line(ctx,e.x+dx+4,top-8,e.x+dx,top-5,"#ffd75e",2); line(ctx,e.x+dx,top-5,e.x+dx+4,top-2,"#ffd75e",2); }
    if(boss||champion) { const name=(champion?scenario.champion.name:e.commanderName||scenario.commander).toUpperCase(); ctx.font="bold 13px Georgia";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#2d2418";ctx.strokeText(name,e.x,top-6);ctx.fillStyle="#f6e4a8";ctx.fillText(name,e.x,top-6);ctx.textAlign="start"; }
    if(boss) { const special=scenario.commanderSpecial; ctx.font="italic 11px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffb66a";ctx.fillText(special?`${special.name} · ${Math.ceil(Math.max(0,e.specialWait??special.first))}s`:`Reinforcements · ${Math.ceil(Math.max(0,e.muster))}s`,e.x,top+17);ctx.textAlign="start"; }
  }
  // A clump of brush in front of a sniper, and the glint off his sights as he takes aim.
  function drawHide(e) {
    const s=figureSize(), x=e.x-17*s, y=e.y+2;
    ctx.fillStyle="#4f5a30";
    for(const [dx,r] of [[-9,7],[0,10],[10,8]]) { ctx.beginPath(); ctx.ellipse(x+dx*s,y-r*s*.5,r*s,r*s*.7,0,0,Math.PI*2); ctx.fill(); }
    for(let i=-3;i<=3;i++) line(ctx,x+i*5*s,y,x+i*7*s,y-(14+(i&1)*5)*s,"#7c8446",1.5);
    if(e.aim>0&&e.aim<.9&&e.rounds>0) {
      const gx=e.x-16*s, gy=e.y-23*s, r=(4+3*Math.sin(state.time*25))*s;
      line(ctx,gx-r,gy,gx+r,gy,"#fffbe0",1.6); line(ctx,gx,gy-r,gx,gy+r,"#fffbe0",1.6);
    }
  }
  // The general's or siege commander's health, large across the top of the field.
  function drawChampionBar() {
    const e=state.enemies.find(enemy=>enemy.type==="champion")
      || state.enemies.find(enemy=>enemy.kind==="bertha"&&enemy.hp>0);
    if(!e||state.party) return;
    const bertha=e.kind==="bertha";
    const width=520, x=(W-width)/2, y=44;
    ctx.save();ctx.textAlign="center";
    if(phone.matches) {
      // Fit it into the gap in the sky between the two ends of the control row.
      const view=canvas.getBoundingClientRect(), zoom=W/view.width;
      const panel=selector=>document.querySelector(selector).getBoundingClientRect();
      const from=(panel(".hud-wave").right+8-view.left)*zoom, to=(panel(".top-actions").left-8-view.left)*zoom;
      ctx.translate((from+to)/2, Math.max(0,panel(".top-actions").top-view.top)*zoom);
      const fit=Math.min(1.1,(to-from)/(width+20)); ctx.scale(fit,fit); ctx.translate(-W/2,32-y);
    } else {
      // Keep it clear of the information panels when the screen leaves no sky above the field.
      const view=canvas.getBoundingClientRect(), below=(document.querySelector(".hud").getBoundingClientRect().bottom+6-view.top)*W/view.width;
      ctx.translate(0,Math.max(0,below-(y-32)));
    }
    const special=bertha?null:scenario.champion.special, reinforcements=bertha?null:scenario.champion.reinforcements, height=special||reinforcements?80:62;
    ctx.fillStyle="#201a14dd";ctx.fillRect(x-10,y-32,width+20,height);ctx.strokeStyle="#d8b35a";ctx.lineWidth=2;ctx.strokeRect(x-10,y-32,width+20,height);
    ctx.fillStyle="#f6e4a8";ctx.font="bold 19px Georgia";ctx.fillText((bertha?e.spec.name:scenario.champion.name).toUpperCase(),W/2,y-12);
    ctx.fillStyle="#4a2622";ctx.fillRect(x,y-4,width,13);ctx.fillStyle=e.enraged?"#e0633f":"#c23b30";ctx.fillRect(x,y-4,width*clamp(e.hp/e.maxHp,0,1),13);
    ctx.fillStyle="#d8d0bc";ctx.font="italic 12px Georgia";ctx.fillText(bertha?"Siege howitzer · targeting your cupolas":scenario.champion.title,W/2,y+23);
    if (special) { ctx.fillStyle="#ffb66a";ctx.fillText(`${special.name} · ${Math.ceil(Math.max(0,e.specialWait??special.first))}s`,W/2,y+40); }
    else if (reinforcements) { ctx.fillStyle="#ffb66a";ctx.fillText(`${reinforcements.name}s keep coming!`,W/2,y+40); }
    ctx.restore();
  }
  const darkness=document.createElement("canvas"); darkness.width=W/4; darkness.height=H/4;
  // Low red light washes over the field while the sun is near the horizon.
  function drawGlow(glow) {
    ctx.save();ctx.globalCompositeOperation="multiply";ctx.globalAlpha=glow*maps.sunset.alpha;
    ctx.fillStyle=maps.sunset.colour;ctx.fillRect(0,0,W,H);ctx.restore();
  }
  function drawWeather(weather,strength) {
    if(strength<=0)return;
    ctx.save();ctx.globalAlpha=strength;
    if(weather==="night") {
      ctx.globalAlpha=clamp((strength-.2)/.8,0,1);
      // A dark veil with holes cut by lanterns, muzzle flashes and shell bursts.
      const c=darkness.getContext("2d");
      c.globalCompositeOperation="source-over";c.clearRect(0,0,W/4,H/4);c.fillStyle="rgba(10,18,44,.64)";c.fillRect(0,0,W/4,H/4);
      c.globalCompositeOperation="destination-out";
      const light=(x,y,r,strength=1)=>{const g=c.createRadialGradient(x/4,y/4,0,x/4,y/4,r/4);g.addColorStop(0,`rgba(0,0,0,${strength})`);g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect((x-r)/4,(y-r)/4,r/2,r/2);};
      const moon=maps.moonAt(strength), risen=clamp((strength-.5)/.5,0,1);
      light(moon.x,moon.y,moon.r*3,risen);
      light(moon.x,moon.y,moon.r*1.6,risen);
      light(200,430,420,.8);
      for(const y of LANES) light(620,y,170,.75);
      for(const b of state.branches) if(b.since<.15) light(b.x+60,b.y,260);
      if(state.band.men.length) light(555,LANES[1]+5,140,.75);
      for(const s of state.soldiers) if(s.since<.1) light(soldierPosition(s).x+40,soldierPosition(s).y-25,90);
      for(const p of state.fx.puffs) if(p.ring) light(p.x,p.y,300);
      if(state.aim.active) light(state.aim.x,state.aim.y,190,.85);
      ctx.drawImage(darkness,0,0,W,H);
    } else if(weather==="fog"||weather==="dust") {
      const tone=weather==="dust"?"212,188,146":"226,229,220";
      const g=ctx.createLinearGradient(700,0,W,0);g.addColorStop(0,`rgba(${tone},0)`);g.addColorStop(.55,`rgba(${tone},.62)`);g.addColorStop(1,`rgba(${tone},.9)`);
      const near=LANES[0]-15;
      // The bank advances from the enemy's side.
      ctx.translate((1-strength)*(W-700),0);
      ctx.fillStyle=g;
      // The bank thins out upward, so it has no hard edge against the hills.
      for(let i=0;i<14;i++){ctx.globalAlpha=(i+1)/15*strength;ctx.fillRect(700,near-190+i*9,W-700,9);}
      ctx.globalAlpha=strength;ctx.fillRect(700,near-64,W-700,H-near+64);
      for(let i=0;i<9;i++) ellipse(ctx,800+((i*211+state.time*14)%1100),near+(i*67)%(670-near),130,30,`rgba(${tone},.3)`);
    } else if(weather==="rain") {
      ctx.fillStyle="rgba(48,62,86,.2)";ctx.fillRect(0,0,W,H);
      ctx.strokeStyle="rgba(214,226,240,.55)";ctx.lineWidth=1.2;ctx.beginPath();
      // A few drops at first, then a downpour.
      for(let i=0;i<220*strength;i++){const x=(i*137+state.time*220)%(W+100)-50,y=(i*311+state.time*900)%H;ctx.moveTo(x,y);ctx.lineTo(x-5,y+20);}
      ctx.stroke();
    }
    ctx.restore();
  }
  function frame(timestamp) {
    const dt=last?Math.min((timestamp-last)/1000,.05):0;last=timestamp;
    if(!paused&&!upright.matches)update(dt);
    if (!paused) draw();
    requestAnimationFrame(frame);
  }
  function pointerPosition(event) {
    const rect=canvas.getBoundingClientRect();
    return {x:(event.clientX-rect.left)*W/rect.width,y:(event.clientY-rect.top)*H/rect.height};
  }
  // One small menu on the battlefield serves the gun positions, the works and the band.
  const bandMarker = () => scenario.mission?{x:270,y:LANES[1]+70}:scenario.fort?{x:322, y:(LANES[1]+LANES[2])/2+(state.band.level?spread(57):0)}
    : state.band.level?{x:545,y:LANES[1]+spread(57)}:{x:558,y:LANES[1]+1};
  // Between waves the bandsmen themselves open the menu too; in battle they must not get in the way of aiming.
  const onBand = (p,reach) => distance(p,bandMarker())<reach || state.phase==="prep"&&[...state.band.men,state.hero,...state.guard].filter(Boolean).some(m=>Math.hypot(p.x-m.x,p.y-(m.y-20))<18);
  function targetAt(p, reach) {
    const lane=recruitSpots().findIndex(spot=>distance(p,spot)<reach*.8);
    if (lane>=0) return {kind:"lane", index:lane};
    const rampart=scenario.fort||scenario.mission ? LANES.findIndex((y,lane)=>distance(p,rampartSpot(lane))<reach*.8) : -1;
    if (rampart>=0) return {kind:"rampart", index:rampart};
    const front=worksSpots().findIndex((spot,i)=>state.works[i]<works.levels.length-1 && distance(p,spot)<reach*.8);
    if (front>=0) return {kind:"works", index:front};
    let index=-1, closest=reach;
    state.branches.forEach((b,i)=>{const d=Math.hypot(p.x-b.x,p.y-(b.y-10));if(d<closest){closest=d;index=i;}});
    if (index>=0) return {kind:"branch", index};
    return onBand(p,reach) ? {kind:"band"} : null;
  }
  function closePopup() {
    clearTimeout(menuTimer); popup=null;
    branchMenu.classList.add("hidden");
  }
  function scheduleClose() {
    clearTimeout(menuTimer); menuTimer=setTimeout(closePopup,400);
  }
  function openPopup(next) {
    if (state.phase==="defeat") return;
    clearTimeout(menuTimer);
    const same=popup && popup.kind===next.kind && popup.index===next.index;
    popup=next;
    if (!same || branchMenu.classList.contains("hidden")) renderPopup();
  }
  const option = (attribute,title,detail,disabled=false,picture="") => `<button class="branch-option" ${attribute} ${disabled?"disabled":""}>${picture}<strong>${title}</strong><small>${detail}</small></button>`;
  function popupContent() {
    if (popup.kind==="branch") {
      const b=state.branches[popup.index];
      const heading=!(scenario.ship||scenario.camp||scenario.fort||scenario.mission)?"CHOOSE A WEAPON":frontGun(popup.index)?(scenario.ship||scenario.mission?"GATLING POSITION":"MACHINE-GUN NEST"):scenario.ship?"STERN ARTILLERY":scenario.mission?"REAR ARTILLERY":scenario.fort?"FORTRESS GUN · INDESTRUCTIBLE":"ARTILLERY PIT";
      return [`${scenario.spot} ${String(popup.index+1).padStart(2,"0")}`, heading, weapons.map((w,i)=>{
        if (!fits(popup.index,i)) return "";
        const unlocked=state.wave>=w.wave, equipped=b.weapon===i, repair=equipped&&damaged(b);
        return option(`data-menu-weapon="${i}"`, w.name, equipped&&!repair?"EQUIPPED":repair?`REPLACE DAMAGED · ✦ ${w.price}`:unlocked?`✦ ${w.price} · ${w.detail} · ${reloadText(w)} s`:`UNLOCKS WAVE ${w.wave}`, !unlocked||equipped&&!repair, weaponImage(scenario.id,i));
      }).join("")];
    }
    if (popup.kind==="works") {
      const level=state.works[popup.index], next=works.upgrade(scenario.id,level);
      const title=`${laneNames[popup.index].toUpperCase()} COMPANY`;
      if (!next) return [title, "FULLY FORTIFIED", option("disabled", "The works are complete", "Nothing more to raise here", true, worksImage(works.levels.length-2))];
      return [title, `IMPROVE THE WORKS · ${level+1} OF ${works.levels.length-1}`, option("data-works", next.name, `✦ ${next.cost} · ${next.detail}`, state.gold<next.cost, worksImage(level))];
    }
    const {level,tune}=state.band, next=bandRanks[level];
    const hero=scenario.hero, heroStatus=state.heroUsed?(state.hero?"BEHIND THE LINE":"FALLEN · ONCE PER BATTLE"):`✦ ${hero.cost} · ${hero.detail} WHILE ALIVE`;
    const heroOption=option("data-hero",`★ ${hero.name}`,heroStatus,state.heroUsed||state.gold<hero.cost,image(soldierSource(hero.army||scenario.defender,"friendly",{weapon:hero.sidearm||scenario.rifle.art})));
    // Only while the hero stands: four picked men to fight at his side.
    const places=fallenGuards(), lacking=places.length;
    const guardOption=state.heroUsed&&!state.hero?"":option("data-guard", lacking&&lacking<GUARD_POSTS.length?`Replace the bodyguard (${lacking})`:"Hero's bodyguard",
      !state.hero?"Recruit the hero first":lacking?`✦ ${lacking*GUARD_COST} · picked men, twice the strength of a rifleman`:"AT HIS SIDE",
      !state.hero||!lacking||state.gold<lacking*GUARD_COST, image(soldierSource(guardArmy(),"friendly",{weapon:staffWeapon({kind:"guard"}),elite:true})));
    const bandsman=kind=>image(soldierSource(bandArmy(kind),kind));
    const hire=next?option("data-hire", level?`Enlarge: ${next.name}`:scenario.piper?"Muster a pipe band":"Muster a drum band", `✦ ${next.cost} · ${level?"two more men · stronger tunes":scenario.piper?"officer, flag and piper":"officer, flag and drummer"}`, false, bandsman(level?["officer","bugler","drummer"][level]:bandKind(2))):"";
    const fallen=fallenPlaces();
    const replace=fallen.length?option("data-replace", `Replace the fallen (${fallen.length})`, `✦ ${fallen.length*REPLACE_COST}`, false, bandsman(bandKind(fallen[0]))):"";
    const silent=!hasMusicians();
    const choices=level?[
      option('data-tune="march"', scenario.tunes.march.title, `MARCH · reload ${10*level}% faster${silent?" · needs a musician":""}`, tune==="march"),
      option('data-tune="anthem"', scenario.tunes.anthem.title, `HEALING · ${(1.2*level).toFixed(1)} per second${silent?" · needs a musician":""}`, tune==="anthem"),
      option('data-tune="rest"', "Rest the band", "SILENCE · officer and flag still help", tune==="rest")
    ].join(""):"";
    const boosts=[bandAlive("officer")&&"OFFICER +20% DAMAGE", bandAlive("flag")&&"FLAG −20% WOUNDS"].filter(Boolean).join(" · ");
    return [scenario.piper?"PIPE BAND & HERO":"BAND & HERO", level?boosts||bandRanks[level-1].name.toUpperCase():"BEHIND THE FIRING LINE", heroOption+guardOption+choices+replace+hire];
  }
  function renderPopup() {
    const [title,subtitle,buttons]=popupContent();
    branchMenu.innerHTML=`<div class="branch-menu-title"><span>${title}</span><span>${subtitle}</span></div><div class="branch-menu-grid">${buttons}</div>`;
    branchMenu.classList.remove("hidden");
    const anchor=popup.kind==="branch"?state.branches[popup.index]:popup.kind==="band"?bandMarker():worksSpots()[popup.index];
    const field=canvas.getBoundingClientRect(), frame=canvas.parentElement.getBoundingClientRect();
    const scale=field.width/W, left=field.left-frame.left+anchor.x*scale, top=field.top-frame.top+anchor.y*scale;
    const width=branchMenu.offsetWidth, height=branchMenu.offsetHeight;
    const above=popup.kind!=="branch";
    const x=above?left-width/2:left+18*scale+6;
    // The band's menu clears the whole band, flag and all.
    const y=above?top-height-(popup.kind==="band"?170:45)*scale-8:top-height/2;
    branchMenu.style.left=`${clamp(x,4,Math.max(4,frame.width-width-4))}px`;
    branchMenu.style.top=`${clamp(y,4,Math.max(4,frame.height-height-4))}px`;
  }
  const reachFor = event => event.pointerType==="touch" ? Math.max(30,20*W/canvas.getBoundingClientRect().width) : 30;
  // A finger held on open ground aims the guns.
  let aimFinger = null;
  // A finger hides what is under it. With the right thumb, the marker lands about 5 m to its left, between the hands.
  const TOUCH_LEAD = 140;
  const aimAhead = p => { if(state.phase==="battle") state.aim={x:Math.max(10,p.x-TOUCH_LEAD), y:p.y, active:true, held:true}; };
  canvas.addEventListener("pointermove",e=>{
    if (paused) return;
    const p=pointerPosition(e);
    if(e.pointerType==="touch") { if(e.pointerId===aimFinger) aimAhead(p); return; }
    state.aim={...p,active:true};
    if(state.phase==="defeat")return;
    const target=targetAt(p,reachFor(e));
    state.hover=target&&target.kind!=="branch"?target:null;
    canvas.style.cursor=target?"pointer":"crosshair";
    if(target?.kind==="branch"||(target?.kind==="band"||target?.kind==="works")&&state.phase==="prep") return openPopup(target);
    if(popup) scheduleClose();
  });
  canvas.addEventListener("pointerleave",e=>{
    // Lifting a finger also "leaves", and must neither lose the marker nor close the menu it has just opened.
    if(e.pointerType==="touch")return;
    state.aim.active=false;
    state.hover=null;if(popup)scheduleClose();
  });
  canvas.addEventListener("pointerdown",e=>{
    e.preventDefault(); const p=pointerPosition(e);
    if(paused||state.phase==="defeat")return;
    const target=targetAt(p,reachFor(e));
    if(e.pointerType!=="touch") state.aim={...p,active:true};
    else if(!target) { aimFinger=e.pointerId; aimAhead(p); }
    if(target?.kind==="lane"||target?.kind==="rampart") { closePopup(); recruit(target.index,target.kind==="rampart"); }
    else if(target) openPopup(target);
    else closePopup();
  });
  canvas.addEventListener("pointerup",e=>{if(e.pointerId===aimFinger)aimFinger=null;});
  canvas.addEventListener("pointercancel",e=>{if(e.pointerId===aimFinger)aimFinger=null;if(e.pointerType!=="touch")state.aim.active=false;});
  branchMenu.addEventListener("pointerenter",()=>clearTimeout(menuTimer));
  branchMenu.addEventListener("pointerleave",e=>{if(e.pointerType==="touch")return;scheduleClose();});
  branchMenu.addEventListener("click",e=>{
    const button=e.target.closest("button");
    if(!button||!popup)return;
    const {menuWeapon,tune}=button.dataset;
    if(menuWeapon!==undefined) { const {index}=popup; closePopup(); build(index,Number(menuWeapon)); }
    else if("hero" in button.dataset) { closePopup(); deployHero(); }
    else if("guard" in button.dataset) { closePopup(); callGuard(); }
    else if(tune) chooseTune(tune);
    else if("hire" in button.dataset) hireBand();
    else if("replace" in button.dataset) replaceBandsmen();
    else if("works" in button.dataset) { const {index}=popup; closePopup(); buildWorks(index); }
  });
  $("start-wave").addEventListener("click",startWave);
  $("hospital-rescue").addEventListener("click",rescuePatients);
  $("hospital-fire").addEventListener("click",extinguishHospital);
  $("sound").addEventListener("click",()=>{state.sound=!state.sound;audio.setEnabled(state.sound);updateSound();updateMusic();if(state.sound)sound("build");});
  $("pause").addEventListener("click",togglePause);
  audio.onFail(()=>{state.sound=false;updateSound();updateMusic();});
  $("restart").addEventListener("click",()=>{reset();});
  $("replay").addEventListener("click",()=>{reset();});
  $("hold-on").addEventListener("click",holdOn);
  for (const button of document.querySelectorAll(".save-stats")) button.addEventListener("click",report.saveMatch);
  ui.special.addEventListener("click",useSpecial);
  window.addEventListener("keydown",e=>{
    if (!e.repeat && (e.key.toLowerCase()==="p" || e.key==="Escape"&&(manualPaused||!popup))) {
      e.preventDefault(); togglePause(); return;
    }
    if(paused)return;
    if(e.key===" "&&state.phase==="battle"){e.preventDefault();if(!e.repeat)useSpecial();}
    if("123".includes(e.key)&&e.key&&!e.repeat) recruit(Number(e.key)-1);
    if((scenario.fort||scenario.mission)&&"456".includes(e.key)&&e.key&&!e.repeat) recruit(Number(e.key)-4,true);
    if(e.key==="Escape")closePopup();
  });
  window.HometreeGame={
    load,
    weaponImage,
    closePopup,
    pause(on){mapPaused=on;syncPause();},
    get current(){return scenario.id;}
  };
  reset();requestAnimationFrame(frame);
})();
