// Serve the repository, then run in the browser console:
// await eval(await (await fetch("tools/check-combat.js")).text())
(async () => {
  "use strict";
  const fresh = "?check=" + Date.now();
  const [html, source] = await Promise.all([
    fetch("index.html" + fresh).then(r => r.text()),
    fetch("src/game.js" + fresh).then(r => r.text())
  ]);
  const end = "reset();requestAnimationFrame(frame);";
  if (!source.includes(end)) throw new Error("Combat test hook no longer matches game startup.");
  const hooked = source.replace(end, `reset();window.combatCheck={
    load, mount, addEnemy, enemyKind, positionOf, staffWeapon, openFire, storm, wander, updateEnemies,
    updateSoldiers, rollInHowitzers, spawnEnemy, updateGun, enemyPark, armyOf, PIECES, COUNTER, lobCounter, counterLands, updateCounter,
    damageBalloon, updateBalloon, clearWave, deployHero, callGuard, draw,
    championSpecial, damageEnemy, update, togglePause,
    get state(){return state;}
  };`);
  const iframe = document.createElement("iframe");
  iframe.style.display = "none";
  const loaded = new Promise(resolve => { iframe.onload = resolve; });
  iframe.srcdoc = html.replace("<head>", `<head><base href="${location.href}">
    <script>
      const saved=new Map();
      Object.defineProperty(window,"localStorage",{value:{
        getItem(key){return saved.get(key)??null;},
        setItem(key,value){saved.set(key,String(value));}
      }});
    </script>`)
    .replace(/<script src="src\/game\.js[^"]*"><\/script>/, `<script>${hooked}</script>`);
  document.body.append(iframe);
  try {
    await loaded;
    const win = iframe.contentWindow, api = win.combatCheck;
    if (!api) throw new Error("Combat test frame did not load.");
    const passed = [];
    const check = (condition, message) => { if (!condition) throw new Error(message); };
    const test = (name, run) => { api.load("morhange"); win.HometreeGame.pause(false); api.state.sound=false; run(); passed.push(name); };
    const lanes = win.HometreeGround.lanes;
    const line = () => api.state.soldiers.map(d => ({d, pos:api.positionOf(d)}));
    test("Colonel fires once, then kills a rifleman with one sabre swing", () => {
      const s=api.state, victim=s.soldiers[0], pos=api.positionOf(victim);
      api.addEnemy(1,"boss",0,false,pos.x+60*win.HometreeGround.figure-4,pos.y);
      const e=s.enemies[0]; e.attack=0;
      check(api.enemyKind(e)==="captain","Colonel still carries a flag.");
      api.updateEnemies(.01);
      check(e.revolverFired && s.projectiles.length===1 && victim.hp===victim.maxHp,"First attack must be the revolver, not a blade.");
      api.updateEnemies(1.2);
      check(victim.hp<=0 && e.strike>0,"One sabre swing must kill a rifleman.");
      api.updateEnemies(1.2);
      check(s.projectiles.length===1,"Colonel fired his revolver twice.");
    });
    test("Skirmishers ignore adjacent lanes and charge only after their own lane falls", () => {
      const s=api.state;
      api.addEnemy(1,"infantry",0,false,950,lanes[0]);
      const e=s.enemies[0]; Object.assign(e,{light:true,crew:"chasseur14",range:500,aim:0,rounds:0});
      check(api.openFire(e,.01,line()),"Skirmisher must keep firing even after twelve rounds.");
      check(!e.storm && s.projectiles.length===1,"Skirmisher charged a living lane.");
      const missing=line().filter(({d})=>d.lane!==0);
      e.aim=0; check(!api.openFire(e,.01,missing),"Skirmisher fired at an adjacent lane.");
      check(s.projectiles.length===1,"Adjacent-lane shot was emitted.");
      api.storm(e,1); check(!e.storm,"Empty ammunition triggered a charge.");
      s.soldiers=s.soldiers.filter(d=>d.lane!==0);
      api.openFire(e,.01,line()); check(e.storm,"Skirmisher did not charge after his lane fell.");
    });
    test("Skirmisher wandering stays in its own lane", () => {
      const s=api.state;
      api.addEnemy(1,"infantry",1,false,1200,lanes[1]);
      const e=s.enemies[0]; Object.assign(e,{light:true,roam:{y:lanes[2],t:100}});
      for (let i=0;i<100;i++) api.wander(e,.1);
      check(Math.abs(e.y-lanes[1])<(lanes[2]-lanes[1])*.5,"Skirmisher wandered into another lane.");
    });
    test("Morhange field guns, machine guns and howitzers remain and keep firing", () => {
      for (const kind of ["field","mg","howitzer"]) {
        api.load("morhange");
        const s=api.state, role=api.PIECES[kind], spec=kind==="howitzer"?api.COUNTER.spec:api.enemyPark()[kind];
        const e={x:1500,y:lanes[1],lane:1,hp:100,maxHp:100,type:"gun",kind,spec,
          stop:1500,opened:true,supply:role.supply,reload:0,aimed:0,since:0,seed:1,speed:role.speed};
        s.enemies=[e]; api.updateGun(e,.1);
        const shots=s.projectiles.length+s.counter.length;
        for (let i=0;i<1200;i++) api.updateGun(e,.1);
        check(e.hp>0&&!e.gone&&e.x===1500&&e.opened,`${kind} retired or moved away.`);
        check(shots>0&&s.projectiles.length+s.counter.length>shots+5,`${kind} stopped firing after its old supply ran out.`);
      }
    });
    test("Artillery in other scenarios still exhausts ammunition and retires", () => {
      api.load("mons");
      const s=api.state, spec=api.enemyPark().field, role=api.PIECES.field;
      const e={x:1500,y:lanes[1],lane:1,hp:100,maxHp:100,type:"gun",kind:"field",spec,
        stop:1500,opened:true,supply:role.supply,reload:0,aimed:0,since:0,seed:1,speed:role.speed};
      s.enemies=[e];
      for (let i=0;i<600&&e.hp>0;i++) api.updateGun(e,.1);
      check(e.supply<=0&&e.gone&&e.hp===0,"Non-Morhange artillery no longer retires.");
    });
    test("Morhange marksmen use light-infantry dress and retain sniper attacks", () => {
      const s=api.state;
      s.plan.roster=[{type:"sniper",lane:1,light:false,mounted:false}]; s.spawned=0; s.quota=1;
      api.spawnEnemy(); const e=s.enemies[0];
      check(e.type==="sniper"&&e.light&&api.armyOf(e)==="chasseur14","Marksman did not join the Chasseur light-infantry class.");
      e.x=e.spot=1500; e.y=lanes[1]; e.aim=0;
      api.updateEnemies(.01);
      check(e.rounds===23&&s.projectiles.some(p=>p.source==="Snipers"&&p.kill),"Light-infantry marksman lost its sniper ammunition or lethal shot.");
      api.load("mons");
      api.state.plan.roster=[{type:"sniper",lane:1,light:false,mounted:false}]; api.state.spawned=0;
      api.spawnEnemy();
      check(!api.state.enemies[0].light,"Other scenarios' sniper classes changed.");
    });
    test("Howitzer keeps its target, deals 30% per hit, and retargets a destroyed gun", () => {
      const s=api.state; s.wave=4;
      api.mount(s.branches[2],0); api.mount(s.branches[3],0);
      api.rollInHowitzers();
      const e=s.enemies[0]; api.lobCounter(e);
      const target=s.counter[0].target;
      for (let i=0;i<4;i++) {
        api.lobCounter(e);
        check(s.counter.at(-1).target===target,"Howitzer changed a living target.");
        const before=target.hp;
        api.counterLands({to:{x:target.x,y:target.y},target,lane:e.lane});
        check(Math.abs(before-target.hp-target.maxHp*.3)<.001,"Howitzer hit is not exactly 30% of maximum health.");
      }
      api.lobCounter(e);
      check(s.counter.at(-1).target!==target && s.counter.at(-1).target.hp>0,"Howitzer did not retarget after destruction.");
    });
    test("Balloon stays aloft, awards gold once, and leaves a persistent burning wreck", () => {
      const s=api.state; s.wave=4; api.rollInHowitzers(); s.enemies=[];
      for (let i=0;i<100;i++) api.updateBalloon(.1);
      check(s.balloon && !s.balloon.dying,"Balloon descended when the howitzers left.");
      api.clearWave(); check(s.balloon && !s.balloon.dying,"Live balloon vanished between waves.");
      const gold=s.gold; api.damageBalloon(1000,"Test"); api.damageBalloon(1000,"Test");
      check(s.gold===gold+40,"Balloon bounty must be awarded exactly once.");
      for (let i=0;i<100;i++) api.updateBalloon(.1);
      check(!s.balloon && s.balloonWrecks.length===1 && s.balloonWrecks[0].crashed,"Burning wreck is missing.");
      api.clearWave(); check(s.balloonWrecks.length===1,"Wreck vanished between waves.");
      api.draw();
    });
    test("Hero and bodyguard fire C96s and render in German officer uniforms", () => {
      const s=api.state; s.gold=2000; api.deployHero(); api.callGuard();
      delete s.hero.post; s.hero.reload=0;
      for (const g of s.guard) { delete g.post; g.reload=0; }
      api.addEnemy(1,"infantry",1,false,900,lanes[1]);
      api.updateSoldiers(.1);
      check(s.projectiles.filter(p=>p.source==="Bodyguard").length===4,"Bodyguard did not fire.");
      check(s.projectiles.some(p=>p.source==="Crown Prince Rupprecht"),"Hero did not fire.");
      api.draw();
      const c=win.document.createElement("canvas").getContext("2d");
      for (const army of ["german14_general","german14_officer"]) {
        win.HometreeUniforms.drawSoldier(c,80,80,{army,kind:"friendly",weapon:"c96",since:0});
        check(win.HometreeUniforms.carried(army,"friendly",{weapon:"c96"})[0].item==="c96","Dead officer drops a rifle instead of his C96.");
      }
    });
    test("Camp horses graze with changing poses", () => {
      const c=win.document.createElement("canvas"); c.width=400; c.height=700;
      const ctx=c.getContext("2d"), camp=win.HometreeCamp;
      camp.horses(ctx,0,0); const before=c.toDataURL();
      ctx.clearRect(0,0,c.width,c.height); camp.horses(ctx,3,0);
      check(before!==c.toDataURL(),"Grazing horse is still a static sprite.");
    });
    test("Other scenarios retain their commander and bodyguard weapons", () => {
      api.load("miyako");
      check(api.staffWeapon({kind:"hero"})==="revolver","Miyako hero lost his revolver.");
      check(api.staffWeapon({kind:"guard"})!=="revolver","Miyako guards unexpectedly changed weapons.");
      api.load("sevastopol"); api.addEnemy(1,"boss",0,false,1200,lanes[0]);
      check(api.enemyKind(api.state.enemies[0])==="flag","Other scenario's commander lost his standard.");
    });
    test("Foch survives longer and calls a damaging three-lane special on cooldown", () => {
      const s=api.state; s.wave=20;
      api.addEnemy(1,"champion",1,true,1200,lanes[1]);
      const e=s.enemies[0], victim=s.soldiers[0];
      check(e.hp===24000 && e.speed>38,"Foch did not gain the promised strength.");
      api.damageEnemy(e,100);
      check(e.hp===23935,"Foch's stronger protection is missing.");
      api.championSpecial(e,7);
      check(s.counter.length===3 && new Set(s.counter.map(p=>p.lane)).size===3,"Special must bombard every lane.");
      api.draw();
      api.championSpecial(e,1); check(s.counter.length===3,"Special ignored its cooldown.");
      const pos=api.positionOf(victim);
      s.counter[0].to={x:pos.x,y:pos.y};
      api.updateCounter(4);
      check(victim.hp<victim.maxHp && !s.counter.length,"Special shells caused no damage or failed to expire.");
      api.championSpecial(e,13); check(s.counter.length===3,"Special did not repeat.");
      e.hp=0; const count=s.counter.length; api.updateEnemies(.1);
      check(s.counter.length===count,"Dead boss still launched a special.");
    });
    test("Foch's sword hits harder and recovers faster", () => {
      const s=api.state; s.wave=20;
      const victim=s.soldiers[0], pos=api.positionOf(victim);
      victim.hp=victim.maxHp=1000;
      api.addEnemy(1,"champion",0,true,pos.x+64*win.HometreeGround.figure-4,pos.y);
      const e=s.enemies[0]; e.attack=0;
      api.updateEnemies(.01);
      check(Math.abs(victim.hp-883)<.001 && e.attack===.85 && e.strike>0,"Foch did not use his stronger, faster sword attack.");
      e.hp=e.maxHp/2-1; e.specialWait=0;
      const speed=e.baseSpeed; api.updateEnemies(.01);
      check(e.baseSpeed>speed && Math.abs(e.specialWait-9.8)<.001,"Wounded Foch did not strengthen his special.");
    });
    test("Pause freezes the battle and countdown; P and Escape resume it", () => {
      const s=api.state; s.countdown=5;
      api.addEnemy(1,"infantry",0,false,1200,lanes[0]);
      const before={time:s.time,countdown:s.countdown,x:s.enemies[0].x,clock:s.clock};
      win.document.getElementById("pause").click();
      api.update(2); api.draw();
      check(s.time===before.time && s.countdown===before.countdown && s.enemies[0].x===before.x && s.clock===before.clock,"Paused simulation advanced.");
      check(!win.document.getElementById("pause-overlay").classList.contains("hidden"),"Pause dialog is missing.");
      check(win.document.getElementById("start-wave").disabled,"Paused battle can still be started.");
      win.dispatchEvent(new win.KeyboardEvent("keydown",{key:"p"}));
      api.update(.1);
      check(s.time>before.time && s.countdown<before.countdown,"P did not resume the countdown.");
      win.dispatchEvent(new win.KeyboardEvent("keydown",{key:"Escape"}));
      check(win.document.getElementById("pause").getAttribute("aria-pressed")==="true","Escape did not pause.");
      win.document.getElementById("resume").click();
      check(win.document.getElementById("pause-overlay").classList.contains("hidden"),"Resume button failed.");
    });
    test("War-map pause does not erase a manual pause, and a new battle resets it", () => {
      api.togglePause(); win.HometreeGame.pause(true); win.HometreeGame.pause(false);
      const s=api.state, before=s.time; api.update(1);
      check(s.time===before,"Closing the map unexpectedly resumed a manual pause.");
      api.load("morhange"); api.update(.1);
      check(api.state.time>0 && win.document.getElementById("pause-overlay").classList.contains("hidden"),"New battle remained manually paused.");
      win.HometreeGame.pause(true); api.load("morhange"); win.HometreeGame.pause(false);
      check(!win.document.getElementById("pause").disabled,"Pause button remained disabled after leaving the map.");
    });
    return {passed:passed.length, tests:passed};
  } finally {
    iframe.remove();
  }
})()
