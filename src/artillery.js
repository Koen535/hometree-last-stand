// Gun art and crews, with recoil, reload and muzzle flash animation.
// Guns are drawn facing right; (0,0) is the top of the gun platform.
window.HometreeArtillery = (() => {
  "use strict";

  const TAU = Math.PI * 2, SCALE = 1.1;
  // Barrel pivot, distance from pivot to muzzle, muzzle flash size, and a fixed elevation for high-angle pieces.
  const guns = {
    bombard:{x:2, y:-12, length:30, flash:1.5},
    cannon:{x:0, y:-16, length:35, flash:1.25},
    armstrong:{x:0, y:-16, length:35, flash:1.25},
    gatling:{x:2, y:-17, length:33, flash:.55},
    krupp:{x:0, y:-16, length:39, flash:1.15},
    maxim:{x:2, y:-15, length:34, flash:.6},
    pompom:{x:0, y:-19, length:35, flash:.75},
    fieldgun:{x:0, y:-15, length:43, flash:1},
    // National patterns: `base` borrows another piece's painter and wreck.
    fk96:{x:0, y:-17, length:42, flash:1, base:"fieldgun"},
    qf18:{x:0, y:-17, length:44, flash:1, base:"fieldgun"},
    putilov:{x:0, y:-16, length:45, flash:1.05, base:"fieldgun"},
    type38:{x:0, y:-14, length:43, flash:1, base:"fieldgun"},
    vickers:{x:2, y:-15, length:34, flash:.6, base:"maxim", steel:true},
    mg08:{x:2, y:-15, length:34, flash:.6, base:"maxim", steel:true},
    pm1910:{x:2, y:-14, length:31, flash:.55},
    hotchkiss:{x:2, y:-16, length:35, flash:.65},
    type3:{x:2, y:-13, length:35, flash:.65},
    colt1895:{x:2, y:-16, length:33, flash:.6},
    nordenfelt:{x:0, y:-17, length:31, flash:.9, barrels:5},
    feldl:{x:0, y:-17, length:31, flash:.8, barrels:4, base:"nordenfelt"},
    williams:{x:0, y:-15, length:33, flash:.7},
    mountain:{x:0, y:-12, length:24, flash:.9},
    mitrailleuse:{x:0, y:-16, length:32, flash:.9},
    rocket:{x:-2, y:-17, length:26, flash:1},
    mortar:{x:0, y:-10, length:19, flash:1.4, elevation:-1},
    howitzer:{x:-2, y:-17, length:30, flash:1.3, elevation:-.8},
    sfh02:{x:-3, y:-19, length:42, flash:1.6, elevation:-.62},
    naval:{x:0, y:-21, length:50, flash:1.4},
    armstrongNaval:{x:0, y:-21, length:50, flash:1.4, base:"naval"},
    dogcart:{x:2, y:-17, length:30, flash:.6},
    cupola:{x:2, y:-19, length:32, flash:1.3, elevation:-.75},
    bertha:{x:-4, y:-32, length:72, flash:2.6, elevation:-.95},
    // Marksmen who hold a position with their own arms.
    scout:{x:0, y:-19, length:27, flash:.55},
    sharps:{x:2, y:-14, length:36, flash:.75},
    colts:{x:2, y:-23, length:17, flash:.45},
    squad:{x:3, y:-19, length:29, flash:.8}
  };
  const clamp01 = n => Math.max(0, Math.min(1, n));
  // 0 to 1 while p runs through [from, to].
  const span = (p, from, to) => clamp01((p - from) / (to - from));
  const there = t => Math.sin(t * Math.PI);

  function box(c, color, x, y, w, h) { c.fillStyle = color; c.fillRect(x, y, w, h); }
  function oval(c, color, x, y, rx, ry = rx) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
  function shape(c, color, points) {
    c.fillStyle = color; c.beginPath(); c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
    c.closePath(); c.fill();
  }
  function stroke(c, color, width, x1, y1, x2, y2) {
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }

  function wheel(c, x, y, r, wood, iron, turn = 0) {
    c.lineWidth = 2.4; c.strokeStyle = iron; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.lineWidth = 1.6; c.strokeStyle = wood; c.beginPath(); c.arc(x, y, r - 1.8, 0, TAU); c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + turn;
      stroke(c, wood, 1.4, x, y, x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2));
    }
    oval(c, iron, x, y, 3); oval(c, "#c2a368", x, y, 1.2);
  }

  // A gunner at (x,0) with his leading hand at (hx,hy): the same model and size as a soldier in the line.
  const gunner = (c, x, crew, hx, hy, crouch = 0, arms = true) => window.HometreeUniforms.drawCrewman(c, crew.army, x, hx, hy, crouch, crew.scale, arms);
  const coatOf = crew => window.HometreeUniforms.armies[crew.army].coat;
  const skinOf = crew => window.HometreeUniforms.armies[crew.army].skin || "#dcb592";

  // The man who serves the muzzle of a front-loading piece. He never leaves it, and is painted before the
  // barrel so that the muzzle stands in front of him. (hx,hy) is his hand; without it he grounds his rammer.
  function loader(c, crew, x, hx, hy) {
    const s = crew.scale, grounded = hx === undefined;
    c.save(); c.translate(0, -2);
    if (grounded) {
      stroke(c, "#8a6a40", 2.2, x + 9 * s, 0, x + 9 * s, -44 * s);
      box(c, "#4a3a28", x + 9 * s - 3, -44 * s - 6, 6, 7);
    }
    gunner(c, x, crew, grounded ? x + 9 * s : hx, grounded ? -23 * s : hy);
    c.restore();
  }
  // The rammer going down the muzzle, from in front, with `drive` running 0..1..0.
  function ram(c, crew, x, muzzleX, muzzleY, drive) {
    const head = muzzleX + 1 + (1 - drive) * 13, hand = head + 13;
    loader(c, crew, x, hand - 2, muzzleY + 2);
    return () => {
      stroke(c, "#8a6a40", 2.2, hand + 3, muzzleY, head, muzzleY);
      box(c, "#4a3a28", head - 2, muzzleY - 3.5, 5, 7);
    };
  }

  function barrelFrame(c, gun, angle, back, draw) {
    c.save(); c.translate(gun.x, gun.y); c.rotate(angle); c.translate(-back, 0); draw(); c.restore();
  }

  // Carbine in the hands of the gunner whose shoulder is at the pivot.
  function carbine(c, length, lever = 0) {
    shape(c, "#6b4a2d", [-12, -1, -2, -2.5, 10, -2, 10, 2, -3, 2, -11, 5]);
    stroke(c, "#35332e", 2.2, 8, -1, length, -1.4);
    stroke(c, "#b9bcb5", 1.8, -1, -3, 6, -3);
    if (lever) stroke(c, "#c2a368", 1.8, 0, 2, -2 + lever * 4, 4 + lever * 5);
  }

  // Arms meet the actual grips after elevation and recoil, while their shoulders stay on the figure.
  function grip(c, crew, x, crouch, pivot, angle, back, handX, handY, shoulderOffset = 0) {
    const dx = handX - back, hand = {
      x:pivot.x + Math.cos(angle) * dx - Math.sin(angle) * handY,
      y:pivot.y + Math.sin(angle) * dx + Math.cos(angle) * handY
    };
    stroke(c, coatOf(crew), 3.4 * crew.scale, x + (1 + shoulderOffset) * crew.scale, (-27 + (crouch >= 4 ? 11 : 0)) * crew.scale, hand.x, hand.y);
    oval(c, skinOf(crew), hand.x, hand.y, 2 * crew.scale);
  }

  const bronze = {barrel:"#a9813d", light:"#e0bf6e", band:"#7d5d28"};
  const maximColours = g => g.steel
    ? {jacket:"#606970", light:"#a8b1b5", band:"#454d53", receiver:"#3c4348", muzzle:"#292e32", tripod:"#3a4145"}
    : {jacket:"#565b45", light:"#8f9575", band:"#b99448", receiver:"#3c3d36", muzzle:"#2f302b", tripod:"#3a3b30"};

  // Thin flat steel shields of the quick-firing field guns, seen almost edge on; the flap on top differs by nation.
  const shields = {
    fieldgun:{plate:[6,-33, 11,-33, 11,-4, 6,-4]},
    fk96:{plate:[7,-31, 11,-31, 10,-4, 6,-4]},
    qf18:{plate:[6,-33, 11,-33, 11,-4, 6,-4], flap:[6,-33, 1,-39, 4,-40, 11,-33]},
    putilov:{plate:[6,-34, 11,-34, 12,-4, 7,-4], flap:[6,-34, 9,-38, 13,-37, 11,-34]},
    type38:{plate:[6,-29, 10,-30, 11,-4, 7,-4]}
  };

  // The working parts of each machine gun, drawn along the barrel line from its pivot.
  const mgBodies = {
    // The Russian Maxim with its broad filler cap on top of a fluted jacket.
    pm1910(c, {time = 0, firing}) {
      box(c, "#55603f", 3, -4.5, 21, 9);
      for (const y of [-2, 1]) stroke(c, "#39412a", 1.1, 4, y, 23, y);
      box(c, "#2f302b", 10, -7.5, 8, 3.4); oval(c, "#77805a", 14, -7.8, 3.4, 1.5);
      box(c, "#3a3b34", 24, -3.4, 4, 6.8); box(c, "#24251f", 28, -2, 3, 4);
      box(c, "#3c3d36", -10, -5.5, 14, 10); box(c, "#77805a", -10, -5.5, 14, 2);
      stroke(c, "#2c2a22", 2, -10, -3, -14, -6); stroke(c, "#2c2a22", 2, -10, 2, -14, 4);
      for (let i = 0; i < 3; i++) box(c, "#d8b866", -3, 5 + ((i * 2.8 + (firing ? time * 30 : 0)) % 8), 4, 1.3);
    },
    // Air-cooled Hotchkiss: brass cooling discs and a rigid feed strip through the side.
    hotchkiss(c, {time = 0, firing}) {
      stroke(c, "#3f4245", 3.2, 0, 0, 34, 0); box(c, "#24262a", 32, -2.4, 3, 4.8);
      for (let x = 4; x <= 20; x += 4) { box(c, "#c99d45", x, -5.5, 2.2, 11); box(c, "#ecd083", x, -5.5, 2.2, 2); }
      box(c, "#3b3d3e", -12, -4.5, 16, 9); box(c, "#6a6d6e", -12, -4.5, 16, 1.6);
      const feed = firing ? (time * 14) % 5 : 0;
      box(c, "#b9973f", -12 + feed, 0, 18, 2.2);
      for (let i = 0; i < 5; i++) box(c, "#e8cc72", -11 + feed + i * 3.4, -2.5, 1.6, 3);
      stroke(c, "#5a4028", 3, -10, 4, -13, 9);
    },
    // Japanese Type 3: a close-finned barrel and a flared muzzle.
    type3(c, {time = 0, firing}) {
      stroke(c, "#3f4438", 3, 0, 0, 33, 0);
      for (let x = 3; x <= 23; x += 2.5) box(c, "#666c58", x, -4.8, 1.4, 9.6);
      shape(c, "#2b2d27", [31,-1.8, 35,-3.4, 35,3.4, 31,1.8]);
      box(c, "#4a4e3e", -12, -5, 15, 10); box(c, "#777d63", -12, -5, 15, 1.6);
      const feed = firing ? (time * 14) % 5 : 0;
      box(c, "#d8b866", -9 + feed, -7.5, 14, 2);
      stroke(c, "#5a4028", 2.6, -12, -2, -16, -4); stroke(c, "#5a4028", 2.6, -12, 3, -16, 5);
    },
    // The Colt "potato digger": the gas lever swings beneath the bare barrel.
    colt1895(c, {time = 0, firing}) {
      shape(c, "#444950", [0,-3.4, 14,-3, 14,-2, 33,-1.6, 33,1.6, 14,2, 14,3, 0,3.4]);
      stroke(c, "#8d949a", 1, 2, -2.2, 31, -.8);
      box(c, "#33373c", -12, -5.5, 14, 11); box(c, "#5c636b", -12, -5.5, 14, 2);
      const swing = firing ? (Math.sin(time * 70) + 1) * .5 : 0;
      c.save(); c.translate(12, 3); c.rotate(swing * 1.2);
      stroke(c, "#b9bcb5", 2, 0, 0, 11, 2); oval(c, "#77797a", 0, 0, 1.6);
      c.restore();
      stroke(c, "#6b4a2d", 3, -10, 4, -14, 9);
      box(c, "#5d5a35", -5, 5, 9, 7); box(c, "#3f3d25", -5, 5, 9, 2);
    }
  };

  // Mounts for the machine guns; (2, top) is where the gun rests.
  const tripod = (c, top, reach = 18) => {
    for (const [x, y] of [[-reach - 2, 0], [reach - 10, 0], [reach, 0]]) stroke(c, "#3a3b30", 2.4, 2, top + 3, x, y);
    box(c, "#4b4c40", -2, top + 2, 8, 4);
  };
  const mgMounts = {
    // Sokolov's little wheeled mount with its narrow shield.
    pm1910(c, wheelTurn) {
      stroke(c, "#4d5a38", 3, 2, -8, -26, 0); stroke(c, "#4d5a38", 2, -26, 0, -30, -3);
      box(c, "#4d5a38", -4, -12, 10, 5);
      shape(c, "#66734a", [9,-28, 13,-29, 14,-6, 10,-5]); stroke(c, "#8a9769", 1.2, 10, -26, 11, -8);
      wheel(c, -1, -7.5, 7.5, "#77805a", "#2e3025", wheelTurn);
    },
    hotchkiss(c) { tripod(c, -16); stroke(c, "#3a3b30", 2, -10, -6, 12, -6); },
    type3(c) {
      tripod(c, -13, 23);
      for (const x of [-23, 24]) stroke(c, "#6b4a2d", 2.2, x - 4, -2, x + 4, -2);
    },
    colt1895(c) { tripod(c, -16); oval(c, "#5a4028", -12, -7, 5, 2); stroke(c, "#3a3b30", 2, -12, -7, -6, -6); }
  };
  // A crouching gunner behind one of the machine guns above.
  const machineGun = (name, {crouch = 7, hand = -16, steam = false} = {}) => (c, g, {angle, firing, time, kick, crew, wheelTurn}) => {
    const shake = firing ? Math.sin(time * 90) * 1.1 : 0;
    gunner(c, -27, crew, -14 - shake, hand, crouch);
    mgMounts[name](c, wheelTurn);
    barrelFrame(c, g, angle, shake + kick, () => mgBodies[name](c, {time, firing}));
    if (steam && firing) for (let i = 0; i < 2; i++) {
      const rise = (time * 1.3 + i * .5) % 1;
      oval(c, `rgba(240,240,230,${.5 * (1 - rise)})`, 18 - rise * 6, -22 - rise * 16, 2 + rise * 4);
    }
  };
  // The barrels of a Nordenfelt or Feldl, side by side under their frame.
  function volleyBarrels(c, count) {
    box(c, "#5b5f63", -13, -7, 17, 14); box(c, "#8a8f93", -13, -7, 17, 2.4);
    for (let i = 0; i < count; i++) {
      const y = -5 + i * 10 / (count - 1);
      stroke(c, i % 2 ? "#4a4e52" : "#6f757a", 1.8, 4, y, 31, y);
    }
    box(c, "#c99d45", 16, -7, 2.6, 14); box(c, "#c99d45", 28, -7, 2.6, 14);
    box(c, "#4f4a3d", -8, -16, 9, 9); box(c, "#c99d45", -9, -17, 11, 2.4);
  }

  // Each painter receives: angle, since (seconds since firing), p (reload progress 0..1), kick (1 just after firing),
  // crew (the gunners' army and their size relative to the piece).
  const painters = {
    bombard(c, g, {angle, p, kick, crew}) {
      const slide = kick * 6;
      const ramming = there(span(p, .12, .45)), loading = span(p, .48, .68), lighting = span(p, .86, 1);
      const muzzleX = g.x + Math.cos(angle) * g.length - slide, muzzleY = g.y + Math.sin(angle) * g.length;
      gunner(c, -30, crew, -20 + lighting * 4, -16);
      stroke(c, "#5b452c", 1.6, -24, -10, -12 + lighting * 6, -21); oval(c, p > .8 ? "#ffb23e" : "#7a3b22", -12 + lighting * 6, -21, 1.8);
      const ball = loading > 0 && loading < 1 ? {x:muzzleX + (1 - loading) * 4, y:muzzleY + (1 - loading) * 18} : null;
      let rammer = null;
      if (ramming > 0) rammer = ram(c, crew, muzzleX - 2, muzzleX, muzzleY, ramming);
      else loader(c, crew, muzzleX - 2, ball && ball.x + 4, ball?.y);
      // Oak bed with a chock holding the chamber; no wheels.
      shape(c, "#5f4327", [-24 - slide, -6, 24 - slide, -8, 26 - slide, 0, -26 - slide, 0]);
      box(c, "#86653c", -22 - slide, -6, 45, 2.4);
      shape(c, "#4b341f", [-24 - slide, -6, -16 - slide, -17, -12 - slide, -6]);
      for (const x of [-18, 0, 17]) box(c, "#2f2b26", x - slide, -8, 3, 8);
      barrelFrame(c, g, angle, slide, () => {
        box(c, "#3d3a36", -15, -5.5, 14, 11);
        shape(c, "#4c4842", [-2, -8, 27, -10, 30, -11, 30, 11, 27, 10, -2, 8]);
        stroke(c, "#6d675d", 2, 0, -5, 27, -7);
        for (const x of [-1, 7, 15, 23]) { box(c, "#2b2825", x, -10, 3, 20); box(c, "#777064", x, -10, 3, 3); }
        oval(c, "#171512", 30, 0, 3, 8);
      });
      for (const [x, y] of [[28, -4], [36, -4], [32, -10]]) { oval(c, "#8f8d82", x, y, 4); oval(c, "#b3b0a3", x - 1, y - 1, 1.4); }
      if (ball) oval(c, "#9a988c", ball.x, ball.y, 6);
      rammer?.();
    },

    cannon(c, g, {angle, p, kick, crew, paint, wheelTurn}) {
      const slide = kick * 9, metal = {...bronze, ...paint}, wood = paint?.carriage || "#6e7a52";
      const ramming = there(span(p, .2, .62));
      const muzzleX = g.x + Math.cos(angle) * g.length - slide, muzzleY = g.y + Math.sin(angle) * g.length;
      gunner(c, -32 - slide * .4, crew, -22, -15);
      let rammer = null;
      if (ramming > 0) rammer = ram(c, crew, muzzleX - 2, muzzleX, muzzleY, ramming);
      else loader(c, crew, muzzleX - 2 + slide);
      c.save(); c.translate(-slide, 0);
      shape(c, wood, [-3, -18, 7, -15, -22, -1, -32, 0, -32, -4]);
      stroke(c, "#3a352c", 2, -32, -1, -36, -2);
      box(c, wood, -8, -18, 18, 6);
      c.restore();
      barrelFrame(c, g, angle, slide, () => {
        // Cast bronze tube with its reinforce rings, muzzle swell and cascabel.
        shape(c, metal.barrel, [-13, -6.5, 2, -6, 30, -4, 35, -5.5, 35, 5.5, 30, 4, 2, 6, -13, 6.5]);
        stroke(c, metal.light, 1.6, -10, -3.5, 31, -2);
        for (const [x, h] of [[-13, 14], [-3, 13.5], [9, 11], [32, 11.5]]) box(c, metal.band, x, -h / 2, 2.5, h);
        oval(c, metal.barrel, -16, 0, 2.8); oval(c, metal.band, 35, 0, 1.6, 4);
      });
      wheel(c, 1 - slide, -12, 12, wood, "#2f2b26", slide / 12 + wheelTurn);
      if (ramming > 0 && ramming < .5) box(c, "#e8e0c6", muzzleX - 1, muzzleY - 3, 7, 6);
      rammer?.();
    },

    armstrong(c, g, {angle, p, kick, crew, wheelTurn}) {
      const slide=kick*8, open=span(p,.12,.25)-span(p,.72,.86), bring=span(p,.3,.67);
      gunner(c,-34-slide*.4,crew,bring>0&&bring<1?-27+bring*16:-24,-17);
      c.save(); c.translate(-slide,0);
      shape(c,"#655c48",[-4,-17,7,-15,-24,-1,-34,0,-33,-4]);
      stroke(c,"#34302a",2,-34,-1,-38,-3);
      box(c,"#655c48",-8,-18,18,6); c.restore();
      barrelFrame(c,g,angle,slide,()=>{
        shape(c,"#4c4039",[-16,-7,1,-7,30,-4,35,-5,35,5,30,4,1,7,-16,7]);
        stroke(c,"#9c8875",1.5,-14,-4,31,-2);
        for(const [x,h] of [[-16,15],[-3,14],[12,11],[32,11]]) box(c,"#302b28",x,-h/2,2,h);
        box(c,"#241f1d",-19-open*4,-4,5,8);
        box(c,"#aaa095",-11,-8-open*10,5,15);
        stroke(c,"#c6b8a5",1.5,-8,-8-open*10,-12,-12-open*10);
        oval(c,"#171513",35,0,1.5,4);
        if(bring>0&&bring<1) {
          const x=-31+bring*15;
          box(c,"#c6a05a",x,-3,8,6);
          shape(c,"#73716b",[x+8,-3,x+12,0,x+8,3]);
        }
      });
      wheel(c,1-slide,-12,12,"#80765e","#302c28",slide/12+wheelTurn);
    },

    gatling(c, g, {angle, firing, time, kick, crew, wheelTurn}) {
      const spin = firing ? time * 26 : 0;
      const crank = {x:-12 + Math.cos(spin * .6) * 4, y:-15 + Math.sin(spin * .6) * 4};
      gunner(c, -27, crew, crank.x, crank.y);
      shape(c, "#6d5636", [-2, -13, 5, -11, -20, 0, -27, 0]);
      barrelFrame(c, g, angle, kick * 1.2, () => {
        box(c, "#3c3b37", -2, -5.5, 31, 11);
        for (let i = 0; i < 6; i++) {
          const a = spin + i * TAU / 6, y = Math.sin(a) * 4.6;
          stroke(c, Math.cos(a) > 0 ? "#8d918c" : "#4d524e", 2, 4, y, 33, y);
        }
        for (const x of [5, 21, 30]) { box(c, "#c99d45", x, -6.5, 3, 13); box(c, "#ecd083", x, -6.5, 3, 3); }
        oval(c, "#c99d45", -4, 0, 7, 7.5); oval(c, "#8a6a2c", -4, 0, 3, 3.5);
        // Gravity-fed magazine standing on the breech.
        box(c, "#4f4a3d", -3, -20, 7, 14); box(c, "#c99d45", -4, -21, 9, 2.5);
        for (let i = 0; i < 4; i++) box(c, "#d8b866", -1, -17 + i * 3 + (firing ? (time * 20) % 3 : 0), 3, 1.4);
      });
      stroke(c, "#c99d45", 2, -6, -15, crank.x, crank.y); oval(c, "#5d451d", crank.x, crank.y, 1.8);
      wheel(c, 3, -10, 10.5, "#8a6b40", "#2f2b26", wheelTurn);
    },

    krupp(c, g, {angle, p, since, kick, crew, paint, wheelTurn}) {
      const slide = kick * 8, wood = paint?.carriage || "#3f5470", rim = paint?.wheel || "#4b6182";
      const open = span(p, .12, .26) - span(p, .72, .86);
      const bring = span(p, .28, .68);
      gunner(c, -34 + bring * 6, crew, bring > 0 && bring < 1 ? -26 + bring * 16 : -24, -17);
      c.save(); c.translate(-slide, 0);
      shape(c, wood, [-4, -17, 6, -15, -24, -1, -32, 0, -31, -4]);
      stroke(c, "#20272f", 1.8, -32, -1, -37, -4);
      stroke(c, "#20272f", 2.2, -5, -6, -5, -15); oval(c, "#8d9398", -5, -6, 2.4);
      c.restore();
      barrelFrame(c, g, angle, slide, () => {
        // Built-up steel tube: heavy hooped breech with a sliding wedge block.
        box(c, "#2b3137", -14, -7, 17, 14);
        shape(c, "#384048", [3, -6, 16, -5.5, 16, -4.5, 39, -3.5, 39, 3.5, 16, 4.5, 16, 5.5, 3, 6]);
        stroke(c, "#8794a0", 1.5, -12, -4.5, 37, -2);
        for (const x of [2, 14, 36]) box(c, "#1b1f23", x, x === 36 ? -4.5 : -6.5, 2.5, x === 36 ? 9 : 13);
        const wedge = open * 8;
        box(c, "#9aa2a8", -10, -8 - wedge, 6, 16); stroke(c, "#d0d4d6", 1.8, -7, -8 - wedge, -11, -13 - wedge);
        oval(c, "#111315", 39, 0, 1.4, 2.6);
      });
      if (bring > 0 && bring < 1) { const x = -26 + bring * 16; box(c, "#c9a34c", x - 4, -20, 8, 5); shape(c, "#3b4146", [x + 4, -20, x + 9, -17.5, x + 4, -15]); }
      wheel(c, 1 - slide, -11.5, 11.5, rim, "#20272f", slide / 11 + wheelTurn);
      if (since < .5) oval(c, `rgba(225,224,210,${.7 - since})`, -13 - since * 12, -22 - since * 20, 3 + since * 10);
    },

    maxim(c, g, {angle, firing, time, kick, crew}) {
      const shake = firing ? Math.sin(time * 90) * 1.1 : 0, metal = maximColours(g);
      gunner(c, -25, crew, -13 - shake, -17, 7);
      for (const [x, y] of [[-20, 0], [6, 0], [18, 0]]) stroke(c, metal.tripod, 2.4, 2, -11, x, y);
      box(c, "#5d5a35", -8, -8, 11, 8); box(c, "#3f3d25", -8, -8, 11, 2);
      barrelFrame(c, g, angle, shake + kick, () => {
        // Water jacket, boxy receiver and spade grips.
        box(c, metal.jacket, 4, -5.5, 25, 11); stroke(c, metal.light, 1.6, 5, -3, 28, -3);
        box(c, metal.band, 3, -6, 3, 12); box(c, metal.band, 27, -6, 3, 12);
        box(c, metal.muzzle, 29, -2, 5, 4);
        box(c, metal.receiver, -10, -6, 14, 11); box(c, metal.band, -10, -6, 14, 2);
        stroke(c, "#2c2a22", 2, -10, -3, -15, -6); stroke(c, "#2c2a22", 2, -10, 2, -15, 4);
        stroke(c, "#c9b98a", 3.4, -2, 1, -4, 10);
        for (let i = 0; i < 4; i++) box(c, "#d8b866", -5.5, 2 + ((i * 2.6 + (firing ? time * 30 : 0)) % 10), 4.5, 1.3);
      });
      if (firing) for (let i = 0; i < 2; i++) {
        const rise = (time * 1.3 + i * .5) % 1;
        oval(c, `rgba(240,240,230,${.5 * (1 - rise)})`, 18 - rise * 6, -22 - rise * 16, 2 + rise * 4);
      }
    },

    pompom(c, g, {angle, firing, time, kick, crew, wheelTurn}) {
      const recoil=firing?Math.sin(time*35):kick*3;
      gunner(c, -30, crew, -15-recoil, -20, 4);
      shape(c, "#6b7350", [-30,-2, -7,-16, 5,-15, 11,-2, 4,0, -26,2]);
      stroke(c, "#343a32", 2, -28, 0, -38, -3);
      barrelFrame(c, g, angle, recoil, () => {
        box(c, "#343b3c", -11,-7, 15,14);
        box(c, "#596264", 4,-6, 24,12);
        stroke(c, "#a2aa9e", 1.5, 5,-4, 27,-4);
        for(const x of [3,26]) box(c, "#303738", x,-7, 3,14);
        box(c, "#303738", 28,-2.5, 7,5);
        stroke(c, "#c8a75e", 3, -3,4, -7,13);
        for(let i=0;i<4;i++) box(c, "#ddbd73", -8,5+i*2, 4,1.3);
      });
      wheel(c, 1, -12, 12, "#8a835f", "#343a32", recoil/12 + wheelTurn);
    },

    pm1910:machineGun("pm1910", {crouch:10, hand:-14, steam:true}),
    hotchkiss:machineGun("hotchkiss"),
    type3:machineGun("type3", {crouch:10, hand:-13}),
    colt1895:machineGun("colt1895"),

    nordenfelt(c, g, {angle, p, since, kick, crew, wheelTurn}) {
      const slide = kick * 4, pull = since < .5 ? there(span(since, 0, .5)) : there(span(p, .3, .7));
      gunner(c, -29, crew, -17 - pull * 6, -18);
      shape(c, "#6d5636", [-3,-17, 6,-14, -22,0, -33,0, -33,-4]);
      barrelFrame(c, g, angle, slide, () => {
        volleyBarrels(c, g.barrels);
        stroke(c, "#c2a368", 2.2, -10, -2, -17 - pull * 6, -5);
      });
      wheel(c, 1 - slide, -11, 11, "#8a6b40", "#2f2b26", slide / 11 + wheelTurn);
    },

    // The Williams gun: a little breech-loading one-pounder worked by a crank.
    williams(c, g, {angle, firing, time, kick, crew, wheelTurn}) {
      const spin = firing ? time * 22 : 0;
      const crank = {x:-9 + Math.cos(spin) * 3.5, y:-13 + Math.sin(spin) * 3.5};
      gunner(c, -28, crew, crank.x, crank.y);
      shape(c, "#7d7458", [-2,-14, 5,-11, -22,0, -31,0, -30,-3]);
      barrelFrame(c, g, angle, kick * 3, () => {
        box(c, "#3a3d40", -11, -5, 17, 10); box(c, "#6d7276", -11, -5, 17, 2);
        shape(c, "#4b5055", [6,-3.4, 33,-2.4, 33,2.4, 6,3.4]); stroke(c, "#9aa0a4", 1.1, 8, -1.8, 31, -1.2);
        box(c, "#26282b", 31, -3.4, 2.5, 6.8);
        box(c, "#c99d45", -3, -9, 7, 4);
      });
      stroke(c, "#8d9398", 2, -4, -14, crank.x, crank.y); oval(c, "#5d451d", crank.x, crank.y, 1.8);
      wheel(c, 1, -10, 10, "#7d7458", "#2f2b26", wheelTurn);
    },

    fieldgun(c, g, {angle, since, p, kick, crew, paint, type, wheelTurn}) {
      const slide = kick * 12, body = paint?.carriage, shine = paint?.shine;
      const shield = shields[type] || shields.fieldgun;
      const open = span(p, .08, .2) - span(p, .7, .82);
      const bring = span(p, .24, .66);
      gunner(c, -30, crew, bring > 0 && bring < 1 ? -24 + bring * 14 : -20, -15, 7);
      // Box trail with its spade dug in behind.
      shape(c, body || "#5c6045", [-2, -15, 6, -12, -28, 0, -38, 0, -37, -4]);
      shape(c, "#3f4230", [-38, -5, -42, 3, -34, 1]);
      barrelFrame(c, g, angle, 0, () => {
        box(c, "#454934", -12, 1, 34, 5.5); box(c, "#8b9070", -12, 1, 34, 1.4);
        c.save(); c.translate(-slide, 0);
        box(c, "#525741", -15, -5.5, 15, 8.5);
        shape(c, "#6a7052", [0, -4, 43, -2.6, 43, 2, 0, 3]);
        stroke(c, "#a3a988", 1.2, 0, -2.5, 41, -1.5);
        box(c, "#3b3e2d", g.length - 3, -3.6, 3, 6.6);
        // The 18-pounder carries its rope-wrapped recuperator above the barrel, the Putilov a long cradle below.
        if (type === "qf18") {
          box(c, "#b09664", -8, -10.5, 31, 6);
          for (let x = -6; x < 22; x += 2.6) stroke(c, "#80693f", .9, x, -10, x + 1.2, -5);
          box(c, "#33362a", 22, -12, 5, 7.5); box(c, "#cdbb84", g.length - 4, -4.2, 2, 8);
        }
        if (type === "putilov") { box(c, "#525741", -10, 3, 33, 4); oval(c, "#3b3e2d", 23, 5, 2.4); }
        if (open > .2) box(c, "#17180f", -16, -4, 3, 6);
        else box(c, "#c2a368", -16, -3, 2.5, 4);
        c.restore();
      });
      // Flat riveted steel shield in front of the crew, with a lit leading edge.
      const [x1, y1, x2, y2, x3, y3, x4, y4] = shield.plate;
      shape(c, body || "#646b47", shield.plate);
      if (shield.flap) shape(c, body || "#646b47", shield.flap);
      shape(c, "#00000030", shield.plate);
      stroke(c, shine || "#8b9270", 1.2, x2, y2, x3, y3);
      stroke(c, "#2e3124", .8, x1, y1, x4, y4);
      for (const t of [.12, .5, .88]) oval(c, "#2e3124", x1 + (x4 - x1) * t + 2.2, y1 + (y4 - y1) * t, .8);
      wheel(c, 1, -12.5, 13.5, shine || "#73785a", "#2e3025", wheelTurn);
      // The FK 96 carried two gunners on seats at the axle.
      if (type === "fk96") { stroke(c, "#2e3025", 1.6, 16, -10, 21, -15); box(c, body || "#5c6045", 17, -18, 9, 3); }
      if (bring > 0 && bring < 1) { const x = -24 + bring * 14; box(c, "#d1aa52", x - 4, -19, 9, 3.6); shape(c, "#8a8d7a", [x + 5, -19, x + 10, -17.2, x + 5, -15.4]); }
      // The spent brass case flies out as the breech opens.
      const eject = span(p, .1, .34);
      if (eject > 0 && eject < 1 && since < 2) {
        c.save(); c.translate(-18 - eject * 16, -17 - there(eject) * 12 + eject * 15); c.rotate(-eject * 8);
        box(c, "#e0bb62", -4, -1.6, 8, 3.2); c.restore();
      }
    },

    // A buckskinned scout working the lever of his Winchester.
    scout(c, g, {angle, p, kick, crew, paint}) {
      const lever = there(span(p, .2, .8));
      gunner(c, -8, crew, 0, 0, 4, false);
      barrelFrame(c, g, angle, kick * 2, () => {
        if (paint?.smallArm) window.HometreeUniforms.drawLongArm(c, paint.smallArm, g.length);
        else carbine(c, g.length, lever);
      });
      grip(c, crew, -8, 4, g, angle, kick * 2, 0, 2, -1);
      grip(c, crew, -8, 4, g, angle, kick * 2, 9, 2, 1);
    },

    // A buffalo hunter's long Sharps on cross sticks, with its brass telescope.
    sharps(c, g, {angle, p, since, kick, crew}) {
      stroke(c, "#6b4a2d", 1.8, 12, 0, 20, -15); stroke(c, "#6b4a2d", 1.8, 24, 0, 16, -15);
      gunner(c, -13, crew, 0, 0, 9, false);
      barrelFrame(c, g, angle, kick * 4, () => {
        carbine(c, g.length);
        box(c, "#c9a34c", -2, -6.5, 17, 2.6); box(c, "#8a6a2c", 12, -7, 3, 3.6);
      });
      grip(c, crew, -13, 9, g, angle, kick * 4, 0, 2, -1);
      grip(c, crew, -13, 9, g, angle, kick * 4, 9, 2, 1);
      if (since < .6) oval(c, `rgba(232,230,216,${.6 - since})`, 36 + since * 14, -15 - since * 16, 3 + since * 12);
    },

    // An officer with a Colt in each hand.
    colts(c, g, {angle, since, p, crew}) {
      const recoil = since < .12 ? 2 * (1 - since / .12) : 0;
      gunner(c, -10, crew, 0, 0, 0, false);
      for (const dy of [6, 0]) {
        const pivot = {x:g.x, y:g.y + dy};
        barrelFrame(c, pivot, angle, recoil, () => {
          box(c, "#4a3a28", 4, -1, 3, 6); box(c, "#8d939a", 5, -3.5, 7, 4.5); box(c, "#c3c8cc", 11, -3, 7, 2);
        });
        grip(c, crew, -10, 0, pivot, angle, recoil, 5, 1, dy ? -1 : 1);
      }
      if (p > .1 && p < .5) box(c, "#e0bb62", -4 - p * 20, -18 + p * 30, 3, 1.6);
    },

    // Three dismounted troopers firing by section with their trapdoor Springfields.
    squad(c, g, {angle, p, kick, crew, paint}) {
      const open = there(span(p, .2, .75)), smallArm = paint?.smallArm || window.HometreeUniforms.armies[crew.army]?.arm;
      for (const [dx, dy, crouch] of [[-22, -3, 1], [-9, 0, 8], [6, 2, 10]]) {
        c.save(); c.translate(dx, dy);
        const pivot={x:0, y:g.y + crouch * .6}, aim=angle + open * .12;
        gunner(c, -7, crew, 0, 0, crouch, false);
        barrelFrame(c, pivot, aim, kick * 3, () => {
          if (smallArm) window.HometreeUniforms.drawLongArm(c, smallArm, 24);
          else carbine(c, 24, open);
        });
        grip(c, crew, -7, crouch, pivot, aim, kick * 3, 0, 2, -1);
        grip(c, crew, -7, crouch, pivot, aim, kick * 3, 9, 2, 1);
        c.restore();
      }
    },

    // Short light gun that came apart into mule loads.
    mountain(c, g, {angle, p, kick, crew, paint, wheelTurn}) {
      const slide = kick * 9, bring = span(p, .25, .65);
      // Some screw guns and mountain howitzers were still charged from the muzzle.
      const fromFront = paint?.muzzle, ramming = fromFront ? there(span(p, .25, .65)) : 0;
      const muzzleX = g.x + Math.cos(angle) * g.length - slide, muzzleY = g.y + Math.sin(angle) * g.length;
      let rammer = null;
      gunner(c, -27, crew, !fromFront && bring > 0 && bring < 1 ? -22 + bring * 12 : -18, -12, 7);
      if (ramming > 0) rammer = ram(c, crew, muzzleX - 1, muzzleX, muzzleY, ramming);
      else if (fromFront) loader(c, crew, muzzleX - 1 + slide);
      shape(c, paint?.carriage || "#6b6f4d",  [-2, -13, 6, -11, -18, 0, -27, 0, -27, -3]);
      barrelFrame(c, g, angle, slide, () => {
        shape(c, "#4a5058", [-11, -6.5, 4, -6, 24, -4.5, 24, 4.5, 4, 6, -11, 6.5]);
        stroke(c, "#9aa4ae", 1.4, -8, -3.5, 22, -2.5);
        box(c, "#22262b", -11, -7, 3, 14); box(c, "#22262b", 21, -5.5, 3, 11);
      });
      wheel(c, 1 - slide * .6, -9, 9, paint?.carriage || "#7a7f58", "#2f2b26", slide / 9 + wheelTurn);
      if (!fromFront && bring > 0 && bring < 1) oval(c, "#c9a34c", -22 + bring * 12, -13, 4, 2.6);
      rammer?.();
    },

    // Reffye's bronze-jacketed bundle of 25 barrels, loaded a plate at a time.
    mitrailleuse(c, g, {angle, p, since, kick, crew, wheelTurn}) {
      const slide = kick * 4, load = span(p, .3, .7);
      const turning = since < .35 ? since * 30 : 0;
      gunner(c, -30, crew, load > 0 && load < 1 ? -22 + load * 10 : -17 + Math.cos(turning) * 3, -16 + Math.sin(turning) * 3);
      shape(c, "#6e7a52", [-3, -17, 6, -14, -22, 0, -34, 0, -34, -4]);
      barrelFrame(c, g, angle, slide, () => {
        box(c, "#8f7038", -12, -8, 44, 16); box(c, "#d0b06a", -12, -8, 44, 3);
        for (const x of [-12, 8, 29]) box(c, "#64481f", x, -9, 3, 18);
        for (let y = -5; y <= 5; y += 3.3) oval(c, "#211a10", 32, y, 1.4, 1.2);
        box(c, "#55585a", -18, -6, 6, 12); stroke(c, "#c2a368", 2, -18, 0, -22, 4);
      });
      wheel(c, 1 - slide, -12, 12, "#6e7a52", "#2f2b26", slide / 12 + wheelTurn);
      if (load > 0 && load < 1) box(c, "#b9bcb5", -22 + load * 10, -26, 5, 8);
    },

    rocket(c, g, {angle, p, since, crew}) {
      const set = span(p, .35, .65);
      gunner(c, -30, crew, set > 0 && set < 1 ? -24 + set * 18 : -22, -18);
      for (const x of [-18, 2, 14]) stroke(c, "#5f4a2f", 2.4, -2, -14, x, 0);
      barrelFrame(c, g, angle, 0, () => {
        box(c, "#565b45", -20, 1, 46, 3); box(c, "#565b45", -20, -5, 3, 8); box(c, "#8b9070", -20, 3, 46, 1.4);
        if (p >= .65) {
          box(c, "#4b4f55", -12, -4.5, 24, 6); shape(c, "#b8382c", [12, -4.5, 20, -1.5, 12, 1.5]);
          oval(c, p > .9 ? "#ffb23e" : "#3a2c1e", -13, -1.5, 2);
        }
      });
      if (set > 0 && set < 1) box(c, "#4b4f55", -30 + set * 18, -22, 20, 6);
      if (since < .7) for (let i = 0; i < 3; i++) oval(c, `rgba(228,224,208,${.75 - since})`, -20 - i * 9 - since * 30, -12 + i * 2, 5 + since * 14);
    },

    // Squat high-angle mortar on a heavy bed, loaded from the muzzle.
    mortar(c, g, {angle, p, kick, crew}) {
      const drop = span(p, .3, .7), sink = kick * 4, dropping = drop > 0 && drop < 1;
      const muzzleX = g.x + Math.cos(angle) * g.length, muzzleY = g.y + Math.sin(angle) * g.length;
      // The bomb is lifted over the mouth and let fall.
      const bomb = {x:muzzleX + (1 - drop) * 8, y:muzzleY - 10 + drop * 10};
      gunner(c, -28, crew, -18, -14, 5);
      loader(c, crew, muzzleX + 10, dropping ? bomb.x + 3 : muzzleX + 4, dropping ? bomb.y : -16);
      barrelFrame(c, g, angle, sink, () => {
        shape(c, "#3f4348", [-9, -8, 17, -9, 20, -10, 20, 10, 17, 9, -9, 8]);
        stroke(c, "#8d949a", 1.6, -6, -5, 17, -6);
        box(c, "#24272a", 6, -10, 3, 20); oval(c, "#131416", 20, 0, 2.4, 7);
      });
      shape(c, "#6b5031", [-20, -2 + sink, -14, -12 + sink, 12, -12 + sink, 20, -2 + sink]);
      box(c, "#4b3823", -22, -3 + sink, 44, 5);
      for (const x of [-16, 0, 16]) oval(c, "#2b2825", x, -1 + sink, 2);
      for (const [x, y] of [[26, -5], [34, -5], [30, -12]]) oval(c, "#33363a", x, y, 4.5);
      if (dropping) oval(c, "#33363a", bomb.x, bomb.y, 4.5);
    },

    howitzer(c, g, {angle, p, kick, crew, wheelTurn}) {
      const slide = kick * 9, open = span(p, .1, .22) - span(p, .7, .82), bring = span(p, .28, .66);
      gunner(c, -33, crew, bring > 0 && bring < 1 ? -26 + bring * 16 : -22, -18);
      shape(c, "#5c6045", [-2, -17, 8, -13, -30, 0, -42, 0, -40, -5]);
      barrelFrame(c, g, angle, 0, () => {
        box(c, "#3f4230", -12, 3, 30, 7);
        c.save(); c.translate(-slide, 0);
        box(c, "#525741", -16, -8, 18, 13);
        shape(c, "#6a7052", [2, -7, 30, -6, 30, 6, 2, 5]);
        stroke(c, "#a3a988", 1.4, 3, -5, 28, -4);
        box(c, "#3b3e2d", 27, -7, 4, 14); oval(c, "#15160f", 31, 0, 1.6, 4.5);
        if (open > .2) box(c, "#17180f", -17, -6, 3, 9);
        c.restore();
      });
      shape(c, "#646b47", [5, -30, 16, -33, 20, -22, 18, -4, 7, -1]);
      wheel(c, 1, -13, 14, "#73785a", "#2e3025", wheelTurn);
      if (bring > 0 && bring < 1) box(c, "#d1aa52", -30 + bring * 16, -23, 9, 6);
    },

    // The German 15 cm heavy field howitzer of 1902: no shield, a long fat barrel over its recoil
    // cylinder, and flat plates hinged round the wheels to stop them sinking.
    sfh02(c, g, {angle, p, kick, crew, wheelTurn}) {
      const slide = kick * 11, open = span(p, .1, .22) - span(p, .72, .84), bring = span(p, .28, .68);
      gunner(c, -42, crew, bring > 0 && bring < 1 ? -34 + bring * 18 : -30, -20);
      gunner(c, 17, crew, 8, -16, 6);
      shape(c, "#4d5356", [-4, -19, 9, -14, -36, 0, -50, 0, -48, -7]);
      shape(c, "#2f3336", [-50, -7, -55, 3, -45, 1]);
      barrelFrame(c, g, angle, 0, () => {
        box(c, "#3a4043", -15, 5, 40, 8); box(c, "#8a959a", -15, 5, 40, 1.6); box(c, "#24282a", 24, 6, 4, 6);
        c.save(); c.translate(-slide, 0);
        box(c, "#454c4f", -19, -10, 21, 16);
        shape(c, "#626b6f", [2, -9, 22, -8, 22, -6.5, 42, -6, 42, 6, 22, 6.5, 22, 7, 2, 6]);
        stroke(c, "#b0babd", 1.5, 3, -6.5, 40, -3.8);
        for (const x of [3, 21]) box(c, "#353b3e", x, -10, 3, 18);
        box(c, "#353b3e", 39, -7.5, 4, 15); oval(c, "#101213", 43, 0, 1.8, 5);
        if (open > .2) box(c, "#17180f", -20, -8, 3, 11);
        c.restore();
      });
      wheel(c, 1, -15, 15, "#6d7578", "#2a2e30", wheelTurn);
      for (let i = 0; i < 10; i++) {
        c.save(); c.translate(1, -15); c.rotate(i * TAU / 10 + .2 + wheelTurn);
        box(c, "#2a2e30", 14, -4.2, 4.5, 8.4); box(c, "#8a959a", 17.5, -4.2, 1, 8.4);
        c.restore();
      }
      if (bring > 0 && bring < 1) { const x = -34 + bring * 18; box(c, "#3f4548", x - 6, -25, 12, 8); box(c, "#c9a34c", x - 6, -25, 3, 8); }
    },

    // Belgian carabiniers hauled their Maxims on a little cart behind a pair of draught dogs.
    dogcart(c, g, {angle, firing, time, kick, crew, wheelTurn}) {
      const shake = firing ? Math.sin(time * 90) : 0;
      for (const [x, coat] of [[30, "#8a6338"], [22, "#4b3524"]]) {
        oval(c, coat, x, -8, 10, 5.5); oval(c, coat, x + 10, -13, 4.5, 4); shape(c, coat, [x + 8, -16, x + 9, -20, x + 12, -16]);
        oval(c, "#201812", x + 14, -12, 1.4, 1.2);
        for (const leg of [-6, -2, 4, 8]) stroke(c, coat, 2, x + leg, -5, x + leg, 0);
        stroke(c, coat, 1.8, x - 9, -10, x - 13, -15 + Math.sin(time * 4 + x) * 2);
      }
      gunner(c, -25, crew, -13 - shake, -18, 6);
      box(c, "#5f6246", -14, -13, 26, 7); box(c, "#8b9070", -14, -13, 26, 1.6);
      stroke(c, "#4a3a28", 1.6, 10, -9, 34, -9);
      wheel(c, -2, -8, 8, "#73785a", "#2e3025", wheelTurn);
      barrelFrame(c, g, angle, shake + kick, () => {
        box(c, "#565b45", 3, -4, 24, 8); stroke(c, "#8f9575", 1.4, 4, -2, 26, -2);
        box(c, "#b99448", 2, -4.5, 3, 9); box(c, "#b99448", 25, -4.5, 3, 9); box(c, "#2f302b", 28, -1.5, 3, 3);
        box(c, "#3c3d36", -10, -5, 13, 9); stroke(c, "#2c2a22", 2, -10, -2, -15, -4);
      });
    },

    // Armoured Brialmont cupola: the howitzer turns under a steel dome.
    cupola(c, g, {angle, kick, since}) {
      const slide = kick * 8;
      barrelFrame(c, g, angle, slide, () => {
        shape(c, "#4b5557", [-4, -7, 24, -5.5, 24, 5.5, -4, 7]); box(c, "#343c3e", 21, -7, 5, 14);
        stroke(c, "#97a5a7", 1.4, 0, -4.5, 21, -3.5); oval(c, "#111416", 32, 0, 1.6, 4);
        box(c, "#56605f", 24, -4.5, 8, 9);
      });
      c.fillStyle = "#6f7a78"; c.beginPath(); c.ellipse(0, -5, 29, 21, 0, Math.PI, TAU); c.fill();
      c.fillStyle = "#8b9795"; c.beginPath(); c.ellipse(-4, -7, 21, 16, 0, Math.PI, TAU); c.fill();
      box(c, "#4e5756", -32, -6, 64, 6); box(c, "#7d8886", -32, -6, 64, 1.6);
      for (let x = -25; x <= 25; x += 10) oval(c, "#3a4140", x, -3, 1.2);
      box(c, "#1b1e1e", 9, -22, 10, 5);
      if (since < .8) oval(c, `rgba(228,224,208,${.8 - since})`, -10 - since * 20, -27 - since * 16, 4 + since * 12);
    },

    // Side profile of the siege carriage, loading rails and shielded elevated tube.
    bertha(c, g, {angle, p, kick, crew, wheelTurn}) {
      const slide=kick*12, lift=span(p,.16,.42), load=span(p,.42,.78);
      const working=p>.12&&p<.8;
      gunner(c,-68,crew,working?-55+load*18:-54,working?-24-lift*5:-19);
      gunner(c,30,crew,working?12-load*8:20,-20,4);
      // Long box trail and loading platform behind the wheel.
      shape(c,"#343c3e",[-91,-3,-77,-4,-12,-29,12,-24,8,-13,-72,1,-91,1]);
      shape(c,"#657174",[-77,-4,-14,-26,-5,-22,-73,-1]);
      stroke(c,"#9ba9aa",1.5,-75,-4,-15,-24);
      for (const x of [-70,-50,-30]) oval(c,"#2b3437",x,-5-(x+70)*.27,1.5);
      box(c,"#40494a",-96,-7,42,3); box(c,"#778384",-96,-8,42,1.5);
      for (const x of [-90,-63]) { stroke(c,"#4c5758",1.5,x,-7,x,0); }
      // A sloping side shield supports the trunnion without masking the barrel.
      shape(c,"#343d40",[-20,-21,-7,-45,15,-57,29,-45,24,-17,12,-8]);
      shape(c,"#708083",[-16,-24,-4,-43,14,-52,24,-44,20,-21,10,-13]);
      stroke(c,"#acbabb",1.5,-13,-25,-2,-42);
      for (const [x,y] of [[-8,-30],[0,-39],[12,-45],[19,-37]]) oval(c,"#364245",x,y,1.2);
      barrelFrame(c,g,angle,0,()=>{
        box(c,"#303a3d",-23,8,56,9); box(c,"#9aa8a9",-23,8,56,2);
        c.save(); c.translate(-slide,0);
        box(c,"#3e494d",-24,-13,28,25);
        shape(c,"#67777c",[2,-12,32,-11,72,-7,72,7,32,11,2,12]);
        stroke(c,"#b7c5c6",2,4,-9,68,-5);
        for (const x of [3,30]) box(c,"#354145",x,-13,4,26);
        box(c,"#354145",68,-8,4,16);
        box(c,"#202a2d",-27-(working?4:0),-9,5,18);
        c.restore();
      });
      shape(c,"#556366",[-9,-33,10,-38,22,-16,-16,-13]);
      oval(c,"#879496",1,-31,5); oval(c,"#344044",1,-31,2);
      wheel(c,4,-19,19,"#778487","#273134",wheelTurn);
      for (let i=0;i<10;i++) {
        c.save(); c.translate(4,-19); c.rotate(i*TAU/10+.15+wheelTurn);
        box(c,"#293335",17,-4.5,6,9); box(c,"#9eabaa",21.5,-4.5,1.4,9);
        c.restore();
      }
      stroke(c,"#354043",2.5,20,-30,37,-1); box(c,"#354043",33,-2,10,3);
      // The loading beam hoists a shell to the opening breech.
      stroke(c,"#344043",2,-56,-8,-56,-36); stroke(c,"#344043",2,-80,-36,-20,-36);
      const x=-52+load*27, y=-14-lift*15;
      stroke(c,"#202a2d",1,x,-36,x,y-9);
      if (p<.8) {
        shape(c,"#caa34a",[x-6,y+7,x-6,y-3,x,y-10,x+6,y-3,x+6,y+7]);
        box(c,"#4d595b",x-6,y+2,12,2);
        stroke(c,"#f2d794",1,x-3,y-3,x-3,y+5);
      }
    },

    // Ship's gun on a fixed pedestal with a curved shield.
    naval(c, g, {angle, p, kick, crew, type}) {
      const slide = kick * 12, bring = span(p, .25, .66), open=span(p,.12,.25)-span(p,.72,.86);
      gunner(c, -34, crew, bring > 0 && bring < 1 ? -26 + bring * 18 : -22, -20);
      shape(c, "#56605f", [-11, 0, -6, -17, 7, -17, 12, 0]);
      for (const x of [-8, 0, 8]) oval(c, "#2f3636", x, -2, 1.3);
      barrelFrame(c, g, angle, slide, () => {
        box(c, "#4b5557", -20, -7, 22, 14);
        shape(c, "#69777a", [2, -5.5, 50, -3.4, 50, 3.4, 2, 5.5]);
        stroke(c, "#b3c0c2", 1.4, 3, -3.4, 48, -1.8);
        box(c, "#3b4446", 46, -4.5, 4, 9); box(c, "#c99d45", -18, -4, 4, 8);
        if (type==="armstrongNaval") {
          box(c,"#292e30",-23-open*5,-4,5,8);
          box(c,"#b2b8b6",-13,-8-open*10,5,16);
          stroke(c,"#d2d7d2",1.5,-10,-8-open*10,-14,-12-open*10);
        }
      });
      shape(c, "#7a8684", [1, -38, 13, -35, 19, -24, 17, -8, 8, -5, 6, -18]);
      stroke(c, "#aab6b4", 1.6, 3, -36, 13, -33);
      for (const y of [-30, -20, -11]) oval(c, "#3f4848", 14, y, 1.1);
      if (bring > 0 && bring < 1) { const x = -26 + bring * 18; box(c, "#c99d45", x - 5, -24, 10, 5); shape(c, "#56605f", [x + 5, -24, x + 11, -21.5, x + 5, -19]); }
    }
  };

  function flash(c, g, angle, strength, size) {
    barrelFrame(c, g, angle, 0, () => {
      c.translate(g.length, 0);
      const s = size * (.6 + strength * .6);
      c.globalAlpha = .35 + strength * .65;
      shape(c, "#f4a23a", [0, -3 * s, 14 * s, -10 * s, 12 * s, -3 * s, 28 * s, 0, 12 * s, 3 * s, 15 * s, 11 * s, 0, 3 * s]);
      shape(c, "#ffe58c", [0, -2 * s, 9 * s, -5 * s, 18 * s, 0, 9 * s, 5 * s, 0, 2 * s]);
      oval(c, "#fffbe8", 3 * s, 0, 4 * s, 3 * s);
      c.globalAlpha = 1;
    });
  }

  /**
   * view: x, y (platform), angle, since (seconds since the last shot), period, progress (0..1), time, paint,
   * army (whose soldiers man the piece), figure (the soldiers' size relative to the piece's).
   */
  function draw(c, type, view) {
    const g = guns[type], automatic = view.period < 1, angle = g.elevation ?? view.angle;
    const firing = automatic && view.since < view.period * 1.6;
    const kick = view.since < .5 ? (view.since < .05 ? view.since / .05 : (1 - (view.since - .05) / .45) ** 2) : 0;
    const crew = {army:view.army, scale:window.HometreeUniforms.SCALE * (view.figure || 1) / SCALE};
    c.save();
    c.translate(view.x, view.y + 1);
    c.scale(SCALE, SCALE);
    painters[g.base || type](c, g, {...view, type, angle, p:view.progress, firing, kick:automatic ? 0 : kick, crew, wheelTurn:view.wheelTurn||0});
    const lifetime = automatic ? .045 : .13;
    if (view.since < lifetime) flash(c, g, angle, 1 - view.since / lifetime, g.flash);
    c.restore();
  }

  // A wheel knocked off its axle, part of its rim and spokes gone, lying as flat as `flat` says.
  function brokenWheel(c, x, y, r, wood, iron, flat, tilt) {
    c.save(); c.translate(x, y); c.rotate(tilt); c.scale(1, flat);
    c.lineWidth = 2.6; c.strokeStyle = iron; c.beginPath(); c.arc(0, 0, r, .5, TAU * .86); c.stroke();
    c.lineWidth = 1.6; c.strokeStyle = wood; c.beginPath(); c.arc(0, 0, r - 1.8, .6, TAU * .84); c.stroke();
    for (const i of [1, 2, 4, 5, 6, 8, 9]) {
      const a = i * TAU / 10, reach = i % 4 ? r - 2 : r * .5;
      stroke(c, wood, 1.6, 0, 0, Math.cos(a) * reach, Math.sin(a) * reach);
    }
    oval(c, iron, 0, 0, 3);
    c.restore();
  }
  // A dismounted barrel lying in the dirt.
  function fallen(c, x, y, tilt, draw) {
    c.save(); c.translate(x, y); c.rotate(tilt); draw(); c.restore();
  }
  const splinters = (c, color, points) => points.forEach(([x, y, dx, dy]) => stroke(c, color, 2, x, y, x + dx, y + dy));

  // What is left of each piece once it is knocked out, facing right with the ground at y = 0.
  const wrecks = {
    cannon(c, paint) {
      const wood = paint?.carriage || "#6e7a52", metal = {...bronze, ...paint};
      brokenWheel(c, -16, -10, 12, wood, "#2f2b26", .9, -.35);
      shape(c, wood, [-34, 0, -8, -9, -2, -6, -28, 3]); shape(c, wood, [2, -3, 20, -11, 23, -6, 8, 1]);
      splinters(c, "#c9a877", [[-8, -8, 7, -4], [-5, -6, 6, 1], [2, -3, -6, -3]]);
      fallen(c, 12, -5, .16, () => {
        shape(c, metal.barrel, [-22, -6.5, -7, -6, 21, -4, 26, -5.5, 26, 5.5, 21, 4, -7, 6, -22, 6.5]);
        stroke(c, metal.light, 1.6, -19, -3.5, 22, -2);
        for (const [x, h] of [[-22, 14], [-12, 13.5], [0, 11], [23, 11.5]]) box(c, metal.band, x, -h / 2, 2.5, h);
        oval(c, metal.barrel, -25, 0, 2.8);
      });
      brokenWheel(c, 24, 3, 12, wood, "#2f2b26", .35, .2);
      for (const [x, y] of [[-32, 4], [-25, 7], [38, 6]]) oval(c, "#33363a", x, y, 3);
    },
    howitzer(c, paint) {
      brokenWheel(c, -15, -9, 13, "#73785a", "#2e3025", .9, -.4);
      shape(c, "#5c6045", [-38, 2, -35, -4, -8, -11, -2, -4]);
      splinters(c, "#c9a877", [[-5, -7, 7, -4], [-3, -4, 7, 2]]);
      fallen(c, 9, -4, .24, () => {
        shape(c, "#6a7052", [-18, -7.5, -2, -7, 24, -6, 24, 6, -2, 7, -18, 7.5]);
        stroke(c, "#a3a988", 1.5, -15, -4.5, 21, -3.5);
        box(c, "#3b3e2d", 21, -7, 4, 14); oval(c, "#15160f", 25, 0, 1.6, 4.5);
      });
      // The shield, torn off and lying flat.
      fallen(c, -22, 3, -.18, () => shape(c, "#646b47", [-12, -3, 10, -5, 14, 2, -9, 4]));
      brokenWheel(c, 25, 3, 13, "#73785a", "#2e3025", .35, .25);
      for (const x of [34, 42]) box(c, "#d1aa52", x, 4, 7, 4);
    },
    sfh02(c, paint) {
      brokenWheel(c, -18, -10, 14, "#6d7578", "#2a2e30", .9, -.4);
      shape(c, "#4d5356", [-44, 2, -40, -5, -8, -12, -2, -4]);
      splinters(c, "#c9a877", [[-6, -8, 7, -5], [-4, -4, 8, 1]]);
      // The fat barrel slid off its recoil cylinder.
      fallen(c, 10, -4, .2, () => {
        shape(c, "#626b6f", [-22, -8, 0, -7, 0, -6, 24, -5.5, 24, 5.5, 0, 6, 0, 7, -22, 8]);
        stroke(c, "#b0babd", 1.6, -19, -5, 21, -3.5);
        for (const x of [-20, -2]) box(c, "#353b3e", x, -8.5, 3, 17);
        box(c, "#353b3e", 21, -7, 4, 14); oval(c, "#101213", 25, 0, 1.6, 4.5);
      });
      box(c, "#3a4043", -16, -1, 28, 7);
      brokenWheel(c, 26, 3, 14, "#6d7578", "#2a2e30", .35, .25);
      for (const [x, y] of [[-30, 5], [36, 7], [44, 5]]) box(c, "#2a2e30", x, y, 8, 3.5);
    },
    krupp(c, paint) {
      const wood = paint?.carriage || "#3f5470", rim = paint?.wheel || "#4b6182";
      brokenWheel(c, 14, -9, 11.5, rim, "#20272f", .85, .4);
      shape(c, wood, [-38, 0, -34, -5, -8, -10, -4, -4]); shape(c, wood, [-2, -6, 10, -13, 16, -8, 4, -1]);
      splinters(c, "#c9a877", [[-6, -8, 6, -5], [-4, -4, 7, 2]]);
      fallen(c, 8, -3, -.12, () => {
        shape(c, "#384048", [-8, -6, 8, -5.5, 8, -4.5, 33, -3.5, 33, 3.5, 8, 4.5, 8, 5.5, -8, 6]);
        stroke(c, "#8794a0", 1.5, -6, -4.5, 31, -2);
        for (const x of [-3, 9, 30]) box(c, "#1b1f23", x, -5.5, 2.5, 11);
        oval(c, "#111315", 33, 0, 1.4, 2.6);
      });
      // The breech block, torn out.
      fallen(c, -20, 2, .5, () => { box(c, "#2b3137", -9, -7, 15, 13); box(c, "#9aa2a8", -3, -9, 5, 15); });
      brokenWheel(c, -30, 5, 11.5, rim, "#20272f", .35, -.2);
      for (const x of [22, 31]) { box(c, "#c9a34c", x, 3, 8, 4); shape(c, "#3b4146", [x + 8, 3, x + 13, 5, x + 8, 7]); }
    },
    mountain(c, paint) {
      const wood = paint?.carriage || "#6b6f4d";
      brokenWheel(c, -13, -7, 9, wood, "#2f2b26", .9, -.5);
      shape(c, wood, [-30, 1, -28, -4, -6, -9, -2, -3]);
      splinters(c, "#c9a877", [[-4, -6, 6, -4], [-6, -3, 7, 3]]);
      fallen(c, 8, -5, .32, () => {
        shape(c, "#4a5058", [-13, -6.5, 2, -6, 20, -4.5, 20, 4.5, 2, 6, -13, 6.5]);
        stroke(c, "#9aa4ae", 1.4, -10, -3.5, 18, -2.5);
        box(c, "#22262b", -13, -7, 3, 14); box(c, "#22262b", 17, -5.5, 3, 11);
      });
      brokenWheel(c, 24, 3, 9, wood, "#2f2b26", .35, .3);
      // A split mule-load ammunition box.
      box(c, "#86653c", -34, 3, 12, 7); box(c, "#5f4327", -34, 3, 12, 2);
      for (const [x, y] of [[-18, 7], [-12, 9], [35, 8]]) oval(c, "#c9a34c", x, y, 3.2, 2);
    },
    fieldgun(c, paint) {
      const body = paint?.carriage || "#5c6045", shine = paint?.shine || "#8b9270";
      brokenWheel(c, -17, -9, 12, shine, "#2e3025", .85, -.45);
      shape(c, body, [-42, 2, -40, -3, -8, -12, -2, -5]);
      // The barrel thrown off its cradle, muzzle in the air.
      fallen(c, -2, -10, -.42, () => {
        box(c, "#525741", -15, -5.5, 15, 8.5); shape(c, "#6a7052", [0, -4, 40, -2.6, 40, 2, 0, 3]);
        stroke(c, "#a3a988", 1.2, 0, -2.5, 38, -1.5); box(c, "#3b3e2d", 37, -3.6, 3, 6.6);
      });
      // The flat shield, torn loose and holed.
      fallen(c, 21, 1, 1.05, () => {
        shape(c, body, [-3, -28, 4, -29, 3, -12, 6, -8, 4, 9, -3, 8]);
        stroke(c, shine, 1.2, 3, -27, 3, -13);
        for (const [x, y, r] of [[0, -18, 2], [1, -2, 1.6]]) oval(c, "#17180f", x, y, r);
      });
      brokenWheel(c, 30, 5, 12, shine, "#2e3025", .3, .15);
      for (const [x, y] of [[-30, 6], [-22, 9], [-9, 5]]) box(c, "#d1aa52", x, y, 8, 3);
    },
    gatling(c) {
      brokenWheel(c, -13, -8, 10.5, "#8a6b40", "#2f2b26", .9, -.4);
      shape(c, "#6d5636", [-31, 2, -29, -3, -6, -10, -2, -4]);
      fallen(c, 2, -6, .14, () => {
        box(c, "#3c3b37", -10, -5.5, 20, 11);
        // Barrels sprung apart.
        for (const [from, to] of [[-4, -14], [-2, -5], [1, 2], [3, 8], [5, 13]]) stroke(c, "#7d827e", 2, 8, from, 32, to);
        box(c, "#c99d45", 9, -7, 3, 14); oval(c, "#c99d45", -12, 0, 7, 7.5); oval(c, "#8a6a2c", -12, 0, 3, 3.5);
      });
      fallen(c, -24, 4, 1.3, () => { box(c, "#4f4a3d", -3, -8, 7, 16); box(c, "#c99d45", -4, -10, 9, 2.5); });
      brokenWheel(c, 20, 4, 10.5, "#8a6b40", "#2f2b26", .35, .25);
      for (const [x, y] of [[-14, 7], [-7, 9], [4, 8], [34, 7]]) box(c, "#d8b866", x, y, 4, 1.6);
    },
    mitrailleuse(c) {
      brokenWheel(c, -17, -10, 12, "#6e7a52", "#2f2b26", .9, -.3);
      shape(c, "#6e7a52", [-36, 1, -34, -4, -10, -10, -5, -5]); shape(c, "#6e7a52", [0, -3, 16, -9, 19, -4, 6, 1]);
      splinters(c, "#c9a877", [[-9, -8, 7, -3], [0, -3, -6, -4]]);
      // The bronze casing, split open to show its barrels.
      fallen(c, 7, -7, .22, () => {
        box(c, "#8f7038", -20, -8, 38, 16); box(c, "#d0b06a", -20, -8, 38, 3);
        for (const x of [-20, -2, 15]) box(c, "#64481f", x, -9, 3, 18);
        for (let y = -5; y <= 5; y += 3.3) { stroke(c, "#3d4043", 1.8, 18, y, 25 + y, y * 1.7); oval(c, "#211a10", 18, y, 1.4, 1.2); }
        stroke(c, "#211a10", 2, -10, -8, -4, 8);
      });
      brokenWheel(c, 26, 4, 12, "#6e7a52", "#2f2b26", .32, .2);
      for (const x of [-28, -18]) { box(c, "#b9bcb5", x, 5, 7, 5); oval(c, "#4a4d50", x + 2, 7, .8); oval(c, "#4a4d50", x + 5, 8, .8); }
    },
    maxim(c, paint, g) {
      const metal = maximColours(g);
      // Water leaking from the holed jacket.
      oval(c, "#6f8791aa", 14, 3, 17, 4);
      for (const [x, y] of [[-27, 3], [-8, 8], [4, -16]]) stroke(c, metal.tripod, 2.6, -8, -3, x, y);
      fallen(c, 8, -4, .2, () => {
        box(c, metal.jacket, -4, -5.5, 25, 11); stroke(c, metal.light, 1.6, -3, -3, 20, -3);
        box(c, metal.band, -5, -6, 3, 12); box(c, metal.band, 19, -6, 3, 12); box(c, metal.muzzle, 21, -2, 5, 4);
        for (const [x, y] of [[5, -1], [13, 2]]) oval(c, "#17180f", x, y, 1.8);
      });
      fallen(c, -15, -1, -.5, () => {
        box(c, metal.receiver, -9, -6, 14, 11); box(c, metal.band, -9, -6, 14, 2);
        stroke(c, "#2c2a22", 2, -9, -3, -14, -6); stroke(c, "#2c2a22", 2, -9, 2, -14, 4);
      });
      // The ammunition belt spilling from its box.
      box(c, "#5d5a35", -37, 1, 11, 8); box(c, "#3f3d25", -37, 1, 11, 2);
      for (let i = 0; i < 14; i++) box(c, "#d8b866", -26 + i * 3, 6 + Math.sin(i * .9) * 2.5, 1.6, 4);
    }
  };

  // A machine gun knocked off its mount, its parts and cartridges strewn about.
  const spiltRounds = c => { for (let i = 0; i < 12; i++) box(c, "#d8b866", -22 + i * 3.4, 6 + Math.sin(i * .9) * 2.5, 1.6, 4); };
  const brokenTripod = c => {
    for (const [x1, y1, x2, y2] of [[-8,-3, -30,2], [-4,-5, 8,-19], [-2,-2, 24,6]]) stroke(c, "#3a3b30", 2.6, x1, y1, x2, y2);
  };
  const wreckedGun = (name, mount) => c => {
    mount(c);
    fallen(c, 8, -5, .24, () => mgBodies[name](c, {}));
    spiltRounds(c);
  };
  Object.assign(wrecks, {
    pm1910:wreckedGun("pm1910", c => {
      brokenWheel(c, -19, -5, 7.5, "#77805a", "#2e3025", .9, -.5);
      fallen(c, 27, 2, 1.2, () => shape(c, "#66734a", [-3,-12, 2,-13, 3,11, -2,12]));
      brokenWheel(c, -30, 5, 7.5, "#77805a", "#2e3025", .35, .2);
    }),
    hotchkiss:wreckedGun("hotchkiss", brokenTripod),
    type3:wreckedGun("type3", brokenTripod),
    colt1895:wreckedGun("colt1895", brokenTripod),
    nordenfelt(c, paint, g) {
      brokenWheel(c, -17, -9, 11, "#8a6b40", "#2f2b26", .9, -.4);
      shape(c, "#6d5636", [-34,2, -32,-3, -8,-10, -3,-4]);
      splinters(c, "#c9a877", [[-9,-8, 7,-3], [0,-3, -6,-4]]);
      fallen(c, 8, -6, .2, () => volleyBarrels(c, g.barrels));
      brokenWheel(c, 25, 4, 11, "#8a6b40", "#2f2b26", .32, .2);
      for (const x of [-26, -20, -14]) box(c, "#d8b866", x, 6, 4, 2);
    },
    williams(c) {
      brokenWheel(c, -14, -8, 10, "#7d7458", "#2f2b26", .9, -.4);
      shape(c, "#7d7458", [-32,2, -30,-3, -7,-10, -3,-4]);
      fallen(c, 4, -5, .18, () => {
        box(c, "#3a3d40", -15, -5, 17, 10); shape(c, "#4b5055", [2,-3.4, 29,-2.4, 29,2.4, 2,3.4]);
        box(c, "#26282b", 27, -3.4, 2.5, 6.8);
      });
      brokenWheel(c, 22, 4, 10, "#7d7458", "#2f2b26", .35, .25);
      for (const x of [-22, -15, 32]) box(c, "#c9a34c", x, 6, 6, 3);
    }
  });

  wrecks.pompom = c => {
    brokenWheel(c, -12, -8, 12, "#8a835f", "#343a32", .85, -.4);
    shape(c, "#6b7350", [-33, 1, -28, -5, -7, -13, -2, -5]);
    splinters(c, "#a9a078", [[-8, -9, 6, -4], [-5, -5, 6, 2]]);
    fallen(c, 8, -6, .2, () => {
      box(c, "#343b3c", -11, -7, 15, 14);
      box(c, "#596264", 4, -6, 24, 12);
      stroke(c, "#a2aa9e", 1.5, 5, -4, 27, -4);
      for (const x of [3, 26]) box(c, "#303738", x, -7, 3, 14);
      box(c, "#303738", 28, -2.5, 7, 5);
    });
    brokenWheel(c, 28, 4, 12, "#8a835f", "#343a32", .35, .2);
    for (const [x, y] of [[-27, 6], [-20, 8], [-12, 6]]) box(c, "#ddbd73", x, y, 4, 2);
  };
  wrecks.bertha = c => {
    brokenWheel(c, -18, -11, 17, "#737c80", "#2a2e30", .9, -.4);
    shape(c, "#4b5155", [-58, 2, -54, -6, -8, -17, -2, -6]);
    fallen(c, -4, -16, .2, () => {
      box(c, "#3f464a", -28, -13, 30, 24); shape(c, "#636d72", [2, -13, 44, -11, 44, 11, 2, 13]);
      for (const x of [4, 24]) box(c, "#353c40", x, -15, 5, 30);
      box(c, "#353c40", 40, -13, 6, 26); oval(c, "#0b0c0d", 46, 0, 3.4, 10);
    });
    brokenWheel(c, 34, 5, 17, "#737c80", "#2a2e30", .32, .2);
    for (const [x, y] of [[-34, 8], [-18, 11], [20, 12]]) { shape(c, "#caa34a", [x, y - 4, x + 12, y - 4, x + 18, y, x + 12, y + 4, x, y + 4]); }
  };
  function wreck(c, type, paint) {
    const g = guns[type];
    c.save(); c.scale(SCALE, SCALE);
    (wrecks[g?.base || type] || wrecks.cannon)(c, paint, g);
    c.restore();
  }

  // Muzzle position relative to the platform, used to launch projectiles and smoke.
  function muzzle(type, aimed) {
    const g = guns[type], angle = g.elevation ?? aimed;
    return {x:(g.x + Math.cos(angle) * g.length) * SCALE, y:1 + (g.y + Math.sin(angle) * g.length) * SCALE};
  }

  // Both armies use these damage adjustments for the same type of weapon.
  const automaticGuns = new Set(["gatling","maxim","vickers","mg08","hotchkiss","colt1895","dogcart","williams","type3","pm1910"]);
  function balance(w) {
    let factor=1;
    if (w.mechanic==="bullets" && (w.art==="gatling" || w.art==="williams")) factor=2.2;
    else if (w.mechanic==="shrapnel" || (w.mechanic==="bullets" && automaticGuns.has(w.art))) factor=1.5;
    else if (w.mechanic==="bullets" && (w.art==="scout" || w.art==="colts")) factor=1.2;
    else if (w.mechanic==="volley" && w.art==="squad") factor=.8;
    return {...w, damage:Math.round(w.damage*factor)};
  }

  // What each pattern of piece fires. These match the defenders' guns of the same kind: same shell, rate and damage.
  const load = (mechanic, reload, damage, speed, extra) => ({mechanic, reload, damage, speed, ...extra});
  const rifled = load("shell", 2.8, 65, 820, {splash:48, scatter:55, smoke:1.3, sound:["canister",1.2]});
  const mountain = load("shell", 2.8, 65, 850, {splash:48, scatter:50, smoke:.9, sound:["breech",1.15]});
  const canister = load("canister", 3.2, 58, 800, {pellets:12, scatter:70, smoke:1.6, sound:["canister"]});
  const rml = load("canister", 3, 55, 850, {pellets:12, scatter:55, smoke:1.4, sound:["canister"]});
  const quickShell = load("shell", 1.9, 75, 2200, {splash:58, scatter:16, smoke:.55, sound:["fieldgun"]});
  const fieldShell = load("shell", 1.8, 65, 2100, {splash:52, scatter:18, smoke:.55, sound:["fieldgun"]});
  const shrapnel = load("shrapnel", 1.8, 40, 1400, {scatter:20, smoke:.55, sound:["fieldgun"]});
  const liegeShell = load("shell", 2.1, 75, 2100, {splash:52, scatter:18, smoke:.55, sound:["fieldgun"]});
  const crank = load("bullets", .18, 5, 900, {spread:.024, smoke:.3, sound:["machinegun"]});
  const reffye = load("volley", 2.4, 14, 1300, {pellets:25, spread:.05, smoke:.8, sound:["canister",1.4]});
  const volleyGun = load("volley", 2.2, 12, 1200, {pellets:18, spread:.055, smoke:.8, sound:["canister",1.4]});
  const automatic = load("bullets", .09, 6, 1700, {spread:.012, smoke:.12, sound:["machinegun",1.14]});
  const pompom = load("shell", 1.4, 30, 1200, {splash:28, scatter:24, smoke:.4, sound:["breech",1.3]});

  // The field artillery each attacking army really brought, by army key.
  const steel = {barrel:"#3a3f44", light:"#8a949c", band:"#222529"};
  const gun = (name, art, fires, paint, crew) => balance({name, art, paint, crew, ...fires});
  const enemyGuns = {
    prussian:gun("Krupp C/64 six-pounder", "krupp", rifled),
    ottoman:gun("Krupp mountain gun", "mountain", mountain, {carriage:"#66704a"}),
    french:gun("4-pounder La Hitte", "cannon", rifled, {carriage:"#6e7a52", barrel:"#9a7a45", light:"#d6b878", band:"#6f5630"}),
    french55:gun("12-pounder canon-obusier", "cannon", canister, {carriage:"#66724c"}),
    mexican:gun("6-pounder field gun", "cannon", canister, {carriage:"#3f5a46"}),
    british:gun("9-pounder muzzle-loader", "cannon", rml, {...steel, carriage:"#7d858c"}),
    british99:gun("15-pounder BL", "krupp", load("shrapnel",2.4,38,1200,{scatter:30,smoke:.8,sound:["breech",1.1]}), {carriage:"#8d815d",wheel:"#9a8b64"}),
    russian:gun("9-pounder field gun", "cannon", rifled, {carriage:"#4f6b48"}),
    russian55:gun("12-pounder field gun", "cannon", canister, {carriage:"#4f6b48"}),
    confederate:gun("12-pounder Napoleon", "cannon", canister, {carriage:"#7d7458"}),
    // The Tirah tribes had no artillery; the besiegers of Baler brought up old bronze pieces.
    filipino:gun("old bronze cannon", "cannon", canister, {carriage:"#6b5a3a"}),
    russian77:gun("9-pounder M1867", "krupp", rifled, {carriage:"#4a6645", wheel:"#5a7852"}),
    mahdist:gun("captured Krupp mountain gun", "mountain", mountain, {carriage:"#86714a"}),
    boxer:gun("Imperial Krupp mountain gun", "mountain", mountain, {carriage:"#7a4034"}, "kansu"),
    japan04:gun("Type 31 75 mm gun", "krupp", quickShell, {carriage:"#7d6f42", wheel:"#948452"}),
    japan14:gun("Type 38 75 mm field gun", "type38", shrapnel, {carriage:"#80713f", shine:"#a39256"}),
    german_liege:gun("7.7 cm FK 96 n.A.", "fk96", shrapnel, {carriage:"#5f6a5e", shine:"#849082"}),
    french14:gun("75 mm Mle 1897", "fieldgun", shrapnel, {carriage:"#707b60"}),
    russian14:gun("76 mm M1902 Putilov gun", "putilov", fieldShell, {carriage:"#4e6340", shine:"#728a5c"})
  };

  // Besides its field gun, the machine gun each army could bring up.
  const support = {
    prussian:{mg:gun("Feldl volley gun", "feldl", reffye)},
    ottoman:{mg:gun("Montigny mitrailleuse", "mitrailleuse", reffye)},
    french:{mg:gun("Reffye mitrailleuse", "mitrailleuse", reffye)},
    british:{mg:gun("Gatling gun", "gatling", crank)},
    british99:{mg:gun("1-pounder pom-pom", "pompom", pompom)},
    russian:{mg:gun("Gorlov Gatling gun", "gatling", crank)},
    confederate:{mg:gun("Williams rapid-fire gun", "williams", crank)},
    russian77:{mg:gun("Gorlov Gatling gun", "gatling", crank)},
    mahdist:{mg:gun("captured Nordenfelt gun", "nordenfelt", volleyGun)},
    boxer:{mg:gun("Imperial Maxim gun", "maxim", automatic)},
    japan04:{mg:gun("Hotchkiss M1897 machine gun", "hotchkiss", automatic)},
    japan14:{mg:gun("Type 3 machine gun", "type3", automatic)},
    german_liege:{mg:gun("MG 08", "mg08", automatic)},
    french14:{mg:gun("Hotchkiss M1914 machine gun", "hotchkiss", automatic)},
    russian14:{mg:gun("PM M1910 Maxim", "pm1910", automatic)}
  };
  // The French of 1855 had neither the mitrailleuse nor the guns of 1870.
  const era = {sevastopol:"french55"};
  const park = (army, scenario) => {
    const key = era[scenario] || army;
    if (!enemyGuns[key]) return {};
    const field = scenario==="liege" ? {...enemyGuns[key], ...liegeShell, name:"7.7 cm FK 96 n.A. HE"} : enemyGuns[key];
    return {field, ...support[key]};
  };

  // The wave from which machine guns may join the field guns.
  const MG_DEBUT = 6;
  /** The battery rolling up this wave: pieces of one kind only, never more than `limits` allows; a newcomer is always shown. */
  function battery(count, wave, pieces, limits) {
    if (!count || !pieces.field) return [];
    const guns = pieces.mg && wave >= MG_DEBUT ? limits.mg : 0;
    const kind = guns && (wave === MG_DEBUT || Math.random() * (limits.field + guns) < guns) ? "mg" : "field";
    return Array(Math.min(count, limits[kind])).fill(kind);
  }

  return {draw, wreck, muzzle, balance, enemyGuns, park, battery};
})();
