(() => {
  "use strict";

  const W = 1800, H = 700, TREE = 385;
  const branches = [[340,530],[430,480],[305,460],[382,410],[275,385],[455,350],[342,335],[435,270],[295,260],[365,205]];
  const weapons = [
    {name:"Medieval bombard", sub:"THE ORIGINAL THUNDER", price:40, wave:1, reload:4, damage:60, speed:390, spread:.045, detail:"60 damage · heavy shot", icon:"◒"},
    {name:"Smoothbore", sub:"CLOSE-RANGE CANISTER", price:90, wave:2, reload:3.2, damage:58, speed:1000, spread:.035, detail:"11 pellets · 58 damage, falls to 35%", icon:"◓"},
    {name:"Gatling gun", sub:"HAND-CRANKED HAIL", price:110, wave:3, reload:.18, damage:5, speed:700, spread:.024, detail:"5 damage · automatic", icon:"▥"},
    {name:"Breech-loader", sub:"SHRAPNEL SHELL", price:160, wave:4, reload:2.4, damage:32, speed:490, spread:.018, detail:"11 shrapnel · 32 damage", icon:"◉"},
    {name:"Maxim gun", sub:"THE RAPID REPEATER", price:200, wave:5, reload:.085, damage:5, speed:1700, spread:.011, detail:"5 damage · very rapid", icon:"▤"},
    {name:"Field gun", sub:"ARTILLERY OF THE AGE", price:260, wave:6, reload:1.8, damage:55, speed:1400, spread:.008, detail:"55 damage · splash radius 56", icon:"◔"}
  ];
  const armies = [
    {name:"Prussian", coat:"#364b61", trim:"#c45b49", pants:"#c1bba6", hat:"#26384a", flag:"#e9e4d1"},
    {name:"Ottoman", coat:"#9a5142", trim:"#d5b66d", pants:"#d6c9aa", hat:"#873c35", flag:"#a64c3c"},
    {name:"French", coat:"#405d77", trim:"#d9d4c6", pants:"#d6d2c2", hat:"#293b4a", flag:"#e6e2d3"},
    {name:"British", coat:"#a95042", trim:"#e4d9b8", pants:"#d2c7ac", hat:"#343a36", flag:"#ad5649"},
    {name:"Russian", coat:"#536b4c", trim:"#c5a769", pants:"#c7c1aa", hat:"#313d32", flag:"#e2deca"}
  ];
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
  let state, audio, last = 0, messageTimer = 0, menuBranch = null, menuTimer;
  const branchMenu = $("branch-menu");
  const ui = {gold:$("gold"), health:$("health"), bar:$("health-bar"), wave:$("wave"), army:$("army"), type:$("wave-type"), phase:$("phase"), message:$("message"), count:$("battle-count"), hint:$("canvas-hint"), arsenal:$("arsenal"), branch:$("selected-branch"), rifle:$("rifle-count")};

  function reset() {
    state = {
      gold:testMode?10000:120, health:100, wave:1, phase:"prep", defeated:0,
      waveDefeated:0, spawned:0, quota:0, spawnClock:0, time:0,
      branches:branches.map(([x,y]) => ({x,y,weapon:null,reload:0,flash:0})),
      soldiers:[], enemies:[], projectiles:[], effects:[], bodies:[], obstacles:[],
      built:0, destroyed:0, selectedWeapon:0, selectedBranch:null, placement:null,
      aim:{x:1200,y:500,active:false}, shake:0, sound:true, volley:0, lastSound:{}
    };
    $("defeat-overlay").classList.add("hidden");
    closeBranchMenu();
    $("armory-toggle").setAttribute("aria-expanded","false");
    document.querySelector(".arsenal-wrap").classList.remove("open");
    $("sound").innerHTML = "♫ <span>SOUND ON</span>";
    $("mode-label").textContent = testMode ? "FIELD TEST MODE" : "NORMAL MODE";
    message("Make your preparations. The forest is counting on you.");
    sync();
  }
  function waveType() {
    if (state.wave % 6 === 0) return "infantry charge";
    return state.wave % 3 === 2 ? "cavalry" : "mixed";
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
    ui.type.textContent = `/ ${waveType().toUpperCase()}`;
    ui.phase.textContent = state.phase === "prep" ? "PREPARATION" : state.phase === "battle" ? "BATTLE IN PROGRESS" : "THE LAST STAND";
    ui.count.textContent = state.phase === "battle" ? `${state.spawned} / ${state.quota} ARRIVED  ·  ${state.enemies.length} REMAIN` : "THE FOREST IS QUIET";
    ui.rifle.textContent = `${state.soldiers.length} / 72`;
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
  function sound(kind) {
    if (!state.sound) return;
    const gap=kind==="machine"?.06:kind==="impact"?.12:kind==="rifle"?.12:0;
    if (gap && state.lastSound[kind] !== undefined && state.time-state.lastSound[kind]<gap) return;
    state.lastSound[kind]=state.time;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume().catch(() => { state.sound=false; updateSound(); });
      const settings = {build:[440,.08,"sine"], recruit:[590,.09,"triangle"], fire:[110,.11,"sawtooth"], machine:[190,.035,"square"], rifle:[240,.045,"triangle"], impact:[90,.11,"triangle"], explosion:[55,.22,"sawtooth"], start:[330,.22,"triangle"], clear:[650,.25,"sine"], tree:[75,.2,"sawtooth"]};
      const [freq,duration,type] = settings[kind];
      const oscillator=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime;
      oscillator.type=type; oscillator.frequency.setValueAtTime(freq,now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(30,freq*.55),now+duration);
      gain.gain.setValueAtTime(kind==="machine"?.025:.045,now);
      gain.gain.exponentialRampToValueAtTime(.001,now+duration);
      oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(now); oscillator.stop(now+duration);
    } catch (_) {
      state.sound=false; updateSound();
    }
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
    branch.weapon=state.selectedWeapon; branch.reload=0;
    message(`${w.name} ready on branch ${index+1}. Stand tall.`);
    sound("build"); sync();
  }
  function recruit() {
    if (state.phase==="defeat") return;
    const counts=[0,1,2].map(l => state.soldiers.filter(s=>s.lane===l).length);
    const min=Math.min(...counts);
    if (min>=24) { message("All three rifle companies are at full strength."); return; }
    if (!spend(45)) return;
    const lane=counts.indexOf(min);
    state.soldiers.push({lane, rank:counts[lane], hp:90, maxHp:90, reload:rand(.3,1.8), melee:rand(0,1), flash:0, seed:Math.random()*10});
    message(`A rifleman joins company ${lane+1}. ${state.soldiers.length} brave souls enlisted.`);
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
    state.phase="battle"; state.quota=200+20*state.wave; state.spawned=0; state.waveDefeated=0; state.spawnClock=0; state.placement=null;
    message(`${armies[(state.wave-1)%5].name} ${waveType()} approaching. Point into the field to fire!`);
    sound("start"); sync();
  }
  function spawnEnemy() {
    let type="infantry", r=Math.random(), mode=waveType();
    if (mode==="cavalry") type="cavalry";
    else if (mode==="mixed") {
      if (state.spawned%33===10) type="flag";
      else if (state.spawned%43===20) type="bugler";
      else if (state.wave>=3 && r<.16) type="armored";
      else if (state.wave>=2 && r<.25) type="cavalry";
    } else if (state.spawned%43===20) type="bugler";
    const base=stats[type], hp=base.hp+18*(state.wave-1);
    state.enemies.push({id:state.spawned,x:W+rand(20,180),y:rand(455,650),type,hp,maxHp:hp,
      speed:(base.speed+Math.min(20,1.3*state.wave))*rand(.92,1.08)*(mode==="infantry charge"?1.65:1),
      attack:rand(.2,1.5),heal:rand(0,1), hit:0, seed:rand(0,10), armor:type==="armored"?.6:1, volleyHits:new Set()});
    state.spawned++;
  }
  function soldierPosition(s) {
    const row=Math.floor(s.rank/6), col=s.rank%6;
    return {x:450+row*17, y:[480,545,615][s.lane]+(col-2.5)*5};
  }
  function addEffect(x,y,kind,amount=1) {
    if (state.effects.length>300) return;
    for (let i=0;i<amount;i++) state.effects.push({x,y,kind,life:rand(.25,.55),max:.55,vx:rand(-45,45),vy:rand(-70,-5),size:rand(2,5)});
  }
  function shoot(branch) {
    const w=weapons[branch.weapon], angle=Math.atan2(state.aim.y-branch.y,state.aim.x-branch.x)+rand(-w.spread,w.spread);
    const volley=++state.volley;
    const add=(a,kind,damage,speed,extra={})=>state.projectiles.push({x:branch.x+18,y:branch.y-8,px:branch.x,py:branch.y-8,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,kind,damage,life:3,travel:0,volley,...extra});
    if (branch.weapon===1) for(let i=0;i<11;i++) add(angle+rand(-.065,.065),"pellet",w.damage,w.speed);
    else if (branch.weapon===3) add(angle,"shell",w.damage,w.speed,{burst:1.1});
    else if (branch.weapon===5) add(angle,"field",w.damage,w.speed,{targetDistance:Math.hypot(state.aim.x-branch.x,state.aim.y-branch.y)});
    else add(angle,branch.weapon===0?"round":"bullet",w.damage,w.speed);
    branch.reload+=w.reload; branch.flash=.1;
    sound(branch.weapon===2||branch.weapon===4?"machine":"fire");
  }
  function damageEnemy(enemy,amount,knockback=0) {
    if (enemy.hp<=0) return;
    enemy.hp-=amount*enemy.armor; enemy.hit=.12;
    enemy.x+=knockback*(enemy.type==="armored"?.65:1);
    if (enemy.hp<=0) {
      state.gold+=stats[enemy.type].gold; state.defeated++; state.waveDefeated++;
      state.bodies.push({x:enemy.x,y:enemy.y,type:enemy.type,life:rand(2,4),army:(state.wave-1)%5});
      if (state.bodies.length>100) state.bodies.shift();
      addEffect(enemy.x,enemy.y-20,"hit",2);
    }
  }
  function explode(x,y,damage,radius) {
    for (const e of state.enemies) if (e.hp>0 && Math.hypot(e.x-x,(e.y-20)-y)<radius) damageEnemy(e,damage,12);
    addEffect(x,y,"explosion",12); state.shake=Math.max(state.shake,5); sound("explosion");
  }
  function updateProjectiles(dt) {
    for (const p of state.projectiles) {
      p.px=p.x; p.py=p.y; p.x+=p.vx*dt; p.y+=p.vy*dt; p.travel+=Math.hypot(p.vx,p.vy)*dt; p.life-=dt;
      if (p.kind==="shell") {
        p.burst-=dt;
        if (p.burst<=0) {
          const angle=Math.atan2(p.vy,p.vx);
          for(let i=0;i<11;i++) { const a=angle+(i-5)*.045; state.projectiles.push({x:p.x,y:p.y,px:p.x,py:p.y,vx:Math.cos(a)*720,vy:Math.sin(a)*720,kind:"shrapnel",damage:p.damage,life:1.2,travel:0,volley:p.volley}); }
          addEffect(p.x,p.y,"explosion",5); sound("impact"); p.life=0; continue;
        }
      }
      if (p.kind==="field" && (p.travel>=p.targetDistance || p.y>=650)) { explode(p.x,p.y,p.damage,56); p.life=0; continue; }
      if (p.kind==="field" || p.kind==="shell") continue;
      for (const e of state.enemies) {
        if (e.hp<=0 || e.volleyHits.has(p.volley)) continue;
        const hitX=clamp(e.x,Math.min(p.px,p.x)-12,Math.max(p.px,p.x)+12);
        const t=Math.abs(p.x-p.px)>0.01?clamp((hitX-p.px)/(p.x-p.px),0,1):0;
        const hitY=p.py+(p.y-p.py)*t;
        if (Math.abs(e.x-hitX)<15 && Math.abs((e.y-20)-hitY)<(e.type==="cavalry"?27:20)) {
          e.volleyHits.add(p.volley);
          const falloff=p.kind==="pellet"?Math.max(.35,1-p.travel/1200*.65):1;
          damageEnemy(e,p.damage*falloff,p.kind==="round"?18:2); addEffect(e.x,e.y-20,"hit"); sound("impact"); p.life=0; break;
        }
      }
    }
    state.projectiles=state.projectiles.filter(p=>p.life>0&&p.x>-50&&p.x<W+200&&p.y>-100&&p.y<H+100);
  }
  function updateSoldiers(dt) {
    for (const s of state.soldiers) {
      const pos=soldierPosition(s); s.reload-=dt; s.melee-=dt; s.flash=Math.max(0,s.flash-dt);
      const targets=state.enemies.filter(e=>e.hp>0 && e.x>pos.x-15 && Math.abs(e.y-pos.y)<40);
      const nearest=targets.reduce((best,e)=>!best||e.x<best.x?e:best,null);
      if (!nearest) continue;
      if (nearest.x-pos.x<28) {
        if (s.melee<=0) { damageEnemy(nearest,20,3); s.melee=1.15; addEffect(nearest.x,nearest.y-20,"hit"); }
      } else if (s.reload<=0) {
        const targetX=nearest.x-nearest.speed*Math.max(0,(nearest.x-pos.x)/1000);
        const angle=Math.atan2(nearest.y-21-(pos.y-24),targetX-pos.x)+rand(-.012,.012);
        state.projectiles.push({x:pos.x+12,y:pos.y-24,px:pos.x,py:pos.y-24,vx:Math.cos(angle)*1000,vy:Math.sin(angle)*1000,kind:"rifle",damage:24,life:1.4,travel:0,volley:++state.volley});
        s.reload=rand(2.2,2.6); s.flash=.1; sound("rifle");
      }
    }
  }
  function updateEnemies(dt) {
    const buglers=state.enemies.filter(e=>e.type==="bugler"&&e.hp>0);
    for (const e of state.enemies) {
      if (e.hp<=0) continue;
      e.attack-=dt; e.hit=Math.max(0,e.hit-dt);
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
      if (obstacle || soldier) {
        const target=obstacle && (!soldier || obstacle.x>soldierX) ? obstacle : soldier;
        if(e.attack<=0) {
          target.hp-=e.type==="armored"?22:e.type==="cavalry"?18:14; e.attack=1.15;
          addEffect(e.x-10,e.y-18,"hit");
          if(target.hp<=0 && target.type) { state.destroyed++; addEffect(target.x,target.y-10,"explosion",5); }
        }
      } else if (e.x>TREE+5) {
        const boosted=buglers.some(b=>b!==e && Math.abs(b.x-e.x)<140 && distance(b,e)<140);
        e.x-=e.speed*(boosted?1.35:1)*dt;
      } else if(e.attack<=0) {
        state.health=Math.max(0,state.health-stats[e.type].damage); e.attack=1.5; state.shake=Math.max(state.shake,3); sound("tree"); addEffect(TREE,e.y-15,"hit",3);
      }
    }
    state.obstacles=state.obstacles.filter(o=>o.hp>0);
    const dead=state.soldiers.filter(s=>s.hp<=0);
    for (const s of dead) { const p=soldierPosition(s); state.bodies.push({x:p.x,y:p.y,type:"friendly",army:0,life:3}); }
    state.soldiers=state.soldiers.filter(s=>s.hp>0);
    const ranks=[0,0,0];
    for (const s of state.soldiers) s.rank=ranks[s.lane]++;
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
    message(saved?`Wave cleared! The forest stands. +25 gold; prepare for wave ${state.wave}.`:`Wave cleared, but the battle record could not be saved. +25 gold; prepare for wave ${state.wave}.`); sync();
  }
  function update(dt) {
    state.time+=dt; messageTimer-=dt;
    for (const b of state.branches) { b.reload=Math.max(state.phase==="battle"&&state.aim.active?-dt:0,b.reload-dt); b.flash=Math.max(0,b.flash-dt); if(state.phase==="battle"&&state.aim.active&&b.weapon!==null&&b.reload<=0) shoot(b); }
    if(state.phase==="battle") {
      state.spawnClock-=dt;
      if(state.spawnClock<=0 && state.spawned<state.quota) { for(let i=0;i<20&&state.spawned<state.quota;i++) spawnEnemy(); state.spawnClock+=.5; }
      updateSoldiers(dt); updateProjectiles(dt); updateEnemies(dt);
      if(state.phase==="battle"&&state.spawned===state.quota&&state.enemies.length===0) clearWave();
    }
    for(const e of state.effects) { e.life-=dt; e.x+=e.vx*dt; e.y+=e.vy*dt; e.vy+=80*dt; }
    state.effects=state.effects.filter(e=>e.life>0);
    for(const b of state.bodies) b.life-=dt;
    state.bodies=state.bodies.filter(b=>b.life>0);
    state.shake=Math.max(0,state.shake-dt*10);
    if (Math.floor(state.time*4)!==Math.floor((state.time-dt)*4)) {
      ui.gold.textContent=Math.floor(state.gold).toLocaleString(); ui.health.textContent=Math.ceil(state.health); ui.bar.style.width=`${state.health}%`;
      ui.rifle.textContent=`${state.soldiers.length} / 72`;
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
    for(const b of state.branches) {
      ellipse(ctx,b.x,b.y+5,28,8,"#68563c"); ellipse(ctx,b.x,b.y+1,28,7,"#a38351");
      if(b.weapon===null) { ctx.strokeStyle="#efe7c5"; ctx.lineWidth=2; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(b.x,b.y-10,15,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]); line(ctx,b.x-5,b.y-10,b.x+5,b.y-10,"#f8f2d9",2);line(ctx,b.x,b.y-15,b.x,b.y-5,"#f8f2d9",2); }
      else drawWeapon(b);
      if(state.selectedBranch!==null&&state.branches[state.selectedBranch]===b) { ctx.strokeStyle="#f5e4ad";ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y-12,31,0,Math.PI*2);ctx.stroke(); }
    }
  }
  function drawWeapon(b) {
    const w=weapons[b.weapon], angle=clamp(Math.atan2(state.aim.y-b.y,state.aim.x-b.x),-.8,.6);
    ctx.save();ctx.translate(b.x,b.y-12);
    // Crew and carriage.
    ellipse(ctx,-16,11,8,7,"#394a37"); ellipse(ctx,-16,0,5,6,"#d1b894");
    ctx.fillStyle="#4a6047";ctx.fillRect(-21,4,10,12);ctx.fillStyle="#344634";ctx.fillRect(-22,-6,12,3);
    ctx.save();ctx.rotate(angle);
    ctx.fillStyle="#544c3c";ctx.fillRect(-5,0,28,8);
    ctx.fillStyle=b.weapon===2||b.weapon===4?"#3b463c":"#696553";
    if(b.weapon===2||b.weapon===4) {ctx.fillRect(0,-7,26,8);for(let i=0;i<3;i++)line(ctx,20,-7+i*3,36,-7+i*3,"#354039",2);}
    else {ctx.beginPath();ctx.moveTo(-2,-8);ctx.lineTo(31,-6);ctx.lineTo(33,2);ctx.lineTo(-2,4);ctx.closePath();ctx.fill();ctx.fillStyle="#a9a077";ctx.fillRect(27,-7,3,9);}
    if(b.flash>0) {ctx.fillStyle="#f8dfa0";ctx.beginPath();ctx.moveTo(35,-7);ctx.lineTo(52,-14);ctx.lineTo(46,-6);ctx.lineTo(56,0);ctx.lineTo(36,1);ctx.fill();}
    ctx.restore();
    ellipse(ctx,1,7,7,7,"#443e31");ellipse(ctx,1,7,3,3,"#ad9568");
    ctx.restore();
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
  function drawSoldier(x,y,army,kind,seed,hit=0,kneel=false,flash=0) {
    const a=kind==="friendly"?{coat:"#60795a",pants:"#c9c4a8",hat:"#3d543c",trim:"#d0b77a"}:armies[army];
    const walk=Math.sin(state.time*7+seed)*4;
    ctx.save();ctx.translate(x,y);
    ellipse(ctx,0,2,12,3,"#526e4d44");
    if(kind==="cavalry") {
      ellipse(ctx,-1,-14,20,10,"#755b45");ellipse(ctx,-20,-20,8,6,"#755b45");
      line(ctx,-16,-11,-19,1,"#5a493a",3);line(ctx,-5,-9,-6+walk,1,"#5a493a",3);line(ctx,10,-10,13-walk,1,"#5a493a",3);line(ctx,17,-12,19,0,"#5a493a",3);
      ctx.translate(1,-15);
    }
    const legY=kneel?-3:0;
    line(ctx,-3,-12,-5+(kneel?-4:walk),legY,a.pants,4);
    line(ctx,3,-12,5+(kneel?5:-walk),legY,a.pants,4);
    ctx.fillStyle=hit>0?"#f6dfc3":a.coat;ctx.fillRect(-7,-27,14,16);
    ctx.fillStyle="#877457";ctx.fillRect(6,-26,5,12);
    line(ctx,-4,-25,4,-13,a.trim,1);
    ctx.fillStyle="#d9b99a";ctx.fillRect(-5,-36,10,9);
    ctx.fillStyle=a.hat;ctx.fillRect(-7,-41,14,6);ctx.fillRect(-8,-36,16,2);
    if(kind==="armored"){ctx.fillStyle="#8b9185";ctx.fillRect(-7,-27,14,11);ctx.fillStyle="#adb0a0";ctx.fillRect(-5,-26,10,2);}
    if(kind==="flag"){
      line(ctx,6,-14,6,-65,"#645b46",2);
      ctx.fillStyle=a.flag;ctx.beginPath();ctx.moveTo(7,-64);ctx.quadraticCurveTo(17,-68+Math.sin(state.time*4+seed)*4,27,-62);ctx.lineTo(27,-50);ctx.quadraticCurveTo(17,-55+Math.sin(state.time*4+seed)*4,7,-51);ctx.fill();
      ctx.fillStyle=a.trim;ctx.fillRect(14,-60,5,5);
    } else if(kind==="bugler") {
      ctx.strokeStyle="#dec17a";ctx.lineWidth=2;ctx.beginPath();ctx.arc(10,-22,5,0,Math.PI*1.6);ctx.stroke();
    } else {
      line(ctx,0,-23,kind==="friendly"?22:-22,-26,"#504d3f",2);line(ctx,kind==="friendly"?20:-20,-26,kind==="friendly"?27:-27,-27,"#8c8266",1);
    }
    if(flash>0){ctx.fillStyle="#fbe8af";ctx.beginPath();ctx.arc(27,-27,5,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }
  function drawHealthBar(x,y,hp,maxHp) {
    ctx.fillStyle="#f1efdb";ctx.fillRect(x-11,y,22,4);
    ctx.fillStyle=hp/maxHp<.3?"#b76b55":"#789867";ctx.fillRect(x-10,y+1,20*clamp(hp/maxHp,0,1),2);
  }
  function draw() {
    ctx.save();
    if(state.shake>0)ctx.translate(rand(-state.shake,state.shake),rand(-state.shake,state.shake));
    ctx.drawImage(landscape,0,0);
    drawTree();
    const actors=[];
    for(const o of state.obstacles)actors.push({y:o.y,draw:()=>drawObstacle(o)});
    for(const body of state.bodies)actors.push({y:body.y,draw:()=>{ctx.save();ctx.globalAlpha=Math.min(1,body.life);ctx.translate(body.x,body.y);ctx.rotate(-Math.PI/2);drawSoldier(0,0,body.army,body.type,0);ctx.restore();}});
    for(const s of state.soldiers) {
      const p=soldierPosition(s), kneel=s.rank<6;
      actors.push({y:p.y,draw:()=>{drawSoldier(p.x,p.y,0,"friendly",s.seed,0,kneel,s.flash);drawHealthBar(p.x,p.y-48,s.hp,s.maxHp);}});
    }
    for(const e of state.enemies)actors.push({y:e.y,draw:()=>{drawSoldier(e.x,e.y,(state.wave-1)%5,e.type,e.seed,e.hit);drawHealthBar(e.x,e.y-(e.type==="flag"?74:e.type==="cavalry"?64:48),e.hp,e.maxHp);}});
    actors.sort((a,b)=>a.y-b.y);for(const actor of actors)actor.draw();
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
  $("recruit").addEventListener("click",recruit);
  for(const id of ["wire","barricade"]) $(id).addEventListener("click",()=>{if(state.phase==="defeat")return;closeBranchMenu();state.placement=state.placement===id?null:id;message(state.placement?`Choose open ground for your ${id==="wire"?"barbed wire":"barricade"}.`:"Placement cancelled.");sync();});
  $("cancel").addEventListener("click",()=>{state.placement=null;message("Placement cancelled.");sync();});
  $("start-wave").addEventListener("click",startWave);
  $("sound").addEventListener("click",()=>{state.sound=!state.sound;updateSound();if(state.sound)sound("build");});
  $("restart").addEventListener("click",()=>{reset();});
  window.addEventListener("keydown",e=>{if(e.key==="Escape"){state.placement=null;closeBranchMenu();document.querySelector(".arsenal-wrap").classList.remove("open");$("armory-toggle").setAttribute("aria-expanded","false");sync();message("Selection cancelled.");}});
  reset();requestAnimationFrame(frame);
})();
