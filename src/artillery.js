// Gun art and crews, with recoil, reload and muzzle flash animation.
// Guns are drawn facing right; (0,0) is the top of the gun platform.
window.HometreeArtillery = (() => {
  "use strict";

  const TAU = Math.PI * 2, SCALE = 1.1;
  // Barrel pivot, distance from pivot to muzzle, muzzle flash size, and a fixed elevation for high-angle pieces.
  const guns = {
    bombard:{x:2, y:-12, length:30, flash:1.5},
    cannon:{x:0, y:-16, length:35, flash:1.25},
    gatling:{x:2, y:-17, length:33, flash:.55},
    krupp:{x:0, y:-16, length:39, flash:1.15},
    maxim:{x:2, y:-15, length:34, flash:.6},
    fieldgun:{x:0, y:-15, length:43, flash:1},
    mountain:{x:0, y:-12, length:24, flash:.9},
    mitrailleuse:{x:0, y:-16, length:32, flash:.9},
    rocket:{x:-2, y:-17, length:26, flash:1},
    mortar:{x:0, y:-10, length:19, flash:1.4, elevation:-1},
    howitzer:{x:-2, y:-17, length:30, flash:1.3, elevation:-.8},
    naval:{x:0, y:-21, length:50, flash:1.4},
    dogcart:{x:2, y:-17, length:30, flash:.6},
    cupola:{x:2, y:-19, length:32, flash:1.3, elevation:-.75},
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

  // A gunner standing at (x,0) with his leading hand at (hx,hy).
  function gunner(c, x, look, hx, hy, crouch = 0) {
    const top = -25 + crouch;
    stroke(c, look.pants, 3.6, x - 1, top + 13, x - 4, 0); stroke(c, look.pants, 3.6, x + 1, top + 13, x + 3, 0);
    stroke(c, "#201c18", 3, x - 5, 0, x - 2, 0); stroke(c, "#201c18", 3, x + 2, 0, x + 5, 0);
    box(c, look.coat, x - 4.5, top, 9, 15);
    box(c, look.belt, x - 4.5, top + 9, 9, 2);
    box(c, "#dcb592", x - 3, top - 6, 7, 6); oval(c, "#2a241e", x + 2, top - 4, .7);
    stroke(c, look.coat, 3, x + 1, top + 3, hx, hy); oval(c, "#dcb592", hx, hy, 1.8);
    if (look.hat === "hood") {
      shape(c, "#8a3f2c", [x - 5, top, x - 4, top - 9, x + 2, top - 10, x + 5, top - 5, x + 2, top - 6]);
    } else if (look.hat === "shako") {
      box(c, "#1c1b1a", x - 3.5, top - 15, 8, 9); box(c, "#d4ad51", x, top - 12, 3, 3);
      box(c, "#1c1b1a", x + 3, top - 7, 4, 1.5); oval(c, "#c0392f", x + .5, top - 16, 2);
    } else if (look.hat === "pith") {
      oval(c, "#f4f1e4", x + .5, top - 7, 5.5, 5); box(c, "#f4f1e4", x - 7, top - 6, 15, 2);
    } else if (look.hat === "fez") {
      shape(c, "#b42f27", [x - 3.5, top - 6, x - 2.5, top - 13, x + 3.5, top - 13, x + 4.5, top - 6]);
      stroke(c, "#171716", 1, x, top - 13, x - 5, top - 8);
    } else if (look.hat === "kepi") {
      shape(c, "#c23b30", [x - 3, top - 7, x - 2, top - 12, x + 5, top - 11, x + 5, top - 7]);
      box(c, "#1f2d49", x - 3, top - 8, 8, 2.5); box(c, "#161514", x + 4, top - 7, 4, 1.5);
    } else if (look.hat === "turban") {
      oval(c, look.cap || "#f4f0e0", x + .5, top - 7.5, 6, 4.2); oval(c, look.cap || "#f4f0e0", x + 1, top - 10.5, 3.5, 2.4);
    } else if (look.hat === "campaign") {
      oval(c, look.cap, x + .5, top - 5.5, 8, 2); oval(c, look.cap, x, top - 8, 4.5, 3.6);
    } else if (look.hat === "covered") {
      oval(c, "#8c8a68", x + .5, top - 6, 5.5, 5); box(c, "#8c8a68", x - 6, top - 6, 13, 2.5);
      shape(c, "#8c8a68", [x - 1, top - 10, x + .5, top - 17, x + 2, top - 10]); box(c, "#b23a32", x + 2, top - 8, 3, 1.5);
    } else {
      box(c, look.cap || look.coat, x - 4, top - 10, 9, 4); box(c, "#1c1b1a", x + 3, top - 7, 4, 1.5); box(c, look.band || "#b8382c", x - 4, top - 7.5, 9, 1.5);
    }
  }

  const looks = {
    bombard:{coat:"#7a6a3f", pants:"#5d4632", belt:"#3a2c1e", hat:"hood"},
    cannon:{coat:"#31466b", pants:"#c9c2a8", belt:"#f0ead6", hat:"shako"},
    gatling:{coat:"#3d4c62", pants:"#8b9096", belt:"#2a241f", hat:"cap"},
    krupp:{coat:"#2c3a4c", pants:"#33373d", belt:"#1d1c1a", hat:"cap"},
    maxim:{coat:"#8d7a50", pants:"#7b6b47", belt:"#4a3a28", hat:"cap"},
    fieldgun:{coat:"#6d704e", pants:"#5f6246", belt:"#4a3a28", hat:"cap"}
  };

  function barrelFrame(c, gun, angle, back, draw) {
    c.save(); c.translate(gun.x, gun.y); c.rotate(angle); c.translate(-back, 0); draw(); c.restore();
  }

  const trooper = {coat:"#2b3a60", pants:"#7f98b6", belt:"#6b4a2c", hat:"campaign", cap:"#5f5038"};
  const buckskin = {coat:"#b89460", pants:"#8d714a", belt:"#4a3420", hat:"campaign", cap:"#7a6444"};

  // Carbine in the hands of the gunner whose shoulder is at the pivot.
  function carbine(c, look, length, lever = 0) {
    shape(c, "#6b4a2d", [-12, -1, -2, -2.5, 10, -2, 10, 2, -3, 2, -11, 5]);
    stroke(c, "#35332e", 2.2, 8, -1, length, -1.4);
    stroke(c, "#b9bcb5", 1.8, -1, -3, 6, -3);
    if (lever) stroke(c, "#c2a368", 1.8, 0, 2, -2 + lever * 4, 4 + lever * 5);
    stroke(c, look.coat, 3.2, -6, 3, 9, 2); oval(c, "#dcb592", 9, 2, 1.8);
  }

  const bronze = {barrel:"#a9813d", light:"#e0bf6e", band:"#7d5d28"};

  // Each painter receives: angle, since (seconds since firing), p (reload progress 0..1), kick (1 just after firing),
  // crew (the defenders' uniform, or null for the period costume).
  const painters = {
    bombard(c, g, {angle, p, kick, crew}) {
      const slide = kick * 6;
      const ramming = there(span(p, .12, .45)), loading = span(p, .48, .68), lighting = span(p, .86, 1);
      const muzzleX = g.x + Math.cos(angle) * g.length - slide, muzzleY = g.y + Math.sin(angle) * g.length;
      gunner(c, -30, crew || looks.bombard, -20 + lighting * 4, -16);
      stroke(c, "#5b452c", 1.6, -24, -10, -12 + lighting * 6, -21); oval(c, p > .8 ? "#ffb23e" : "#7a3b22", -12 + lighting * 6, -21, 1.8);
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
      if (loading > 0 && loading < 1) oval(c, "#9a988c", muzzleX + (1 - loading) * 4, muzzleY + (1 - loading) * 18, 6);
      if (ramming > 0) {
        stroke(c, "#8a6a40", 2.2, muzzleX + 20 - ramming * 22, muzzleY, muzzleX + 2 - ramming * 12, muzzleY);
        oval(c, "#4a3a28", muzzleX + 2 - ramming * 12, muzzleY, 3);
      }
    },

    cannon(c, g, {angle, p, kick, crew, paint}) {
      const slide = kick * 9, look = crew || looks.cannon, metal = {...bronze, ...paint}, wood = paint?.carriage || "#6e7a52";
      const ramming = there(span(p, .2, .62));
      const muzzleX = g.x + Math.cos(angle) * g.length - slide, muzzleY = g.y + Math.sin(angle) * g.length;
      gunner(c, -32 - slide * .4, look, -22, -15);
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
      wheel(c, 1 - slide, -12, 12, wood, "#2f2b26", slide / 12);
      if (ramming > 0) {
        stroke(c, "#8a6a40", 2, muzzleX + 30 - ramming * 30, muzzleY, muzzleX + 4 - ramming * 20, muzzleY);
        box(c, "#e8e0c6", muzzleX + 1 - ramming * 20, muzzleY - 3, 7, 6);
        gunner(c, 36, look, muzzleX + 26 - ramming * 30, muzzleY);
      } else if (p >= .62) {
        stroke(c, "#8a6a40", 2, 30, -1, 40, -30); box(c, "#e8e0c6", 38, -35, 5, 7);
      }
    },

    gatling(c, g, {angle, firing, time, kick, crew}) {
      const spin = firing ? time * 26 : 0;
      const crank = {x:-12 + Math.cos(spin * .6) * 4, y:-15 + Math.sin(spin * .6) * 4};
      gunner(c, -27, crew || looks.gatling, crank.x, crank.y);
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
      wheel(c, 3, -10, 10.5, "#8a6b40", "#2f2b26");
    },

    krupp(c, g, {angle, p, since, kick, crew, paint}) {
      const slide = kick * 8, wood = paint?.carriage || "#3f5470", rim = paint?.wheel || "#4b6182";
      const open = span(p, .12, .26) - span(p, .72, .86);
      const bring = span(p, .28, .68);
      gunner(c, -34 + bring * 6, crew || looks.krupp, bring > 0 && bring < 1 ? -26 + bring * 16 : -24, -17);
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
      wheel(c, 1 - slide, -11.5, 11.5, rim, "#20272f", slide / 11);
      if (since < .5) oval(c, `rgba(225,224,210,${.7 - since})`, -13 - since * 12, -22 - since * 20, 3 + since * 10);
    },

    maxim(c, g, {angle, firing, time, kick, crew}) {
      const shake = firing ? Math.sin(time * 90) * 1.1 : 0;
      gunner(c, -25, crew || looks.maxim, -13 - shake, -17, 7);
      for (const [x, y] of [[-20, 0], [6, 0], [18, 0]]) stroke(c, "#3a3b30", 2.4, 2, -11, x, y);
      box(c, "#5d5a35", -8, -8, 11, 8); box(c, "#3f3d25", -8, -8, 11, 2);
      barrelFrame(c, g, angle, shake + kick, () => {
        // Brass-capped water jacket, boxy receiver and spade grips.
        box(c, "#565b45", 4, -5.5, 25, 11); stroke(c, "#8f9575", 1.6, 5, -3, 28, -3);
        box(c, "#b99448", 3, -6, 3, 12); box(c, "#b99448", 27, -6, 3, 12);
        box(c, "#2f302b", 29, -2, 5, 4);
        box(c, "#3c3d36", -10, -6, 14, 11); box(c, "#b99448", -10, -6, 14, 2);
        stroke(c, "#2c2a22", 2, -10, -3, -15, -6); stroke(c, "#2c2a22", 2, -10, 2, -15, 4);
        stroke(c, "#c9b98a", 3.4, -2, 1, -4, 10);
        for (let i = 0; i < 4; i++) box(c, "#d8b866", -5.5, 2 + ((i * 2.6 + (firing ? time * 30 : 0)) % 10), 4.5, 1.3);
      });
      if (firing) for (let i = 0; i < 2; i++) {
        const rise = (time * 1.3 + i * .5) % 1;
        oval(c, `rgba(240,240,230,${.5 * (1 - rise)})`, 18 - rise * 6, -22 - rise * 16, 2 + rise * 4);
      }
    },

    fieldgun(c, g, {angle, since, p, kick, crew, paint}) {
      const slide = kick * 12, body = paint?.carriage, shine = paint?.shine;
      const open = span(p, .08, .2) - span(p, .7, .82);
      const bring = span(p, .24, .66);
      gunner(c, -30, crew || looks.fieldgun, bring > 0 && bring < 1 ? -24 + bring * 14 : -20, -15, 7);
      // Box trail with its spade dug in behind.
      shape(c, body || "#5c6045", [-2, -15, 6, -12, -28, 0, -38, 0, -37, -4]);
      shape(c, "#3f4230", [-38, -5, -42, 3, -34, 1]);
      barrelFrame(c, g, angle, 0, () => {
        box(c, "#454934", -12, 1, 34, 5.5); box(c, "#8b9070", -12, 1, 34, 1.4);
        c.save(); c.translate(-slide, 0);
        box(c, "#525741", -15, -5.5, 15, 8.5);
        shape(c, "#6a7052", [0, -4, 43, -2.6, 43, 2, 0, 3]);
        stroke(c, "#a3a988", 1.2, 0, -2.5, 41, -1.5);
        box(c, "#3b3e2d", 40, -3.6, 3, 6.6);
        if (open > .2) box(c, "#17180f", -16, -4, 3, 6);
        else box(c, "#c2a368", -16, -3, 2.5, 4);
        c.restore();
      });
      // Curved, riveted steel shield in front of the crew.
      shape(c, body || "#646b47", [3, -37, 13, -41, 19, -35, 16, -16, 19, -3, 7, 0, 4, -12, 6, -23]);
      shape(c, shine || "#8b9270", [3, -37, 11, -39, 13, -23, 11, -8, 4, -12, 6, -23]);
      stroke(c, "#3f432f", 1.2, 5, -23, 17, -23);
      for (const [x, y] of [[7, -35], [15, -35], [8, -27], [15, -27], [7, -13], [15, -11], [8, -4], [15, -4]]) oval(c, "#383c29", x, y, 1);
      wheel(c, 1, -11, 12, shine || "#73785a", "#2e3025");
      if (bring > 0 && bring < 1) { const x = -24 + bring * 14; box(c, "#d1aa52", x - 4, -19, 9, 3.6); shape(c, "#8a8d7a", [x + 5, -19, x + 10, -17.2, x + 5, -15.4]); }
      // The spent brass case flies out as the breech opens.
      const eject = span(p, .1, .34);
      if (eject > 0 && eject < 1 && since < 2) {
        c.save(); c.translate(-18 - eject * 16, -17 - there(eject) * 12 + eject * 15); c.rotate(-eject * 8);
        box(c, "#e0bb62", -4, -1.6, 8, 3.2); c.restore();
      }
    },

    // A buckskinned scout working the lever of his Winchester.
    scout(c, g, {angle, p, kick}) {
      const lever = there(span(p, .2, .8));
      gunner(c, -8, buckskin, -3 + lever * 3, -16 + lever * 3, 4);
      barrelFrame(c, g, angle, kick * 2, () => carbine(c, buckskin, g.length, lever));
    },

    // A buffalo hunter's long Sharps on cross sticks, with its brass telescope.
    sharps(c, g, {angle, p, since, kick}) {
      const load = there(span(p, .25, .75)), look = {...buckskin, coat:"#6d5a44", cap:"#3d342a"};
      stroke(c, "#6b4a2d", 1.8, 12, 0, 20, -15); stroke(c, "#6b4a2d", 1.8, 24, 0, 16, -15);
      gunner(c, -13, look, -6 - load * 6, -9 + load * 6, 9);
      barrelFrame(c, g, angle, kick * 4, () => {
        carbine(c, look, g.length);
        box(c, "#c9a34c", -2, -6.5, 17, 2.6); box(c, "#8a6a2c", 12, -7, 3, 3.6);
      });
      if (since < .6) oval(c, `rgba(232,230,216,${.6 - since})`, 36 + since * 14, -15 - since * 16, 3 + since * 12);
    },

    // An officer with a Colt in each hand.
    colts(c, g, {angle, firing, time, p, kick}) {
      const look = {...buckskin, coat:"#c4a672", belt:"#8a2f28"};
      const alternate = firing && Math.floor(time * 12) % 2;
      gunner(c, -10, look, -5, -13);
      for (const [dy, back] of [[6, alternate ? 0 : kick * 4], [0, alternate ? kick * 4 : 0]]) {
        barrelFrame(c, {x:g.x, y:g.y + dy}, angle - back * .04, back, () => {
          stroke(c, look.coat, 3.2, -11, 1 - dy * .5, 5, 0); oval(c, "#dcb592", 6, 0, 2);
          box(c, "#4a3a28", 4, -1, 3, 6); box(c, "#8d939a", 5, -3.5, 7, 4.5); box(c, "#c3c8cc", 11, -3, 7, 2);
        });
      }
      if (p > .1 && p < .5) box(c, "#e0bb62", -4 - p * 20, -18 + p * 30, 3, 1.6);
    },

    // Three dismounted troopers firing by section with their trapdoor Springfields.
    squad(c, g, {angle, p, kick}) {
      const open = there(span(p, .2, .75));
      for (const [dx, dy, crouch] of [[-22, -3, 1], [-9, 0, 8], [6, 2, 10]]) {
        c.save(); c.translate(dx, dy);
        gunner(c, -7, trooper, -3, -14 + crouch * .5, crouch);
        barrelFrame(c, {x:0, y:g.y + crouch * .6}, angle + open * .12, kick * 3, () => carbine(c, trooper, 24, open));
        c.restore();
      }
    },

    // Short light gun that came apart into mule loads.
    mountain(c, g, {angle, p, kick, crew, paint}) {
      const slide = kick * 9, bring = span(p, .25, .65);
      gunner(c, -27, crew || looks.krupp, bring > 0 && bring < 1 ? -22 + bring * 12 : -18, -12, 7);
      shape(c, paint?.carriage || "#6b6f4d",  [-2, -13, 6, -11, -18, 0, -27, 0, -27, -3]);
      barrelFrame(c, g, angle, slide, () => {
        shape(c, "#4a5058", [-11, -6.5, 4, -6, 24, -4.5, 24, 4.5, 4, 6, -11, 6.5]);
        stroke(c, "#9aa4ae", 1.4, -8, -3.5, 22, -2.5);
        box(c, "#22262b", -11, -7, 3, 14); box(c, "#22262b", 21, -5.5, 3, 11);
      });
      wheel(c, 1 - slide * .6, -9, 9, paint?.carriage || "#7a7f58", "#2f2b26", slide / 9);
      if (bring > 0 && bring < 1) oval(c, "#c9a34c", -22 + bring * 12, -13, 4, 2.6);
    },

    // Reffye's bronze-jacketed bundle of 25 barrels, loaded a plate at a time.
    mitrailleuse(c, g, {angle, p, since, kick, crew}) {
      const slide = kick * 4, load = span(p, .3, .7);
      const turning = since < .35 ? since * 30 : 0;
      gunner(c, -30, crew || looks.cannon, load > 0 && load < 1 ? -22 + load * 10 : -17 + Math.cos(turning) * 3, -16 + Math.sin(turning) * 3);
      shape(c, "#6e7a52", [-3, -17, 6, -14, -22, 0, -34, 0, -34, -4]);
      barrelFrame(c, g, angle, slide, () => {
        box(c, "#8f7038", -12, -8, 44, 16); box(c, "#d0b06a", -12, -8, 44, 3);
        for (const x of [-12, 8, 29]) box(c, "#64481f", x, -9, 3, 18);
        for (let y = -5; y <= 5; y += 3.3) oval(c, "#211a10", 32, y, 1.4, 1.2);
        box(c, "#55585a", -18, -6, 6, 12); stroke(c, "#c2a368", 2, -18, 0, -22, 4);
      });
      wheel(c, 1 - slide, -12, 12, "#6e7a52", "#2f2b26", slide / 12);
      if (load > 0 && load < 1) box(c, "#b9bcb5", -22 + load * 10, -26, 5, 8);
    },

    rocket(c, g, {angle, p, since, crew}) {
      const set = span(p, .35, .65);
      gunner(c, -30, crew || looks.krupp, set > 0 && set < 1 ? -24 + set * 18 : -22, -18);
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
      const drop = span(p, .3, .7), sink = kick * 4;
      gunner(c, -28, crew || looks.krupp, drop > 0 && drop < 1 ? -18 + drop * 14 : -18, drop > 0 && drop < 1 ? -26 - there(drop) * 6 : -14, 5);
      barrelFrame(c, g, angle, sink, () => {
        shape(c, "#3f4348", [-9, -8, 17, -9, 20, -10, 20, 10, 17, 9, -9, 8]);
        stroke(c, "#8d949a", 1.6, -6, -5, 17, -6);
        box(c, "#24272a", 6, -10, 3, 20); oval(c, "#131416", 20, 0, 2.4, 7);
      });
      shape(c, "#6b5031", [-20, -2 + sink, -14, -12 + sink, 12, -12 + sink, 20, -2 + sink]);
      box(c, "#4b3823", -22, -3 + sink, 44, 5);
      for (const x of [-16, 0, 16]) oval(c, "#2b2825", x, -1 + sink, 2);
      for (const [x, y] of [[26, -5], [34, -5], [30, -12]]) oval(c, "#33363a", x, y, 4.5);
      if (drop > 0 && drop < 1) oval(c, "#33363a", -18 + drop * 14, -28 - there(drop) * 6, 4.5);
    },

    howitzer(c, g, {angle, p, kick, crew}) {
      const slide = kick * 9, open = span(p, .1, .22) - span(p, .7, .82), bring = span(p, .28, .66);
      gunner(c, -33, crew || looks.fieldgun, bring > 0 && bring < 1 ? -26 + bring * 16 : -22, -18);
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
      wheel(c, 1, -13, 14, "#73785a", "#2e3025");
      if (bring > 0 && bring < 1) box(c, "#d1aa52", -30 + bring * 16, -23, 9, 6);
    },

    // Belgian carabiniers hauled their Maxims on a little cart behind a pair of draught dogs.
    dogcart(c, g, {angle, firing, time, kick, crew}) {
      const shake = firing ? Math.sin(time * 90) : 0;
      for (const [x, coat] of [[30, "#8a6338"], [22, "#4b3524"]]) {
        oval(c, coat, x, -8, 10, 5.5); oval(c, coat, x + 10, -13, 4.5, 4); shape(c, coat, [x + 8, -16, x + 9, -20, x + 12, -16]);
        oval(c, "#201812", x + 14, -12, 1.4, 1.2);
        for (const leg of [-6, -2, 4, 8]) stroke(c, coat, 2, x + leg, -5, x + leg, 0);
        stroke(c, coat, 1.8, x - 9, -10, x - 13, -15 + Math.sin(time * 4 + x) * 2);
      }
      gunner(c, -25, crew || looks.maxim, -13 - shake, -18, 6);
      box(c, "#5f6246", -14, -13, 26, 7); box(c, "#8b9070", -14, -13, 26, 1.6);
      stroke(c, "#4a3a28", 1.6, 10, -9, 34, -9);
      wheel(c, -2, -8, 8, "#73785a", "#2e3025");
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

    // Ship's gun on a fixed pedestal with a curved shield.
    naval(c, g, {angle, p, kick, crew}) {
      const slide = kick * 12, bring = span(p, .25, .66);
      gunner(c, -34, crew || looks.fieldgun, bring > 0 && bring < 1 ? -26 + bring * 18 : -22, -20);
      shape(c, "#56605f", [-11, 0, -6, -17, 7, -17, 12, 0]);
      for (const x of [-8, 0, 8]) oval(c, "#2f3636", x, -2, 1.3);
      barrelFrame(c, g, angle, slide, () => {
        box(c, "#4b5557", -20, -7, 22, 14);
        shape(c, "#69777a", [2, -5.5, 50, -3.4, 50, 3.4, 2, 5.5]);
        stroke(c, "#b3c0c2", 1.4, 3, -3.4, 48, -1.8);
        box(c, "#3b4446", 46, -4.5, 4, 9); box(c, "#c99d45", -18, -4, 4, 8);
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

  /** view: x, y (platform), angle, since (seconds since the last shot), period, progress (0..1), time, crew, paint. */
  function draw(c, type, view) {
    const g = guns[type], automatic = view.period < 1, angle = g.elevation ?? view.angle;
    const firing = automatic && view.since < view.period * 1.6;
    const kick = view.since < .5 ? (view.since < .05 ? view.since / .05 : (1 - (view.since - .05) / .45) ** 2) : 0;
    c.save();
    c.translate(view.x, view.y + 1);
    c.scale(SCALE, SCALE);
    painters[type](c, g, {...view, angle, p:view.progress, firing, kick:automatic ? 0 : kick});
    const lifetime = automatic ? .045 : .13;
    if (view.since < lifetime) flash(c, g, angle, 1 - view.since / lifetime, g.flash);
    c.restore();
  }

  // Muzzle position relative to the platform, used to launch projectiles and smoke.
  function muzzle(type, aimed) {
    const g = guns[type], angle = g.elevation ?? aimed;
    return {x:(g.x + Math.cos(angle) * g.length) * SCALE, y:1 + (g.y + Math.sin(angle) * g.length) * SCALE};
  }

  // The field artillery each attacking army really brought, by army key.
  const steel = {barrel:"#3a3f44", light:"#8a949c", band:"#222529"};
  const enemyGuns = {
    prussian:{name:"Krupp C/64 six-pounder", art:"krupp"},
    ottoman:{name:"Krupp mountain gun", art:"mountain", paint:{carriage:"#66704a"}},
    french:{name:"4-pounder La Hitte", art:"cannon", paint:{carriage:"#6e7a52"}},
    french55:{name:"12-pounder canon-obusier", art:"cannon", paint:{carriage:"#66724c"}},
    mexican:{name:"6-pounder field gun", art:"cannon", paint:{carriage:"#3f5a46"}},
    british:{name:"9-pounder muzzle-loader", art:"cannon", paint:{...steel, carriage:"#7d858c"}},
    russian:{name:"9-pounder field gun", art:"cannon", paint:{carriage:"#4f6b48"}},
    russian55:{name:"12-pounder field gun", art:"cannon", paint:{carriage:"#4f6b48"}},
    confederate:{name:"12-pounder Napoleon", art:"cannon", paint:{carriage:"#7d7458"}},
    russian77:{name:"9-pounder M1867", art:"krupp", paint:{carriage:"#4a6645", wheel:"#5a7852"}},
    mahdist:{name:"captured Krupp mountain gun", art:"mountain", paint:{carriage:"#86714a"}},
    boxer:{name:"Imperial Krupp mountain gun", art:"mountain", crew:"kansu", paint:{carriage:"#7a4034"}},
    japan04:{name:"Type 31 75 mm gun", art:"krupp", paint:{carriage:"#7d6f42", wheel:"#948452"}},
    japan14:{name:"Type 38 75 mm field gun", art:"fieldgun", paint:{carriage:"#80713f", shine:"#a39256"}},
    german_liege:{name:"7.7 cm FK 96 n.A.", art:"fieldgun", paint:{carriage:"#5f6a5e", shine:"#849082"}},
    russian14:{name:"76 mm M1902 Putilov gun", art:"fieldgun", paint:{carriage:"#4e6340", shine:"#728a5c"}}
  };

  // What else each army could drag up besides its field gun.
  const piece = (name, art, paint) => ({name, art, paint});
  const support = {
    prussian:{mg:piece("Feldl volley gun", "mitrailleuse"), mortar:piece("21 cm Mörser", "mortar"), heavy:piece("15 cm Krupp siege gun", "howitzer")},
    ottoman:{mg:piece("Montigny mitrailleuse", "mitrailleuse"), mortar:piece("bronze siege mortar", "mortar"), heavy:piece("15 cm Krupp fortress gun", "naval")},
    french:{mg:piece("Reffye mitrailleuse", "mitrailleuse"), mortar:piece("22 cm siege mortar", "mortar"), heavy:piece("24-pounder siege gun", "howitzer")},
    mexican:{mortar:piece("7-inch howitzer", "mortar"), heavy:piece("12-pounder siege gun", "cannon")},
    french55:{rocket:piece("war rocket battery", "rocket"), mortar:piece("32 cm siege mortar", "mortar"), heavy:piece("50-pounder siege gun", "naval")},
    british:{mg:piece("Gatling gun", "gatling"), rocket:piece("Hale rocket battery", "rocket"), mortar:piece("8-inch mortar", "mortar"), heavy:piece("40-pounder siege gun", "howitzer")},
    russian:{mg:piece("Gorlov Gatling gun", "gatling"), mortar:piece("6-inch siege mortar", "mortar"), heavy:piece("24-pounder siege gun", "howitzer")},
    confederate:{mg:piece("Williams rapid-fire gun", "gatling"), mortar:piece("Coehorn mortar", "mortar"), heavy:piece("30-pounder Parrott rifle", "naval")},
    russian77:{mg:piece("Gorlov Gatling gun", "gatling"), mortar:piece("6-inch siege mortar", "mortar"), heavy:piece("24-pounder siege gun", "howitzer")},
    mahdist:{mg:piece("captured Nordenfelt gun", "mitrailleuse"), rocket:piece("captured Hale rockets", "rocket")},
    boxer:{mg:piece("Imperial Maxim gun", "maxim"), rocket:piece("Chinese war rockets", "rocket"), heavy:piece("Imperial 12 cm Krupp gun", "naval")},
    japan04:{mg:piece("Hotchkiss M1897 machine gun", "maxim"), mortar:piece("trench mortar", "mortar"), heavy:piece("28 cm siege howitzer", "howitzer")},
    japan14:{mg:piece("Type 3 machine gun", "maxim"), mortar:piece("trench mortar", "mortar"), heavy:piece("28 cm siege howitzer", "howitzer")},
    german_liege:{mg:piece("MG 08", "maxim"), mortar:piece("17 cm Minenwerfer", "mortar"), heavy:piece("15 cm sFH 13 howitzer", "howitzer")},
    russian14:{mg:piece("PM M1910 Maxim", "maxim"), mortar:piece("Aasen trench mortar", "mortar"), heavy:piece("152 mm M1909 howitzer", "howitzer")}
  };
  const special = {liege:{heavy:piece("42 cm 'Big Bertha' howitzer", "howitzer")}};
  // The French of 1855 had neither the mitrailleuse nor the guns of 1870.
  const era = {sevastopol:"french55"};
  const park = (army, scenario) => {
    const key = era[scenario] || army;
    return enemyGuns[key] ? {field:enemyGuns[key], ...support[key], ...special[scenario]} : {};
  };

  // The wave from which each kind of piece may appear.
  const debut = {field:5, mg:6, rocket:7, mortar:8, heavy:11};
  /** The kinds rolling up this wave: a newcomer is always shown, the rest are drawn without repeats while they last. */
  function battery(count, wave, pieces, final) {
    if (!count || !pieces.field) return [];
    const open = Object.keys(debut).filter(kind => pieces[kind] && wave >= debut[kind]);
    if (!open.length) open.push("field");
    const first = open.filter(kind => debut[kind] === wave || final && kind === "heavy");
    const picked = first.slice(0, count);
    let bag = open.filter(kind => !picked.includes(kind));
    while (picked.length < count) {
      if (!bag.length) bag = open.filter(kind => kind !== "heavy");
      picked.push(bag.splice(Math.floor(Math.random() * bag.length), 1)[0]);
    }
    return picked;
  }

  return {draw, muzzle, enemyGuns, park, battery};
})();
