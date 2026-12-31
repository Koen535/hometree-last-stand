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
  const hooked = `window.soldierDraws=[];
    const paintSoldier=window.HometreeUniforms.drawSoldier;
    window.HometreeUniforms.drawSoldier=(c,x,y,options)=>{
      window.soldierDraws.push(options); return paintSoldier(c,x,y,options);
    };` + source.replace(end, `reset();window.combatCheck={
    load, mount, build, fits, openPopup, popupContent, enlist, addEnemy, enemyKind, positionOf, staffWeapon, openFire, storm, wander, updateEnemies, spawnAttackers, closePace,
    updateSoldiers, rollInHowitzers, spawnEnemy, updateGun, gunTarget, enemyPark, armyOf, PIECES, COUNTER, lobCounter, counterLands, updateCounter,
    damageBalloon, updateBalloon, clearWave, deployHero, callGuard, draw, drawChampionBar, paintBody,
    bossSpecial, damageEnemy, updateProjectiles, update, togglePause, scenarios,
    rescuePatients, extinguishHospital, firebrandAttack, updateHospital, attackingClass, muster,
    throwBombs, flyGrenade, rowsIn, slowFrom, beltX, coverActors, soft, harm, shelter,
    recruit, recruitSpots, rampartSpot, worksSpots, targetAt, lobBertha, fireCupolas,
    win, holdOn, hireBand, updateMusic, setIn, summon, startWave,
    enemyShot, fireGun, shoot, shellLands, hurt, batter, damageFort, useSpecial, updateSupport, phone,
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
    test("Destroyed enemy guns render their wrecks without stopping the battle", () => {
      const art=win.HometreeArtillery, ctx=win.document.createElement("canvas").getContext("2d");
      for (const spec of Object.values(art.enemyGuns)) art.wreck(ctx,spec.art,spec.paint);
      for (const scenario of api.scenarios) {
        const park=art.park(scenario.enemy,scenario.id);
        for (const spec of [park.field,park.mg]) if (spec) art.wreck(ctx,spec.art,spec.paint);
      }
      api.load("gravelotte");
      const s=api.state; s.sound=false; s.wave=4;
      s.plan=win.HometreeAttacks.plan(s.wave,null,api.scenarios.find(c=>c.id==="gravelotte"));
      s.plan.battery=["field"]; api.startWave();
      const gun=s.enemies.find(e=>e.type==="gun");
      check(gun?.spec.art==="krupp","The regression did not spawn a Krupp field gun.");
      api.damageEnemy(gun,gun.hp+1,"blast",1,"Test");
      api.draw();
      check(s.fx.bodies.some(b=>b.part==="wreck"),"The destroyed gun did not leave a wreck.");
    });
    test("Rorke mans an exposed front rank and two separate wall ranks", () => {
      api.load("rorke"); const s=api.state, mission=win.HometreeRorke;
      check(s.soldiers.length===6&&lanes.every((_,lane)=>s.soldiers.filter(d=>d.lane===lane&&!d.rampart).length===1&&s.soldiers.filter(d=>d.lane===lane&&d.rampart).length===1),"The six starting men do not hold both layers.");
      s.gold=10000;
      for(let lane=0;lane<3;lane++){api.recruit(lane);api.recruit(lane,true);}
      for(let lane=0;lane<3;lane++) {
        const front=s.soldiers.filter(d=>d.lane===lane&&!d.rampart), wall=s.soldiers.filter(d=>d.lane===lane&&d.rampart);
        check(front.length===8&&wall.length===8&&wall.filter(d=>d.row===0).length===4&&wall.filter(d=>d.row===1).length===4,"A layer did not fill its intended ranks.");
        for(const d of [...front,...wall]) {
          d.arrival=null; const pos=api.positionOf(d), offset=pos.x-mission.lineAt(pos.y);
          check(d.rampart?offset<=-28&&offset>=-88:offset===65,"A rifleman is on the wrong side of the barricade.");
          check(api.shelter(d)===(d.rampart ? .7 : 1),"The exposed front or the sheltered wall has incorrect protection.");
        }
      }
      const rear=s.soldiers.find(d=>d.rampart&&d.row===1); s.enemies=[]; api.updateEnemies(.01);
      check(rear.row===1,"The second wall rank was incorrectly promoted to the first.");
      const all=[...s.soldiers];
      for(const soldier of [all.find(d=>!d.rampart),all.find(d=>d.rampart&&d.row===0),rear]) {
        const pos=api.positionOf(soldier); s.soldiers=[soldier]; s.officer=null; s.enemies=[]; s.projectiles=[]; soldier.reload=0;
        api.addEnemy(1,"infantry",soldier.lane,false,pos.x+250,pos.y); api.updateSoldiers(.01);
        check(s.projectiles.some(p=>p.source==="Riflemen"),"A firing rank cannot target an attacker.");
      }
      s.soldiers=all;
      const victims=[s.soldiers.find(d=>!d.rampart),s.soldiers.find(d=>d.rampart)];
      for(const victim of victims) {
        const pos=api.positionOf(victim);
        s.soldiers=[victim]; s.officer=null; s.enemies=[];
        api.addEnemy(1,"infantry",victim.lane,false,pos.x+52*win.HometreeGround.figure-4,pos.y);
        s.enemies[0].attack=0; const hp=victim.hp; api.updateEnemies(.01);
        check(victim.hp<hp,`${victim.rampart?"Wall":"Front"} riflemen could not be attacked.`);
      }
    });
    test("Rorke's joined barricade and obstacle rows have no lane seams", () => {
      api.load("rorke"); const s=api.state, mission=win.HometreeRorke, recorded=[], works=win.HometreeWorks, paint=works.drawParapet;
      s.works=[2,2,2]; s.cover=[1500,1500,1500];
      works.drawParapet=(c,id,level,x,y)=>recorded.push({x,y});
      try { for(const actor of api.coverActors()) actor.draw(); } finally { works.drawParapet=paint; }
      const nest=mission.spots[0], edge=y=>recorded.filter(p=>Math.abs(p.y-y)<9&&Math.abs(p.x-mission.lineAt(p.y))<12).length;
      for(let y=mission.frontage(0).from+5;y<mission.frontage(2).to-5;y+=4)
        if(Math.abs(y-nest[1])>55) check(edge(y)>0,`Barricade has a gap at y=${y}.`);
      for(const boundary of [mission.frontage(0).to,mission.frontage(1).to]) {
        if(Math.abs(boundary-nest[1])>55) check(edge(boundary-3)>0&&edge(boundary+3)>0,"Barricade breaks at a company boundary.");
        check(Math.abs(mission.frontage(boundary===mission.frontage(0).to?1:2).from-boundary)<.001,"Company frontages do not meet.");
      }
      const [x,y]=nest;
      check(recorded.some(p=>p.x>x+25&&Math.abs(p.y-y)<40),"The Gatling nest does not join the barricade around its front.");
      s.works=[5,5,5];
      for(let lane=0;lane<3;lane++)for(const y of [mission.frontage(lane).from+8,mission.frontage(lane).to-8]) {
        const a=api.beltX(y,lane,1),b=api.beltX(y,lane,2),c=api.beltX(y,lane,3);
        check(a-mission.lineAt(y)-65>=20*win.HometreeGround.figure&&Math.abs(b-a-90)<.001&&Math.abs(c-b-90)<.001,"An obstacle row crosses a forward rank or diverges from the continuous line.");
      }
    });
    test("Rorke has one forward Gatling position and rear artillery positions", () => {
      api.load("rorke"); const s=api.state, scenario=api.scenarios.find(c=>c.id==="rorke"), mission=win.HometreeRorke;
      check(s.branches.length===4&&s.branches[0].x>mission.lineAt(s.branches[0].y),"The single Gatling position is not at the front.");
      for(let index=0;index<s.branches.length;index++)for(let choice=0;choice<scenario.arms.length;choice++)
        check(api.fits(index,choice)===(index===0?scenario.arms[choice].mechanic==="bullets":scenario.arms[choice].mechanic!=="bullets"),"A weapon is allowed in the wrong position.");
      check(s.branches.slice(1).every(g=>g.x<mission.lineAt(g.y)-150),"Artillery is not behind the barricade.");
      for(const [index,b] of s.branches.entries()) {
        const hit=api.targetAt({x:b.x,y:b.y-10},45);
        check(hit?.kind==="branch"&&hit.index===index,`Gun position ${index} cannot be selected by touch.`);
      }
      for(let lane=0;lane<3;lane++)for(const [kind,pos] of [["lane",api.recruitSpots()[lane]],["rampart",api.rampartSpot(lane)],["works",api.worksSpots()[lane]]]) {
        const hit=api.targetAt(pos,45);
        check(hit?.kind===kind&&hit.index===lane,`${kind} control ${lane} is obstructed.`);
      }
      s.wave=6; s.gold=5000; api.build(0,2); api.build(1,0);
      check(s.branches[0].weapon===2&&s.branches[1].weapon===0&&s.branches.every(g=>g.weapon===null||g.hp>0),"The Gatling or artillery could not be built as a destructible gun.");
      api.openPopup({kind:"branch",index:0}); check(api.popupContent()[1]==="GATLING POSITION","The front gun menu is mislabeled.");
      api.openPopup({kind:"branch",index:1}); check(api.popupContent()[1]==="REAR ARTILLERY","The rear gun menu is mislabeled.");
      api.load("morhange"); check(api.state.branches.length!==4||!api.scenarios.find(c=>c.id==="morhange").mission,"Rorke gun restrictions leaked into another scenario.");
    });
    test("Rorke evacuates patients only during battle and recalls a carrying party safely", () => {
      api.load("rorke"); const s=api.state, h=s.hospital, mission=win.HometreeRorke, gold=s.gold;
      const count=()=>h.patients+h.saved+h.lost+(h.party?.carrying?1:0);
      api.rescuePatients(); check(!h.party,"A party left before the wave began.");
      api.startWave(); api.rescuePatients();
      const p=h.party;
      check(p?.men.length===2&&p.men.every(d=>d.rescue&&api.shelter(d)===1),"Rescuers did not leave the sheltered line.");
      s.enemies=[]; api.addEnemy(1,"infantry",1,false,850,lanes[1]); s.projectiles=[];
      const reloads=p.men.map(d=>d.reload);
      api.updateSoldiers(2);
      check(s.projectiles.length>0&&p.men.every((d,i)=>d.reload===reloads[i]),"Rescuers fired or the remaining line stopped fighting.");
      for(let i=0;i<200&&!p.carrying;i++) api.updateHospital(.1);
      check(p.carrying&&count()===mission.PATIENTS,"The patient was not picked up or was counted twice.");
      api.rescuePatients();
      for(let i=0;i<200&&h.party;i++) api.updateHospital(.1);
      check(!h.party&&h.saved===1&&h.patients===5&&s.gold===gold+mission.REWARD&&count()===mission.PATIENTS,"Recall failed to deliver the patient and return the soldiers.");
      check(p.men.every(d=>!d.rescue),"Returning rescuers did not rejoin the line.");
    });
    test("A fallen carrier loses the patient once and sends the survivor home", () => {
      api.load("rorke"); const s=api.state, h=s.hospital;
      api.startWave(); api.rescuePatients(); const p=h.party;
      for(let i=0;i<200&&!p.carrying;i++) api.updateHospital(.1);
      const survivor=p.men[1]; p.men[0].hp=0; api.updateHospital(.1);
      check(h.lost===1&&!p.carrying&&p.stage==="return","A casualty did not abandon the rescue.");
      for(let i=0;i<200&&h.party;i++) api.updateHospital(.1);
      check(!h.party&&!survivor.rescue&&h.patients+h.saved+h.lost===6,"The survivor or patient accounting was lost.");
    });
    test("A carrier lost at the end of the final wave is included in the report", () => {
      api.load("rorke"); const s=api.state, h=s.hospital;
      s.wave=20; api.startWave(); api.rescuePatients(); const p=h.party;
      for(let i=0;i<200&&!p.carrying;i++) api.updateHospital(.1);
      p.men[0].hp=0; api.clearWave();
      const saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1);
      check(s.phase==="victory"&&h.lost===1&&!p.carrying&&saved.detail[0].end.hospital.lost===1,"Final results missed the casualty or carried patient.");
    });
    test("Torchbearers can be stopped; landed fire costs patients and can be extinguished", () => {
      api.load("rorke"); const s=api.state, h=s.hospital, mission=win.HometreeRorke;
      api.startWave(); s.enemies=[]; api.addEnemy(1,"infantry",0,false,840,lanes[0]);
      const e=s.enemies[0]; e.firebrand=true;
      api.updateEnemies(.5); check(e.brandWindup>0&&!h.embers.length,"The torch was not telegraphed.");
      e.hp=0; api.updateEnemies(2);
      check(!h.embers.length&&!h.burning,"A dead torchbearer still threw a torch.");
      api.addEnemy(2,"infantry",0,false,840,lanes[0]); const live=s.enemies[0]; live.firebrand=true;
      api.updateEnemies(1.6); check(live.brandThrown&&h.embers.length===1,"A living torchbearer did not throw.");
      api.togglePause(); const remaining=h.embers[0].time; api.update(2); api.extinguishHospital();
      check(h.embers[0].time===remaining&&!h.burning,"Pause did not freeze the hospital.");
      api.togglePause(); api.updateHospital(2);
      check(h.burning&&h.patients===6,"The landed torch did not ignite the hospital.");
      api.updateHospital(mission.FIRE_INTERVAL);
      check(h.patients===5&&h.lost===1,"The burning hospital did not lose one patient.");
      s.gold=mission.EXTINGUISH_COST-1; api.extinguishHospital();
      check(h.burning&&s.gold===mission.EXTINGUISH_COST-1,"The fire was extinguished without funds.");
      s.gold=mission.EXTINGUISH_COST; api.extinguishHospital();
      check(!h.burning&&s.gold===0&&h.fireClock===mission.FIRE_INTERVAL,"Extinguishing did not charge and reset the fire.");
    });
    test("The last airborne torch lands before the wave can clear", () => {
      api.load("rorke"); const s=api.state;
      api.startWave(); s.spawned=s.quota; s.enemies=[]; s.counter=[];
      s.hospital.embers.push({from:{x:800,y:300},time:.2,flight:2});
      api.update(.1); check(s.phase==="battle"&&!s.hospital.burning,"The wave cleared before the torch landed.");
      api.update(.1); check(s.hospital.burning,"The last torch disappeared without igniting.");
      api.update(.1); check(s.phase==="prep","A resolved torch prevented the wave from clearing.");
    });
    test("Rorke roster, report and hospital are isolated from other scenarios", () => {
      api.load("rorke"); const s=api.state, scenario=api.scenarios.find(c=>c.id==="rorke");
      check(s.works.every(level=>level===1)&&s.cover.every(hp=>hp>0),"The mission did not start behind its prepared mealie-bag barricades.");
      for(const wave of [1,5,10,15,20]) {
        const plan=win.HometreeAttacks.plan(wave,null,scenario);
        check(plan.roster.some(e=>e.firebrand&&e.type==="infantry"),`Wave ${wave} has no torchbearer.`);
        check(plan.roster.some(e=>e.type==="armored"),`Wave ${wave} has no veteran warriors.`);
      }
      api.startWave(); s.enemies=[]; api.addEnemy(1,"infantry",0,false,1000,lanes[0]);
      const e=s.enemies[0]; e.firebrand=true; api.damageEnemy(e,10,"bullet",1,"Riflemen"); api.clearWave();
      const saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1);
      check(saved.balance.hospital.patients===6&&saved.balance.missionDefense.wallRanks===2&&saved.balance.missionDefense.frontGatlingPositions===1&&saved.detail[0].hospital.patients===6&&saved.summary.enemyClasses.firebrand.damageTaken>0,"Hospital, defensive layout or torchbearer damage were missing from the report.");
      api.load("morhange");
      check(!api.state.hospital&&win.document.getElementById("hospital-panel").classList.contains("hidden"),"Hospital controls leaked into another scenario.");
      check(!win.HometreeAttacks.plan(5,null,api.scenarios.find(c=>c.id==="morhange")).roster.some(e=>e.firebrand),"Torchbearers leaked into another battle.");
    });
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
    test("Liège machine guns keep firing until destroyed, without changing other battles", () => {
      for (const id of ["liege","mons"]) {
        api.load(id); const s=api.state, spec=api.enemyPark().mg, role=api.PIECES.mg;
        const e={x:1500,y:lanes[1],lane:1,hp:100,maxHp:100,type:"gun",kind:"mg",spec,
          stop:1500,opened:true,supply:role.supply,reload:0,aimed:0,since:0,seed:1,speed:role.speed,armor:1,volleyHits:new Set()};
        s.enemies=[e];
        for (let i=0;i<600&&e.hp>0;i++) api.updateGun(e,.1);
        if (id==="liege") {
          check(e.hp>0&&!e.gone&&e.x===1500&&e.supply===role.supply&&s.projectiles.length>100,"Liège's machine gun retired or stopped firing.");
          s.projectiles=[]; s.aim={x:e.x,y:e.y-20,active:true};
          for (const cupola of s.cupolas) cupola.reload=0;
          s.phase="battle"; api.fireCupolas(.1);
          for (let i=0;i<60;i++) api.updateProjectiles(.05);
          check(e.hp<=0,"The cupolas could not destroy a persistent machine gun.");
        } else check(e.gone&&e.hp===0,"A machine gun in another scenario stopped retiring.");
      }
    });
    test("Liège field guns fire stronger high-explosive shells at their targets", () => {
      api.load("liege"); const s=api.state; s.wave=1; s.plan.modifier=null; api.startWave();
      const victim=s.soldiers[0], pos=api.positionOf(victim);
      victim.hp=victim.maxHp=1000; s.soldiers=[victim]; s.enemies=[]; s.projectiles=[];
      const spec=api.enemyPark().field, gun={x:1300,y:pos.y,lane:victim.lane,kind:"field",
        spec:{...spec,scatter:0},target:pos};
      check(spec.mechanic==="shell"&&spec.damage>60,"Liège did not receive stronger high-explosive ammunition.");
      api.fireGun(gun);
      check(s.projectiles.length===1&&s.projectiles[0].kind==="field"&&s.projectiles[0].damage===120,"The field gun did not launch its stronger explosive shell.");
      for(let i=0;i<40;i++) api.updateProjectiles(.05);
      check(victim.hp<925,"The high-explosive shell did not damage its target.");
      api.load("mons");
      check(api.enemyPark().field.mechanic==="shrapnel"&&api.enemyPark().field.damage===60,"Liège's ammunition changed Mons.");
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
    test("Foch rides behind the obstacles sending armored men forward every second", () => {
      const s=api.state; s.wave=20;
      api.addEnemy(1,"champion",1,true,1000,lanes[1]);
      const e=s.enemies[0];
      check(e.hp===24000,"Foch's HP changed.");
      api.damageEnemy(e,100);
      check(e.hp===23935,"Foch's existing protection changed.");
      e.muster=0; api.updateEnemies(.01);
      const brigade=s.enemies.filter(o=>o!==e);
      check(e.x===1000&&brigade.length>=2&&brigade.length<=3,"Foch did not hold his post and send a brigade at once.");
      check(brigade.every(o=>o.x>e.x+40&&o.brigade&&o.storm),"Brigade did not spawn behind him and charge.");
      const man=brigade.find(o=>o.type==="armored"), hp=man.hp; api.damageEnemy(man,100);
      check(hp>130&&Math.abs(hp-man.hp-60)<.001,"Brigade infantry lost their armored HP or 40% protection.");
      const gold=s.gold; api.damageEnemy(man,100000);
      check(s.gold-gold<=2,"Brigade men paid a full bounty.");
      api.bossSpecial(e,100); api.draw();
      check(!s.counter.length,"Foch still launched an artillery special.");
    });
    test("Foch paces up and down and keeps calling men every second until killed", () => {
      const s=api.state; s.wave=20; api.startWave(); s.enemies=[];
      api.addEnemy(1,"champion",0,true,1000,lanes[0]); const e=s.enemies[0]; e.muster=0;
      let low=Infinity, high=-Infinity; const calls=[];
      for(let i=0;i<1500;i++) {
        s.enemies=[e]; const before=e.calls||0;
        api.updateEnemies(.01);
        low=Math.min(low,e.y-(e.drop||0)); high=Math.max(high,e.y-(e.drop||0));
        if(e.calls>before)calls.push((i+1)*.01);
      }
      check(e.x===1000&&low<=lanes[0]+1&&high>=lanes[2]-1,"Foch did not ride across all three lanes.");
      check((calls.length===15||calls.length===16)&&calls[0]<=.02&&calls.every((t,i)=>i<2||Math.abs(t-calls[i-1]-1)<.02),`Foch did not call a brigade every second: ${calls.length} ${calls.slice(0,4)}`);
      api.damageEnemy(e,100000); s.enemies=[e]; const summoned=s.summoned;
      for(let i=0;i<50;i++)api.updateEnemies(.1);
      check(s.summoned===summoned,"Foch kept summoning after he died.");
      api.clearWave();
      const report=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1);
      check(report.balance.finalBoss.commandPost===1000&&report.balance.finalBoss.brigadeInterval===1&&report.balance.finalBoss.brigadeArmor===.6,"Report omitted Foch's post or brigade tuning.");
    });
    test("Both full middle-company ranks can fire at Foch and hit him at his post", () => {
      const s=api.state; s.wave=20; s.plan.modifier=null; api.startWave(); s.enemies=[];
      s.soldiers=s.soldiers.filter(d=>d.lane===1);
      while(s.soldiers.length<16)api.enlist(1);
      s.spawned=0; s.plan.roster=[{type:"champion",lane:1,mounted:true}]; s.quota=1;
      api.spawnEnemy(); const e=s.enemies[0];
      check(e.x===1000&&e.muster===0&&e.appear>0,"Foch entered out of range or delayed his first brigade.");
      e.muster=100; api.updateEnemies(.01);
      const company=[...s.soldiers];
      for(const man of company) {
        s.soldiers=[man]; s.projectiles=[]; man.reload=0; e.hp=e.maxHp;
        api.updateSoldiers(.01);
        check(s.projectiles.some(p=>p.source==="Riflemen"),`Rank ${man.row}, file ${man.file} cannot target Foch.`);
        for(let i=0;i<25;i++)api.updateProjectiles(.05);
        check(e.hp<e.maxHp,`Rank ${man.row}, file ${man.file} cannot hit Foch.`);
      }
      s.soldiers=company;
      const near=s.soldiers.find(d=>d.file%3===0), pos=api.positionOf(near);
      api.addEnemy(2,"infantry",1,false,pos.x+200,pos.y);
      s.soldiers=[near]; s.projectiles=[]; near.reload=0;
      api.updateSoldiers(.01);
      check(Math.abs(s.projectiles[0].vy/s.projectiles[0].vx-(e.y-21*win.HometreeGround.figure-(pos.y-(near.row?37:24)*win.HometreeGround.figure))/(e.x-pos.x-12))<.02,"Marked riflemen ignored Foch behind his brigade.");
      s.soldiers=company;
    });
    test("Foch's clock does not disable other commanders' crowd safeguard", () => {
      api.load("miyako"); const other=api.state; api.addEnemy(1,"boss",1,false,1000,lanes[1]);
      const commander=other.enemies[0]; commander.muster=0;
      other.enemies=Array.from({length:221},()=>({hp:100}));
      api.summon(commander,1);
      check(!commander.calls&&!commander.summon,"Commanders summon through crowds.");
    });
    test("Bosses and commanders clutch their chest, with mounted leaders falling separately from their horses", () => {
      const canvas=win.document.createElement("canvas"); canvas.width=400; canvas.height=500;
      const ctx=canvas.getContext("2d");
      for(const scenario of api.scenarios)for(const type of ["boss","champion"]) {
        api.load(scenario.id); const s=api.state, mounted=type==="champion"&&scenario.champion.mounted;
        api.addEnemy(1,type,1,mounted,1000,lanes[1]); const e=s.enemies[0];
        api.damageEnemy(e,1000000,"blast");
        const body=s.fx.bodies.find(b=>b.act==="chest");
        check(body&&body.unarmed&&!body.fell&&s.defeated===1,`${scenario.id} ${type} lacks its dramatic chest-clutch death.`);
        check(!s.fx.bodies.some(b=>b.piece||b.sever||b.part==="horsepiece"),"Dramatic death unexpectedly dismembered the leader or horse.");
        const count=s.fx.bodies.length; api.damageEnemy(e,1000000);
        check(s.fx.bodies.length===count&&s.defeated===1,"Dramatic death duplicated the kill or dropped equipment.");
        win.soldierDraws.length=0; api.paintBody(ctx,body,200,450);
        check(win.soldierDraws.some(d=>d.grasp==="chest"&&d.unarmed),"The chest-clutch pose did not reach the renderer.");
        const age=body.age; api.togglePause(); api.update(.5);
        check(body.age===age,"Dramatic death advanced while paused."); api.togglePause();
        for(let i=0;i<13;i++)win.HometreeReactions.update(s.fx,.1);
        check(body.fell&&body.airborne,"Leader never collapsed after clutching his chest.");
        if(mounted) {
          check(body.part==="rider"&&s.fx.bodies.some(b=>b.part==="horse"&&b.fall==="rear"),"Mounted leader fell with the entire horse instead of out of the saddle.");
          win.soldierDraws.length=0; api.paintBody(ctx,body,200,450);
          check(win.soldierDraws.some(d=>d.part==="rider"&&d.grasp==="chest"),"Falling rider lost his chest-clutch pose.");
        }
      }
    });
    test("Every scenario's commanders and final bosses retain HP and resolve signature attacks", () => {
      const hp={gettysburg:8500,bighorn:8500,rorke:8000,pleven:9500,khartoum:9500,
        paardenberg:9500,portarthur:9500,elherri:9500,mons:10000,liege:2000,
        tsingtao:10000,tannenberg:10000,morhange:24000};
      for (const scenario of api.scenarios) for (const type of ["boss","champion"]) {
        api.load(scenario.id); const s=api.state;
        s.sound=false; s.phase="battle"; s.wave=type==="boss"?5:20; s.plan.modifier=null;
        const victim=s.soldiers[0], pos=api.positionOf(victim);
        victim.hp=victim.maxHp=10000; s.soldiers=[victim];
        api.addEnemy(1,type,0,false,pos.x+60*win.HometreeGround.figure-4,pos.y);
        const e=s.enemies[0], label=`${scenario.id} ${type}`;
        check(e.hp===(type==="boss"?2250:hp[scenario.id]||9000),`${label} gained HP.`);
        const special=type==="boss"?scenario.commanderSpecial:scenario.champion.special;
        if (!special) {
          check(scenario.id==="morhange"&&scenario.champion.reinforcements||scenario.id==="miyako"&&(type==="boss"?scenario.commanderCleave:scenario.champion.cleave)||scenario.id==="liege"&&(type==="boss"||scenario.champion.reinforcements),"Boss lost its attack without a replacement.");
          s.gold=1000; api.deployHero(); check(s.hero.hp===180,`${scenario.id} hero HP changed.`);
          continue;
        }
        if (special.kind==="charge") api.addEnemy(2,"infantry",0,false,e.x+30,e.y);
        api.bossSpecial(e,special.first);
        check(s.counter.length>0,`${label} did not telegraph its attack.`);
        api.draw();
        if (special.kind==="barrage") for (const shot of s.counter) shot.to={x:pos.x,y:pos.y};
        api.updateCounter(4);
        if (special.kind==="volley") {
          check(s.projectiles.some(p=>p.source===special.name),`${label} fired no signature bullets.`);
          for (let i=0;i<20;i++) api.updateProjectiles(.05);
        } else if (special.kind==="charge") {
          check(e.fury>0&&s.enemies[1].fury>0,`${label} did not rally its nearby troops.`);
          e.attack=0; api.updateEnemies(.01);
        }
        check(victim.hp<10000,`${label} signature attack caused no damage.`);
        api.bossSpecial(e,.1);
        check(!s.counter.length,`${label} ignored its cooldown.`);
        s.gold=1000; api.deployHero();
        check(s.hero.hp===180&&s.hero.maxHp===180,`${scenario.id} hero HP changed.`);
      }
    });
    test("Commanders and final bosses hit much harder without signature attacks", () => {
      for (const type of ["boss","champion"]) {
        api.load("gettysburg"); const s=api.state;
        s.wave=type==="boss"?5:20;
        const victim=s.soldiers[0], pos=api.positionOf(victim);
        victim.hp=victim.maxHp=1000; s.soldiers=[victim];
        api.addEnemy(1,type,0,false,pos.x+60*win.HometreeGround.figure-4,pos.y);
        const e=s.enemies[0]; e.attack=0; e.specialWait=999;
        api.updateEnemies(.01);
        check(1000-victim.hp>(type==="boss"?70:130)&&e.attack<=.85,`${type} did not gain the required damage and faster attacks.`);
      }
    });
    test("Boss blades batter the fort harder only after the last defender falls", () => {
      for (const type of ["boss","champion"]) {
        api.load("gettysburg"); const s=api.state;
        s.wave=type==="boss"?5:20; s.officer=s.hero=null; s.band.men=[]; s.guard=[];
        api.addEnemy(1,type,0,false,0,lanes[0]); const e=s.enemies[0];
        e.attack=0; e.specialWait=999; api.updateEnemies(.01);
        check(s.health===100,"Boss damaged the fort while defenders still stood.");
        s.soldiers=[]; e.x=0; e.attack=0; api.updateEnemies(.01);
        check(100-s.health>(type==="boss"?10:12),`${type} siege damage did not improve.`);
      }
    });
    test("Non-artillery windups cancel when the commander dies; off-field bosses cannot cast", () => {
      api.load("hometree"); const s=api.state;
      api.addEnemy(1,"boss",0,false,1200,lanes[0]); const e=s.enemies[0];
      api.bossSpecial(e,6); check(s.counter.length>0,"Commander did not start his volley.");
      e.hp=0; api.updateCounter(2);
      check(!s.projectiles.length&&!s.counter.length,"Dead commander completed his volley.");
      api.addEnemy(2,"champion",0,false,1900,lanes[0]); const general=s.enemies[1];
      api.bossSpecial(general,10); check(!s.counter.length,"Off-field boss launched an attack.");
      general.x=1200; general.boarding=true;
      api.bossSpecial(general,10); check(!s.counter.length,"Boss attacked before reaching the deck.");
    });
    test("Sword sweeps wait for close range and leave distant lanes untouched", () => {
      api.load("alamo"); const s=api.state, victim=s.soldiers[0], distant=s.soldiers.find(d=>d.lane===2);
      const pos=api.positionOf(victim);
      victim.hp=victim.maxHp=1000; distant.hp=distant.maxHp=1000; s.soldiers=[victim,distant];
      api.addEnemy(1,"boss",0,false,1600,pos.y); const e=s.enemies[0];
      api.bossSpecial(e,6); check(!s.counter.length,"Swordsman attacked from across the deck.");
      e.x=pos.x+40; api.bossSpecial(e,.01);
      check(s.counter.length===1,"Swordsman did not attack when defenders came into reach.");
      api.updateCounter(2);
      check(victim.hp<1000&&distant.hp===1000,"Sword sweep damaged a distant lane or missed nearby defenders.");
    });
    test("Both Miyako commanders kill at most two soldiers per sword swing and launch their bodies", () => {
      for(const type of ["boss","champion"]) {
        api.load("miyako"); const s=api.state; s.wave=type==="boss"?5:20; api.startWave(); s.enemies=[];
        s.soldiers=s.soldiers.slice(0,3);
        s.soldiers.forEach((d,i)=>Object.assign(d,{lane:1,file:5+i,row:0,arrival:null,hp:100,maxHp:100,reload:999,melee:999}));
        s.plan.roster=[]; s.quota=s.spawned=0; s.works=[2,2,2]; s.cover=[1500,1500,1500];
        const points=s.soldiers.map(d=>api.positionOf(d));
        api.addEnemy(1,type,1,false,Math.max(...points.map(p=>p.x))+60*win.HometreeGround.figure-4,points[1].y);
        const e=s.enemies[0]; e.attack=0; e.muster=999;
        check(e.hp===(type==="boss"?2250:9000),"Miyako leader gained HP.");
        api.updateEnemies(.01);
        const bodies=s.fx.bodies.filter(b=>b.cause==="cleave"&&b.part!=="item");
        check(s.soldiers.length===1&&s.soldiers[0].hp===100&&bodies.length===2,"Sword swing did not kill exactly two nearby soldiers.");
        check(bodies.every(b=>b.airborne&&b.vz>=430&&Math.abs(b.spin)>0),"Sword victims were not launched into the air.");
        api.update(.1); check(bodies.every(b=>b.z>20),"Sword victims did not rise above the deck.");
        e.muster=0; e.summon=0; for(let i=0;i<14;i++)api.summon(e,.1);
        api.bossSpecial(e,100);
        check(e.calls===1&&s.enemies.length>1&&!s.counter.length,"Miyako leader kept its old special instead of spawning soldiers.");
        api.clearWave();
        const report=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1), name=type==="boss"?"commander":"finalBoss";
        check(report.detail[0].enemyClasses[name].damage===200&&report.detail[0].enemyClasses[name].kills===2,"Lethal sword damage or kills were not reported by class.");
      }
    });
    test("Miyako brings the requested commanders together across the boarding lanes", () => {
      const scenario=api.scenarios.find(s=>s.id==="miyako");
      for (const [wave,count] of [[5,1],[10,2],[15,3],[20,2]]) for (let attempt=0;attempt<12;attempt++) {
        const plan=win.HometreeAttacks.plan(wave,null,scenario), commanders=plan.roster.filter(e=>e.type==="boss");
        const leaders=plan.roster.filter(e=>e.type==="boss"||e.type==="champion");
        check(commanders.length===count&&leaders.length===count+(wave===20?1:0),`Wave ${wave} brought the wrong leaders.`);
        check(new Set(leaders.map(e=>e.surge)).size===1,`Wave ${wave} split its leaders between surges.`);
        check(new Set(leaders.map(e=>e.lane)).size===leaders.length,`Wave ${wave} stacked leaders in the same lane.`);
        check(leaders.every(e=>!e.mounted&&!e.light&&!e.swords),"A Miyako leader inherited assault equipment or armor.");
      }
      const other=api.scenarios.find(s=>s.id==="mons");
      for(const wave of [5,10,15,20]) {
        const roster=win.HometreeAttacks.plan(wave,null,other).roster;
        check(roster.filter(e=>e.type==="boss").length===(wave===20?0:1),"Miyako's commanders changed another scenario.");
      }
    });
    test("Miyako eases only the final boarding assault without removing its leaders", () => {
      const original=api.scenarios.find(s=>s.id==="miyako"), random=win.Math.random;
      const scenario={...original,deck:["grenadier"],light:null,foredeckSnipers:null};
      const standard={...scenario,finalAssault:null};
      try {
        win.Math.random=()=>.2;
        const early=win.HometreeAttacks.plan(19,null,scenario), normalEarly=win.HometreeAttacks.plan(19,null,standard);
        const finale=win.HometreeAttacks.plan(20,null,scenario), normalFinale=win.HometreeAttacks.plan(20,null,standard);
        check(early.roster.length===normalEarly.roster.length&&early.gap===normalEarly.gap
          &&early.roster.filter(e=>e.type==="armored").length===normalEarly.roster.filter(e=>e.type==="armored").length,
          "Miyako's finale tuning changed an earlier wave.");
        check(finale.roster.length===Math.round(normalFinale.roster.length*.8)&&finale.gap===normalFinale.gap+3,
          "The final assault did not reduce the planned boarders or space its surges.");
        check(!finale.roster.some(e=>e.type==="armored")&&normalFinale.roster.some(e=>e.type==="armored"),
          "The final assault did not reduce armored boarders.");
        win.Math.random=()=>.11;
        check(win.HometreeAttacks.plan(20,null,scenario).roster.some(e=>e.type==="armored"),
          "The final assault eliminated armored boarders instead of reducing their chance.");
        check(finale.roster.filter(e=>e.type==="boss").length===2&&finale.roster.filter(e=>e.type==="champion").length===1,
          "The final assault lost its commanders or Hijikata.");
      } finally { win.Math.random=random; }
    });
    test("Ezo foredeck marksmen fire and can be shot without leaving the raised deck", () => {
      const scenario=api.scenarios.find(s=>s.id==="miyako"), ship=win.HometreeShip, random=win.Math.random;
      try {
        for(const [wave,count] of [[5,0],[7,1],[10,1],[12,2],[17,3],[20,3]]) {
          const roster=win.HometreeAttacks.plan(wave,null,scenario).roster;
          check(roster.filter(e=>e.type==="sniper").length===count,`Wave ${wave} brought the wrong number of foredeck marksmen.`);
          check(roster.filter(e=>e.type==="sniper").every(e=>!e.swords&&!e.light&&!e.mounted),"A foredeck marksman inherited assault equipment.");
        }
        api.load("miyako"); const s=api.state; s.wave=7; api.startWave();
        s.enemies=[]; s.projectiles=[]; s.soldiers=[s.soldiers[0]]; s.officer=null;
        s.plan.roster=[{type:"sniper",lane:1,mounted:false}]; s.spawned=0; s.quota=1;
        api.spawnEnemy(); const e=s.enemies[0], victim=s.soldiers[0];
        check(e.foredeck&&!e.boarding&&!e.z&&e.crew==="ezo_rifles"&&e.y>=ship.DECK-ship.HEIGHT&&e.y<=668-ship.HEIGHT,"Marksman did not spawn on the raised deck in Ezo rifle uniform.");
        e.x=e.spot; e.aim=0; win.Math.random=()=>0;
        api.updateEnemies(.01);
        check(e.x>=ship.RAIL+55&&e.rounds===23&&s.projectiles.some(p=>p.source==="Snipers"&&p.kill),"Foredeck marksman failed to fire from the raised deck.");
        for(let i=0;i<100&&victim.hp>0;i++)api.updateProjectiles(.02);
        check(victim.hp<=0,"Aimed foredeck sniper shot could not hit its defender.");
        s.projectiles=[]; e.hp=e.maxHp=10000; e.volleyHits.clear(); win.Math.random=()=>.5;
        const gun=s.branches[0]; gun.weapon=0; gun.reload=0;
        s.aim={x:e.x,y:e.y-20*win.HometreeGround.figure,active:true}; api.shoot(gun);
        for(let i=0;i<100&&e.hp===e.maxHp;i++)api.updateProjectiles(.02);
        check(e.hp<e.maxHp,"The player's Gatling could not hit a foredeck marksman.");
        e.rounds=0; e.aim=0;
        for(let i=0;i<100&&!e.gone;i++)api.updateEnemies(.1);
        check(e.gone,"An out-of-ammunition foredeck marksman prevented the wave from ending.");
        api.clearWave();
        const saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1);
        check(saved.detail[0].enemyClasses.sniper.kills===1&&saved.detail[0].enemyClasses.sniper.damageTaken>0,"Foredeck marksman damage was not attributed in the report.");
        check(saved.balance.commandersPerWave["15"]===3&&saved.balance.foredeckSnipers.waves.join()==="7,12,17"&&saved.balance.foredeckSnipers.rounds===24,"Miyako leader or marksman settings were omitted from the report.");
      } finally { win.Math.random=random; }
    });
    test("Miyako restricts the forward guns and limits each company to ten", () => {
      api.load("miyako"); const s=api.state; s.wave=10; s.gold=10000; s.branches.forEach(b=>b.weapon=null);
      for (let i=0;i<5;i++) for (let choice=0;choice<3;choice++) {
        const valid=i<2?choice===0:choice!==0, before=s.branches[i].weapon, gold=s.gold;
        check(api.fits(i,choice)===valid,"A Miyako position offered the wrong weapon.");
        api.build(i,choice);
        if (valid) check(s.branches[i].weapon===choice&&s.gold<gold,"A valid Miyako gun could not be bought.");
        else check(s.branches[i].weapon===before&&s.gold===gold,"An invalid Miyako gun was installed or charged.");
      }
      api.openPopup({kind:"branch",index:0}); const front=api.popupContent().join(" ");
      api.openPopup({kind:"branch",index:2}); const rear=api.popupContent().join(" ");
      check(front.includes("GATLING POSITION")&&front.includes("Gatling gun")&&!front.includes("Armstrong 12-pounder"),"The front purchase menu offers the wrong guns.");
      check(rear.includes("STERN ARTILLERY")&&!rear.includes("Gatling gun")&&rear.includes("Armstrong 12-pounder")&&rear.includes("Armstrong 300-pounder"),"The stern purchase menu offers the wrong guns.");
      for (let lane=0;lane<3;lane++) {
        api.recruit(lane);
        const men=s.soldiers.filter(d=>d.lane===lane);
        check(men.length===10&&new Set(men.map(d=>`${d.row}:${d.file}`)).size===10,"Miyako's ten-man company has missing or overlapping slots.");
        for(const row of [0,1]) {
          const positions=men.filter(d=>d.row===row).map(d=>api.positionOf({...d,arrival:null}).y).sort((a,b)=>a-b);
          const frontage=lanes[1]-lanes[0]-64;
          check(positions.length===5&&positions[4]-positions[0]>=frontage-.01,"Miyako's rank does not use its full deck frontage.");
          check(positions.slice(1).every((y,i)=>y-positions[i]>=frontage*2/11-.01),"Miyako's riflemen are still crowded together.");
        }
        for(const front of men.filter(d=>d.row===0)) {
          const rear=men.find(d=>d.row===1&&d.file===front.file);
          const a=api.positionOf({...front,arrival:null}), b=api.positionOf({...rear,arrival:null});
          check(a.x-b.x>=38,"Miyako's front and rear ranks overlap.");
        }
      }
      api.startWave(); api.clearWave();
      const saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1);
      check(saved.balance.companyCap===10&&saved.balance.commanderReload===2.2&&saved.balance.finalBoss.meleeReload===2.2
        &&saved.balance.finalAssault.strength===.8&&saved.balance.finalAssault.armoredChance===.12&&saved.balance.finalAssault.extraSurgeDelay===3,
        "Miyako's revised company, finale or leader settings are missing from the report.");
      api.load("hometree"); api.state.gold=10000; api.recruit(0);
      check(api.state.soldiers.filter(d=>d.lane===0).length===16&&api.fits(0,0)&&api.fits(0,1),"Miyako's restrictions changed another scenario.");
    });
    test("Miyako's leaders pause between lethal sword swings", () => {
      for (const type of ["boss","champion"]) {
        api.load("miyako"); const s=api.state, victim=s.soldiers[0], pos=api.positionOf(victim);
        s.soldiers=[victim]; victim.hp=victim.maxHp=10000; victim.reload=999;
        api.addEnemy(1,type,victim.lane,false,pos.x+60*win.HometreeGround.figure-4,pos.y);
        const e=s.enemies[0]; e.attack=0; e.muster=999;
        api.updateEnemies(.01); const after=victim.hp;
        check(after<10000&&Math.abs(e.attack-2.2)<.001,"Leader did not begin the slower attack cooldown.");
        api.updateEnemies(1); check(victim.hp===after,"Leader struck again before the cooldown.");
        api.updateEnemies(1.3); check(victim.hp<after,"Leader failed to strike after the cooldown.");
      }
    });
    test("Miyako's stronger Armstrong guns load from the breech", () => {
      const scenario=api.scenarios.find(s=>s.id==="miyako"), [gatling,light,heavy]=scenario.arms;
      check(light.art==="armstrong"&&light.damage>=90&&light.reload<=2.6,"The 12-pounder did not receive its faster, harder-hitting load.");
      check(heavy.damage>=190&&heavy.reload<=3.2&&heavy.splash>=80,"The heavy Armstrong did not retain a powerful explosive shell.");
      check(light.damage/light.reload>58/3.2*1.8&&gatling.damage===13,"The Armstrong improvement or Gatling isolation is incorrect.");
      const art=win.HometreeArtillery, uniform=win.HometreeUniforms, original=uniform.drawCrewman;
      let crew=0;
      const pose=(type,progress)=>{
        const c=win.document.createElement("canvas"); c.width=240; c.height=160;
        art.draw(c.getContext("2d"),type,{x:115,y:120,angle:0,since:2,period:3,progress,time:0,army:"japan69"});
        return c.toDataURL();
      };
      try {
        uniform.drawCrewman=(...args)=>{crew++; return original(...args);};
        const loading=pose("armstrong",.45); check(crew===1,"The Armstrong still has a muzzle-loading rammer.");
        check(loading!==pose("armstrong",.95),"The 12-pounder's breech does not animate.");
        check(pose("armstrongNaval",.45)!==pose("armstrongNaval",.95),"The heavy Armstrong's breech does not animate.");
        art.wreck(win.document.createElement("canvas").getContext("2d"),"armstrong");
      } finally { uniform.drawCrewman=original; }
    });
    test("The Armstrong canister beats a Gatling against massed boarders", () => {
      const random=win.Math.random;
      try {
        const damage=choice=>{
          let seed=123; win.Math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
          api.load("miyako"); const s=api.state; s.wave=10; api.startWave(); s.enemies=[]; s.projectiles=[];
          const b=s.branches[choice===0?0:3]; b.weapon=choice; b.reload=0;
          s.aim={x:1050,y:400,active:true};
          for(let i=0;i<36;i++) {
            api.addEnemy(i,"infantry",1,false,1020+Math.floor(i/9)*24,336+(i%9)*16);
            Object.assign(s.enemies.at(-1),{hp:100000,maxHp:100000,armor:1});
          }
          for(let t=0;t<480;t++) {
            b.reload-=.025; if(b.reload<=0) api.shoot(b);
            api.updateProjectiles(.025);
          }
          return s.enemies.reduce((total,e)=>total+100000-e.hp,0);
        };
        const gatling=damage(0), armstrong=damage(1);
        check(armstrong>gatling*1.2,`Canister did not outperform the Gatling against massed boarders: ${armstrong} vs ${gatling}.`);
      } finally { win.Math.random=random; }
    });
    test("Assault plans preserve swordsmen but do not give their armor to leaders", () => {
      const scenario=api.scenarios.find(s=>s.id==="miyako");
      for(const wave of [10,20]) {
        const plan=win.HometreeAttacks.plan(wave,null,{...scenario,deck:["shogitai"]});
        const leaders=plan.roster.filter(e=>e.type==="boss"||e.type==="champion");
        check(leaders.length&&leaders.every(e=>!e.light&&!e.swords),"Assault commander inherited infantry traits.");
        check(plan.roster.filter(e=>!leaders.includes(e)&&e.type!=="sniper").every(e=>e.swords&&!e.light),"Removing leader armor also removed the swordsmen's assault traits.");
      }
    });
    test("Assault flags cannot disguise leaders or multiply their effective HP", () => {
      for(const id of ["miyako","morhange"])for(const type of ["boss","champion"])for(const traits of [
        {light:true,swords:false},{light:false,swords:true},{light:true,swords:true}
      ]) {
        api.load(id); const s=api.state, scenario=api.scenarios.find(d=>d.id===id); s.wave=type==="boss"?10:20;
        s.plan.roster=[{type,lane:1,mounted:false,...traits}]; s.spawned=0; api.spawnEnemy();
        const e=s.enemies[0], hp=e.hp, armor=type==="boss"?1:(scenario.champion.armor??.9);
        api.damageEnemy(e,100);
        check(!e.light&&e.crew!=="shogitai"&&Math.abs(hp-e.hp-100*armor)<.001,`${id} ${type} inherited assault armor or equipment.`);
        if(id==="miyako"&&type==="boss") {
          check(hp===3000&&e.crew==="ezo_officer","Koga's HP or officer uniform changed.");
          for(let i=1;i<29;i++)api.damageEnemy(e,100);
          check(e.hp===100,"Commander died before taking his full HP in damage.");
          api.damageEnemy(e,100); check(e.hp<=0,"Commander still needs more than 3000 raw damage to kill.");
        }
      }
    });
    test("Skirmishers in every scenario and Miyako Shogitai survive stronger incoming fire", () => {
      for(const id of ["mons","morhange","miyako"]) {
        api.load(id); const s=api.state; s.wave=3;
        s.plan.roster=[{type:"infantry",lane:1,mounted:false,light:true,swords:false}]; s.spawned=0;
        api.spawnEnemy(); const e=s.enemies[0], hp=e.hp;
        api.damageEnemy(e,100);
        check(e.hp>0&&Math.abs(hp-e.hp-60)<.001,`${id} skirmisher did not survive its strengthened armor.`);
        const victim=s.soldiers.find(d=>d.lane===1), pos=api.positionOf(victim);
        Object.assign(e,{boarding:false,z:0,x:pos.x+250,y:pos.y,range:300,aim:0,halts:true});
        check(api.openFire(e,.01,line())&&s.projectiles.length>0,`${id} surviving skirmisher did not get a shot off.`);
      }
      api.load("miyako"); const s=api.state; s.wave=3;
      s.plan.roster=[{type:"armored",lane:1,mounted:false,light:false,swords:true}]; s.spawned=0;
      api.spawnEnemy(); const e=s.enemies[0], hp=e.hp; api.damageEnemy(e,130);
      check(e.hp>0&&Math.abs(hp-e.hp-78)<.001,"Shogitai did not retain their tuned 40% protection.");
      Object.assign(e,{boarding:false,z:0,x:1000,y:lanes[1]}); const before=e.x; api.updateEnemies(.1);
      check(e.x<before,"Surviving Shogitai did not close on the defenders.");
    });
    test("Wave-ten Shogitai take seven base rifle hits rather than nine", () => {
      api.load("miyako"); const s=api.state; s.wave=10;
      s.plan.roster=[{type:"infantry",lane:1,mounted:false,swords:true}]; s.spawned=0; api.spawnEnemy();
      const e=s.enemies[0]; check(e.maxHp===95.25,"Shogitai balancing changed their HP.");
      for(let i=0;i<6;i++)api.damageEnemy(e,24);
      check(e.hp>0,"Shogitai lost too much assault protection.");
      api.damageEnemy(e,24); check(e.hp<=0,"Shogitai still require more than seven base rifle hits.");
    });
    test("Pausing freezes boss windups and assault rallies", () => {
      api.load("gettysburg"); const s=api.state;
      s.phase="battle"; s.wave=20; s.spawned=s.quota=0;
      const pos=api.positionOf(s.soldiers[0]);
      api.addEnemy(1,"champion",0,false,pos.x+60*win.HometreeGround.figure-4,pos.y);
      const e=s.enemies[0]; e.specialWait=.1; e.fury=3;
      api.togglePause(); api.update(3);
      check(e.specialWait===.1&&e.fury===3&&!s.counter.length,"Paused boss abilities advanced.");
      api.togglePause(); api.update(.1);
      check(s.counter.length>0&&e.fury<3,"Resumed boss abilities remained frozen.");
    });
    test("Miyako's boarding commander and the legacy topknot have solid heads", () => {
      api.load("miyako"); api.state.plan.roster=[{type:"boss",lane:0,mounted:false}]; api.state.spawned=0; api.spawnEnemy();
      check(api.armyOf(api.state.enemies[0])==="ezo_officer"&&api.enemyKind(api.state.enemies[0])==="infantry","Kōga did not replace the fictional sword master.");
      const canvas=win.document.createElement("canvas"); canvas.width=300; canvas.height=300;
      const ctx=canvas.getContext("2d"), uniforms=win.HometreeUniforms, size=uniforms.SCALE*3;
      for (const army of ["sword_master","ezo_officer"]) {
        ctx.clearRect(0,0,300,300);
        uniforms.drawSoldier(ctx,100,250,{army,kind:"infantry",scale:3,facing:1,moving:false,unarmed:true});
        const alpha=ctx.getImageData(Math.round(100+3*size),Math.round(250-37*size),1,1).data[3];
        check(alpha===255,`${army} has a transparent gap through his head.`);
      }
    });
    test("Sappers march through obstacles without dismantling them", () => {
      api.load("mons"); const s=api.state;
      s.works=[4,4,4]; s.soldiers=[]; s.officer=null; s.band.men=[];
      api.addEnemy(1,"sapper",1,false,835,lanes[1]); const e=s.enemies[0]; e.bombs=0;
      const before=e.x; api.updateEnemies(.1);
      check(e.x<before&&e.moving,"Sapper stopped to dismantle obstacles.");
      for (let i=0;i<250;i++) api.updateEnemies(.1);
      check(api.rowsIn(1)===2,"Sapper removed an obstacle row.");
      check(api.slowFrom({...e,type:"infantry"})===api.slowFrom(e),"Sapper still bypasses half the obstacle slowdown.");
    });
    test("Sappers throw grenades with exactly triple base personnel and works damage", () => {
      api.load("hometree"); const s=api.state, victim=s.soldiers[0], pos=api.positionOf(victim);
      victim.hp=victim.maxHp=1000; s.soldiers=[victim]; s.works[victim.lane]=2; s.cover[victim.lane]=1000;
      api.addEnemy(1,"sapper",victim.lane,false,pos.x+150,pos.y);
      const e=s.enemies[0]; e.range=260; e.aim=0;
      check(api.throwBombs(e,.01,line())&&s.grenades.length===1&&e.bombs===2,"Sapper did not join the grenade attack.");
      const grenade=s.grenades[0]; grenade.to={x:pos.x,y:pos.y};
      const oldWound=65*api.soft()*api.harm()*api.shelter(victim), oldWorks=45*api.soft();
      api.flyGrenade(grenade,3); api.flyGrenade(grenade,.31);
      check(Math.abs(1000-victim.hp-3*oldWound)<.001,"Grenade personnel damage is not exactly tripled.");
      check(Math.abs(1000-s.cover[victim.lane]-3*oldWorks)<.001,"Grenade works damage is not exactly tripled.");
    });
    test("Commanders, officers and cuirassiers keep the thin regular sword in their death equipment", () => {
      const s=api.state;
      api.addEnemy(1,"cavalry",0,true,1200,lanes[0]); api.damageEnemy(s.enemies[0],10000);
      const cavalry=s.fx.bodies.find(b=>b.part==="item"&&b.item==="sword");
      const before=s.fx.bodies.length;
      api.addEnemy(2,"boss",0,false,1200,lanes[0]); api.damageEnemy(s.enemies.at(-1),10000);
      const colonel=s.fx.bodies.slice(before).find(b=>b.part==="item"&&b.item==="sword");
      const after=s.fx.bodies.length;
      api.addEnemy(3,"officer",0,false,1200,lanes[0]); api.damageEnemy(s.enemies.at(-1),10000);
      const officer=s.fx.bodies.slice(after).find(b=>b.part==="item"&&b.item==="sword");
      check(cavalry&&colonel&&officer,"Fallen sword equipment is missing.");
      check([cavalry,colonel,officer].every(b=>b.weapon==="regularSword"),"A fallen unit lost its regular-sword identity.");
      const canvas=win.document.createElement("canvas"); canvas.width=200; canvas.height=100;
      const ctx=canvas.getContext("2d",{willReadFrequently:true});
      const span=(body,scale=1)=>{
        ctx.clearRect(0,0,200,100); ctx.save(); ctx.translate(80,50);
        api.paintBody(ctx,{...body,scale,z:0,rot:0},0,0); ctx.restore();
        const pixels=ctx.getImageData(0,0,200,100).data; let left=200,right=0;
        for(let y=0;y<100;y++)for(let x=0;x<200;x++)if(pixels[(y*200+x)*4+3]){left=Math.min(left,x);right=Math.max(right,x);}
        return right-left;
      };
      check(span(cavalry)===span(colonel)&&span(officer)===span(colonel)&&span(colonel)<=35,"Commander, officer or cuirassier dropped the broad sword design.");
      check(colonel.scale===1.45&&cavalry.scale===1&&officer.scale===1,"Dropped swords do not retain their owners' sizes.");
      check(Math.abs(span(colonel,colonel.scale)/span(cavalry,cavalry.scale)-1.45)<.08,"Commander sword is not a scaled version of the regular blade.");
    });
    test("Officers signal with a steel sword, without the white ball on its tip", () => {
      const canvas=win.document.createElement("canvas"); canvas.width=300; canvas.height=300;
      const ctx=canvas.getContext("2d",{willReadFrequently:true}), size=3*1.2, x=10.6, y=-46.2, angle=-1.14;
      for(const army of ["french14","jager14","german14"]) {
        ctx.clearRect(0,0,300,300);
        win.HometreeUniforms.drawSoldier(ctx,80,270,{army,kind:"officer",pose:"summon",scale:3,facing:1,moving:false});
        const metal=ctx.getImageData(Math.round(80+(x+Math.cos(angle)*12)*size),Math.round(270+(y+Math.sin(angle)*12)*size),1,1).data;
        const oldTip=ctx.getImageData(Math.round(80+23.6*size),Math.round(270-69.2*size),1,1).data;
        check(metal[3]===255&&metal[0]>180&&metal[2]>180,`${army} officer did not raise a steel blade.`);
        check(oldTip[3]===0,`${army} officer still has the white ball on a pole.`);
      }
    });
    test("Enemy class reports follow bullets, grenades, blades, artillery and fort damage", () => {
      const specs=api.enemyPark(); api.load("hometree");
      const s=api.state, victim=s.soldiers[0], pos=api.positionOf(victim), expected={};
      s.soldiers=[victim]; api.startWave(); s.officer=null;
      const random=win.Math.random; win.Math.random=()=>0;
      try {
        for(const name of ["infantry","lightInfantry","sniper","sapper","cavalry","officer","commander","finalBoss","fieldArtillery","machineGun","howitzer"]) {
          victim.hp=victim.maxHp=1000; s.enemies=[]; s.projectiles=[]; s.counter=[]; s.grenades=[];
          s.works[victim.lane]=0; s.cover[victim.lane]=0;
          const type={lightInfantry:"infantry",commander:"boss",finalBoss:"champion",fieldArtillery:"gun",machineGun:"gun",howitzer:"gun"}[name]||name;
          const mounted=name==="cavalry", gap=mounted?64:type==="boss"||type==="champion"?60:52;
          const melee=["cavalry","officer","commander","finalBoss"].includes(name);
          api.addEnemy(100,type,victim.lane,mounted,pos.x+(melee?gap*win.HometreeGround.figure-4:type==="gun"?600:180),pos.y);
          const e=s.enemies[0]; e.muster=999; e.specialWait=999; e.attack=0;
          if(name==="infantry"||name==="lightInfantry") {
            e.light=name==="lightInfantry"; e.range=260; e.aim=0; e.halts=true; api.openFire(e,.01,line());
          } else if(name==="sniper") {
            e.spot=e.x; e.aim=0; api.updateEnemies(.01);
          } else if(name==="sapper") {
            s.works[victim.lane]=1; s.cover[victim.lane]=500; e.range=260; e.aim=0;
            api.throwBombs(e,.01,line()); s.grenades[0].to=pos;
            api.flyGrenade(s.grenades[0],3); api.flyGrenade(s.grenades[0],.31);
          } else if(type==="gun") {
            e.kind=name==="fieldArtillery"?"field":name==="machineGun"?"mg":"howitzer";
            e.spec={...(e.kind==="howitzer"?api.COUNTER.spec:specs[e.kind]),scatter:0};
            e.target=pos;
            if(name==="howitzer") {
              s.works[victim.lane]=1; s.cover[victim.lane]=500;
              api.lobCounter(e); s.counter[0].to=pos; api.updateCounter(3);
            } else api.fireGun(e);
          } else api.updateEnemies(.01);
          for(let i=0;i<80;i++)api.updateProjectiles(.05);
          expected[name]=1000-victim.hp;
          check(expected[name]>0,`${name} failed to land an attack for its damage report.`);
        }
        s.enemies=[]; s.soldiers=[]; api.addEnemy(101,"boss",0,false,0,lanes[0]);
        s.enemies[0].attack=0; s.enemies[0].specialWait=999; api.updateEnemies(.01);
        const fort=100-s.health; check(fort>0,"Commander did not damage the empty fort.");
        api.clearWave();
        const report=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1), raw=report.detail[0];
        for(const [name,damage] of Object.entries(expected)) {
          check(Math.abs(raw.enemyClasses[name].damage-damage)<.001,`${name} raw damage lost its class attribution.`);
          check(Math.abs(report.summary.enemyClasses[name].damage-damage)<.11,`${name} total damage is incorrect.`);
        }
        check(raw.enemyClasses.sniper.kills===1,"Sniper kill was not attributed.");
        check(raw.enemyClasses.sapper.worksDamage>0&&raw.enemyClasses.howitzer.worksDamage>0,"Works damage lost its attacking class.");
        check(raw.enemyClasses.commander.fortDamage===fort,"Fort damage lost its attacking class.");
        const bySource=Object.values(raw.taken).reduce((t,e)=>t+e.damage,0), byClass=Object.values(raw.enemyClasses).reduce((t,e)=>t+e.damage,0);
        check(Math.abs(bySource-byClass)<.001,"Enemy class damage was omitted or counted twice.");
      } finally { win.Math.random=random; }
    });
    test("Hero, bodyguard and rifleman damage persists across waves and exports with older reports", () => {
      win.localStorage.setItem("last-stand-reports",JSON.stringify([{id:"legacy",title:"Older battle",summary:{units:[]},detail:[]}]));
      api.load("morhange"); const s=api.state; s.gold=1000; api.deployHero(); api.callGuard(); api.update(10); api.startWave();
      s.enemies=[]; api.addEnemy(1,"infantry",1,false,880,lanes[1]); s.enemies[0].hp=s.enemies[0].maxHp=10000;
      api.updateSoldiers(4); for(let i=0;i<30;i++)api.updateProjectiles(.05);
      s.enemies=[]; s.projectiles=[];
      const victim=s.soldiers.find(d=>d.lane===1), pos=api.positionOf(victim);
      api.addEnemy(2,"infantry",1,false,pos.x+52*win.HometreeGround.figure-4,pos.y);
      s.enemies[0].hp=s.enemies[0].maxHp=10000; api.updateSoldiers(2); api.clearWave();
      let saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1), first=saved.detail[0];
      const hero=api.scenarios.find(c=>c.id==="morhange").hero.name;
      check(first.dealt[hero]?.damage>0&&first.dealt.Bodyguard?.damage>0&&first.dealt.Riflemen?.damage>0&&first.dealt["Riflemen bayonets"]?.damage>0,"A defender role failed to deal its actual rifle or melee damage.");
      check(first.defenderRoles.riflemen.damage===first.dealt.Riflemen.damage+first.dealt["Riflemen bayonets"].damage,"Rifle and bayonet damage were not combined for regular soldiers.");
      s.enemies=[]; s.projectiles=[]; api.startWave();
      for(const source of [hero,"Bodyguard","Riflemen bayonets"]) {
        api.addEnemy(3,"infantry",0,false,1300,lanes[0]); const e=s.enemies.at(-1); e.hp=50;
        api.damageEnemy(e,1000,"melee",1,source);
      }
      api.addEnemy(4,"infantry",0,false,1200,lanes[0]);
      s.enemies.at(-1).hp=200; api.useSpecial();
      for(const shell of s.barrage) Object.assign(shell,{x:1200,y:lanes[0]-20,t:0});
      api.updateSupport(.01);
      api.clearWave(); saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1);
      for(const role of ["hero","bodyguard","riflemen"]) {
        check(Math.abs(saved.summary.defenderRoles[role].damage-first.defenderRoles[role].damage-50)<.11,`${role} totals lost a wave or counted overkill damage.`);
        check(saved.detail[1].defenderRoles[role].kills===1,`${role} kill attribution is missing.`);
      }
      check(saved.summary.units.some(e=>e.name===hero)&&saved.balance.grenades.wound===195,"Legacy unit totals or grenade balance settings were lost.");
      check(JSON.parse(win.localStorage.getItem("last-stand-reports")).some(r=>r.id==="legacy"&&r.title==="Older battle"),"Saving erased an older report.");
      const NativeFile=win.File, click=win.HTMLAnchorElement.prototype.click; let exported;
      win.File=class extends NativeFile { constructor(parts,name,options){super(parts,name,options);exported=JSON.parse(parts[0]);} };
      win.HTMLAnchorElement.prototype.click=()=>{};
      try {
        win.HometreeStats.saveMatch();
        check(JSON.stringify(exported.summary.defenderRoles)===JSON.stringify(saved.summary.defenderRoles)&&exported.detail.length===2,"Downloaded stats omitted role damage or wave detail.");
        check(exported.summary.enemyClasses.infantry.damageTaken>0&&exported.summary.defenderRoles.hero.targets.infantry.damage>0&&Object.values(exported.summary.specialAttacks)[0]?.directDamage===200,"Downloaded stats omitted received damage, target matrices or special damage.");
        win.HometreeStats.saveAll();
        check(exported.some(r=>r.id==="legacy")&&exported.at(-1).summary.defenderRoles.hero.targets.infantry.damage>0&&Object.values(exported.at(-1).summary.specialAttacks)[0]?.directDamage===200,"All-reports export lost legacy or new damage data.");
      } finally { win.File=NativeFile; win.HTMLAnchorElement.prototype.click=click; }
    });
    test("Raw damage and source/class proportions include commanders, heroes and bodyguards without overkill", () => {
      const s=api.state, hero=api.scenarios.find(c=>c.id==="morhange").hero.name;
      api.startWave(); s.enemies=[];
      const victim=s.soldiers[0]; api.hurt(victim,35,"Enemy blades","commander"); api.damageFort(7,"Enemy blades","finalBoss");
      const target=(type,hp,armor=1,extra={})=>{
        api.addEnemy(s.enemies.length+1,type,0,type==="cavalry",1300,lanes[0]);
        return Object.assign(s.enemies.at(-1),{hp,maxHp:hp,armor,...extra});
      };
      let e=target("infantry",100);
      for(const [source,damage] of [[hero,30],["Bodyguard",20],["Riflemen",10],["Riflemen bayonets",1000]]) api.damageEnemy(e,damage,"melee",1,source);
      e=target("infantry",100,.6,{light:true}); api.damageEnemy(e,50,"bullet",1,hero); api.damageEnemy(e,20,"bullet",1,"Bodyguard");
      api.damageEnemy(target("cavalry",50),1000,"bullet",1,"Riflemen");
      api.damageEnemy(target("boss",80),1000,"bullet",1,hero);
      api.damageEnemy(target("champion",90,.65),1000,"bullet",1,"Bodyguard");
      api.clearWave();
      const saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1), report=saved.summary, raw=saved.detail[0];
      for(const [name,damage] of [["infantry",100],["lightInfantry",42],["cavalry",50],["commander",80],["finalBoss",90]]) {
        check(report.enemyClasses[name].damageTaken===damage,`${name} received damage is wrong.`);
      }
      check(report.damageTotal===362&&Object.values(report.enemyClasses).reduce((t,c)=>t+c.damageTaken,0)===362,"Received damage was omitted or counted twice.");
      check(report.enemyClasses.commander.damage===35&&report.enemyClasses.commander.damageDealtSharePct===100&&report.enemyClasses.finalBoss.fortDamage===7&&report.enemyClasses.finalBoss.fortDamageSharePct===100,"Commander damage or separate fort denominator is wrong.");
      check(report.defenderRoles.hero.damage===140&&report.defenderRoles.bodyguard.damage===122&&report.defenderRoles.riflemen.damage===100,"Defender role damage is wrong.");
      const targets=report.defenderRoles.hero.targets;
      check(targets.infantry.damage===30&&targets.infantry.classSharePct===30&&targets.infantry.sourceSharePct===21.4,"Hero source/class percentages use the wrong denominator.");
      check(report.defenderRoles.bodyguard.targets.lightInfantry.classSharePct===28.6,"Bodyguard class damage share is wrong.");
      check(report.units.find(u=>u.name===hero).targets.commander.classSharePct===100&&report.waves[0].damageBySource[hero].targets.commander.damage===80,"Source or per-wave target matrices are missing.");
      check(raw.dealt[hero].targets.commander.damage===80&&!Object.hasOwn(raw.dealt[hero].targets.commander,"classSharePct"),"Raw damage was replaced with summary percentages.");
      check(raw.enemyClasses.infantry.deaths===1&&raw.enemyClasses.infantry.hitsTaken===4,"Received hit/death counts are wrong.");
    });
    test("All special modes reset after 20 seconds and track direct or assisted damage without double counting", () => {
      const random=win.Math.random; win.Math.random=()=>.5;
      try { for(const id of ["hometree","alamo","morhange"]) {
        api.load(id); const s=api.state, special=api.scenarios.find(c=>c.id===id).special;
        s.gold=2000; api.deployHero(); api.callGuard(); api.update(10); api.startWave(); s.enemies=[]; s.officer=null;
        api.addEnemy(1,"infantry",1,false,special.kind==="charge"?750:980,lanes[1]);
        const e=s.enemies[0]; e.hp=e.maxHp=10000; e.armor=1;
        const soldier=s.soldiers[0]; soldier.hp=23;
        const hit=()=>{
          api.useSpecial();
          if(special.kind==="rapid") {
            api.updateSoldiers(3);
            check(s.projectiles.some(p=>p.source==="Bodyguard"&&p.specialAttack?.assisted)&&s.projectiles.some(p=>p.source==="Riflemen"&&p.specialAttack?.assisted),"Rapid-fire projectile attribution is missing.");
            check(s.projectiles.filter(p=>p.source!== "Bodyguard"&&p.source!=="Riflemen").every(p=>!p.specialAttack),"Rapid fire incorrectly credited the hero.");
            for(let i=0;i<40;i++)api.updateProjectiles(.05);
          } else if(special.kind==="barrage") {
            for(const shell of s.barrage) Object.assign(shell,{x:e.x,y:e.y-20,t:0});
          }
        };
        hit(); api.useSpecial(); check(s.special===20,"Special cooldown is not exactly 20 seconds.");
        check(soldier.hp===23,"The special order healed a defender.");
        api.updateSupport(10); check(s.special===10,"Special cooldown did not advance.");
        api.updateSupport(10); check(s.special===0,"Special is not ready after 20 seconds.");
        hit(); api.updateSupport(.01); api.clearWave();
        const saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1), entry=saved.summary.specialAttacks[special.name], raw=saved.detail[0];
        check(entry?.uses===2&&entry.damage>0&&entry.targets.infantry.damage===entry.damage,"Special uses, damage or target classes were not saved.");
        check(saved.balance.special.cooldown===20,"Cooldown is missing from the balance snapshot.");
        check(saved.summary.damageTotal===Math.round(Object.values(raw.dealt).reduce((t,c)=>t+c.damage,0)),"Special damage was added to player total twice.");
        if(special.kind==="rapid") {
          check(entry.directDamage===0&&Math.abs(raw.specialAttacks[special.name].assistedDamage-raw.dealt.Riflemen.damage-raw.dealt.Bodyguard.damage)<.001&&Math.abs(entry.assistedDamage-raw.specialAttacks[special.name].assistedDamage)<.11,"Rapid fire damage is not labeled as assisted.");
        } else check(entry.assistedDamage===0&&entry.directDamage===entry.damage,"Direct special damage was mislabeled.");
      } } finally { win.Math.random=random; }
    });
    test("Personnel, guns and fort retain their wounds across waves without automatic recovery", () => {
      for(const id of ["hometree","morhange","miyako"]) {
        api.load(id); const s=api.state; s.gold=2000; api.deployHero(); api.callGuard(); api.update(10);
        const wounded=[s.soldiers[0],s.officer,s.hero,s.guard[0],s.branches.find(b=>b.weapon!==null&&b.hp>0)].filter(Boolean);
        for(const d of wounded)d.hp=23;
        s.health=37; api.startWave(); api.clearWave(); api.startWave();
        check(wounded.every(d=>d.hp===23)&&s.health===37,`${id} healed units or repaired the fort between waves.`);
        s.band.tune="anthem"; api.update(.1);
        check(wounded.every(d=>d.hp===23)&&s.health===37,`${id} healed without musicians.`);
      }
    });
    test("No scenario hands out free soldiers between waves", () => {
      for(const scenario of api.scenarios) {
        api.load(scenario.id); const s=api.state; s.countdown=0;
        const survivor=s.soldiers[0]; survivor.hp=23;
        for(const gun of s.branches.filter(b=>b.weapon!==null)) gun.weapon=null;
        api.startWave(); s.soldiers=[survivor]; const gold=s.gold; api.clearWave();
        for(let wave=0;wave<4;wave++){api.startWave();api.clearWave();}
        check(s.soldiers.length===1&&s.soldiers[0]===survivor&&survivor.hp===23,`${scenario.id} still received free soldiers.`);
        check(s.branches.every(b=>b.weapon===null)&&s.gold>gold,`${scenario.id} still received free gun crews.`);
      }
      api.load("morhange"); check(api.state.soldiers.length===6,"The opening six riflemen are missing.");
    });
    test("Only a live deployed healing band restores living personnel, guns and fort, including preparation", () => {
      const s=api.state; s.gold=2000; api.deployHero(); api.callGuard(); api.hireBand(); api.update(10);
      const gun=s.branches.find(b=>b.weapon!==null&&b.hp>0), man=s.soldiers[0], hero=s.hero, guard=s.guard[0], dead=s.guard[1];
      check(gun&&dead,"Healing test needs a gun and bodyguards.");
      man.hp=23; hero.hp=41; guard.hp=27; dead.hp=0; gun.hp=gun.maxHp-.5; s.health=99.5;
      const wounded=[man,hero,guard,dead,gun], before=wounded.map(d=>d.hp);
      for(const tune of ["rest","march"]) { s.band.tune=tune; api.update(1); check(wounded.every((d,i)=>d.hp===before[i])&&s.health===99.5,"A non-healing song restored HP."); }
      s.band.tune="anthem"; api.togglePause(); api.update(1);
      check(wounded.every((d,i)=>d.hp===before[i])&&s.health===99.5,"Band healed during pause.");
      api.togglePause(); api.update(1);
      check(Math.abs(man.hp-24.2)<.001&&Math.abs(hero.hp-42.2)<.001&&Math.abs(guard.hp-28.2)<.001,"Healing band did not restore personnel in preparation.");
      check(dead.hp===0&&gun.hp===gun.maxHp&&s.health===100,"Healing revived the dead or exceeded maximum HP.");
      api.startWave(); api.update(.5); check(Math.abs(man.hp-24.8)<.001,"Battle healing is missing or applied twice.");
      for(const m of s.band.men)if(["drummer","bugler","piper"].includes(m.kind))m.hp=0;
      const stopped=man.hp; api.update(.5); check(man.hp===stopped,"Dead musicians still heal the defenders.");
    });
    test("Obstacle rows follow every defense, with continuous contours around Miyako's guns", () => {
      for(const scenario of api.scenarios) {
        api.load(scenario.id); api.state.works=[5,5,5];
        for(let lane=0;lane<3;lane++)for(const offset of [-24,0,24]) {
          const y=lanes[lane]+offset, wall=scenario.mission?win.HometreeRorke.lineAt(y):712+(scenario.ship?(y-lanes[1])*.15:offset*3.4/win.HometreeGround.step);
          const first=api.beltX(y,lane,1), second=api.beltX(y,lane,2), third=api.beltX(y,lane,3);
          check(first-wall>=60&&Math.abs(second-first-90)<.001&&Math.abs(third-second-90)<.001,`${scenario.id} obstacle rows do not follow their defensive line.`);
          check(Math.abs(api.slowFrom({y,type:"infantry"})-third-20)<.001,`${scenario.id} obstacle slowing differs from its contour.`);
        }
      }
      for(const id of ["morhange","miyako"]) {
        api.load(id); const s=api.state, ground=win.HometreeGround, stakes=ground.handset?11:7;
        s.works=[5,5,5]; s.cover=[1500,1500,1500];
        const recorded=[], works=win.HometreeWorks, paint=works.drawBelt;
        works.drawBelt=(c,id,x,y)=>recorded.push({x,y});
        try { for(const actor of api.coverActors()) actor.draw(); } finally { works.drawBelt=paint; }
        const frontages=lanes.map((lane,index)=>{
          const half=(lanes[1]-lanes[0])/2;
          return {from:index?(lanes[index-1]+lane)/2:lane-half*.9,to:index<2?(lane+lanes[index+1])/2:Math.min(660,lane+half*.7)};
        });
        const counts=frontages.map(({from,to})=>id==="miyako"?Math.ceil((to-from)/13):stakes);
        check(recorded.length===counts.reduce((t,n)=>t+n*3,0),`${id} did not render all three continuous obstacle rows.`);
        const posts=id==="morhange"?win.HometreeCamp.NESTS:s.branches.filter(g=>g.x>500).map(g=>[g.x,g.y]);
        let offset=0;
        for(let lane=0;lane<3;lane++) {
          const count=counts[lane], {from,to}=frontages[lane];
          for(let i=0;i<count;i++) {
            const y=id==="miyako"?from+(i+.5)*(to-from)/count:lanes[lane]+(-5+i*10/(count-1))*ground.step;
            const wall=712+(id==="miyako"?(y-lanes[1])*.15:(y-lanes[lane])*3.4/ground.step);
            const inner=recorded[offset+i], outer=recorded[offset+count+i], farthest=recorded[offset+2*count+i];
            check(inner.x-wall>=60,`${id} obstacle intersects the trench.`);
            check(Math.abs(outer.x-inner.x-90)<.001&&Math.abs(farthest.x-outer.x-90)<.001,`${id} later rows do not follow the first row's shape.`);
            for(const [x,py] of posts)if(Math.abs(py-y)<40*ground.gun)
              check(inner.x-x-48*ground.gun>=20*ground.figure,`${id} obstacle cuts through the gun's defensive works.`);
            const sapper={x:inner.x,y,type:"sapper"};
            check(Math.abs(api.slowFrom(sapper)-farthest.x-20)<.001,`${id} obstacle slowing does not follow its placement.`);
          }
          offset+=count*3;
        }
      }
    });
    test("Liège starts with two free Maxims and its usual six riflemen", () => {
      api.load("liege"); const s=api.state, scenario=api.scenarios.find(s=>s.id==="liege");
      check(s.gold===scenario.gold+250&&s.soldiers.length===6,"Liège's starting guns consumed funds or changed the starting infantry.");
      check(s.branches.slice(0,2).every(b=>b.weapon===1&&b.hp===b.maxHp&&b.hp>0),"Liège did not start with two fully manned Maxims.");
      check(s.branches.slice(2).every(b=>b.weapon===null),"Liège started with a free fortress gun.");
      api.startWave(); api.clearWave();
      const saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1);
      check(saved.detail[0].guns["Dog-drawn Maxim"]===2&&!saved.detail[0].spent["Dog-drawn Maxim"],"Starting Maxims were omitted from the report or recorded as purchases.");
      api.load("mons"); check(api.state.branches.every(b=>b.weapon===null),"Liège's starting guns changed another battle.");
    });
    test("Liège mans eight riflemen per company on both the field line and the rampart", () => {
      api.load("liege"); const s=api.state; s.gold=5000;
      for(let lane=0;lane<3;lane++){api.recruit(lane); api.recruit(lane,true); api.recruit(lane,true);}
      for(let lane=0;lane<3;lane++) {
        const men=s.soldiers.filter(d=>d.lane===lane), field=men.filter(d=>!d.rampart), rampart=men.filter(d=>d.rampart);
        check(field.length===8&&rampart.length===8,"Liège company caps are not eight.");
        const x=d=>api.positionOf({...d,arrival:null}).x;
        check(Math.max(...rampart.map(x))<Math.min(...field.map(x)),"Rampart is not behind the field line.");
        check(rampart.every(d=>{const y=api.positionOf({...d,arrival:null}).y; return y>=win.HometreeGround.wallTop+9&&y<=658;}),"A rampart soldier stands outside the fort.");
      }
      check(s.branches.length===5&&s.cupolas.length===3,"Liège lacks its two Maxim nests, three fortress guns or cupolas.");
      api.deployHero(); for(let i=0;i<4;i++) api.callGuard();
      check([s.hero,...s.guard].every(d=>d.y>=win.HometreeGround.wallTop+10),"The hero or a bodyguard stands above the concrete.");
    });
    test("Big Bertha enters with the first surge on each commander wave", () => {
      api.load("liege"); const s=api.state, scenario=api.scenarios.find(s=>s.id==="liege");
      for (const wave of [5,10,15]) {
        s.wave=wave; s.plan=win.HometreeAttacks.plan(wave,null,scenario); s.quota=s.plan.roster.length;
        s.spawned=0; s.spawnClock=0; s.enemies=[];
        check(s.plan.roster[0].type==="boss"&&s.plan.roster.filter(e=>e.type==="boss").length===1,`Wave ${wave} misplaced Bertha.`);
        api.spawnAttackers(.01);
        const bertha=s.enemies.find(e=>e.kind==="bertha");
        check(bertha&&s.spawned<=20,`Wave ${wave} did not release Bertha with its first surge.`);
        check(bertha.hp===1500+120*wave&&bertha.hp===bertha.maxHp,`Wave ${wave} did not use Bertha's reduced health.`);
      }
      const other=api.scenarios.find(s=>s.id==="mons"), roster=win.HometreeAttacks.plan(5,null,other).roster;
      check(roster[Math.floor(roster.length/2)].type==="boss","Another scenario's commander moved to the first surge.");
    });
    test("Big Bertha stays behind rifle range but can be hit by the fort's howitzers", () => {
      api.load("liege"); const s=api.state; s.wave=5; s.phase="battle"; s.plan.modifier=null;
      s.plan.roster=[{type:"boss",lane:1}]; s.spawned=0; s.quota=1; api.spawnEnemy();
      const bertha=s.enemies[0]; bertha.x=bertha.stop; bertha.y=lanes[1]; bertha.moving=false;
      s.gold=5000; api.recruit(1); const men=s.soldiers.filter(d=>d.lane===1&&!d.rampart);
      for (const man of men) {
        man.arrival=null; man.reload=0; s.soldiers=[man]; s.projectiles=[]; bertha.hp=bertha.maxHp;
        api.updateSoldiers(.01);
        check(!s.projectiles.some(p=>p.source==="Riflemen"),`Field rank ${man.row}, file ${man.file} could reach Bertha.`);
      }
      check(bertha.x>=1350&&bertha.x<=1380,"Bertha did not stay at the back.");
      s.aim={x:bertha.x,y:bertha.y,active:true};
      for (const c of s.cupolas) c.reload=0;
      api.fireCupolas(.1);
      for(let i=0;i<60;i++) api.updateProjectiles(.05);
      check(bertha.hp<bertha.maxHp,"The player could not hit Bertha with the cupola howitzers.");
    });
    test("Big Bertha has a boss bar that tracks her health and disappears on destruction", () => {
      api.load("liege"); const s=api.state; s.wave=5; s.phase="battle"; s.plan.modifier=null;
      s.plan.roster=[{type:"boss",lane:1}]; s.spawned=0; s.quota=1; s.enemies=[]; api.spawnEnemy();
      const bertha=s.enemies[0], context=win.document.getElementById("battlefield").getContext("2d");
      const text=context.fillText, rect=context.fillRect, names=[], bars=[];
      const descriptor=Object.getOwnPropertyDescriptor(api.phone,"matches");
      try {
        context.fillText=function(value,...args) { names.push(value); return text.call(this,value,...args); };
        context.fillRect=function(x,y,width,height) { if(this.fillStyle==="#c23b30"&&height===13) bars.push(width); return rect.call(this,x,y,width,height); };
        for (const phone of [false,true]) {
          Object.defineProperty(api.phone,"matches",{configurable:true,value:phone});
          bertha.hp=bertha.maxHp; names.length=0; bars.length=0;
          api.draw(); check(names.includes("42 CM BIG BERTHA")&&bars.includes(520),`Bertha's boss bar did not appear on ${phone?"phone":"desktop"}.`);
          names.length=0; bars.length=0; bertha.hp=bertha.maxHp/2;
          api.draw(); check(names.includes("42 CM BIG BERTHA")&&bars.includes(260),`Bertha's boss bar did not reflect damage on ${phone?"phone":"desktop"}.`);
        }
        names.length=0; bertha.hp=0; api.draw();
        check(!names.includes("42 CM BIG BERTHA"),"Bertha's boss bar remained after her destruction.");
        bertha.hp=bertha.maxHp; api.addEnemy(7,"champion",1,true,1000,lanes[1]); names.length=0; api.draw();
        check(names.includes("ERICH LUDENDORFF")&&!names.includes("42 CM BIG BERTHA"),"Bertha's bar replaced the final boss's bar.");
      } finally {
        context.fillText=text; context.fillRect=rect;
        if(descriptor)Object.defineProperty(api.phone,"matches",descriptor);else delete api.phone.matches;
      }
    });
    test("Liège attackers regain speed after the field line, without changing other maps", () => {
      api.load("liege"); const s=api.state; api.addEnemy(1,"infantry",1,false,670,lanes[1]);
      const e=s.enemies[0]; e.slowed=true;
      check(api.closePace(e)===.4,"Obstacle slowdown ended before the field line.");
      e.x=win.HometreeLiege.FIELD_LINE-1;
      check(api.closePace(e)===1,"Attackers remained slowed between the two lines.");
      s.soldiers=[]; s.officer=null; e.x=600; const before=e.x;
      api.updateEnemies(.1); check(e.x<before,"A released attacker jumped back to the obstacle line.");
      api.load("mons"); api.addEnemy(1,"infantry",1,false,600,lanes[1]); api.state.enemies[0].slowed=true;
      check(api.closePace(api.state.enemies[0])===.4,"The Liège breakthrough changed another scenario.");
    });
    test("Liège's empty fort is approached slowly, but its defenders can still be relieved", () => {
      api.load("liege"); const s=api.state, fort=win.HometreeLiege;
      s.soldiers=[]; s.officer=null; s.band.men=[]; s.hero=null; s.guard=[]; s.enemies=[];
      api.addEnemy(1,"infantry",1,false,600,lanes[1]);
      const e=s.enemies[0]; Object.assign(e,{storm:true,fury:10,charging:true});
      const before=e.x; api.updateEnemies(.5);
      check(Math.abs(before-e.x-e.baseSpeed*fort.CORE_ADVANCE*.5)<1e-6&&!e.running&&!e.charging,"Attackers ran or received a rush bonus toward the empty fort.");
      api.enlist(0); check(api.closePace(e)===1,"Reinforcements did not restore the normal pace between defense lines.");
      s.soldiers=[]; e.x=fort.CORE_EDGE+1; e.attack=0;
      api.updateEnemies(.1); check(s.health<100,"A slow attacker could not reach and damage the empty fort.");
      api.load("mons"); const other=api.state;
      other.soldiers=[]; other.officer=null; api.addEnemy(1,"infantry",1,false,900,lanes[1]);
      check(api.closePace(other.enemies[0])===1,"Liège's empty-fort slowdown changed another scenario.");
    });
    test("Liège fortress guns withstand every attack while field Maxims and cupolas remain vulnerable", () => {
      api.load("liege"); const s=api.state, fort=win.HometreeLiege; s.wave=10; s.phase="battle"; s.soldiers=[]; s.officer=null;
      for (let i=2;i<5;i++) api.mount(s.branches[i],0);
      const guns=s.branches.slice(2), front=s.branches[0], size=win.HometreeGround.figure;
      for (const gun of guns) {
        const hp=gun.hp;
        api.hurt(gun,10000,"test","infantry");
        api.shellLands({damage:10000,splash:30,source:"test",enemyClass:"fieldArtillery"},gun);
        api.flyGrenade({x:gun.x,y:gun.y,t:0,fuse:0,enemyClass:"sapper"},.1);
        s.projectiles=[{x:gun.x+25,y:gun.y-22*size,px:gun.x+25,py:gun.y-22*size,vx:-1000,vy:0,kind:"rifle",hostile:true,mark:gun,damage:10000,ground:gun.y,life:1,travel:0,source:"test",enemyClass:"machineGun",volley:Math.random(),floor:gun.y+50}];
        api.updateProjectiles(.05);
        check(gun.hp===hp&&gun.weapon===0&&s.projectiles.length===1,"A fortress gun was damaged, destroyed or intercepted enemy fire.");
      }
      api.hurt(front,100,"test","infantry"); check(front.hp===front.maxHp-100,"The field Maxim became indestructible.");
      api.openPopup({kind:"branch",index:2});
      check(api.popupContent()[1].includes("INDESTRUCTIBLE"),"The fortress gun menu does not explain its protection.");
      s.enemies=[]; api.addEnemy(1,"infantry",1,false,guns[1].x+40,guns[1].y); s.enemies[0].attack=0;
      api.updateEnemies(.1); check(guns[1].hp===guns[1].maxHp&&s.enemies[0].x<guns[1].x+40,"Attackers tried to fight an indestructible gun instead of approaching the core.");
      s.aim={x:1200,y:lanes[1],active:true}; s.projectiles=[]; guns[1].reload=0; api.shoot(guns[1]);
      check(s.projectiles.some(p=>p.source==="5.7 cm fortress gun"),"An indestructible fortress gun stopped firing.");
      const bertha={x:1350,y:lanes[1],kind:"bertha",spec:fort.BERTHA.spec}; api.lobBertha(bertha); api.updateCounter(4);
      check(s.cupolas[0].hp===760,"Fortress gun protection incorrectly made the cupolas indestructible.");
      api.clearWave();
      const saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1);
      check(saved.balance.fort.fortressGunsIndestructible&&saved.balance.fort.undefendedAdvancePace===fort.CORE_ADVANCE,"Fortress gun or advance settings are missing from the report.");
      api.load("miyako"); const other=api.state.branches[0], hp=other.hp;
      api.hurt(other,100,"test","infantry"); check(other.hp===hp-100,"Liège's gun protection changed another scenario.");
    });
    test("Ludendorff calls infantry every second while advancing and fighting", () => {
      api.load("liege"); const s=api.state; s.wave=20; s.phase="battle"; s.plan.modifier=null;
      const victim=s.soldiers.find(d=>d.lane===1), pos=api.positionOf(victim);
      victim.hp=victim.maxHp=100000; s.soldiers=[victim]; s.officer=null; s.enemies=[];
      api.addEnemy(1,"champion",1,true,pos.x+180,pos.y); const boss=s.enemies[0]; boss.muster=0; boss.attack=0;
      const start=boss.x; let callsAtMelee=0;
      for(let i=0;i<120;i++) {
        s.enemies=[boss]; const calls=boss.calls||0, summoned=s.summoned;
        api.updateEnemies(.1);
        if (boss.calls>calls) {
          const brigade=s.enemies.filter(e=>e!==boss);
          check(s.summoned-summoned>=12&&s.summoned-summoned<=16,"Ludendorff did not summon a full brigade.");
          check(brigade.every(e=>e.brigade&&Math.abs(e.x-boss.x)<=145&&Math.abs(e.y-boss.y)<=90),"Brigade did not arrive around Ludendorff with reduced bounties.");
        }
        if (victim.hp<100000&&boss.calls>calls) callsAtMelee++;
      }
      check(boss.x<start-20&&victim.hp<100000,"Ludendorff did not advance into melee.");
      check(boss.calls>=12&&callsAtMelee>0&&!s.counter.length,"Ludendorff stopped calling infantry or fired his old barrage.");
      boss.hp=boss.maxHp/2-1; boss.muster=0; s.enemies=[boss];
      const before=s.summoned; api.updateEnemies(.1);
      check(s.summoned-before>=14&&s.summoned-before<=18,"Wounded Ludendorff did not summon a larger brigade.");
      const summoned=s.summoned; boss.hp=0; s.enemies=[boss]; api.updateEnemies(2);
      check(s.summoned===summoned,"Ludendorff summoned infantry after death.");
    });
    test("Liège reports include the revised fort and brigade balance", () => {
      api.load("liege"); const s=api.state; s.wave=20; s.plan.modifier=null; api.startWave(); api.clearWave();
      const saved=JSON.parse(win.localStorage.getItem("last-stand-reports")).at(-1), fort=saved.balance.fort, boss=saved.balance.finalBoss;
      check(fort.rangedProtection===.5&&fort.coreFireProtection===.5&&fort.bertha.damage===240&&fort.bertha.stop.join()==="1350,1380","Fort protection or Bertha settings are missing from the report.");
      check(fort.enemyFieldGun.mechanic==="shell"&&fort.enemyFieldGun.damage===75&&fort.enemyFieldGun.reload===2.1&&fort.enemyFieldGun.damageMultiplier===1.6&&fort.machineGunsPersistent,"Enemy gun settings are missing from the report.");
      check(boss.brigadeInterval===1&&boss.brigadeSize.join()==="12,16","Ludendorff's brigade settings are missing from the report.");
    });
    test("Wheeled artillery turns while moving and retains its angle at rest", () => {
      api.load("liege"); const s=api.state; s.wave=5;
      s.plan.roster=[{type:"boss",lane:1}]; s.spawned=0; s.quota=1; api.spawnEnemy();
      const gun=s.enemies[0]; api.updateGun(gun,.5); const moving=gun.wheelTurn;
      check(gun.moving&&moving>0,"Moving Bertha's wheel did not turn.");
      gun.x=gun.stop; api.updateGun(gun,.5);
      check(!gun.moving&&gun.wheelTurn===moving,"Bertha's wheel moved or reset when stationary.");
      const art=win.HometreeArtillery, make=turn=>{
        const c=win.document.createElement("canvas"); c.width=300; c.height=200;
        art.draw(c.getContext("2d"),"bertha",{x:150,y:170,angle:0,since:10,period:7,progress:1,time:0,army:"german_liege",wheelTurn:turn});
        return c.toDataURL();
      };
      check(make(0)!==make(.3),"Wheel movement did not reach the artillery renderer.");
      api.load("mons"); const other=api.state, spec=api.enemyPark().field, role=api.PIECES.field;
      const field={x:1600,y:lanes[1],lane:1,hp:100,type:"gun",kind:"field",spec,stop:1500,
        supply:role.supply,reload:0,aimed:0,since:0,speed:role.speed};
      other.enemies=[field]; api.updateGun(field,.5); const forward=field.wheelTurn;
      check(forward>0,"A field gun's wheels did not turn on approach.");
      field.x=field.stop; api.updateGun(field,.1);
      check(field.wheelTurn===forward,"A stationary field gun's wheels kept turning.");
      field.supply=0; field.since=3; api.updateGun(field,.5);
      check(field.wheelTurn<forward,"A retreating gun's wheels did not reverse.");
    });
    test("Liège's mid-game assaults are smaller than in the reported battle", () => {
      const scenario=api.scenarios.find(s=>s.id==="liege"), plan=win.HometreeAttacks.plan;
      for (const [wave,ratio] of [[6,.85],[8,.8]]) {
        const now=plan(wave,null,scenario).roster.length, before=plan(wave,null,{...scenario,strength:1.2}).roster.length;
        check(now<before*ratio&&now>before*.65,`Wave ${wave} was not meaningfully rebalanced: ${now} vs ${before}.`);
      }
    });
    test("Liège's concrete protects everyone inside, including moving garrison and fortress guns", () => {
      api.load("liege"); const s=api.state;
      api.enlist(0,true,true); const rampart=s.soldiers.at(-1), field=s.soldiers[0];
      s.gold=5000; api.deployHero(); api.callGuard(); api.hireBand(); api.mount(s.branches[2],0);
      for (const d of [rampart,s.hero,...s.guard,...s.band.men,s.branches[2]]) {
        check(Math.abs(api.shelter(d)-.5)<1e-9,"A defender inside the fort did not receive 50% protection.");
      }
      check(api.shelter(field)===1&&api.shelter(s.branches[0])===1,"The open field line inherited the fort's protection.");
      rampart.sortie=1; check(api.shelter(rampart)===1,"A soldier charging out kept concrete cover.");
      rampart.sortie=0; rampart.arrival={x:800,y:lanes[0]};
      check(api.shelter(rampart)===1,"An exposed recruit kept concrete cover.");
    });
    test("Liège's rampart takes 50% of rifle, artillery and sniper hits without protecting exposed soldiers", () => {
      api.load("liege"); const s=api.state; api.enlist(1,false,true);
      const rampart=s.soldiers.at(-1), field=s.soldiers.find(d=>d.lane===1&&!d.rampart);
      s.soldiers=[rampart,field]; s.officer=null;
      const shoot=(d,kill=false)=>{
        const p=api.positionOf(d), size=win.HometreeGround.figure;
        s.projectiles=[{x:p.x+25,y:p.y-22*size,px:p.x+25,py:p.y-22*size,vx:-1000,vy:0,kind:"rifle",hostile:true,mark:d,damage:100,kill,ground:p.y,life:1,travel:0,source:"test",enemyClass:"infantry",volley:Math.random(),floor:p.y+50}];
        api.updateProjectiles(.05);
      };
      shoot(rampart); check(Math.abs(rampart.hp-50)<1e-6,"A rifle hit did not apply 50% concrete protection.");
      rampart.hp=90; const at=api.positionOf(rampart);
      api.shellLands({damage:100,splash:20,works:false,source:"test",enemyClass:"fieldArtillery"},at);
      check(Math.abs(rampart.hp-50)<1e-6,"An artillery hit did not apply 50% concrete protection.");
      rampart.hp=90; shoot(rampart,true); check(Math.abs(rampart.hp-45)<1e-6,"A sniper bypassed the fort's protection.");
      shoot(field,true); check(field.hp===0,"An exposed soldier was protected from a sniper.");
    });
    test("Liège's concrete core resists enemy fire but remains vulnerable to melee", () => {
      api.load("liege"); const s=api.state; s.soldiers=[]; s.officer=null;
      api.shellLands({damage:100,splash:20,works:true,lane:1,siege:1,source:"test",enemyClass:"fieldArtillery"},{x:125,y:lanes[1]});
      check(Math.abs(s.health-60)<1e-6,"Ranged fire did not meet 50% concrete resistance.");
      api.damageFort(10,"test","infantry");
      check(Math.abs(s.health-50)<1e-6,"Concrete resistance incorrectly reduced melee damage.");
      api.load("hometree"); const other=api.state; other.soldiers=[]; other.officer=null;
      api.shellLands({damage:100,splash:20,works:true,lane:1,siege:1,source:"test",enemyClass:"fieldArtillery"},{x:125,y:lanes[1]});
      check(Math.abs(other.health-20)<1e-6,"Liège's core resistance affected another scenario.");
    });
    test("Liège cupolas fire at the aim and cannot be repaired", () => {
      api.load("liege"); const s=api.state;
      s.cupolas[1].hp=700;
      const hp=s.cupolas[1].hp, health=s.health;
      s.gold=2000; api.hireBand(); api.update(10); s.band.tune="anthem"; api.startWave(); api.clearWave(); api.update(1);
      check(s.cupolas[1].hp===hp&&s.health===health,"Cupolas were repaired.");
      api.startWave(); s.aim={x:1200,y:lanes[1],active:true}; const shots=s.projectiles.length;
      for(const c of s.cupolas)c.reload=0;
      api.fireCupolas(.1);
      check(s.projectiles.length===shots+3,"Cupola howitzers did not fire at the aim.");
    });
    test("Big Bertha brings escorts and destroys the cupolas one by one", () => {
      api.load("liege"); const s=api.state; s.phase="battle"; s.wave=5;
      s.plan.roster=[{...s.plan.roster[0],type:"boss",lane:1}]; s.spawned=0; s.quota=1;
      api.spawnEnemy();
      const bertha=s.enemies[0];
      check(bertha.kind==="bertha"&&bertha.type==="gun"&&bertha.hp===2100,"Commander wave did not bring Big Bertha with her reduced health.");
      bertha.x=bertha.stop; api.updateGun(bertha,.1);
      const escort=s.enemies.filter(e=>e!==bertha);
      check(escort.length>=3&&escort.length<=4&&escort.every(e=>Math.abs(e.x-bertha.x)<80),"Bertha did not summon infantry around her.");
      s.enemies=[bertha]; api.updateGun(bertha,9);
      check(s.enemies.length>=4,"Bertha did not keep summoning infantry.");
      s.counter=[];
      api.lobBertha(bertha); api.updateCounter(4); api.lobBertha(bertha); api.updateCounter(4);
      check(s.cupolas[0].hp===520&&s.cupolas[1].hp===1000&&s.health===100,"Bertha did not deal 240 damage per shot to the same cupola.");
      s.cupolas[0].hp=240; api.lobBertha(bertha); api.updateCounter(4); api.lobBertha(bertha); api.updateCounter(4);
      check(s.cupolas[0].hp===0&&s.cupolas[1].hp===760,"Bertha did not switch targets after destroying her cupola.");
      const summoned=s.summoned; bertha.hp=0; api.updateEnemies(.1);
      check(s.summoned===summoned,"Destroyed Bertha continued summoning soldiers.");
    });
    test("Liège is lost when the last cupola falls, even if the last shell ends the wave", () => {
      api.load("liege"); const s=api.state; s.phase="battle"; s.wave=5;
      s.plan.roster=[{...s.plan.roster[0],type:"boss",lane:1}]; s.spawned=0; s.quota=1;
      api.spawnEnemy(); const bertha=s.enemies[0];
      s.cupolas[0].hp=0; s.cupolas[1].hp=0; s.cupolas[2].hp=240;
      api.lobBertha(bertha); s.counter[0].t=3.35; s.enemies=[];
      api.update(.1);
      check(s.phase==="defeat"&&s.health===100&&s.cupolas.every(c=>c.hp===0),"The last cupola did not end the battle independently of the building.");
    });
    test("Liège's main fortress is protected until all defenders fall, then attackers reach and destroy it", () => {
      api.load("liege"); const s=api.state; s.phase="battle";
      api.damageFort(100,"test","infantry");
      check(s.health===100,"The fortress was damaged while defenders were alive.");
      s.soldiers=s.soldiers.filter(d=>d.lane===0); s.officer=null;
      check(!api.gunTarget(2).works,"Enemy artillery targeted the fortress while another lane was defended.");
      s.soldiers=[]; s.officer=null; s.band.men=[]; s.hero=null; s.guard=[]; s.enemies=[];
      check(api.gunTarget(2).works&&api.gunTarget(2).x===win.HometreeLiege.CORE_EDGE,"Enemy artillery did not target the rear fortress after the defenders fell.");
      api.addEnemy(987,"infantry",1,false,190,lanes[1]);
      const enemy=s.enemies[0]; enemy.attack=0; enemy.slowed=true;
      for (let i=0;i<60&&s.health===100;i++) api.updateEnemies(.1);
      check(enemy.x<150&&s.health<100,"Infantry did not reach and attack the rear fortress.");
      check(s.cupolas.every(c=>c.hp===1000),"The assault on the building damaged cupolas.");
      api.damageFort(100,"test","infantry"); api.updateEnemies(.1);
      check(s.phase==="defeat"&&s.cupolas.every(c=>c.hp===1000),"Destroying the building did not end the battle independently.");
    });
    test("Big Bertha's shielded gun shows distinct reloading poses", () => {
      const a=win.HometreeArtillery, make=progress=>{
        const c=win.document.createElement("canvas"); c.width=240; c.height=180;
        const ctx=c.getContext("2d"); a.draw(ctx,"bertha",{x:120,y:150,angle:0,since:progress*7,period:7,progress,time:0,army:"german_liege",figure:1,paint:{}});
        return c.toDataURL();
      };
      check(make(.25)!==make(.65)&&make(.65)!==make(.95),"Big Bertha's reload animation did not change.");
    });
    test("Second-level defenses retain 50% protection while first level remains 30%", () => {
      const losses=[0,1,2].map(level=>{
        api.load("hometree"); const s=api.state, victim=s.soldiers[0], pos=api.positionOf(victim);
        s.soldiers=[victim]; victim.hp=victim.maxHp=1000;
        s.works[victim.lane]=level; s.cover[victim.lane]=1500;
        api.flyGrenade({x:pos.x,y:pos.y,t:0,fuse:0},.01);
        return 1000-victim.hp;
      });
      const first=1-losses[1]/losses[0], second=1-losses[2]/losses[0];
      check(Math.abs(first-.3)<.001&&Math.abs(second-.5)<.001,"Defense protection is not 30% / 50%.");
    });
    test("Extended sky matches the rendered sky through dawn, dusk, night and rain", () => {
      const clocks=[0,.5,1,2,2.5,3];
      for(const weather of [null,"fog","rain"])for(const clock of clocks) {
        api.load("miyako"); const s=api.state; s.clock=clock; s.wave=Math.floor(clock)+2;
        if(weather) { s.phase="battle"; s.plan.modifier=weather; api.setIn[weather]=1; }
        api.draw();
        // Sample unobstructed sky, away from clouds, stars and lantern glow.
        const canvas=win.document.getElementById("battlefield"), edge=canvas.getContext("2d").getImageData(100,0,1,1).data;
        const sky=canvas.parentElement.style.backgroundColor.match(/\d+/g).slice(0,3).map(Number);
        check(sky.every((v,i)=>Math.abs(v-edge[i])<=2),`Extended sky differs from its rendered edge at clock ${clock} in ${weather||"clear skies"}.`);
      }
    });
    test("Victory plays the anthem and all defenders cheer for five seconds before results", () => {
      const s=api.state; s.gold=1000; api.hireBand(); api.deployHero(); api.callGuard(); api.update(3);
      const original=win.HometreeAudio.music, played=[];
      win.HometreeAudio.music=(track,volume)=>played.push({track,volume});
      try {
        const tune=s.band.tune; s.wave=20; api.clearWave();
        check(s.phase==="victory"&&s.victory.t===0&&s.band.tune==="anthem","Victory did not start the celebration.");
        s.sound=true; api.updateMusic(); s.sound=false;
        check(played.some(p=>p.track&&p.track.endsWith("germany-anthem.mp3")&&p.volume>0),"Victory anthem did not play.");
        win.soldierDraws=[]; api.draw();
        const defenders=win.soldierDraws.filter(o=>o.kind==="friendly");
        check(defenders.length===s.soldiers.length+s.guard.length+1&&defenders.every(o=>o.pose==="cheer"&&!o.moving),"Not all surviving defenders cheer.");
        check(win.soldierDraws.filter(o=>o.kind==="officer").every(o=>o.pose==="cheer"),"Defending officers did not cheer.");
        check(win.soldierDraws.some(o=>o.kind==="drummer"&&o.playing),"The band did not play during victory.");
        api.update(4.99);
        check(win.document.getElementById("victory-overlay").classList.contains("hidden")&&s.wave===21,"Results appeared before five seconds or another wave began.");
        win.document.getElementById("pause").click(); api.update(1);
        check(s.victory.t===4.99,"Pause did not freeze the victory celebration.");
        win.document.getElementById("pause").click(); api.update(.01);
        check(!win.document.getElementById("victory-overlay").classList.contains("hidden"),"Results did not appear at five seconds.");
        api.holdOn();
        check(s.phase==="prep"&&!s.victory&&s.countdown===10&&s.band.tune===tune,"Endless play did not restore the battle and its previous music.");
        api.load("miyako"); api.win(); api.state.sound=true; api.updateMusic(); api.state.sound=false;
        check(played.at(-1).track.endsWith("japan-anthem.mp3")&&played.at(-1).volume>0,"Victory without a hired band failed to play its anthem.");
      } finally { win.HometreeAudio.music=original; }
    });
    test("Every scenario celebrates for five seconds before showing its victory screen", () => {
      for(const scenario of api.scenarios) {
        api.load(scenario.id); const s=api.state; s.sound=false; s.wave=20; api.clearWave();
        check(s.phase==="victory"&&s.band.tune==="anthem",`${scenario.id} did not enter its victory celebration.`);
        win.soldierDraws=[]; api.draw();
        const defenders=win.soldierDraws.filter(o=>o.kind==="friendly");
        check(defenders.length===s.soldiers.length&&defenders.every(o=>o.pose==="cheer"),`${scenario.id} defenders did not celebrate.`);
        api.update(4.9);
        check(win.document.getElementById("victory-overlay").classList.contains("hidden"),`${scenario.id} ended its celebration early.`);
        api.update(.1);
        check(!win.document.getElementById("victory-overlay").classList.contains("hidden"),`${scenario.id} did not show results after five seconds.`);
      }
    });
    test("Pause freezes the screen without an overlay; the same button resumes", () => {
      const s=api.state; s.countdown=5;
      api.addEnemy(1,"infantry",0,false,1200,lanes[0]);
      const before={time:s.time,countdown:s.countdown,x:s.enemies[0].x,clock:s.clock};
      win.document.getElementById("pause").click();
      api.update(2); api.draw();
      check(s.time===before.time && s.countdown===before.countdown && s.enemies[0].x===before.x && s.clock===before.clock,"Paused simulation advanced.");
      check(!win.document.getElementById("pause-overlay")&&!win.document.querySelector(".hud").inert,"Pause obscures the screen or blocks its own button.");
      check(win.document.getElementById("pause").getAttribute("aria-label")==="Resume game","Pause button did not become a play button.");
      check(win.document.getElementById("start-wave").disabled,"Paused battle can still be started.");
      win.dispatchEvent(new win.KeyboardEvent("keydown",{key:"p"}));
      api.update(.1);
      check(s.time>before.time && s.countdown<before.countdown,"P did not resume the countdown.");
      win.dispatchEvent(new win.KeyboardEvent("keydown",{key:"Escape"}));
      check(win.document.getElementById("pause").getAttribute("aria-pressed")==="true","Escape did not pause.");
      win.document.getElementById("pause").click();
      check(win.document.getElementById("pause").getAttribute("aria-pressed")==="false","The same pause button did not resume.");
    });
    test("War-map pause does not erase a manual pause, and a new battle resets it", () => {
      api.togglePause(); win.HometreeGame.pause(true); win.HometreeGame.pause(false);
      const s=api.state, before=s.time; api.update(1);
      check(s.time===before,"Closing the map unexpectedly resumed a manual pause.");
      api.load("morhange"); api.update(.1);
      check(api.state.time>0 && win.document.getElementById("pause").getAttribute("aria-pressed")==="false","New battle remained manually paused.");
      win.HometreeGame.pause(true); api.load("morhange"); win.HometreeGame.pause(false);
      check(!win.document.getElementById("pause").disabled,"Pause button remained disabled after leaving the map.");
    });
    test("Touch-layout pause toggles Play and freezes combat without a middle-screen menu", () => {
      const descriptor=Object.getOwnPropertyDescriptor(api.phone,"matches");
      Object.defineProperty(api.phone,"matches",{value:true,configurable:true});
      try {
        const s=api.state; api.startWave(); win.document.getElementById("menu").classList.add("hidden");
        const button=win.document.getElementById("pause"), before={time:s.time,clock:s.clock,special:s.special};
        const tap=()=>button.dispatchEvent(new win.PointerEvent("click",{bubbles:true,pointerType:"touch"}));
        tap(); api.update(1);
        check(button.textContent==="▶"&&!button.disabled&&s.time===before.time&&s.clock===before.clock&&s.special===before.special,"Touch pause did not freeze the battle or switch to Play.");
        check(!win.document.querySelector(".overlay:not(.hidden), .war-menu:not(.hidden), .branch-menu:not(.hidden)"),"Touch pause opened a menu in front of the battlefield.");
        tap(); api.update(.01);
        check(button.textContent==="Ⅱ"&&s.time>before.time&&button.getAttribute("aria-pressed")==="false","Touch Play did not resume the game.");
      } finally { if(descriptor)Object.defineProperty(api.phone,"matches",descriptor);else delete api.phone.matches; }
    });
    return {passed:passed.length, tests:passed};
  } finally {
    iframe.remove();
  }
})()
