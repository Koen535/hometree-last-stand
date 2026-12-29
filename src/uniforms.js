// Procedural 1870s uniforms and national flags. Figures are drawn facing right, feet at (0,0).
window.HometreeUniforms = (() => {
  "use strict";

  const SCALE = 1.2, TAU = Math.PI * 2;
  const armies = [
    {name:"Prussian", coat:"#263650", trim:"#b23a32", pants:"#33373d", boots:"#1d1c1a", strap:"#22211f", pack:"#8a6a48", horse:"#6f4c33", cavalry:"#2b4265"},
    {name:"Ottoman", coat:"#2b3f63", trim:"#b8382c", pants:"#34486a", boots:"#2a241f", gaiters:"#e8e2cf", strap:"#4a3829", pack:"#7d6b4c", horse:"#8a5533", cavalry:"#2b3f63"},
    {name:"French", coat:"#2f4266", trim:"#c23b30", pants:"#bd3a2e", boots:"#24201c", gaiters:"#ece8da", strap:"#24201c", pack:"#6c5640", horse:"#35302c", cavalry:"#2b3a57"},
    {name:"British", coat:"#bd3328", trim:"#f1ecdb", pants:"#252c3d", boots:"#1b1a19", strap:"#f4f0e2", pack:"#2c2b28", horse:"#7a5034", cavalry:"#bd3328"},
    {name:"Russian", coat:"#35513a", trim:"#b8382c", pants:"#2f4432", boots:"#1d1b18", strap:"#3b2f22", pack:"#c4b795", horse:"#5b4a3c", cavalry:"#283652"}
  ];
  const defender = {name:"Forest", coat:"#5d7650", trim:"#d0b77a", pants:"#a99c78", boots:"#4a3a28", strap:"#6b4f33", pack:"#7c6645"};

  function shape(c, color, points) {
    c.fillStyle = color; c.beginPath(); c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
    c.closePath(); c.fill();
  }
  function box(c, color, x, y, w, h) { c.fillStyle = color; c.fillRect(x, y, w, h); }
  function oval(c, color, x, y, rx, ry) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
  function stroke(c, color, width, x1, y1, x2, y2) {
    c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }

  // Flags are painted once onto 60x40 canvases.
  function paintFlag(c, name) {
    if (name === "Prussian") {
      box(c, "#f3f0e4", 0, 0, 60, 40); box(c, "#1c1b19", 0, 3, 60, 4); box(c, "#1c1b19", 0, 33, 60, 4);
      const eagle = "#1c1b19";
      shape(c, eagle, [28,17, 15,9, 17,14, 13,14, 16,18, 13,19, 18,22, 16,24, 27,24]);
      shape(c, eagle, [32,17, 45,9, 43,14, 47,14, 44,18, 47,19, 42,22, 44,24, 33,24]);
      oval(c, eagle, 30, 21, 4, 7); oval(c, eagle, 30, 13, 2.6, 3);
      shape(c, eagle, [28,25, 24,31, 28,29, 30,32, 32,29, 36,31, 32,25]);
      box(c, "#c9a13f", 32, 12, 3, 1.5); box(c, "#c9a13f", 27, 8, 6, 2); box(c, "#c9a13f", 29, 19, 2, 3);
    } else if (name === "Ottoman") {
      box(c, "#c4302b", 0, 0, 60, 40);
      oval(c, "#fbf8ee", 23, 20, 10, 10); oval(c, "#c4302b", 26, 20, 8, 8);
      c.fillStyle = "#fbf8ee"; c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = Math.PI + i * Math.PI / 5, r = i % 2 ? 2.5 : 6;
        c[i ? "lineTo" : "moveTo"](38 + Math.cos(a) * r, 20 + Math.sin(a) * r);
      }
      c.closePath(); c.fill();
    } else if (name === "French") {
      box(c, "#263f83", 0, 0, 20, 40); box(c, "#f5f2e8", 20, 0, 20, 40); box(c, "#c8332d", 40, 0, 20, 40);
    } else if (name === "British") {
      c.save(); c.scale(1, 40/30);
      box(c, "#22356b", 0, 0, 60, 30);
      c.lineCap = "butt";
      const saltire = () => { c.beginPath(); c.moveTo(0,0); c.lineTo(60,30); c.moveTo(60,0); c.lineTo(0,30); c.stroke(); };
      c.strokeStyle = "#f5f2e8"; c.lineWidth = 6; saltire();
      c.save(); c.beginPath();
      for (const [x1,y1,x2,y2] of [[60,15,60,30],[30,30,0,30],[0,15,0,0],[30,0,60,0]]) { c.moveTo(30,15); c.lineTo(x1,y1); c.lineTo(x2,y2); c.closePath(); }
      c.clip(); c.strokeStyle = "#c22f2b"; c.lineWidth = 4; saltire(); c.restore();
      box(c, "#f5f2e8", 25, 0, 10, 30); box(c, "#f5f2e8", 0, 10, 60, 10);
      box(c, "#c22f2b", 27, 0, 6, 30); box(c, "#c22f2b", 0, 12, 60, 6);
      c.restore();
    } else if (name === "Russian") {
      box(c, "#1c1b19", 0, 0, 60, 14); box(c, "#e0ab2c", 0, 14, 60, 13); box(c, "#f5f2e8", 0, 27, 60, 13);
    }
  }
  const flags = armies.map(army => {
    const canvas = document.createElement("canvas"); canvas.width = 60; canvas.height = 40;
    paintFlag(canvas.getContext("2d"), army.name);
    return canvas;
  });

  function drawFlag(c, army, x, y, width, height, phase) {
    const slices = 10, source = 60 / slices, step = width / slices;
    for (let i = 0; i < slices; i++) {
      const wave = Math.sin(phase - i * .7) * height * .11 * (i / slices);
      c.drawImage(flags[army], i * source, 0, source, 40, x + i * step, y + wave, step + .4, height);
    }
  }

  function headgear(c, name, mounted) {
    if (mounted && (name === "Prussian" || name === "Russian" || name === "French")) {
      if (name === "Prussian") { // uhlan czapka
        box(c, "#1d1c1a", -5, -40, 11, 5); box(c, "#1d1c1a", -3, -44, 7, 4); box(c, "#24344f", -6, -47, 13, 3);
        box(c, "#cfa84e", 2, -40, 4, 3); box(c, "#f2eee0", -2, -51, 3, 4);
      } else if (name === "French") { // cuirassier helmet with horsehair crest
        oval(c, "#b9bcb5", .5, -38, 6, 5); box(c, "#c9a34c", -5, -37, 12, 2); box(c, "#c9a34c", -1, -45, 4, 3);
        shape(c, "#1f1c19", [1,-45, -7,-43, -11,-30, -7,-33, -5,-40]);
      } else { // cossack papakha
        oval(c, "#24201d", .5, -40, 7, 6); box(c, "#24201d", -6, -40, 13, 4); box(c, "#b8382c", -3, -46, 7, 2);
      }
    } else if (name === "Prussian") { // Pickelhaube
      oval(c, "#171716", .5, -37, 6.5, 6); box(c, "#171716", -7, -37, 14, 3); shape(c, "#171716", [4,-35, 10,-33, 4,-33]);
      box(c, "#d4ad51", 2, -40, 4, 4); box(c, "#d4ad51", -1, -45, 3, 3); shape(c, "#e2c064", [-.5,-44, .8,-51, 2,-44]);
    } else if (name === "Ottoman") { // fez
      shape(c, "#b42f27", [-5,-35, -3.5,-45, 4.5,-45, 6,-35]);
      stroke(c, "#171716", 1.3, .5, -45, -6, -42); stroke(c, "#171716", 2.2, -6, -42, -7, -36);
    } else if (name === "French") { // kepi
      shape(c, "#c23b30", [-4,-39, -3,-45, 6,-43, 6,-39]); box(c, "#1f2d49", -5, -39, 11, 4);
      shape(c, "#161514", [4,-36, 11,-34, 4,-34]); box(c, "#d4ad51", 1, -39, 2, 3);
    } else if (name === "British") { // white foreign service helmet
      oval(c, "#f4f1e4", .5, -39, 6.5, 7); box(c, "#f4f1e4", -8, -38, 17, 3); box(c, "#cbb98d", -6, -38, 13, 1.5);
      box(c, "#d4ad51", -.5, -49, 2, 4);
    } else if (name === "Russian") { // peaked forage cap
      shape(c, "#2f4935", [-6,-37, -7,-44, 6,-43, 6,-37]); box(c, "#b8382c", -5.5, -38, 12, 3);
      shape(c, "#161514", [4,-35, 10,-33, 4,-33]); oval(c, "#e2c064", 2, -40, 1.2, 1.2);
    } else { // defenders' slouch hat with a sprig
      oval(c, "#3f5737", .5, -36, 9, 2.5); oval(c, "#3f5737", 0, -39, 5.5, 4.5);
      shape(c, "#c2b766", [-3,-40, -9,-47, -4,-45]);
    }
  }

  function legs(c, a, walk, kneel) {
    const hips = [-2.5, 2.5];
    const feet = kneel ? [-10, 8] : [-4 + walk, 4 - walk];
    for (let i = 0; i < 2; i++) {
      const kneeX = kneel ? (i ? 9 : -1) : (hips[i] + feet[i]) / 2 + 1;
      const kneeY = kneel ? (i ? -10 : -1) : -7;
      stroke(c, a.pants, 4.6, hips[i], -14, kneeX, kneeY);
      stroke(c, a.pants, 4, kneeX, kneeY, feet[i], -1);
      if (a.name === "British") stroke(c, "#b8382c", 1, hips[i], -14, kneeX, kneeY);
      if (a.name === "Prussian") stroke(c, "#b23a32", 1, hips[i], -14, kneeX, kneeY);
      if (a.gaiters) stroke(c, a.gaiters, 4.4, (kneeX + feet[i]) / 2, (kneeY - 1) / 2, feet[i], -2);
      else if (a.name === "Prussian" || a.name === "Russian") stroke(c, a.boots, 4.6, kneeX, kneeY, feet[i], -1);
      stroke(c, a.boots, 3.4, feet[i] - 1, 0, feet[i] + 3, 0);
    }
  }

  function backpack(c, a) {
    const name = a.name;
    if (name === "Russian") { box(c, a.pack, -10, -22, 6, 9); return; }
    box(c, a.pack, -11, -28, 6, 12);
    if (name === "Prussian") { oval(c, "#77756a", -8, -29, 4.5, 2.6); box(c, "#22211f", -11, -23, 6, 1.5); }
    if (name === "French") { oval(c, "#8d8a78", -8.5, -31, 5, 3); box(c, "#b7b5a8", -11, -34, 5, 3); }
    if (name === "Ottoman") oval(c, "#8f8567", -8, -29, 4.5, 2.6);
    if (name === "British") box(c, "#f4f0e2", -11, -26, 6, 1.5);
    if (name === "Forest") oval(c, "#9aa374", -8, -29, 4.5, 2.6);
  }

  function torso(c, a, coat, kind) {
    const name = a.name, greatcoat = name === "French" && kind !== "cavalry";
    shape(c, coat, [-6,-30, 6,-30, 6.5,-18, greatcoat ? 8 : 7, greatcoat ? -8 : -12, greatcoat ? -8 : -7, greatcoat ? -8 : -12, -5.5,-18]);
    if (greatcoat) shape(c, a.pants, [2,-16, 7,-8, 1,-8]);
    box(c, a.trim, -3, -31, 7, 2.5);
    if (name === "Prussian") {
      stroke(c, a.trim, 1, 2, -29, 2, -12);
      box(c, a.strap, -6, -18, 12.5, 2.5); box(c, "#d4ad51", 1, -18, 3, 2.5);
    } else if (name === "Ottoman") {
      stroke(c, a.trim, 1.4, -2, -29, 4, -20); box(c, "#c2382d", -6, -19, 12.5, 4.5); box(c, a.strap, -6, -18, 12.5, 1.5);
    } else if (name === "French") {
      box(c, "#d9473a", -7, -30.5, 6, 3); box(c, a.strap, -6.5, -19, 13, 2.8);
      for (let y = -27; y < -20; y += 3.5) { oval(c, "#d4ad51", -.5, y, .8, .8); oval(c, "#d4ad51", 3.5, y, .8, .8); }
    } else if (name === "British") {
      stroke(c, a.strap, 2, -5, -29, 5, -17); stroke(c, a.strap, 2, 5, -29, -5, -17);
      box(c, a.strap, -6, -18, 12.5, 2.5); box(c, "#d4ad51", 0, -18, 3, 2.5);
    } else if (name === "Russian") {
      stroke(c, "#989387", 4.5, -5, -28, 6, -16); box(c, a.strap, -6, -17, 12.5, 2.5);
    } else {
      stroke(c, a.strap, 2, -5, -29, 5, -17); box(c, a.strap, -6, -18, 12.5, 2.5);
    }
  }

  function head(c, a) {
    box(c, "#dcb592", -4, -36, 8.5, 6.5); box(c, "#dcb592", 4, -34, 1.5, 2);
    oval(c, "#2a241e", 2.3, -34, .8, .8); box(c, "#5a3f2a", 1.5, -32.3, 4, 1.4);
  }

  function rifle(c, a, flash) {
    stroke(c, "#6b4a2d", 3, -4, -18, 9, -23);
    stroke(c, "#35332e", 2, 7, -22.5, 21, -26);
    stroke(c, "#d8dad2", 1.2, 21, -26, 30, -28);
    stroke(c, a.coat, 3.6, -2, -27, 4, -19); stroke(c, a.coat, 3.2, 4, -19, 10, -23);
    oval(c, "#dcb592", 10, -23, 2, 2);
    if (flash > 0) {
      shape(c, "#fbe29a", [22,-27, 34,-33, 30,-27, 39,-25, 30,-24, 33,-20]);
      oval(c, "#fff7d6", 25, -26, 3, 3);
    }
  }

  function figure(c, a, kind, walk, kneel, hit, flash) {
    const armored = kind === "armored";
    if (kind !== "cavalry") legs(c, a, walk, kneel);
    if (kind !== "cavalry") backpack(c, a);
    torso(c, a, hit > 0 ? "#f1d3bd" : kind === "cavalry" ? a.cavalry : a.coat, kind);
    if (armored || kind === "cavalry" && a.name === "French") {
      shape(c, "#a9aea6", [-5,-29, 5,-29, 7,-23, 5,-16, -5,-16]); stroke(c, "#e8eae0", 1.4, 2, -27, 3, -19);
      stroke(c, "#c9a34c", 1.2, -5, -16.5, 5, -16.5);
    }
    head(c, a);
    headgear(c, a.name, kind === "cavalry");
    if (kind === "flag") {
      stroke(c, a.coat, 3.5, 0, -27, 8, -23); oval(c, "#dcb592", 8, -23, 2, 2);
    } else if (kind === "bugler") {
      stroke(c, a.coat, 3.5, -1, -27, 6, -26); stroke(c, "#d9b354", 2.2, 5, -31, 13, -31);
      shape(c, "#e6c36a", [12,-32, 17,-35, 17,-27, 12,-30]);
      c.strokeStyle = "#d9b354"; c.lineWidth = 1.4; c.beginPath(); c.arc(8, -28.5, 2.8, 0, TAU); c.stroke();
    } else if (kind !== "cavalry") {
      rifle(c, a, flash);
    }
  }

  function horse(c, color, walk) {
    const stride = [[-13,-18, walk], [-7,-16, -walk], [9,-16, -walk], [15,-18, walk]];
    for (const [x, y, step] of stride) { stroke(c, color, 3.6, x, y, x + step, -1); stroke(c, "#211c18", 3.6, x + step - .5, -1, x + step + 1.5, 0); }
    stroke(c, "#2a211b", 4, -18, -24, -25, -10);
    oval(c, color, 0, -21, 19, 10);
    shape(c, color, [10,-27, 20,-40, 27,-37, 19,-17]);
    shape(c, color, [19,-42, 26,-41, 34,-32, 31,-29, 22,-33]);
    shape(c, color, [20,-41, 20,-47, 24,-41]);
    stroke(c, "#2a211b", 3, 12, -28, 20, -41);
    oval(c, "#1b1714", 27, -37, 1, 1);
    stroke(c, "#3a2b1e", 1.2, 32, -31, 11, -28);
  }

  function rider(c, a, seated, hit) {
    c.save(); c.translate(-2, seated ? -14 : 0);
    figure(c, a, "cavalry", 0, false, hit, 0);
    if (seated) {
      stroke(c, a.pants, 4.6, 0, -15, 8, -11); stroke(c, a.boots, 4, 8, -11, 7, -1);
    } else {
      legs(c, a, 3, false);
    }
    stroke(c, a.cavalry, 3.4, -1, -27, 8, -20); oval(c, "#dcb592", 8, -20, 2, 2);
    c.restore();
  }

  /**
   * options: army (index), kind, time, seed, facing (1 right, -1 left), moving, kneel, hit, flash,
   * part ("horse" or "rider" for a fallen cavalryman).
   */
  function drawSoldier(c, x, y, options) {
    const {army = 0, kind = "infantry", time = 0, seed = 0, facing = -1, moving = true, kneel = false, hit = 0, flash = 0, part} = options;
    const a = kind === "friendly" ? defender : armies[army];
    const walk = moving ? Math.sin(time * 7 + seed) * 4 : 0;
    c.save();
    c.translate(x, y);
    c.scale(SCALE, SCALE);
    c.lineCap = "round";
    c.save();
    c.scale(facing, 1);
    if (kind === "cavalry") {
      if (part !== "rider") horse(c, a.horse, walk * 1.6);
      if (part !== "horse") {
        rider(c, a, part !== "rider", hit);
        if (!part) {
          if (a.name === "French" || a.name === "British") {
            stroke(c, "#d9dcd4", 1.8, 6, -34, 19, -50); stroke(c, "#d4ad51", 2.6, 3, -32, 7, -35);
          } else {
            stroke(c, "#6b4a2d", 1.8, -10, -28, 36, -46); shape(c, "#d9dcd4", [35,-47, 42,-49, 37,-44]);
            const flutter = Math.sin(time * 6 + seed) * 2;
            shape(c, a.name === "Russian" ? "#e0ab2c" : a.name === "Prussian" ? "#f3f0e4" : "#c4302b", [31,-44, 20,-48 + flutter, 30,-40]);
            shape(c, a.name === "Prussian" ? "#1c1b19" : "#f5f2e8", [30,-40, 20,-48 + flutter, 21,-41 + flutter]);
          }
        }
      }
    } else {
      figure(c, a, kind, walk, kneel, hit, flash);
    }
    c.restore();
    if (kind === "flag") {
      const pole = facing * 8;
      stroke(c, "#5e4a32", 2, pole, -8, pole, -72);
      oval(c, "#d9b354", pole, -73, 2.4, 2.4);
      drawFlag(c, army, pole + 1, -71, 33, 22, time * 5 + seed);
    }
    c.restore();
  }

  function healthBarHeight(kind) {
    return (kind === "flag" ? 82 : kind === "cavalry" ? 72 : 56) * SCALE;
  }

  return {armies, drawSoldier, drawFlag, healthBarHeight};
})();
