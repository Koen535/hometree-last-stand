// Hit reactions, falling bodies, blood and blast debris. Purely physical/visual; damage is decided in game.js.
window.HometreeReactions = (() => {
  "use strict";

  const GRAVITY = 1100, TAU = Math.PI * 2, BODY_LIFE = 15;
  const rand = (a, b) => a + Math.random() * (b - a);
  const {horseFalls, carried} = window.HometreeUniforms;
  // Survivors: horizontal shove (px/s, roughly 8x the distance moved), upward hop and backward lean.
  const shove = {
    bullet:{kx:16, vz:0, lean:.22}, pellet:{kx:16, vz:50, lean:.35}, shrapnel:{kx:16, vz:80, lean:.35},
    round:{kx:144, vz:190, lean:.9}, blast:{kx:96, vz:270, lean:.8}, melee:{kx:24, vz:0, lean:.25}
  };
  // Fatal hits: throw velocity, launch speed, tumble rate and blood drops.
  const throws = {
    bullet:{vx:[30,75], vz:[30,80], spin:0, blood:10},
    pellet:{vx:[100,200], vz:[90,170], spin:0, blood:15},
    shrapnel:{vx:[70,160], vz:[200,320], spin:3, blood:18},
    round:{vx:[340,520], vz:[190,300], spin:11, blood:28},
    blast:{vx:[80,260], vz:[430,660], spin:12, blood:30},
    cleave:{vx:[180,260], vz:[430,520], spin:5, blood:18},
    melee:{vx:[15,45], vz:[0,30], spin:0, blood:10}
  };

  function create() { return {bodies:[], drops:[], stains:[], puffs:[]}; }

  function addStain(fx, x, y, radius, grow = 0) {
    fx.stains.push({x, y, r:radius, target:radius + grow, life:rand(55, 65)});
    if (fx.stains.length > 700) fx.stains.shift();
  }

  function spray(fx, x, ground, height, direction, count, force = 1) {
    for (let i = 0; i < count && fx.drops.length < 700; i++) {
      fx.drops.push({
        x, ground:ground + rand(-7, 7), z:height + rand(-5, 5),
        vx:direction * rand(20, 170) * force + rand(-35, 35), vz:rand(-20, 220) * force,
        r:rand(1.1, 2.8), color:"#96251f", stain:true
      });
    }
  }

  function hit(fx, unit, type, direction = 1) {
    // A general in the saddle bleeds but does not budge.
    if (unit.type === "champion") { spray(fx, unit.x, unit.y, 40, direction, 3); return; }
    const s = shove[type], weight = unit.type === "boss" ? .2 : unit.type === "armored" ? .65 : 1;
    unit.kx = Math.max(-320, Math.min(320, (unit.kx || 0) + s.kx * direction * weight));
    if (s.vz) unit.vz = Math.max(unit.vz || 0, s.vz * weight);
    unit.lean = direction * s.lean * weight;
    spray(fx, unit.x, unit.y, 27 + (unit.z || 0), direction, type === "bullet" ? 4 : 7);
  }

  function step(unit, dt) {
    if (unit.kx) {
      unit.x += unit.kx * dt;
      unit.kx *= Math.exp(-8 * dt);
      if (Math.abs(unit.kx) < 1) unit.kx = 0;
    }
    if (unit.z > 0 || unit.vz > 0) {
      unit.z = (unit.z || 0) + unit.vz * dt;
      unit.vz -= GRAVITY * dt;
      if (unit.z <= 0) { unit.z = 0; unit.vz = 0; }
    }
    if (unit.lean) {
      unit.lean *= Math.exp(-7 * dt);
      if (Math.abs(unit.lean) < .02) unit.lean = 0;
    }
  }

  function addBody(fx, body) {
    fx.bodies.push(body);
    if (fx.bodies.length > 640) fx.bodies.shift();
  }

  // Weapons, colours and instruments leave the hands and land where their own flight takes them.
  function drop(fx, body, t) {
    const mounted = body.mounted || body.kind === "cavalry";
    for (const held of carried(body.army, body.kind, body)) {
      const thrown = {
        ...held, part:"item", army:body.army, scale:body.scale || 1, direction:body.direction, life:body.life,
        x:body.x + rand(-8, 8), y:body.y + rand(-2, 9), z:body.z + (mounted ? 58 : 28), airborne:true, flat:true, trail:0,
        vx:body.direction * rand(...t.vx) * .5 + rand(-150, 150), vz:rand(90, 230) + rand(...t.vz) * .5,
        rot:rand(-1.3, 1.3), spin:(Math.random() < .5 ? -1 : 1) * rand(3, 9)
      };
      if (held.item === "flag" || held.item === "featherlance") snap(fx, thrown, body);
      else addBody(fx, thrown);
    }
  }

  // Colours are shot through the staff: the head topples over with the cloth and the butt drops beside the bearer.
  function snap(fx, staff, body) {
    const high = body.z + ((body.mounted || body.kind === "cavalry") ? 66 : 44), {direction} = body;
    addBody(fx, {...staff, half:"top", z:high + 24, rot:-Math.PI / 2, vx:direction * rand(70, 130), vz:rand(150, 220), spin:direction * rand(3, 4.5)});
    addBody(fx, {...staff, half:"butt", z:high - 22, rot:-Math.PI / 2, vx:-direction * rand(20, 60), vz:rand(20, 70), spin:-direction * rand(2, 3.5)});
    for (let i = 0; i < 14 && fx.drops.length < 700; i++) {
      fx.drops.push({x:body.x, ground:body.y + rand(-4, 8), z:high + rand(-4, 4), vx:rand(-190, 190), vz:rand(20, 260), r:rand(1, 2.4), color:i % 3 ? "#a9844f" : "#e8d2a0", stain:false});
    }
  }

  // One in five men shot or cut down does not drop at once: he stays up for a moment, clutching the wound.
  const DRAMA = .2, lingers = {bullet:true, melee:true, pellet:true, shrapnel:true};
  const acts = {
    // Hands to the throat, a stagger, down on the knees and over.
    throat:{hold:1.5, kneel:.6, sway:.1, spurt:32},
    // Clutching the chest, sinking to the knees.
    chest:{hold:1.1, kneel:.35, sway:.06, spurt:22},
    // Arms flung up, reeling backwards.
    reel:{hold:.7, kneel:2, sway:.3, spurt:26}
  };

  // How often a fatal shell or round shot tears a man apart, and into what.
  const gore = {blast:.75, round:.45};
  const wounds = [
    {sever:"head", pieces:["head"]}, {sever:"arm", pieces:["arm"]}, {pieces:["upper", "legs"]},
    {pieces:["head", "arm", "legs"]}
  ];

  function dismember(fx, body) {
    const wound = wounds[Math.floor(Math.random() * wounds.length)];
    if (wound.sever) addBody(fx, {...body, sever:wound.sever});
    for (const piece of wound.pieces) {
      const heavy = piece === "upper" || piece === "legs";
      addBody(fx, {
        ...body, piece, z:body.z + (piece === "legs" ? 8 : 28), flat:piece === "head" || piece === "arm",
        vx:body.vx * rand(.4, 1.3) + rand(-90, 90), vz:body.vz * (heavy ? rand(.5, .9) : rand(.9, 1.5)),
        spin:(Math.random() < .5 ? -1 : 1) * rand(5, heavy ? 10 : 18)
      });
    }
    spray(fx, body.x, body.y, 24 + body.z, body.direction, 24, 1.5);
  }

  // A cavalryman can go down in several ways: with his horse, off it, or dragged behind it.
  const falls = {
    shot:["collapse", "buckle", "buckle", "rear", "pinned", "bolt", "bolt", "drag"],
    heavy:["flip", "flip", "rear", "buckle", "collapse"]
  };

  // How often a fatal hit tears the horse apart, and what it loses.
  const horseGore = {blast:.8, round:.8, shrapnel:.45, pellet:.4};
  const horseLosses = ["head", "head", "fore", "hind"];

  function tearHorse(fx, body, lost) {
    const forward = body.facing, head = lost === "head";
    for (let i = 0; i < (head ? 1 : 2); i++) {
      addBody(fx, {
        ...body, part:"horsepiece", piece:head ? "head" : "leg", flat:true,
        x:body.x + forward * (head ? 22 : lost === "fore" ? 10 : -12), z:body.z + (head ? 38 : 12),
        vx:body.vx * rand(.4, 1) + forward * rand(-60, 160), vz:rand(220, 420), spin:(Math.random() < .5 ? -1 : 1) * rand(7, 15)
      });
    }
    const x = body.x + forward * (head ? 16 : lost === "fore" ? 10 : -12), height = head ? 34 : 14;
    spray(fx, x, body.y, height, forward, 34, 1.7);
    spray(fx, x, body.y, height, -forward, 14, 1.1);
    addStain(fx, x, body.y + 3, 7, 20);
  }

  function unhorse(fx, body, type) {
    const lost = Math.random() < (horseGore[type] || 0) ? horseLosses[Math.floor(Math.random() * horseLosses.length)] : undefined;
    const list = falls[lost || type === "blast" || type === "round" ? "heavy" : "shot"];
    const fall = list[Math.floor(Math.random() * list.length)];
    const forward = body.facing, {direction} = body;
    if (lost) tearHorse(fx, body, lost);
    const rider = {...body, part:"rider", z:body.z + 24, vx:body.vx + direction * 45, vz:body.vz + 130};
    if (fall === "bolt" || fall === "drag") {
      // The horse wheels about and gallops back the way it came.
      addBody(fx, {...body, part:"bolt", drag:fall === "drag", airborne:false, facing:-forward, vx:-forward * rand(230, 310), vz:0, spin:0, age:0});
      if (fall === "bolt") addBody(fx, rider);
      return;
    }
    const horse = {...body, part:"horse", lost, fall, age:0, airborne:false, spin:0, vz:0, z:0, vx:body.vx * .3};
    if (fall === "buckle") {
      // Nose into the ground; the rider sails on over its head.
      horse.vx = forward * rand(60, 110);
      Object.assign(rider, {vx:forward * rand(180, 320), vz:rand(230, 340), spin:forward * rand(7, 11)});
    } else if (fall === "rear") {
      Object.assign(rider, {vx:-forward * rand(60, 110), vz:rand(60, 120), spin:-forward * rand(1, 3)});
    } else if (fall === "pinned") {
      Object.assign(rider, {x:body.x - forward * 4, y:body.y - 3, z:0, vx:0, vz:0, spin:0, airborne:false, rot:-forward * Math.PI / 2});
    } else if (fall === "flip") {
      Object.assign(horse, {airborne:true, vx:body.vx * .55, vz:body.vz * .4 + 170, spin:direction * rand(5, 8)});
      Object.assign(rider, {vx:body.vx * 1.2 + direction * rand(60, 160), vz:body.vz + rand(160, 260), spin:direction * rand(9, 14)});
    }
    addBody(fx, horse);
    addBody(fx, rider);
  }

  // A field gun knocked out: it stays on the field as wreckage.
  function wreck(fx, unit, army, direction) {
    blast(fx, unit.x, unit.y - 12, 42, true);
    addBody(fx, {x:unit.x, y:unit.y, z:0, vx:0, vz:0, rot:0, spin:0, direction, airborne:false, life:rand(55, 65), trail:0, part:"wreck", scale:1, art:unit.spec.art, paint:unit.spec.paint, face:unit.face});
    for (const dx of [-14, 26]) kill(fx, {x:unit.x + dx, y:unit.y + rand(-6, 6)}, "blast", dx < 0 ? -1 : 1, {kind:"infantry", army, seed:rand(0, 10), facing:-1, scale:1}, false);
  }

  // armed is false for gun crews, who have nothing in their hands.
  function kill(fx, unit, type, direction, look, armed = true) {
    const t = throws[type], weight = unit.type === "armored" ? .72 : 1;
    const base = {
      x:unit.x, y:unit.y, z:unit.z || 0, rot:0, direction, airborne:true, life:BODY_LIFE, trail:0,
      cause:type, unarmed:true, ...look
    };
    if (armed) drop(fx, base, t);
    const body = {
      ...base, vx:direction * rand(...t.vx) * weight, vz:rand(...t.vz) * weight,
      spin:direction * t.spin * rand(.7, 1.2) * weight
    };
    if (look.dramatic) {
      addBody(fx, {...body, act:"chest", age:0, airborne:body.z>1&&!body.mounted,
        fell:body.z>1&&!body.mounted, dismount:!!body.mounted, vx:0, vz:0, spin:0});
    } else if (look.kind === "cavalry") {
      unhorse(fx, body, type);
    } else if ((look.scale || 1) === 1 && Math.random() < (gore[type] || 0)) {
      dismember(fx, body);
    } else if (body.z < 1 && lingers[type] && Math.random() < DRAMA) {
      const names = Object.keys(acts), act = names[Math.floor(Math.random() * names.length)];
      addBody(fx, {...body, act, age:0, airborne:false, vx:act === "reel" ? direction * 70 : 0, vz:0, spin:0});
    } else {
      addBody(fx, body);
    }
    spray(fx, unit.x, unit.y, 27 + base.z, direction, t.blood, type === "round" || type === "blast" ? 1.45 : 1);
  }

  // A projectile burying itself: size 1 is a bullet, 4 is a round shot.
  function impact(fx, x, y, size, direction) {
    for (let i = 0; i < 4 + size * 5 && fx.drops.length < 700; i++) {
      fx.drops.push({
        x, ground:y + rand(-3, 6), z:2, vx:direction * rand(-20, 60) * size ** .5 + rand(-45, 45),
        vz:rand(80, 200) * size ** .5, r:rand(1, 1.8 + size * .5), color:i % 3 ? "#6d5a3d" : "#a99467", stain:false
      });
    }
    for (let i = 0; i < 1 + size; i++) {
      fx.puffs.push({x:x + rand(-6, 6) * size, y:y - rand(0, 5), r:2 + size, grow:10 + size * 9, life:rand(.25, .35 + size * .15), max:.5 + size * .15, color:"#b7a47c", rise:rand(12, 20 + size * 8)});
    }
    fx.stains.push({x, y:y + 1, r:1.5 + size, target:1.5 + size, life:rand(5, 7), scorch:true});
    if (fx.stains.length > 700) fx.stains.shift();
  }

  // Powder smoke drifting from a muzzle. size 1 is a field gun.
  function smoke(fx, x, y, angle, size) {
    const count = Math.ceil(size * 4);
    for (let i = 0; i < count && fx.puffs.length < 220; i++) {
      const push = rand(10, 70) * size;
      fx.puffs.push({x:x + Math.cos(angle) * push * .3, y:y + Math.sin(angle) * push * .3, r:2 + size * rand(2, 5), grow:8 + size * 12,
        vx:Math.cos(angle) * push, life:rand(.35, .55 + size * .5), max:.7 + size * .5, color:i % 2 ? "#e6e3d3" : "#c9c7b8", rise:rand(4, 18)});
    }
  }

  function blast(fx, x, y, radius, onGround) {
    fx.puffs.push({x, y, r:radius * .45, grow:radius * 2.2, life:.14, max:.14, color:"#fff2b8", rise:0});
    fx.puffs.push({x, y, r:10, grow:radius * 3, life:.3, max:.3, ring:true, color:"#f6dfa4", rise:0});
    for (let i = 0; i < 9; i++) {
      fx.puffs.push({x:x + rand(-24, 24), y:y + rand(-18, 10), r:rand(8, 17), grow:rand(14, 34), life:rand(.6, 1.2), max:1.2, color:i < 3 ? "#d98a4a" : "#77746a", rise:rand(18, 55)});
    }
    if (!onGround) return;
    for (let i = 0; i < 26 && fx.drops.length < 700; i++) {
      fx.drops.push({x, ground:y + rand(-8, 30), z:4, vx:rand(-210, 210), vz:rand(130, 460), r:rand(1.5, 4), color:i % 3 ? "#6d5a3d" : "#8d9b66", stain:false});
    }
    addStain(fx, x, y + 14, 20);
    fx.stains[fx.stains.length - 1].scorch = true;
  }

  function update(fx, dt) {
    for (const b of fx.bodies) {
      b.life -= dt;
      if (b.fall || b.part === "bolt" || b.act) b.age += dt;
      if (b.act && !b.fell) {
        const act = acts[b.act], p = b.age / act.hold;
        b.x += b.vx * dt; b.vx *= Math.exp(-3 * dt);
        // Reeling back, rocking on his feet; then the knees give way.
        b.rot = -(b.facing || 1) * act.sway * (Math.min(1, p * 4) + Math.sin(b.age * 11) * .5);
        b.kneeling = p > act.kneel;
        b.trail -= dt;
        if (b.trail <= 0) { spray(fx, b.x + (b.facing || 1) * 3, b.y, act.spurt - (b.kneeling ? 11 : 0), b.facing || 1, 2, .45); b.trail = .16; }
        if (p >= 1) {
          const mounted=b.dismount;
          if (mounted) {
            addBody(fx,{...b,part:"horse",act:null,dismount:false,age:0,fall:"rear",
              z:0,rot:0,vx:0,vz:0,spin:0,airborne:false});
            b.part="rider"; b.dismount=false;
          }
          Object.assign(b, {fell:true, kneeling:false, airborne:true,z:mounted?24:1,
            vz:mounted?120:60,vx:b.direction*(mounted?70:45),spin:mounted?b.direction*2:0,trail:1});
        }
        continue;
      }
      if (b.part === "bolt") {
        b.x += b.vx * dt;
        if (b.x > 1900 || b.x < -100) b.life = 0;
        continue;
      }
      if (b.fall && b.age - dt < horseFalls[b.fall].time && b.age >= horseFalls[b.fall].time && !b.airborne) {
        // The weight of the horse hitting the ground throws up dust.
        impact(fx, b.x, b.y, 3, b.facing);
      }
      if (b.airborne) {
        b.z += b.vz * dt; b.vz -= GRAVITY * dt; b.x += b.vx * dt;
        if (b.spin) b.rot += b.spin * dt;
        else b.rot += (b.direction * Math.PI / 2 - b.rot) * Math.min(1, dt * 7);
        b.trail -= dt;
        const bleeds = b.part !== "item";
        if (bleeds && b.trail <= 0 && b.z > 8) { spray(fx, b.x, b.y, b.z + 18, -b.direction, 1, .35); b.trail = .05; }
        if (b.z <= 0 && b.vz <= 0) {
          b.z = 0;
          if (b.vz < -240) {
            b.vz *= -.25; b.vx *= .55; b.spin *= .45;
            if (bleeds) spray(fx, b.x, b.y, 6, b.direction, 5, .7);
          } else {
            b.airborne = false; b.vz = 0; b.spin = 0;
            if (bleeds) addStain(fx, b.x + b.direction * 8, b.y + 2, 5, rand(9, 15));
          }
        }
      } else {
        // Skid to a halt and settle flat on the nearer side.
        b.x += b.vx * dt; b.vx *= Math.exp(-7 * dt);
        const turns = b.fall ? Math.round(b.rot / TAU) * TAU
          : b.flat ? Math.round(b.rot / Math.PI) * Math.PI : (Math.round(b.rot / Math.PI - .5) + .5) * Math.PI;
        b.rot += (turns - b.rot) * Math.min(1, dt * 14);
      }
    }
    fx.bodies = fx.bodies.filter(b => b.life > 0);
    for (const d of fx.drops) {
      d.x += d.vx * dt; d.z += d.vz * dt; d.vz -= GRAVITY * dt;
      if (d.z <= 0) { d.dead = true; if (d.stain && Math.random() < .5) addStain(fx, d.x, d.ground, d.r * rand(1.1, 2.1)); }
    }
    fx.drops = fx.drops.filter(d => !d.dead);
    for (const s of fx.stains) { s.life -= dt; if (s.r < s.target) s.r = Math.min(s.target, s.r + dt * 9); }
    fx.stains = fx.stains.filter(s => s.life > 0);
    for (const p of fx.puffs) { p.life -= dt; p.r += p.grow * dt; p.y -= p.rise * dt; if (p.vx) { p.x += p.vx * dt; p.vx *= Math.exp(-4 * dt); } }
    fx.puffs = fx.puffs.filter(p => p.life > 0);
  }

  function oval(c, color, x, y, rx, ry) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }

  function drawStains(c, fx) {
    for (const s of fx.stains) {
      c.globalAlpha = Math.min(1, s.life / 5) * (s.scorch ? .45 : .62);
      oval(c, s.scorch ? "#4a4132" : "#7c1f1a", s.x, s.y, s.r * (s.scorch ? 1.7 : 1.25), s.r * .45);
    }
    c.globalAlpha = 1;
  }

  function drawAirborne(c, fx) {
    for (const d of fx.drops) oval(c, d.color, d.x, d.ground - d.z, d.r, d.r);
    for (const p of fx.puffs) {
      c.globalAlpha = Math.max(0, Math.min(1, p.life / p.max)) * .85;
      if (p.ring) { c.strokeStyle = p.color; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x, p.y, p.r, p.r * .65, 0, 0, TAU); c.stroke(); }
      else oval(c, p.color, p.x, p.y, p.r, p.r * .85);
    }
    c.globalAlpha = 1;
  }

  return {create, hit, step, kill, wreck, blast, impact, smoke, spray, update, drawStains, drawAirborne};
})();
