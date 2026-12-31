// Morhange: the Jäger hold the crest of a hill, their guns in pits among the tents of the camp behind it.
window.HometreeCamp = (() => {
  "use strict";

  const TAU = Math.PI * 2;
  const {handset, wallTop, lanes} = window.HometreeGround;
  const BOTTOM = 668, HORIZON = handset ? 155 : 225;
  // The plain lies this much lower than the crest; the slope runs between CREST and FOOT.
  const DROP = handset ? 38 : 46, CREST = 760, FOOT = 1180;
  const drop = x => { const t = Math.max(0, Math.min(1, (x - CREST) / (FOOT - CREST))); return DROP * t * t * (3 - 2 * t); };
  const depth = f => wallTop + f * (BOTTOM - wallTop);
  // Two machine-gun nests in the joints of the firing line, then the pits in the camp.
  const NESTS = [[706, (lanes[0] + lanes[1]) / 2], [706, (lanes[1] + lanes[2]) / 2]];
  const PITS = [[350,.2], [180,.29], [360,.52], [205,.62], [80,.46], [335,.83], [140,.9]].map(([x, f]) => [x, Math.round(depth(f))]);
  const TENTS = [[66,.07,1.05], [160,.03,.9], [292,.07,1.25,"staff"], [58,.72,1,"medical"], [268,.95,.85]].map(([x, f, s, kind]) => ({x, y:depth(f), s, kind}));
  const KITCHEN = {x:262, y:depth(.4)};
  const HORSES = [[262,depth(.72),"#5f3c25",0], [302,depth(.69),"#3f2c20",2]];

  function box(c, color, x, y, w, h) { c.fillStyle = color; c.fillRect(x, y, w, h); }
  function oval(c, color, x, y, rx, ry = rx) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
  function shape(c, color, points) {
    c.fillStyle = color; c.beginPath(); c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
    c.closePath(); c.fill();
  }
  function line(c, x1, y1, x2, y2, color, width = 1) {
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  const noise = n => { const v = Math.sin(n * 91.7) * 43758.5453; return v - Math.floor(v); };

  // The hill itself, painted over the flat land and low enough to leave the village in view.
  function hill(c, theme) {
    const top = HORIZON - 12;
    // It melts into the plain beyond its foot.
    const body = c.createLinearGradient(FOOT - 220, 0, FOOT + 180, 0);
    body.addColorStop(0, theme.ground[1]); body.addColorStop(1, theme.ground[1] + "00");
    c.fillStyle = body; c.beginPath(); c.moveTo(0, top + 10);
    c.bezierCurveTo(220, top - 14, 520, top - 6, CREST, top + 2);
    c.bezierCurveTo(CREST + 170, top + 8, FOOT - 130, HORIZON + DROP - 8, FOOT + 180, HORIZON + DROP);
    c.lineTo(FOOT + 180, 700); c.lineTo(0, 700); c.closePath(); c.fill();
    // The sunlit brow, and the shaded face the enemy has to climb.
    const face = c.createLinearGradient(CREST - 90, 0, FOOT + 60, 0);
    for (const [stop, color] of [[0, "rgba(255,236,170,0)"], [.18, "rgba(255,236,170,.3)"], [.3, "rgba(62,48,24,.3)"], [.62, "rgba(62,48,24,.2)"], [1, "rgba(62,48,24,0)"]]) face.addColorStop(stop, color);
    c.fillStyle = face; c.beginPath(); c.moveTo(CREST - 90, top); c.lineTo(CREST, top + 2);
    c.bezierCurveTo(CREST + 170, top + 8, FOOT - 130, HORIZON + DROP - 8, FOOT + 60, HORIZON + DROP);
    c.lineTo(FOOT + 60, 700); c.lineTo(CREST - 90, 700); c.closePath(); c.fill();
    // Furrows follow the fall of the ground.
    for (let row = 0, y = HORIZON + DROP + 16; y < 720; row++, y += 24 + row * 3) {
      for (const [color, lift, width] of [["rgba(70,56,28,.28)", 0, 2.4], ["rgba(244,226,166,.3)", -3, 1.6]]) {
        c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(560 + (row % 3) * 40, y - DROP + lift);
        c.lineTo(CREST, y - DROP + lift); c.bezierCurveTo(CREST + 190, y - DROP + lift, FOOT - 190, y + lift, FOOT + (row % 2) * 90, y + lift); c.stroke();
      }
    }
    // A chalk track winding up to the crest.
    c.strokeStyle = "rgba(226,212,170,.55)"; c.lineWidth = 16; c.lineCap = "round"; c.beginPath();
    c.moveTo(1800, depth(.55)); c.bezierCurveTo(1450, depth(.45), 1200, depth(.68), 960, depth(.56) - 24); c.quadraticCurveTo(850, depth(.5) - DROP, 690, depth(.52) - DROP); c.stroke();
    for (let i = 0; i < 70; i++) {
      const x = CREST - 40 + noise(i) * (FOOT - CREST + 120), y = HORIZON + 20 + noise(i + 99) * (680 - HORIZON);
      if (i % 4) { line(c, x, y, x + 4, y - 7, theme.tuft, 1.4); line(c, x + 3, y, x + 8, y - 5, theme.tuft, 1.4); }
      else { oval(c, "rgba(52,40,22,.3)", x + 4, y + 3, 9, 3); oval(c, "#8d8874", x, y, 7, 4.5); oval(c, "#b2ac95", x - 2, y - 2, 3.5, 2); }
    }
  }

  function tent(c, {x, y, s, kind}) {
    c.save(); c.translate(x, y); c.scale(s, s);
    oval(c, "#2a241955", 8, 2, 52, 9);
    line(c, -34, -26, -52, 4, "#d8cfae", 1); line(c, 34, -38, 56, -2, "#d8cfae", 1);
    const canvas = kind === "staff" ? ["#d8d0b0", "#b9b08c", "#eee7c9"] : ["#bfb795", "#9e9674", "#d6cfae"];
    shape(c, canvas[1], [-6, -44, 36, -40, 46, 0, 18, 2]);
    shape(c, canvas[0], [-34, 2, -6, -44, 18, 2]);
    shape(c, "#2f2a1f", [-16, 2, -6, -24, 3, 2]);
    shape(c, canvas[2], [-16, 2, -6, -24, -9, 2]);
    line(c, -6, -44, 36, -40, canvas[2], 2);
    line(c, -6, -44, -6, -52, "#5a4128", 2.4);
    if (kind === "medical") { box(c, "#f2efe2", 14, -30, 20, 20); box(c, "#b3372c", 22, -28, 5, 16); box(c, "#b3372c", 16, -23, 17, 5); }
    if (kind === "staff") { shape(c, "#2b2b2b", [-6, -62, 16, -59, -6, -55]); shape(c, "#f2efe2", [-6, -55, 16, -52, -6, -49]); line(c, -6, -44, -6, -64, "#5a4128", 2.4); }
    c.restore();
  }
  function wheel(c, x, y, r) {
    c.strokeStyle = "#2f2b26"; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    for (let i = 0; i < 8; i++) line(c, x, y, x + Math.cos(i * TAU / 8) * r, y + Math.sin(i * TAU / 8) * r, "#7c6038", 1.6);
    oval(c, "#2f2b26", x, y, 2.6);
  }
  function horse(c, x, y, coat, time, phase) {
    oval(c, "#2a241950", x, y + 1, 24, 5);
    for (const [dx, lean] of [[-13, -2], [-8, 1], [10, -1], [15, 2]]) line(c, x + dx, y - 17, x + dx + lean, y, coat, 3);
    oval(c, coat, x, y - 21, 19, 9);
    const graze = .5 + .5 * Math.sin(time * .55 + phase);
    const hx = x + 24 + Math.sin(time * 2 + phase) * 1.5, hy = y - 7 - 29 * graze ** 6;
    line(c, x + 14, y - 24, hx, hy, coat, 7); oval(c, coat, hx + 3, hy + 1, 7, 4);
    shape(c, coat, [hx - 3, hy - 2, hx - 4, hy - 9, hx + 1, hy - 3]);
    oval(c, "#17130f", hx + 4, hy - 1, .9);
    line(c, x - 18, y - 24, x - 24 + Math.sin(time * 1.7 + phase) * 3, y - 10, "#2a1d14", 3);
    for (const dx of [20, 25, 30]) line(c, x + dx, y, x + dx - 2, y - 4, "#68713c", 1.4);
  }
  function horses(c, time, index) {
    const [x,y,coat,phase] = HORSES[index];
    if (index === 0) {
      line(c, 244, depth(.72) - 34, 244, depth(.72) + 2, "#5a4128", 3);
      line(c, 244, depth(.72) - 30, 296, depth(.69) - 30, "#d9c48f", 1.2);
    }
    horse(c, x, y, coat, time, phase);
  }
  function crates(c, x, y) {
    for (const [dx, dy] of [[0, 0], [17, 1], [8, -11]]) {
      box(c, "#8a6b42", x + dx - 8, y + dy - 11, 16, 11); box(c, "#a88655", x + dx - 8, y + dy - 11, 16, 3); line(c, x + dx - 6, y + dy - 8, x + dx + 6, y + dy - 2, "#5f4628", 1.4);
    }
  }
  // Wicker shell baskets, the brass noses showing.
  function baskets(c, x, y) {
    for (let i = 0; i < 4; i++) {
      const bx = x + i * 9 - (i % 2) * 2, by = y + (i % 2) * 5;
      box(c, "#a0814c", bx - 4, by - 14, 8, 14); line(c, bx - 4, by - 9, bx + 4, by - 8, "#6b5230", 1.4); oval(c, "#d0a94f", bx, by - 15, 3, 2.4);
    }
  }
  // The "Gulaschkanone": a field kitchen on its limber.
  function kitchen(c, {x, y}) {
    oval(c, "#2a241955", x, y + 2, 38, 7);
    line(c, x + 18, y - 10, x + 48, y - 2, "#4b3b25", 4);
    box(c, "#4c5246", x - 22, y - 30, 40, 20); oval(c, "#6a715f", x - 2, y - 30, 20, 7); oval(c, "#31362c", x - 2, y - 32, 13, 4);
    box(c, "#3a3f35", x - 20, y - 56, 6, 27); box(c, "#22251f", x - 22, y - 58, 10, 4);
    box(c, "#d9632f", x + 8, y - 18, 7, 5);
    wheel(c, x - 8, y - 9, 11);
  }
  function wagon(c, x, y) {
    oval(c, "#2a241955", x, y + 2, 46, 8);
    box(c, "#6f6a4a", x - 36, y - 24, 70, 12);
    c.fillStyle = "#c6bd9a"; c.beginPath(); c.moveTo(x - 34, y - 24); c.bezierCurveTo(x - 30, y - 54, x + 28, y - 54, x + 32, y - 24); c.fill();
    for (const dx of [-18, 0, 17]) line(c, x + dx, y - 25, x + dx, y - 45, "#938a69", 1.5);
    wheel(c, x - 22, y - 11, 11); wheel(c, x + 22, y - 11, 11);
  }
  // A horseshoe of spoil and sandbags round a gun, open to the rear.
  function pit(c, x, y) {
    oval(c, "#4a3b24", x, y + 3, 50, 13); oval(c, "#77603c", x - 2, y + 1, 42, 10);
    for (let i = 0; i <= 8; i++) {
      const a = -1.25 + i * 2.5 / 8, bx = x + Math.cos(a) * 49, by = y + 3 + Math.sin(a) * 14;
      oval(c, "#8f8058", bx, by, 9, 5); oval(c, "#c3b283", bx - 1, by - 1.5, 7, 3.4);
    }
  }

  // Everything behind the wall that never moves.
  function camp(c) {
    const ground = c.createLinearGradient(0, wallTop - 40, 0, 700);
    ground.addColorStop(0, "#a58f5a"); ground.addColorStop(1, "#93794a");
    c.fillStyle = ground; c.beginPath(); c.moveTo(0, wallTop - 26); c.quadraticCurveTo(220, wallTop - 46, 455, wallTop - 14); c.lineTo(478, 700); c.lineTo(0, 700); c.closePath(); c.fill();
    for (let i = 0; i < 130; i++) oval(c, i % 3 ? "#6f5c36" : "#b09a66", noise(i) * 440, wallTop - 10 + noise(i + 7) * (690 - wallTop), 3 + noise(i + 3) * 12, 1.5 + noise(i + 5) * 3);
    // Field-telephone line back from the observers on the crest.
    for (const x of [40, 210, 420]) { line(c, x, wallTop + 4, x, wallTop - 52, "#4f3c24", 3); oval(c, "#e8efe6", x, wallTop - 53, 2.4); }
    line(c, 40, wallTop - 52, 210, wallTop - 46, "#33302a", 1); line(c, 210, wallTop - 46, 420, wallTop - 52, "#33302a", 1);
    for (const t of TENTS) if (t.y < depth(.3)) tent(c, t);
    for (const [x, y] of [...PITS].sort((a, b) => a[1] - b[1])) pit(c, x, y);
    for (const t of TENTS) if (t.y >= depth(.3)) tent(c, t);
    kitchen(c, KITCHEN);
    wagon(c, 70, depth(.99));
    crates(c, 262, depth(.19)); crates(c, 40, depth(.34)); baskets(c, 262, depth(.56)); baskets(c, 34, depth(.58)); baskets(c, 232, depth(.86));
  }

  // The nest round a machine gun set into the line: a log step behind it, sandbags and spoil before it.
  function nest(c, x, y, size) {
    c.save(); c.translate(x, y); c.scale(size, size);
    oval(c, "#4a3b2466", 4, 4, 52, 14);
    for (const dy of [-19, -13]) line(c, -42, dy - 2, 18, dy - 4, dy === -13 ? "#8a6b42" : "#6d5232", 6);
    oval(c, "#c2a06a", -42, -15, 3, 3.5);
    for (const [bx, by] of [[30,-16], [39,-9], [43,0], [38,9], [27,14], [14,16]]) {
      oval(c, "#7d6541", bx + 6, by + 1, 10, 7); oval(c, "#8f8058", bx, by, 9, 5); oval(c, "#c3b283", bx - 1, by - 1.5, 7, 3.4);
    }
    box(c, "#5f6046", -30, 2, 13, 9); box(c, "#8b9070", -30, 2, 13, 2.5);
    c.restore();
  }

  function smoke(c, time) {
    for (let i = 0; i < 7; i++) {
      const age = (time * .16 + i / 7) % 1;
      c.globalAlpha = .45 * (1 - age);
      oval(c, "#d9d6cc", KITCHEN.x - 17 + age * 26 + Math.sin(age * 9 + i) * 4, KITCHEN.y - 62 - age * 60, 3 + age * 11);
    }
    c.globalAlpha = 1;
  }
  // A tent set alight by a shell; `age` counts seconds since.
  function fire(c, index, time, age) {
    const {x, y, s} = TENTS[index], fade = Math.max(0, Math.min(1, (14 - age) / 4));
    c.save(); c.translate(x, y); c.scale(s, s);
    c.globalAlpha = .55 * Math.min(1, age); shape(c, "#1d1712", [-34, 2, -6, -44, 36, -40, 46, 0]);
    c.globalAlpha = fade;
    for (let i = 0; i < 9; i++) {
      const fx = -24 + i * 8, fy = -6 - (i % 3) * 9, h = 14 + Math.sin(time * 11 + i * 2.3) * 7;
      shape(c, "#e8732c", [fx - 6, fy, fx + Math.sin(time * 7 + i) * 4, fy - h - 6, fx + 6, fy]);
      shape(c, "#ffd35a", [fx - 3, fy, fx + Math.sin(time * 9 + i) * 2, fy - h * .6, fx + 3, fy]);
    }
    for (let i = 0; i < 8; i++) {
      const rise = (time * .35 + i / 8) % 1;
      c.globalAlpha = .5 * (1 - rise) * fade;
      oval(c, "#3a3733", rise * 40 + Math.sin(rise * 8 + i) * 8, -40 - rise * 100, 6 + rise * 16);
    }
    c.restore();
  }
  const nearestTent = (x, y) => TENTS.findIndex(t => Math.hypot(t.x - x, (t.y - y) * 1.6) < 70);

  // The French observation balloon that spots for the howitzers.
  function balloon(c, b, time) {
    const sway = b.crashed ? 0 : Math.sin(time * .8) * 5, x = b.x + sway, y = b.y + (b.crashed ? 0 : Math.sin(time * 1.3) * 2);
    if (!b.dying) line(c, x + 4, y + 40, b.x + 46, HORIZON + 24, "#3b382f", 1);
    c.save(); c.translate(x, y); c.rotate(b.crashed ? .15 : b.dying ? Math.min(1, b.dying) * .7 : -.08);
    if (b.crashed) c.scale(1.25, .55);
    const hull = b.dying ? "#4a423a" : "#c9b98e";
    oval(c, hull, 0, 0, 46, 22); oval(c, b.dying ? "#5a5048" : "#e2d4a8", -6, -7, 32, 11);
    oval(c, hull, 40, 9, 17, 10); shape(c, "#a8976d", [36, -6, 62, -20, 54, 2]); shape(c, "#a8976d", [36, 10, 60, 24, 48, 6]);
    for (const dx of [-24, 0, 24]) line(c, dx, -20 + Math.abs(dx) * .15, dx, 20 - Math.abs(dx) * .15, "#8f8060", 1);
    box(c, "#24427c", -16, -3, 7, 9); box(c, "#f2efe2", -9, -3, 7, 9); box(c, "#b3372c", -2, -3, 7, 9);
    line(c, -14, 18, 0, 36, "#4f4636", 1); line(c, 16, 19, 6, 36, "#4f4636", 1);
    box(c, "#7a5a34", -3, 35, 14, 9); oval(c, "#24427c", 3, 31, 3.4, 4);
    if (b.dying) for (let i = 0; i < 8; i++) {
      const fx = -36 + i * 11, h = 18 + Math.sin(time * 13 + i * 2) * 9;
      shape(c, "#e8732c", [fx - 8, -6, fx + 6, -14 - h, fx + 9, -4]); shape(c, "#ffd35a", [fx - 4, -6, fx + 3, -8 - h * .6, fx + 5, -5]);
    }
    c.restore();
    if (b.dying) for (let i = 0; i < 6; i++) {
      const rise = (time * .3 + i / 6) % 1;
      c.save(); c.globalAlpha = .5 * (1 - rise);
      oval(c, "#36312d", x + rise * 35, y - 24 - rise * 90, 6 + rise * 14);
      c.restore();
    }
    if (!b.dying && b.hp < b.maxHp) { box(c, "#f1efdb", x - 22, y - 34, 44, 4); box(c, "#b76b55", x - 21, y - 33, 42 * Math.max(0, b.hp / b.maxHp), 2); }
  }
  // Its station over the French lines.
  const STATION = {x:1570, y:handset ? 72 : 96};

  // Where a howitzer shell will come down.
  function mark(c, x, y, time) {
    c.save(); c.strokeStyle = `rgba(190,56,40,${.55 + Math.sin(time * 12) * .3})`; c.lineWidth = 2.5; c.setLineDash([7, 6]);
    c.beginPath(); c.ellipse(x, y + 2, 40, 13, 0, 0, TAU); c.stroke(); c.restore();
  }

  return {drop, hill, camp, horses, nest, smoke, fire, nearestTent, balloon, mark, NESTS, PITS, TENTS, HORSES, STATION, HORIZON, DROP, CREST, FOOT};
})();
