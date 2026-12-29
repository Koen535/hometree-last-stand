(() => {
  "use strict";

  const W = 1800, H = 700, TREE = 385;
  const branches = [[340,530],[430,480],[305,460],[382,410],[275,385],[455,350],[342,335],[435,270],[295,260],[365,205]];
  const weapons = [
    // spread: random angle for automatic fire. scatter: how far artillery lands from the aim point, in pixels.
    {name:"Medieval bombard", sub:"C. 1450 · STONE SHOT", price:40, wave:1, reload:4, damage:60, speed:390, scatter:110, detail:"60 damage · very inaccurate", icon:"◒"},
    {name:"Napoleonic 9-pounder", sub:"C. 1805 · CANISTER", price:90, wave:2, reload:3.2, damage:58, speed:800, scatter:70, detail:"11 pellets · 58 damage, falls to 35%", icon:"◓"},
    {name:"Gatling gun", sub:"1862 · HAND-CRANKED", price:110, wave:3, reload:.18, damage:5, speed:900, spread:.024, detail:"5 damage · automatic", icon:"▥"},
    {name:"Krupp breech-loader", sub:"1873 · SHRAPNEL SHELL", price:160, wave:4, reload:2.4, damage:32, speed:950, scatter:42, detail:"11 shrapnel · 32 damage", icon:"◉"},
    {name:"Maxim gun", sub:"1884 · RAPID REPEATER", price:200, wave:5, reload:.085, damage:5, speed:1700, spread:.011, detail:"5 damage · very rapid", icon:"▤"},
    {name:"1914 field gun", sub:"QUICK-FIRING, SHIELDED", price:260, wave:6, reload:1.8, damage:55, speed:2400, scatter:11, detail:"55 damage · splash 56 · precise", icon:"◔"}
  ];
  const {armies, drawSoldier, drawFlag, healthBarHeight} = window.HometreeUniforms;
  const reactions = window.HometreeReactions;
  const artillery = window.HometreeArtillery;
  const {plan:planAttack, lanes:LANES, laneNames} = window.HometreeAttacks;
  // Order in which the files of a company fill, from the centre outwards.
  const FILES = [5,6,4,7,3,8,2,9,1,10,0,11];
  const STEP_UP = .4;
  const stats = {
    infantry:{hp:75,speed:38,damage:2,gold:12},
    armored:{hp:145,speed:27,damage:4,gold:24},
    cavalry:{hp:92,speed:68,damage:3,gold:18},
    flag:{hp:100,speed:38,damage:2,gold:22},
    bugler:{hp:90,speed:38,damage:2,gold:20}
  };
  const $ = id => document.getElementById(id);
  const canvas = $("battlefield"), ctx = canvas.getContext("2d");
  const testMode = new URLSearchParams(location.search).get("test") !== "0";
  const rand = (a,b) => a + Math.random() * (b-a);
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const reloadText = w => w.reload === .085 ? "0.085" : w.reload.toFixed(2);
  const audio = window.HometreeAudio;
  // Indexed like the weapons list: the sound of each gun firing.
  const gunSounds = [["bombard"],["canister"],["machinegun"],["breech"],["machinegun",1.14],["fieldgun"]];
  let state, last = 0, messageTimer = 0, menuBranch = null, menuTimer;
  const branchMenu = $("branch-menu");
  const ui = {gold:$("gold"), health:$("health"), bar:$("health-bar"), wave:$("wave"), army:$("army"), type:$("wave-type"), phase:$("phase"), message:$("message"), count:$("battle-count"), hint:$("canvas-hint"), arsenal:$("arsenal"), branch:$("selected-branch"), rifle:$("rifle-count")};

  function reset() {
    state = {
      gold:testMode?10000:120, health:100, wave:1, phase:"prep", defeated:0,
      waveDefeated:0, spawned:0, quota:0, spawnClock:0, time:0,
      branches:branches.map(([x,y]) => ({x,y,weapon:null,reload:0,since:99})), plan:planAttack(1),
      soldiers:[], enemies:[], projectiles:[], effects:[], fx:reactions.create(), obstacles:[],
      built:0, destroyed:0, selectedWeapon:0, selectedBranch:null, placement:null,
      aim:{x:1200,y:500,active:false}, shake:0, sound:state?state.sound:true, volley:0, cryClock:0
    };
    $("defeat-overlay").classList.add("hidden");
    closeBranchMenu();
    $("armory-toggle").setAttribute("aria-expanded","false");
    document.querySelector(".arsenal-wrap").classList.remove("open");
    updateSound();
    $("mode-label").textContent = testMode ? "FIELD TEST MODE" : "NORMAL MODE";
    message(scoutReport());
    sync();
  }
  function scoutReport() {
    return `Scouts report: ${state.plan.name.toLowerCase()} ${state.plan.frontName}. Man your lanes.`;
  }
  function updateCompanies() {
    ui.rifle.textContent = `${state.soldiers.length} / 72`;
    for (let lane=0; lane<3; lane++) $(`lane-count-${lane}`).textContent = `${state.soldiers.filter(s=>s.lane===lane).length}/24`;
  }
  function message(text) {
    ui.message.textContent = text;
    messageTimer = 5;
  }
  function sync() {
    ui.gold.textContent = Math.floor(state.gold).toLocaleString();
    ui.health.textContent = Math.max(0,Math.ceil(state.health));
    ui.bar.style.width = `${Math.max(0,state.health)}%`;
    ui.wave.textContent = String(state.wave).padStart(2,"0");
    ui.army.textContent = armies[(state.wave-1)%armies.length].name.toUpperCase();
    const flag = $("army-flag");
    flag.setAttribute("aria-label", `${armies[(state.wave-1)%armies.length].name} flag`);
    flag.getContext("2d").clearRect(0,0,flag.width,flag.height);
    drawFlag(flag.getContext("2d"), (state.wave-1)%armies.length, 0, 4, flag.width, flag.height-8, 0);
    ui.type.textContent = `/ ${state.plan.name.toUpperCase()}`;
    ui.phase.textContent = state.phase === "prep" ? "PREPARATION" : state.phase === "battle" ? "BATTLE IN PROGRESS" : "THE LAST STAND";
    ui.count.textContent = state.phase === "battle" ? `${state.spawned} / ${state.quota} ARRIVED  ·  ${state.enemies.length} REMAIN` : "THE FOREST IS QUIET";
    updateCompanies();
    ui.branch.textContent = state.selectedBranch === null ? "SELECT A WEAPON TO BUILD" : `BRANCH ${String(state.selectedBranch+1).padStart(2,"0")} SELECTED`;
    ui.hint.textContent = state.placement ? "CLICK OPEN GROUND TO PLACE · ESC TO CANCEL" : state.phase === "battle" ? "POINT INTO THE FIELD TO AIM · HOVER A BRANCH TO BUILD" : "HOVER OR TAP A BRANCH TO CHOOSE A WEAPON";
    $("start-wave").disabled = state.phase !== "prep";
    $("start-wave").querySelector("span").textContent = state.phase === "battle" ? "WAVE UNDERWAY" : "BEGIN WAVE";
    $("wire").classList.toggle("active",state.placement === "wire");
    $("barricade").classList.toggle("active",state.placement === "barricade");
    renderArsenal();
  }
  function renderArsenal() {
    ui.arsenal.innerHTML = weapons.map((w,i) => {
      const unlocked = testMode || state.wave >= w.wave;
      const equipped = state.selectedBranch !== null && state.branches[state.selectedBranch].weapon === i;
      const status = !unlocked ? `WAVE ${w.wave} TO UNLOCK` : equipped ? "EQUIPPED" : state.selectedBranch !== null && state.branches[state.selectedBranch].weapon !== null ? "REPLACEMENT" : "BUILDABLE";
      return `<button class="weapon ${state.selectedWeapon===i&&!state.placement?"selected":""} ${!unlocked?"locked":""}" data-weapon="${i}" aria-label="${w.name}, ${w.detail}, reload ${reloadText(w)} seconds, ${w.price} gold, unlocks wave ${w.wave}, ${status}"><div class="weapon-head"><span class="weapon-number">0${i+1} / ARMAMENT</span><span class="weapon-icon">${w.icon}</span></div><h3>${w.name}</h3><div class="subtitle">${w.sub}</div><div class="details">${w.detail} &nbsp;·&nbsp; ${reloadText(w)}s reload</div><div class="weapon-bottom"><span>${status} · W${w.wave}</span><strong>✦ ${w.price}</strong></div></button>`;
    }).join("");
  }
  function sound(name,options) { if (state.sound) audio.play(name,options); }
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
  }
  function updateSound() { $("sound").innerHTML = state.sound ? "♫ <span>SOUND ON</span>" : "♪ <span>SOUND OFF</span>"; }
  function spend(amount) {
    if (state.gold < amount) { message("Not enough gold. Earn more by defending the tree."); return false; }
    state.gold -= amount; return true;
  }
  function build(index) {
    state.selectedBranch=index;
    const w=weapons[state.selectedWeapon], branch=state.branches[index];
    if (!testMode && state.wave<w.wave) { message(`${w.name} unlocks at wave ${w.wave}.`); sync(); return; }
    if (branch.weapon===state.selectedWeapon) { message(`${w.name} is already equipped on this branch.`); sync(); return; }
    if (!spend(w.price)) { sync(); return; }
    branch.weapon=state.selectedWeapon; branch.reload=0; branch.since=99;
    message(`${w.name} ready on branch ${index+1}. Stand tall.`);
    sound("build"); sync();
  }
  function recruit(lane) {
    if (state.phase==="defeat") return;
    const company=state.soldiers.filter(s=>s.lane===lane);
    if (company.length>=24) { message(`The ${laneNames[lane]} company is at full strength.`); return; }
    if (!spend(45)) return;
    // The first free place: each file gets a kneeling man, then one standing behind him.
    let file, row;
    for (let i=0;i<24;i++) {
      file=FILES[i>>1]; row=i%2;
      if (!company.some(s=>s.file===file&&s.row===row)) break;
    }
    state.soldiers.push({lane, file, row, hp:90, maxHp:90, reload:rand(.3,1.8), melee:rand(0,1), since:99, advance:0, seed:Math.random()*10});
    message(`A rifleman joins the ${laneNames[lane]} company. ${state.soldiers.length} brave souls enlisted.`);
    sound("recruit"); sync();
  }
  function place(x,y) {
    const wire=state.placement==="wire", width=wire?42:32, cost=wire?80:120;
    if (x<TREE+40 || x>W-20 || y<455 || y>650) { message("Place defenses on open ground in front of the tree."); return; }
    if (state.obstacles.some(o=>Math.abs(o.x-x)<o.width+width && Math.abs(o.y-y)<45)) { message("Those defenses overlap. Choose another patch of ground."); return; }
    if (!spend(cost)) return;
    state.obstacles.push({x,y,width,hp:wire?300:650,maxHp:wire?300:650,type:state.placement});
    state.built++; state.placement=null; sound("build"); message(`${wire?"Barbed wire":"Barricade"} placed. The line holds a little stronger.`); sync();
  }
  function startWave() {
    if (state.phase!=="prep") return;
    state.phase="battle"; state.quota=state.plan.roster.length; state.spawned=0; state.waveDefeated=0; state.spawnClock=0; state.placement=null;
    message(`${armies[(state.wave-1)%5].name} ${state.plan.name.toLowerCase()} ${state.plan.frontName}! Point into the field to fire!`);
    state.cryClock=.8; sync();
  }
  function spawnEnemy() {
    const {type,lane,mounted}=state.plan.roster[state.spawned];
    const base=stats[type], hp=base.hp+18*(state.wave-1);
    // Mounted leaders keep pace with the horsemen around them.
    const pace=mounted?stats.cavalry.speed:base.speed;
    state.enemies.push({id:state.spawned,x:W+rand(20,state.plan.dense?150:260),y:LANES[lane]+rand(-16,16),lane,type,mounted,hp,maxHp:hp,
      speed:(pace+Math.min(20,1.3*state.wave))*rand(.92,1.08),charging:false,
      attack:rand(.2,1.5),heal:rand(0,1), hit:0, seed:rand(0,10), armor:type==="armored"?.6:1, volleyHits:new Set()});
    state.spawned++;
  }
  // Releases up to 20 attackers at a time, pausing between surges.
  function spawnAttackers(dt) {
    const roster=state.plan.roster;
    if (!state.enemies.length) state.spawnClock=Math.min(state.spawnClock,1);
    state.spawnClock-=dt;
    if (state.spawnClock>0 || state.spawned>=state.quota) return;
    const surge=roster[state.spawned].surge;
    if (state.plan.shout && surge!==roster[state.spawned-1]?.surge) sound("charge",{x:W});
    for(let i=0;i<20 && state.spawned<state.quota && roster[state.spawned].surge===surge;i++) spawnEnemy();
    state.spawnClock+=state.spawned<state.quota && roster[state.spawned].surge!==surge ? state.plan.gap : .5;
  }
  // Two ranks in each lane: the front one kneels, the second stands and fires over it.
  function soldierPosition(s) {
    const across=s.file-5.5;
    return {x:525+across*3-s.row*22, y:LANES[s.lane]+across*4.8-s.row*3};
  }
  function addEffect(x,y,kind,amount=1) {
    if (state.effects.length>300) return;
    for (let i=0;i<amount;i++) state.effects.push({x,y,kind,life:rand(.25,.55),max:.55,vx:rand(-45,45),vy:rand(-70,-5),size:rand(2,5)});
  }
  // Roughly normally distributed, limited to two deviations.
  const scatter = () => clamp((Math.random()+Math.random()+Math.random()-1.5)*2,-2,2);
  const barrelAngle = b => clamp(Math.atan2(state.aim.y-(b.y-15),state.aim.x-b.x),-.8,.8);
  function shoot(branch) {
    const w=weapons[branch.weapon], offset=artillery.muzzle(branch.weapon,barrelAngle(branch));
    const from={x:branch.x+offset.x, y:branch.y+offset.y};
    // Older pieces drop their shot further from where they are pointed, more so at long range.
    const reach=(w.scatter||0)*clamp((state.aim.x-from.x)/900,.35,1.4);
    const target={x:state.aim.x+scatter()*reach, y:state.aim.y+scatter()*reach*.22};
    const angle=Math.atan2(target.y-from.y,target.x-from.x)+rand(-1,1)*(w.spread||0);
    const range=Math.hypot(target.x-from.x,target.y-from.y);
    const volley=++state.volley;
    // Shots that pass the target bury themselves in the ground just beyond it.
    const floor=()=>Math.max(clamp(target.y+28,500,662)+rand(-8,10),branch.y+15);
    const add=(a,kind,damage,speed,extra={})=>state.projectiles.push({x:from.x,y:from.y,px:from.x,py:from.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,kind,damage,life:3,travel:0,volley,floor:floor(),...extra});
    if (branch.weapon===1) for(let i=0;i<11;i++) add(angle+rand(-.065,.065),"pellet",w.damage,w.speed);
    else if (branch.weapon===3) add(angle,"shell",w.damage,w.speed,{burst:Math.min(1.1,Math.max(.12,(range-90)/w.speed))});
    else if (branch.weapon===5) add(angle,"field",w.damage,w.speed,{range,target});
    else add(angle,branch.weapon===0?"round":"bullet",w.damage,w.speed);
    branch.reload+=w.reload; branch.since=0;
    // Black powder smokes heavily; the later cordite guns barely do.
    reactions.smoke(state.fx,from.x,from.y,angle,[1.8,1.5,.3,.9,.12,.55][branch.weapon]);
    if (branch.weapon!==2&&branch.weapon!==4) state.shake=Math.max(state.shake,1.5);
    const [name,rate]=gunSounds[branch.weapon];
    sound(name,{x:branch.x,rate});
  }
  function damageEnemy(enemy,amount,cause="bullet",direction=1) {
    if (enemy.hp<=0) return;
    enemy.hp-=amount*enemy.armor; enemy.hit=.12;
    if (enemy.hp<=0) {
      state.gold+=stats[enemy.type].gold; state.defeated++; state.waveDefeated++;
      // Blasts throw the dead away from the burst; survivors are never shoved towards the tree.
      reactions.kill(state.fx,enemy,cause,direction,{kind:enemy.mounted?"cavalry":enemy.type,army:(state.wave-1)%5,seed:enemy.seed,facing:-1});
      sound("death",{x:enemy.x});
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
      if (p.kind==="field" && (p.travel>=p.range || p.y>=650)) {
        // A fast shell covers a long way in one frame, so burst exactly on the target.
        const at=p.travel>=p.range?p.target:p;
        explode(at.x,Math.min(at.y,650),p.damage,56); p.life=0; continue;
      }
      if (p.kind==="field" || p.kind==="shell") continue;
      for (const e of state.enemies) {
        if (e.hp<=0 || e.volleyHits.has(p.volley)) continue;
        const hitX=clamp(e.x,Math.min(p.px,p.x)-12,Math.max(p.px,p.x)+12);
        const t=Math.abs(p.x-p.px)>0.01?clamp((hitX-p.px)/(p.x-p.px),0,1):0;
        const hitY=p.py+(p.y-p.py)*t;
        if (Math.abs(e.x-hitX)<15 && Math.abs((e.y-20-(e.z||0))-hitY)<(e.mounted?27:20)) {
          e.volleyHits.add(p.volley);
          const falloff=p.kind==="pellet"?Math.max(.35,1-p.travel/1200*.65):1;
          damageEnemy(e,p.damage*falloff,p.kind==="rifle"?"bullet":p.kind); sound("flesh",{x:e.x}); p.life=0; break;
        }
      }
      if (p.life>0 && p.vy>0 && p.y>=p.floor) { hitGround(p); p.life=0; }
    }
    state.projectiles=state.projectiles.filter(p=>p.life>0&&p.x>-50&&p.x<W+200&&p.y>-100&&p.y<H+100);
  }
  function updateSoldiers(dt) {
    for (const s of state.soldiers) {
      const pos=soldierPosition(s); s.reload-=dt; s.melee-=dt;
      const targets=state.enemies.filter(e=>e.hp>0 && e.x>pos.x-15 && Math.abs(e.y-pos.y)<40);
      const nearest=targets.reduce((best,e)=>!best||e.x<best.x?e:best,null);
      if (!nearest) continue;
      if (nearest.x-pos.x<28) {
        if (s.melee<=0) { damageEnemy(nearest,20,"melee"); sound("melee",{x:pos.x}); s.melee=1.15; }
      } else if (s.reload<=0) {
        const targetX=nearest.x-nearest.speed*Math.max(0,(nearest.x-pos.x)/1000);
        const muzzle={x:pos.x+38, y:pos.y-(s.row?33:20)};
        const angle=Math.atan2(nearest.y-21-muzzle.y,targetX-muzzle.x)+rand(-.012,.012);
        state.projectiles.push({x:pos.x+12,y:muzzle.y,px:pos.x,py:muzzle.y,vx:Math.cos(angle)*1000,vy:Math.sin(angle)*1000,kind:"rifle",damage:24,life:1.4,travel:0,volley:++state.volley,floor:nearest.y+rand(0,12)});
        reactions.smoke(state.fx,muzzle.x,muzzle.y,angle,.18);
        s.reload=rand(2.2,2.6); s.since=0; sound("rifle",{x:pos.x});
      }
    }
  }
  function updateEnemies(dt) {
    const buglers=state.enemies.filter(e=>e.type==="bugler"&&e.hp>0);
    for (const e of state.enemies) {
      if (e.hp<=0) continue;
      e.attack-=dt; e.hit=Math.max(0,e.hit-dt); reactions.step(e,dt);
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
      e.moving=false;
      if (e.z>0) continue;
      if (obstacle || soldier) {
        const target=obstacle && (!soldier || obstacle.x>soldierX) ? obstacle : soldier;
        if(e.attack<=0) {
          target.hp-=e.type==="armored"?22:e.mounted?18:14; e.attack=1.15;
          sound("melee",{x:e.x});
          if(target===soldier) { soldier.lean=-.25; reactions.spray(state.fx,soldierX,soldierPosition(soldier).y,27,-1,7); if(Math.random()<.5) sound("pain",{x:soldierX,rate:1.05}); }
          else addEffect(e.x-10,e.y-18,"hit");
          if(target.hp<=0 && target.type) { state.destroyed++; addEffect(target.x,target.y-10,"explosion",5); }
        }
      } else if (e.x>TREE+5) {
        const boosted=buglers.some(b=>b!==e && Math.abs(b.x-e.x)<140 && distance(b,e)<140);
        const gait=state.plan.gait, rushing=e.x<gait.at;
        e.charging=rushing?gait.rush>1:gait.base>1.4;
        e.x-=e.speed*(rushing?gait.rush:gait.base)*(boosted?1.35:1)*dt; e.moving=true;
      } else if(e.attack<=0) {
        state.health=Math.max(0,state.health-stats[e.type].damage); e.attack=1.5; state.shake=Math.max(state.shake,3); sound("tree",{x:TREE}); addEffect(TREE,e.y-15,"hit",3);
      }
    }
    state.obstacles=state.obstacles.filter(o=>o.hp>0);
    const dead=state.soldiers.filter(s=>s.hp<=0);
    for (const s of dead) { const pos=soldierPosition(s); reactions.kill(state.fx,pos,"melee",-1,{kind:"friendly",seed:s.seed,facing:1}); sound("death",{x:pos.x}); }
    state.soldiers=state.soldiers.filter(s=>s.hp>0);
    // When a front-rank man falls, the man behind steps up and kneels in his place.
    for (const s of state.soldiers) if (s.row===1 && !state.soldiers.some(o=>o.lane===s.lane&&o.file===s.file&&o.row===0)) { s.row=0; s.advance=STEP_UP; }
    state.enemies=state.enemies.filter(e=>e.hp>0);
    if(state.health<=0) {
      state.phase="defeat"; state.aim.active=false; $("final-wave").textContent=state.wave; $("final-defeats").textContent=state.defeated.toLocaleString(); $("defeat-overlay").classList.remove("hidden"); message("The Hometree has fallen. Your courage will be remembered."); sync();
    }
  }
  function clearWave() {
    const record={wave:state.wave,army:armies[(state.wave-1)%5].name,defeated:state.waveDefeated,obstaclesBuilt:state.built,obstaclesDestroyed:state.destroyed};
    let saved=true;
    try { localStorage.setItem("hometree-last-battle",JSON.stringify(record)); } catch (_) { saved=false; }
    state.gold+=25; state.wave++; state.phase="prep"; state.projectiles=[]; sound("clear");
    state.plan=planAttack(state.wave,state.plan.front);
    message(`${saved?"Wave cleared!":"Wave cleared, but the battle record could not be saved."} +25 gold. ${scoutReport()}`); sync();
  }
  function update(dt) {
    state.time+=dt; messageTimer-=dt;
    for (const b of state.branches) { b.reload=Math.max(state.phase==="battle"&&state.aim.active?-dt:0,b.reload-dt); b.since+=dt; if(state.phase==="battle"&&state.aim.active&&b.weapon!==null&&b.reload<=0) shoot(b); }
    for (const s of state.soldiers) { s.since+=dt; s.advance=Math.max(0,s.advance-dt); }
    if(state.phase==="battle") {
      spawnAttackers(dt);
      updateSoldiers(dt); updateProjectiles(dt); updateEnemies(dt);
      if(state.phase==="battle"&&state.spawned===state.quota&&state.enemies.length===0) clearWave();
    }
    for(const e of state.effects) { e.life-=dt; e.x+=e.vx*dt; e.y+=e.vy*dt; e.vy+=80*dt; }
    state.effects=state.effects.filter(e=>e.life>0);
    for(const s of state.soldiers) reactions.step(s,dt);
    reactions.update(state.fx,dt);
    updateAmbience(dt);
    state.shake=Math.max(0,state.shake-dt*10);
    if (Math.floor(state.time*4)!==Math.floor((state.time-dt)*4)) {
      ui.gold.textContent=Math.floor(state.gold).toLocaleString(); ui.health.textContent=Math.ceil(state.health); ui.bar.style.width=`${state.health}%`;
      updateCompanies();
      if(state.phase==="battle") ui.count.textContent=`${state.spawned} / ${state.quota} ARRIVED  ·  ${state.enemies.length} REMAIN`;
    }
  }
  function ellipse(c,x,y,rx,ry,color) {
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill();
  }
  function line(c,x1,y1,x2,y2,color,width=1) {
    c.strokeStyle=color; c.lineWidth=width; c.lineCap="round"; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();
  }
  function makeLandscape() {
    const bg=document.createElement("canvas"); bg.width=W; bg.height=H;
    const c=bg.getContext("2d");
    const sky=c.createLinearGradient(0,0,0,500); sky.addColorStop(0,"#c6d9c4"); sky.addColorStop(1,"#e2e5ca"); c.fillStyle=sky; c.fillRect(0,0,W,H);
    ellipse(c,1370,105,66,66,"#eee9c7"); ellipse(c,1370,105,49,49,"#f3edcf");
    c.strokeStyle="#f5f0d7"; c.lineWidth=2; c.beginPath(); c.arc(1370,105,78,.15,2.4); c.stroke();
    const cloud=(x,y,s)=>{ellipse(c,x,y,55*s,12*s,"#e5e9d8");ellipse(c,x+35*s,y-9*s,38*s,15*s,"#e5e9d8");ellipse(c,x-30*s,y-5*s,29*s,10*s,"#e5e9d8");};
    cloud(770,87,1.3); cloud(1580,185,.9); cloud(1080,180,.7);
    c.fillStyle="#aabfa5"; c.beginPath(); c.moveTo(0,355); c.bezierCurveTo(240,270,375,350,575,290); c.bezierCurveTo(850,200,1010,355,1230,275); c.bezierCurveTo(1460,205,1630,310,1800,260); c.lineTo(1800,500); c.lineTo(0,500); c.fill();
    c.fillStyle="#94ad93"; c.beginPath(); c.moveTo(0,390); c.bezierCurveTo(250,320,350,425,570,345); c.bezierCurveTo(780,275,960,380,1160,340); c.bezierCurveTo(1410,285,1580,405,1800,320); c.lineTo(1800,505); c.lineTo(0,505); c.fill();
    // A repeatable little forest on the far ridge.
    for(let i=0;i<100;i++) {
      const x=i*20+((i*37)%13), y=390+Math.sin(i*.27)*11, h=20+(i*19)%37;
      c.fillStyle=i%3===0?"#789779":"#829f81"; c.beginPath(); c.moveTo(x,y-h); c.lineTo(x-11,y); c.lineTo(x+11,y); c.closePath(); c.fill(); c.fillRect(x-2,y-2,4,8);
    }
    c.fillStyle="#b4c6a3"; c.beginPath(); c.moveTo(0,425); c.bezierCurveTo(410,383,635,450,900,409); c.bezierCurveTo(1230,363,1530,430,1800,395); c.lineTo(1800,700); c.lineTo(0,700); c.fill();
    c.fillStyle="#c7d0ac"; c.beginPath(); c.moveTo(0,500); c.bezierCurveTo(360,452,650,505,950,465); c.bezierCurveTo(1250,440,1570,488,1800,453); c.lineTo(1800,700); c.lineTo(0,700); c.fill();
    c.fillStyle="#b4c39d"; c.beginPath(); c.moveTo(0,615); c.bezierCurveTo(340,570,580,640,950,595); c.bezierCurveTo(1300,560,1580,620,1800,580); c.lineTo(1800,700); c.lineTo(0,700); c.fill();
    c.strokeStyle="#a5b995"; c.lineWidth=2;
    for(let i=0;i<20;i++){const y=475+i*12; c.beginPath(); c.moveTo(490+(i*179)%1000,y); c.quadraticCurveTo(700+(i*179)%800,y-5,850+(i*179)%800,y); c.stroke();}
    for(let i=0;i<240;i++) {
      const x=410+(i*137)%1390, y=455+(i*73)%235, s=2+(i*17)%5;
      line(c,x,y,x-2,y-s,"#8fa881",1); line(c,x,y,x+3,y-s*.7,"#8fa881",1);
      if(i%11===0) ellipse(c,x+2,y-s,2,2,i%2?"#eee6bd":"#d6b77d");
    }
    // Small hand-lettered location detail.
    c.fillStyle="#f2efdc"; c.font="italic 15px Georgia"; c.fillText("the old woods",1500,423);
    return bg;
  }
  const landscape=makeLandscape();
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
    // Higher branches first, so the guns below sit in front of them.
    for(const b of [...state.branches].sort((a,z)=>a.y-z.y)) {
      ellipse(ctx,b.x,b.y+5,28,8,"#68563c"); ellipse(ctx,b.x,b.y+1,28,7,"#a38351");
      if(b.weapon===null) { ctx.strokeStyle="#efe7c5"; ctx.lineWidth=2; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(b.x,b.y-10,15,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]); line(ctx,b.x-5,b.y-10,b.x+5,b.y-10,"#f8f2d9",2);line(ctx,b.x,b.y-15,b.x,b.y-5,"#f8f2d9",2); }
      else drawWeapon(b);
      if(state.selectedBranch!==null&&state.branches[state.selectedBranch]===b) { ctx.strokeStyle="#f5e4ad";ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y-12,31,0,Math.PI*2);ctx.stroke(); }
    }
  }
  function drawWeapon(b) {
    const w=weapons[b.weapon];
    artillery.draw(ctx,b.weapon,{x:b.x,y:b.y,angle:barrelAngle(b),since:b.since,period:w.reload,progress:1-clamp(b.reload/w.reload,0,1),time:state.time});
    if(b.reload>0) {ctx.fillStyle="#e9e9d3";ctx.fillRect(b.x-13,b.y+12,26,3);ctx.fillStyle="#a4b181";ctx.fillRect(b.x-13,b.y+12,26*(1-clamp(b.reload/w.reload,0,1)),3);}
  }
  function drawObstacle(o) {
    ctx.save();ctx.translate(o.x,o.y);
    ellipse(ctx,0,4,o.width+6,6,"#71896755");
    if(o.type==="wire") {
      line(ctx,-o.width,-4,-o.width+2,-30,"#6d614b",4); line(ctx,o.width,-4,o.width-2,-30,"#6d614b",4);
      ctx.strokeStyle="#777c70";ctx.lineWidth=2;
      for(let j=0;j<2;j++){ctx.beginPath(); for(let x=-o.width;x<=o.width;x+=3){const y=-15+j*6+Math.sin((x+o.width)*.2)*7;if(x===-o.width)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}
      for(let x=-30;x<40;x+=15){line(ctx,x,-23,x+4,-17,"#777c70",1);line(ctx,x+4,-23,x,-17,"#777c70",1);}
    } else {
      ctx.fillStyle="#816c4c";ctx.fillRect(-o.width,-29,o.width*2,28);ctx.fillStyle="#a68b5e";ctx.fillRect(-o.width,-27,o.width*2,7);ctx.fillRect(-o.width,-16,o.width*2,7);
      line(ctx,-o.width+5,-30,-o.width+5,1,"#65563f",4);line(ctx,o.width-5,-30,o.width-5,1,"#65563f",4);
    }
    if(o.hp<o.maxHp){ctx.fillStyle="#ecebd8";ctx.fillRect(-22,-38,44,4);ctx.fillStyle="#8da574";ctx.fillRect(-22,-38,44*o.hp/o.maxHp,4);}
    ctx.restore();
  }
  // Draws a living figure with its shadow, lifted and leaning according to the latest hit.
  function drawUnit(unit,x,y,options) {
    ellipse(ctx,x,y+2,options.kind==="cavalry"||options.mounted?26:13,4,"#526e4d44");
    ctx.save();ctx.translate(x,y-(unit.z||0));ctx.rotate(unit.lean||0);
    drawSoldier(ctx,0,0,{...options,time:state.time,seed:unit.seed});
    ctx.restore();
  }
  function drawBody(body) {
    const upright=Math.abs(Math.cos(body.rot)), pivot=body.part==="horse"?26:24;
    ctx.save();ctx.globalAlpha=clamp(body.life,0,1);
    ctx.translate(body.x,body.y-body.z-7-(pivot-7)*upright);ctx.rotate(body.rot);
    drawSoldier(ctx,0,pivot,{army:body.army,kind:body.kind,seed:body.seed,facing:body.facing,part:body.part,moving:false});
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
    drawTree();
    reactions.drawStains(ctx,state.fx);
    const actors=[];
    for(const o of state.obstacles)actors.push({y:o.y,draw:()=>drawObstacle(o)});
    for(const body of state.fx.bodies)actors.push({y:body.y-(body.airborne?0:8),draw:()=>drawBody(body)});
    for(const s of state.soldiers) {
      const p=soldierPosition(s), stepping=s.advance/STEP_UP, x=p.x-22*stepping, kneel=s.row===0&&stepping<.5;
      // Rear-rank bars sit higher so the two ranks stay readable.
      actors.push({y:p.y,draw:()=>{drawUnit(s,x,p.y,{kind:"friendly",facing:1,moving:stepping>0,kneel,since:s.since});drawHealthBar(x,p.y-healthBarHeight("friendly")+(kneel?10:-3),s.hp,s.maxHp,10);}});
    }
    for(const e of state.enemies)actors.push({y:e.y,draw:()=>{drawUnit(e,e.x,e.y,{army:(state.wave-1)%5,kind:e.type,mounted:e.mounted,charging:e.charging&&e.moving,facing:-1,hit:e.hit});drawHealthBar(e.x,e.y-(e.z||0)-healthBarHeight(e.type,e.mounted),e.hp,e.maxHp);}});
    actors.sort((a,b)=>a.y-b.y);for(const actor of actors)actor.draw();
    reactions.drawAirborne(ctx,state.fx);
    for(const p of state.projectiles) {
      ctx.strokeStyle=p.kind==="round"?"#4d5144":p.kind==="rifle"?"#eee6c6":"#f8e7ae";ctx.lineWidth=p.kind==="round"?5:p.kind==="shell"||p.kind==="field"?4:2;
      ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();
    }
    for(const e of state.effects){ctx.globalAlpha=clamp(e.life/e.max,0,1);ellipse(ctx,e.x,e.y,e.size,e.size,e.kind==="explosion"?"#e0b66f":"#e9dcc0");}ctx.globalAlpha=1;
    if(state.aim.active&&state.phase==="battle"&&!state.placement) {
      const {x,y}=state.aim;ctx.strokeStyle="#f4f1d8";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.stroke();line(ctx,x-16,y,x-6,y,"#f4f1d8",1);line(ctx,x+6,y,x+16,y,"#f4f1d8",1);line(ctx,x,y-16,x,y-6,"#f4f1d8",1);line(ctx,x,y+6,x,y+16,"#f4f1d8",1);
    }
    ctx.restore();
  }
  function frame(timestamp) {
    const dt=last?Math.min((timestamp-last)/1000,.05):0;last=timestamp;
    update(dt);draw();requestAnimationFrame(frame);
  }
  function pointerPosition(event) {
    const rect=canvas.getBoundingClientRect();
    return {x:(event.clientX-rect.left)*W/rect.width,y:(event.clientY-rect.top)*H/rect.height};
  }
  function branchAt(p, radius=30) {
    let closest=-1, d=radius;
    state.branches.forEach((b,i)=>{const dist=Math.hypot(p.x-b.x,p.y-(b.y-10));if(dist<d){d=dist;closest=i;}});
    return closest;
  }
  function closeBranchMenu() {
    clearTimeout(menuTimer); menuBranch=null; branchMenu.classList.add("hidden");
  }
  function scheduleMenuClose() {
    clearTimeout(menuTimer); menuTimer=setTimeout(closeBranchMenu,350);
  }
  function openBranchMenu(index) {
    if(state.phase==="defeat" || state.placement) return;
    clearTimeout(menuTimer);
    if(menuBranch===index && !branchMenu.classList.contains("hidden")) return;
    menuBranch=index;
    const b=state.branches[index];
    branchMenu.innerHTML=`<div class="branch-menu-title"><span>BRANCH ${String(index+1).padStart(2,"0")}</span><span>CHOOSE A WEAPON</span></div><div class="branch-menu-grid">${weapons.map((w,i)=>{
      const unlocked=testMode||state.wave>=w.wave, equipped=b.weapon===i;
      return `<button class="branch-option" data-menu-weapon="${i}" ${!unlocked||equipped?"disabled":""}><strong>${w.name}</strong><small>${equipped?"EQUIPPED":unlocked?`✦ ${w.price}`:`UNLOCKS WAVE ${w.wave}`}</small></button>`;
    }).join("")}</div>`;
    branchMenu.classList.remove("hidden");
    const field=canvas.getBoundingClientRect(), frame=canvas.parentElement.getBoundingClientRect();
    const x=field.left-frame.left+(b.x+18)*field.width/W;
    const y=field.top-frame.top+(b.y-10)*field.height/H-branchMenu.offsetHeight/2;
    branchMenu.style.left=`${clamp(x,4,Math.max(4,frame.width-branchMenu.offsetWidth-4))}px`;
    branchMenu.style.top=`${clamp(y,4,Math.max(4,frame.height-branchMenu.offsetHeight-4))}px`;
  }
  canvas.addEventListener("pointermove",e=>{
    const p=pointerPosition(e);state.aim={...p,active:true};
    if(e.pointerType!=="touch"&&!state.placement) {
      const index=branchAt(p);
      if(index>=0)openBranchMenu(index);else if(menuBranch!==null)scheduleMenuClose();
    }
  });
  canvas.addEventListener("pointerleave",()=>{state.aim.active=false;if(menuBranch!==null)scheduleMenuClose();});
  canvas.addEventListener("pointerdown",e=>{
    e.preventDefault(); const p=pointerPosition(e);state.aim={...p,active:true};
    if(state.phase==="defeat")return;
    if(state.placement){place(p.x,p.y);return;}
    const closest=branchAt(p,e.pointerType==="touch"?Math.max(30,18*W/canvas.getBoundingClientRect().width):30);
    if(closest>=0)openBranchMenu(closest);
  });
  canvas.addEventListener("pointerup",e=>{if(e.pointerType==="touch")state.aim.active=false;});
  branchMenu.addEventListener("pointerenter",()=>clearTimeout(menuTimer));
  branchMenu.addEventListener("pointerleave",scheduleMenuClose);
  branchMenu.addEventListener("click",e=>{
    const button=e.target.closest("[data-menu-weapon]");
    if(!button||menuBranch===null)return;
    const index=menuBranch;state.selectedWeapon=Number(button.dataset.menuWeapon);closeBranchMenu();build(index);
  });
  ui.arsenal.addEventListener("click",e=>{
    const button=e.target.closest("[data-weapon]");if(!button)return;
    const i=Number(button.dataset.weapon);
    if(!testMode&&state.wave<weapons[i].wave){message(`${weapons[i].name} unlocks at wave ${weapons[i].wave}.`);return;}
    state.selectedWeapon=i;state.placement=null;message(`${weapons[i].name} selected. Hover or tap a branch to build.`);sync();
  });
  $("armory-toggle").addEventListener("click",()=>{
    const open=document.querySelector(".arsenal-wrap").classList.toggle("open");
    $("armory-toggle").setAttribute("aria-expanded",String(open));closeBranchMenu();
  });
  document.querySelectorAll("[data-lane]").forEach(button=>button.addEventListener("click",()=>recruit(Number(button.dataset.lane))));
  for(const id of ["wire","barricade"]) $(id).addEventListener("click",()=>{if(state.phase==="defeat")return;closeBranchMenu();state.placement=state.placement===id?null:id;message(state.placement?`Choose open ground for your ${id==="wire"?"barbed wire":"barricade"}.`:"Placement cancelled.");sync();});
  $("cancel").addEventListener("click",()=>{state.placement=null;message("Placement cancelled.");sync();});
  $("start-wave").addEventListener("click",startWave);
  $("sound").addEventListener("click",()=>{state.sound=!state.sound;audio.setEnabled(state.sound);updateSound();if(state.sound)sound("build");});
  audio.onFail(()=>{state.sound=false;updateSound();});
  $("restart").addEventListener("click",()=>{reset();});
  window.addEventListener("keydown",e=>{if(e.key==="Escape"){state.placement=null;closeBranchMenu();document.querySelector(".arsenal-wrap").classList.remove("open");$("armory-toggle").setAttribute("aria-expanded","false");sync();message("Selection cancelled.");}});
  reset();requestAnimationFrame(frame);
})();
