// The Kōtetsu in Miyako harbour, and the Kaiten that rams her.
window.HometreeShip = (() => {
  "use strict";

  const W = 1800, H = 700, TAU = Math.PI * 2;
  const {handset} = window.HometreeGround;
  const {drawFlag} = window.HometreeUniforms;
  const walls = () => window.HometreeWalls;
  const HORIZON = handset ? 108 : 158, DECK = handset ? 205 : 262;
  // The Kaiten's deck stands this much higher than ours; boarders drop it in a leap.
  const HEIGHT = 90, RAIL = 1450;
  // Seconds the Kaiten takes to run in and strike.
  const RAM = 3.6;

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
  const layer = () => { const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H; return canvas; };

  // Planks running fore and aft, their butt joints staggered and the seams tarred.
  function planks(c, x, y, w, h, tone = 0) {
    const colours = tone ? ["#9a764c", "#a27e52", "#927048"] : ["#b08a5c", "#bb9567", "#a78154"];
    for (let row = 0, top = y; top < y + h; row++, top += 13) {
      box(c, colours[row % 3], x, top, w, Math.min(13, y + h - top));
      line(c, x, top, x + w, top, "#5c432a", 1.2);
      for (let at = x + (row * 137) % 190; at < x + w; at += 190) {
        line(c, at, top, at, top + 13, "#5c432a", 1.2);
        oval(c, "#4f3a24", at - 5, top + 4, 1.2); oval(c, "#4f3a24", at - 5, top + 9, 1.2);
      }
      for (let i = 0; i < w / 90; i++) {
        const gx = x + noise(row * 31 + i) * w;
        line(c, gx, top + 4 + noise(i + row) * 6, gx + 12 + noise(i * 3) * 25, top + 4 + noise(i + row) * 6, "#8c6a4466", 1);
      }
    }
  }
  function coil(c, x, y, r) {
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = i % 2 ? "#c7ac72" : "#a98d57"; c.lineWidth = 3.5;
      c.beginPath(); c.ellipse(x, y - i, r - i * 4.2, (r - i * 4.2) * .42, 0, 0, TAU); c.stroke();
    }
  }
  function shot(c, x, y) {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) {
      const sx = x + i * 11 + row * 5.5, sy = y - row * 8;
      oval(c, "#24282b", sx, sy, 6); oval(c, "#70797e", sx - 2, sy - 2, 1.8);
    }
  }
  function grating(c, x, y, w, h) {
    box(c, "#5c432a", x - 5, y - 5, w + 10, h + 10); box(c, "#2b2118", x, y, w, h);
    for (let i = x + 8; i < x + w; i += 11) line(c, i, y, i, y + h, "#8a6a44", 3);
    for (let j = y + 8; j < y + h; j += 11) line(c, x, j, x + w, j, "#8a6a44", 3);
  }
  function lantern(c, x, y) {
    line(c, x, y, x, y - 26, "#2c3033", 3); box(c, "#2c3033", x - 6, y - 40, 12, 15);
    box(c, "#ffd98a", x - 3.5, y - 37, 7, 9);
  }

  // Masts and hull of a warship riding at anchor.
  function anchored(c, x, y, s) {
    shape(c, "#39454f", [x - 80*s, y - 10*s, x + 70*s, y - 10*s, x + 94*s, y - 18*s, x + 68*s, y, x - 70*s, y]);
    box(c, "#4b5a64", x - 30*s, y - 18*s, 50*s, 9*s);
    box(c, "#2b3238", x - 4*s, y - 40*s, 11*s, 23*s);
    for (const at of [-48, 38]) {
      line(c, x + at*s, y - 10*s, x + at*s, y - 66*s, "#39454f", 2);
      line(c, x + (at - 18)*s, y - 46*s, x + (at + 18)*s, y - 46*s, "#39454f", 1.5);
      line(c, x + at*s, y - 66*s, x + (at + 30)*s, y - 10*s, "#39454f88", 1);
    }
  }

  function harbour(c) {
    // Mount Iwate, snow still on it in May.
    shape(c, "#8497ae", [840, HORIZON, 1030, HORIZON - 82, 1070, HORIZON - 92, 1115, HORIZON - 80, 1330, HORIZON]);
    shape(c, "#eef0f2", [965, HORIZON - 54, 1030, HORIZON - 82, 1070, HORIZON - 92, 1115, HORIZON - 80, 1175, HORIZON - 56, 1140, HORIZON - 58, 1110, HORIZON - 44, 1085, HORIZON - 64, 1055, HORIZON - 46, 1030, HORIZON - 62, 995, HORIZON - 46]);
    // Wooded headlands about the bay.
    for (const [from, to, high] of [[0, 640, 46], [520, 920, 24], [1270, 1800, 54]]) {
      c.fillStyle = "#5f7a78"; c.beginPath(); c.moveTo(from, HORIZON + 3);
      c.bezierCurveTo(from + (to - from) * .25, HORIZON - high, from + (to - from) * .6, HORIZON - high * .4, to, HORIZON + 3); c.fill();
      for (let i = 0; i < (to - from) / 28; i++) {
        const x = from + 30 + i * 28 + noise(i + from) * 14, base = HORIZON - high * .25 * Math.sin((x - from) / (to - from) * Math.PI);
        shape(c, "#4a6664", [x, base - 13, x - 5, base, x + 5, base]);
      }
    }
    const sea = c.createLinearGradient(0, HORIZON, 0, DECK);
    sea.addColorStop(0, "#7fa6b4"); sea.addColorStop(1, "#2f627c");
    box(c, sea, 0, HORIZON, W, H - HORIZON);
    // The fishing town on the shore.
    for (let i = 0; i < 15; i++) {
      const x = 500 + i * 24 + noise(i) * 8, w = 18 + noise(i + 2) * 8, h = 8 + noise(i + 5) * 6;
      box(c, i % 3 ? "#d6cbb3" : "#a9926f", x, HORIZON - h + 2, w, h);
      shape(c, "#47505a", [x - 4, HORIZON - h + 3, x + 4, HORIZON - h - 6, x + w - 4, HORIZON - h - 6, x + w + 4, HORIZON - h + 3]);
    }
    anchored(c, 690, HORIZON + 24, .75);
    anchored(c, 1240, HORIZON + 15, .55);
  }

  function deck(c) {
    // Iron bulwark along the far side, with its rail.
    box(c, "#333b41", 0, DECK - 24, W, 26); box(c, "#4f5a61", 0, DECK - 24, W, 6); box(c, "#20262a", 0, DECK, W, 3);
    for (let x = 30; x < W; x += 58) { line(c, x, DECK - 24, x, DECK - 40, "#2c3236", 3); oval(c, "#9aa4a9", x - 24, DECK - 9, 1.6); }
    line(c, 0, DECK - 40, W, DECK - 40, "#2c3236", 3);
    for (let x = 520; x < W; x += 230) box(c, "#171b1e", x, DECK - 16, 24, 13);
    planks(c, 0, DECK + 2, W, 668 - DECK - 2);
    // Fittings lie along the edges, clear of the fighting.
    for (const x of [520, 1010, 1330]) shot(c, x, DECK + 14);
    for (const [x, y] of [[760, DECK + 14], [1210, DECK + 16], [760, 660], [1140, 658]]) coil(c, x, y, 21);
    grating(c, 960, 390, 90, 46); grating(c, 1180, 530, 80, 44);
    // A capstan and a pair of bitts.
    oval(c, "#3f2e1e66", 1130, DECK + 26, 30, 9); box(c, "#6d5030", 1113, DECK + 2, 34, 22); oval(c, "#8d6c44", 1130, DECK + 1, 22, 8); box(c, "#2c3033", 1113, DECK + 9, 34, 4);
    for (const x of [560, 585, 1270, 1295]) { box(c, "#2c3236", x, 648, 11, 17); oval(c, "#5c666c", x + 5.5, 648, 7, 4); }
    // The near side of the hull and the water below it.
    box(c, "#4f5a61", 0, 666, W, 8); box(c, "#22282d", 0, 674, W, 15);
    for (let x = 12; x < W; x += 34) oval(c, "#77838a", x, 681, 1.6);
    box(c, "#2b5a72", 0, 689, W, H - 689);
  }

  // The armoured casemate where the defence is commanded from, with bridge, funnel and mast.
  function casemate(c, m) {
    const edge = y => walls().at(y) - 24, top = DECK - 12;
    shape(c, "#20262a66", [edge(top) + 24, top + 6, edge(668) + 46, 668, edge(668), 668]);
    c.save();
    c.beginPath(); c.moveTo(0, top); c.lineTo(edge(top), top); c.lineTo(edge(668), 668); c.lineTo(0, 668); c.closePath(); c.clip();
    planks(c, 0, top, 500, 668 - top, 1);
    c.restore();
    line(c, 0, top, edge(top), top, "#2c3236", 6);
    // Funnel.
    shape(c, "#2b3034", [52, top + 30, 62, top - 128, 112, top - 128, 122, top + 30]);
    box(c, "#4a5257", 60, top - 128, 54, 9); box(c, "#8c3b2e", 59, top - 108, 56, 15); oval(c, "#111416", 87, top - 128, 25, 5);
    // Ventilator cowls.
    for (const [x, y] of [[170, top + 22], [330, top + 18]]) {
      box(c, "#4a5257", x - 8, y - 38, 16, 40); oval(c, "#4a5257", x + 4, y - 40, 15, 12); oval(c, "#8c3b2e", x + 9, y - 40, 7, 8);
    }
    // Bridge platform and wheel.
    box(c, "#3c454b", 262, top - 34, 122, 9);
    for (const x of [268, 300, 344, 378]) line(c, x, top - 25, x, top + 8, "#2c3236", 5);
    for (let x = 266; x <= 382; x += 19) line(c, x, top - 34, x, top - 56, "#2c3236", 2);
    line(c, 264, top - 56, 384, top - 56, "#2c3236", 3);
    c.strokeStyle = "#6d5030"; c.lineWidth = 4; c.beginPath(); c.arc(350, top - 47, 13, 0, TAU); c.stroke();
    for (let i = 0; i < 6; i++) line(c, 350, top - 47, 350 + Math.cos(i * TAU / 6) * 18, top - 47 + Math.sin(i * TAU / 6) * 18, "#6d5030", 2);
    // Mast, yard and shrouds under the colours.
    line(c, 232, top + 34, 232, 40, "#5f4a2f", 9);
    line(c, 176, 132, 290, 132, "#5f4a2f", 5);
    for (const x of [150, 188, 278, 318]) line(c, 232, 70, x, top + 6, "#2c323688", 1.3);
    for (let y = 150; y < top; y += 16) { const t = (y - 70) / (top - 64); line(c, 232 - 82 * t, y, 232 - 44 * t, y, "#2c323666", 1); }
    // Hatches, a skylight and racks of rifles on the casemate roof, clear of the gun positions behind the line.
    for (const [x, y] of [[80, 430], [180, 555], [70, 600]]) grating(c, x, y, 62, 34);
    for (const [x, y] of [[180, 410], [200, 480], [150, 640]]) { box(c, "#4a3a28", x - 26, y - 6, 52, 6); for (let i = -20; i <= 20; i += 8) line(c, x + i, y - 3, x + i + 4, y - 30, "#3a2a1c", 3); }
    coil(c, 235, 612, 20); shot(c, 210, 355);
    lantern(c, 395, top + 4); lantern(c, edge(640) - 14, 640);
  }

  // Scenery as in maps.js: the far view behind the haze, the works in front of it.
  function scenery() {
    const land = layer(), front = layer();
    const c = land.getContext("2d");
    harbour(c); deck(c);
    casemate(front.getContext("2d"), window.HometreeMaps.material("kotetsu"));
    return {land, front};
  }

  // The hull, paddle box, funnel and raised deck of the Kaiten once she has struck.
  let kaiten;
  function paintKaiten() {
    kaiten = layer();
    const c = kaiten.getContext("2d"), top = DECK - HEIGHT, low = 668 - HEIGHT;
    shape(c, "#0f202a55", [RAIL - 46, 668, RAIL - 8, DECK, RAIL - 8, 668]);
    planks(c, RAIL + 26, top, W - RAIL - 26, low - top, 1);
    // Side of the hull facing our deck.
    shape(c, "#1b1d20", [RAIL - 20, 668, RAIL - 20, DECK, RAIL + 28, top, RAIL + 28, low]);
    for (let i = 0; i < 9; i++) { const t = i / 9; oval(c, "#596067", RAIL - 2, DECK - 40 + t * (low - DECK + 70), 2); }
    // Near side of the hull, with her red boot-topping and paddle box.
    shape(c, "#23262a", [RAIL - 20, 668, RAIL + 28, low, W, low, W, H, RAIL - 4, H]);
    box(c, "#7d352a", RAIL - 8, 688, W - RAIL + 8, 12);
    c.fillStyle = "#34393e"; c.beginPath(); c.arc(1640, 694, 92, Math.PI, TAU); c.fill();
    c.strokeStyle = "#b99a55"; c.lineWidth = 4; c.beginPath(); c.arc(1640, 694, 92, Math.PI, TAU); c.stroke();
    for (let i = 1; i < 8; i++) line(c, 1640, 694, 1640 + Math.cos(Math.PI + i * Math.PI / 8) * 86, 694 + Math.sin(Math.PI + i * Math.PI / 8) * 86, "#b99a55", 2);
    // Splintered rail where she has driven into us.
    for (let i = 0; i < 16; i++) {
      const y = 330 + noise(i) * 250, x = RAIL - 20 - noise(i + 7) * 40;
      line(c, x, y, x + 16 + noise(i + 3) * 20, y - 14 + noise(i + 9) * 28, i % 2 ? "#c9a571" : "#6d5030", 3);
    }
    // Rails of the raised deck.
    for (let y = top; y <= low; y += 40) line(c, RAIL + 28, y, RAIL + 28, y - 20, "#14171a", 4);
    line(c, RAIL + 28, top - 20, RAIL + 28, low - 20, "#14171a", 4);
    box(c, "#14171a", RAIL + 26, top - 22, W, 5);
    // Funnel, mast and gunners' gear.
    shape(c, "#17191c", [1700, top + 190, 1710, top - 44, 1766, top - 44, 1776, top + 190]);
    box(c, "#b99a55", 1709, top - 26, 58, 12); oval(c, "#050607", 1738, top - 44, 28, 6);
    line(c, 1610, top + 70, 1610, 38, "#3f3022", 9); line(c, 1550, 128, 1672, 128, "#3f3022", 5);
    for (const x of [1500, 1570, 1668, 1730]) line(c, 1610, 62, x, top - 8, "#14171a99", 1.3);
    grating(c, 1540, 400, 70, 40); coil(c, 1570, 500, 22); shot(c, 1680, 550);
  }

  // The whole paddle steamer seen from the side, bow to the right; y is her waterline.
  function steamer(c, x, y, s, flag, time) {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (const at of [-52, 46]) {
      line(c, at, -14, at, -70, "#3f3022", 2.4);
      line(c, at - 20, -50, at + 20, -50, "#3f3022", 1.6); line(c, at - 13, -62, at + 13, -62, "#3f3022", 1.2);
      line(c, at, -70, at - 30, -14, "#20262a77", .7); line(c, at, -70, at + 30, -14, "#20262a77", .7);
    }
    line(c, 78, -16, 108, -30, "#3f3022", 1.8);
    box(c, "#17191c", -9, -46, 13, 34); box(c, "#b99a55", -9, -40, 13, 4);
    shape(c, "#23262a", [-86,-18, 74,-18, 100,-23, 78,0, -76,0]);
    line(c, -84, -17, 90, -19, "#596067", 1.2);
    box(c, "#7d352a", -75, -4, 152, 4);
    for (let at = -68; at < 72; at += 14) oval(c, "#0c0e10", at, -11, 1.6);
    c.fillStyle = "#34393e"; c.beginPath(); c.arc(-2, -1, 21, Math.PI, TAU); c.fill();
    c.strokeStyle = "#b99a55"; c.lineWidth = 1.6; c.beginPath(); c.arc(-2, -1, 21, Math.PI, TAU); c.stroke();
    for (let i = 1; i < 6; i++) line(c, -2, -1, -2 + Math.cos(Math.PI + i * Math.PI / 6) * 19, -1 + Math.sin(Math.PI + i * Math.PI / 6) * 19, "#b99a55", .9);
    drawFlag(c, flag, -52, -72, 28, 18, time * 5);
    const solid = c.globalAlpha;
    for (let i = 0; i < 9; i++) { const age = (time * .25 + i / 9) % 1; c.globalAlpha = solid * .4 * (1 - age); oval(c, "#3f4244", -3 - age * 90, -52 - age * 40, 6 + age * 17); }
    c.globalAlpha = solid;
    for (let i = 0; i < 6; i++) oval(c, "#e8f1f2aa", 76 - i * 30 - noise(i) * 12, 1 + Math.sin(time * 6 + i) * 1.5, 16 - i, 2.6);
    c.restore();
  }

  // Where she lies out in the bay, drifting nearer, showing American colours.
  const lurking = time => 850 + Math.min(160, time * 5);
  // Seconds her boarding side takes to loom out of the spray once she has struck.
  const LOOM = .9;

  // ram is undefined until the first wave, then counts the seconds since the Kaiten began her run.
  function raider(c, ram, time) {
    if (ram === undefined) return steamer(c, lurking(time), HORIZON + 34, 1, "union63", time);
    const run = Math.min(1, ram / RAM), shown = Math.max(0, Math.min(1, (ram - RAM) / LOOM));
    if (shown < 1) {
      const from = lurking(Math.max(0, time - ram)), near = run * run;
      c.save(); c.globalAlpha = 1 - shown;
      steamer(c, from + (1580 - from) * run, HORIZON + 34 + (DECK - 28 - HORIZON - 34) * near, 1 + 1.9 * near, run > .6 ? "ezo" : "union63", time);
      c.restore();
    }
    if (ram < RAM) return;
    if (!kaiten) paintKaiten();
    c.save(); c.globalAlpha = shown;
    c.drawImage(kaiten, 0, 0);
    drawFlag(c, "ezo", 1615, 42, 76, 48, time * 5);
    for (let i = 0; i < 8; i++) {
      const age = (time * .14 + i / 8) % 1;
      c.globalAlpha = .38 * (1 - age) * shown;
      oval(c, "#3f4244", 1738 + age * 90, DECK - HEIGHT - 52 - age * 120, 12 + age * 30);
    }
    c.restore();
    // Spray and smoke thrown up as the hulls crash together.
    const burst = (ram - RAM) / (LOOM * 2);
    if (burst < 1) {
      c.save();
      for (let i = 0; i < 46; i++) {
        c.globalAlpha = .8 * (1 - burst);
        oval(c, i % 4 ? "#eef6f7" : "#8b9294", RAIL - 50 + noise(i) * 170 - burst * noise(i + 3) * 70, DECK - 40 + noise(i + 5) * (700 - DECK) - burst * (30 + noise(i + 8) * 90), 8 + noise(i + 2) * 22 * (.5 + burst));
      }
      c.restore();
    }
  }

  // Swell, glinting water and our own funnel smoke.
  function water(c, time) {
    for (let i = 0; i < 44; i++) {
      const y = HORIZON + 6 + (i * 37) % (DECK - HORIZON - 50), x = (i * 211 + Math.sin(time * .6 + i) * 30 + time * 6) % W;
      line(c, x, y, x + 14 + i % 4 * 8, y, `rgba(233,244,246,${.25 + .35 * Math.abs(Math.sin(time * 1.6 + i))})`, 1.6);
    }
    for (let x = -40; x < W + 40; x += 46) {
      const at = x + Math.sin(time * 1.1) * 18, y = 693 + Math.sin(time * 2 + x * .05) * 3;
      line(c, at, y, at + 22, y - 2, "#cfe4e8aa", 2.5);
    }
    for (let i = 0; i < 7; i++) {
      const age = (time * .12 + i / 7) % 1;
      c.globalAlpha = .32 * (1 - age);
      oval(c, "#55585a", 87 + age * 150 + Math.sin(age * 7 + i) * 6, DECK - 140 - age * 90, 10 + age * 30);
    }
    c.globalAlpha = 1;
  }

  return {scenery, water, raider, RAM, SETTLED: RAM + LOOM * 2, HEIGHT, RAIL, DECK};
})();
