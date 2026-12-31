// Liège: a Brialmont fort fought in layers. Three armoured cupolas stand in the concrete heart of the work,
// riflemen and quick-firing fortress guns man its rampart, and a field line is dug out in front of it.
window.HometreeLiege = (() => {
  "use strict";

  const TAU = Math.PI * 2;
  const {handset, wallTop, lanes} = window.HometreeGround;
  const walls = window.HometreeWalls;
  const BOTTOM = 668, GAP = lanes[1] - lanes[0];
  const size = handset ? 1.2 : 1;
  const CUPOLA = {hp:1000, damage:150, splash:100, reload:6, angle:-.55, name:"21 cm fort cupolas"};
  const SHELTER = .5, CORE_FIRE = .5, CORE_ADVANCE = .4;
  // Big Bertha rolls up instead of a commander and lobs her shells over both lines into the cupolas.
  const BERTHA = {hp:1500, perWave:120, damage:240, flight:3.4, escort:{men:[3,4], interval:9},
    spec:{name:"42 cm Big Bertha", art:"bertha", reload:7, sound:["fieldgun",.45], smoke:2.4, paint:{}, bertha:true}};
  const CUPOLAS = [[215, lanes[0] + 16], [178, lanes[1] + 10], [215, lanes[2] + 6]];
  const CORE_EDGE = 125, FIELD_LINE = 660;
  // Two Maxim nests between the field companies, then a fortress gun on the rampart before each lane.
  const nests = [[706, (lanes[0] + lanes[1]) / 2], [706, (lanes[1] + lanes[2]) / 2]];
  const gunSpots = lanes.map(y => [walls.at(y) + 8, y]);
  const spots = [...nests, ...gunSpots];
  // Eight riflemen a company, four either side of its fortress gun.
  const ORDER = [3,4,2,5,1,6,0,7];
  function slot(s) {
    const across = s.file < 4 ? -(18 + 10 * (3 - s.file)) : 18 + 10 * (s.file - 4);
    const half = 48 * GAP / 143;
    const centre = s.lane === 0 ? Math.max(lanes[0], wallTop + 10 + half)
      : s.lane === 2 ? Math.min(lanes[2], BOTTOM - 10 - half) : lanes[1];
    const y = centre + across * GAP / 143;
    // Two staggered ranks keep the garrison readable and clear of the gun.
    return {x:walls.at(y) - 18 - (s.file % 2) * 30, y};
  }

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
  const noise = n => { const v = Math.sin(n * 78.233) * 43758.5453; return v - Math.floor(v); };

  // The fort itself, painted once over the landscape.
  function paint(c, m) {
    const top = wallTop - 22, edge = y => walls.at(y);
    // The turfed earth mantle over the whole work, rising at the back.
    c.fillStyle = "#77875a"; c.beginPath(); c.moveTo(0, top - 22);
    c.bezierCurveTo(120, top - 40, 250, top - 6, edge(wallTop) - 6, wallTop - 4);
    c.lineTo(edge(700), 700); c.lineTo(0, 700); c.closePath(); c.fill();
    for (let i = 0; i < 130; i++) {
      const y = top + noise(i) * (690 - top), x = noise(i + 40) * (edge(y) - 20);
      if (i % 3) line(c, x, y, x + 2, y - 6, i % 2 ? "#5d6f43" : "#97a56f", 1.5);
      else oval(c, "#8a946055", x, y, 10 + noise(i + 7) * 14, 4);
    }
    // The concrete massif that carries the cupolas, with its bevelled front face.
    const massif = [28, wallTop + 2, 282, wallTop + 6, 312, 420, 316, 560, 292, 700, 20, 700];
    shape(c, m.dark, massif.map((v, i) => v + (i % 2 ? 9 : 12)));
    shape(c, m.face, massif);
    for (let i = 0; i < 70; i++) oval(c, i % 2 ? m.light + "77" : m.dark + "44", 36 + noise(i + 3) * 260, wallTop + 14 + noise(i + 90) * 380, 4 + noise(i + 5) * 13, 2 + noise(i + 8) * 4);
    for (const x of [96, 196]) line(c, x, wallTop + 6, x + 10, 700, m.dark + "88", 1.5);
    for (let y = wallTop + 92; y < 690; y += 96) line(c, 30, y, 310, y + 6, m.dark + "88", 1.5);
    line(c, 28, wallTop + 2, 282, wallTop + 6, m.light, 3);
    // Collars of hardened concrete ringing each cupola.
    for (const [x, y] of CUPOLAS) {
      oval(c, m.dark, x + 3, y + 6, 66 * size, 23 * size); oval(c, m.light, x, y + 1, 63 * size, 21 * size);
      oval(c, m.face, x, y + 2, 52 * size, 16 * size); oval(c, "#3f433d", x, y + 2, 42 * size, 12 * size);
    }
    // A lower courtyard separates the guns' concrete massif from the manned rampart.
    shape(c, "#858b78", [302,wallTop+8, edge(wallTop)-46,wallTop+8, edge(700)-46,700, 296,700]);
    shape(c, "#a9aa99", [308,wallTop+14, edge(wallTop)-52,wallTop+14, edge(700)-52,700, 302,700]);
    for (let y=wallTop+50; y<700; y+=50) {
      line(c, 307,y, edge(y)-52,y+3, "#7b817388", 1.5);
      line(c, 364+(Math.floor(y/50)%2)*30,y, 364+(Math.floor(y/50)%2)*30,y+50, "#7b817355", 1);
    }
    // Communication trenches back from the rampart.
    for (const y of [(lanes[0] + lanes[1]) / 2, (lanes[1] + lanes[2]) / 2]) {
      const path = [edge(y) - 34, y, 388, y - 10, 356, y + 8, 318, y];
      for (const [color, width, lift] of [[m.light, 24, -2], ["#4b4a3c", 17, 1], ["#6a624b", 9, 4]]) {
        c.strokeStyle = color; c.lineWidth = width; c.lineJoin = "round"; c.beginPath(); c.moveTo(path[0], path[1] + lift);
        for (let i = 2; i < path.length; i += 2) c.lineTo(path[i], path[i+1] + lift);
        c.stroke();
      }
    }
    // Armoured observation bells, ventilator shafts and the ready ammunition.
    for (const [x, y] of [[292, wallTop + 30], [62, lanes[1] + 66]]) {
      oval(c, m.dark, x, y + 3, 24, 9); c.fillStyle = "#5d6765"; c.beginPath(); c.ellipse(x, y, 16, 19, 0, Math.PI, TAU); c.fill();
      oval(c, "#8b9795", x - 5, y - 11, 6, 5); box(c, "#15181a", x + 2, y - 10, 11, 3);
    }
    for (const [x, y] of [[72, wallTop + 26], [96, wallTop + 30], [286, lanes[2] + 40]]) {
      box(c, "#4a5050", x - 4, y - 24, 8, 26); oval(c, "#30363a", x, y - 25, 10, 5); oval(c, "#697172", x, y - 27, 8, 3);
    }
    for (const [x, y] of [[104, lanes[0] + 62], [276, lanes[1] + 60], [112, lanes[1] + 58]]) {
      for (let i = 0; i < 5; i++) { const sx = x + i * 9; box(c, "#c9a34c", sx - 4, y - 13, 8, 13); oval(c, "#4a5052", sx, y - 13, 4, 6); }
      box(c, "#6a5232", x - 7, y, 48, 5);
    }
    // The dry ditch under the rampart, its far side revetted.
    c.lineJoin = "round";
    for (const [color, width, dx] of [["#4a4c37", 30, 17], ["#35382a", 15, 10], [m.light, 4, 34], [m.dark, 3, 37]]) {
      c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(edge(wallTop) + dx, wallTop - 2);
      for (let y = wallTop + 20; y <= 700; y += 20) c.lineTo(edge(y) + dx, y);
      c.stroke();
    }
    // The rampart walk the garrison stands on.
    shape(c, m.dark, [edge(wallTop) - 42, wallTop, edge(wallTop) - 2, wallTop, edge(700) - 2, 700, edge(700) - 42, 700]);
    shape(c, m.face, [edge(wallTop) - 38, wallTop, edge(wallTop) - 8, wallTop, edge(700) - 8, 700, edge(700) - 38, 700]);
    for (let y = wallTop + 24; y < 700; y += 40) line(c, edge(y) - 38, y, edge(y) - 8, y, m.dark, 1.5);
  }

  // The main casemate stands behind the cupolas; its damage is separate from theirs.
  function core(c, m, health) {
    shape(c, "#404a3b", [0, 304, 98, 304, 120, 330, 120, 654, 98, 678, 0, 678]);
    shape(c, m.dark, [0, 290, 92, 290, 108, 316, 108, 634, 92, 655, 0, 655]);
    shape(c, m.face, [0, 280, 82, 280, 98, 306, 98, 620, 82, 641, 0, 641]);
    shape(c, m.light, [0, 280, 82, 280, 98, 306, 0, 306]);
    for (let y=340; y<620; y+=68) {
      box(c, m.dark, 74, y, 24, 31); box(c, "#303831", 80, y+5, 18, 19);
      line(c, 81, y+9, 94, y+9, "#758079", 2);
    }
    for (let y=320; y<640; y+=38) line(c, 2, y, 71, y+2, m.dark+"88", 1);
    for (const y of [318, 617]) {
      shape(c, m.dark, [0,y, 54,y, 72,y+12, 72,y+29, 0,y+29]);
      line(c, 2, y+2, 53, y+2, m.light, 2);
    }
    if (health<75) {
      line(c, 50, 365, 36, 388, "#3b403a", 3);
      line(c, 36, 388, 52, 405, "#3b403a", 3);
    }
    if (health<40) {
      shape(c, "#42463e", [0, 473, 28, 456, 48, 474, 67, 459, 87, 487, 98, 484, 98, 525, 0, 525]);
      line(c, 55, 550, 39, 566, "#303630", 3);
    }
  }

  // The rampart's parapet, open at each fortress gun. It stands in front of the garrison.
  function parapet(c, m, health) {
    return walls.slices("liege", m, health)
      .filter(slice => !gunSpots.some(([, y]) => Math.abs(slice.y - 8 - y) < 16))
      .map(slice => ({y:slice.y + 12, draw:() => slice.draw(c)}));
  }

  // One cupola howitzer: a steel dome turning in its collar, cracking and burning as it is hit.
  function cupola(c, unit, time) {
    const {x, y, hp, maxHp, since} = unit, health = Math.max(0, hp / maxHp);
    c.save(); c.translate(x, y); c.scale(size, size);
    oval(c, "#20231f66", 4, 2, 52, 14);
    if (health > 0) {
      box(c, "#3d4443", -42, -12, 84, 12); box(c, "#8b9795", -42, -12, 84, 2.5);
      for (let i = -36; i <= 36; i += 9) oval(c, "#252a2a", i, -6, 1.6);
      // The dome, lit from above.
      c.fillStyle = "#5b6664"; c.beginPath(); c.ellipse(0, -11, 39, 29, 0, Math.PI, TAU); c.fill();
      c.fillStyle = "#77837f"; c.beginPath(); c.ellipse(-4, -13, 31, 23, 0, Math.PI, TAU); c.fill();
      oval(c, "#a8b2ac", -13, -28, 9, 5); oval(c, "#4a5452", -10, -37, 8, 3);
      box(c, "#161a19", 10, -32, 17, 11);
      // The short, thick howitzer barrel, recoiling into its port after each round.
      const kick = since < .6 ? (1 - since / .6) * 9 : 0;
      c.save(); c.translate(16, -26); c.rotate(CUPOLA.angle); c.translate(-kick, 0);
      box(c, "#2d3332", -2, -8, 12, 16);
      shape(c, "#6e7a77", [8, -6.5, 40, -5.5, 40, 5.5, 8, 6.5]); line(c, 10, -4, 38, -3.5, "#c2cbc6", 1.6);
      box(c, "#3a4140", 38, -7, 7, 14); oval(c, "#0f1111", 45, 0, 2, 5);
      c.restore();
      if (health < .66) { line(c, -26, -20, -14, -28, "#1f2323", 2); line(c, -14, -28, -17, -37, "#1f2323", 2); oval(c, "#262a29aa", -24, -15, 9, 6); }
      if (health < .33) { line(c, 2, -39, 6, -22, "#141717", 3); line(c, 6, -22, 20, -12, "#141717", 3); oval(c, "#151716", 22, -16, 8, 7); }
      if (since < 1.4) for (let i = 0; i < 4; i++) {
        c.globalAlpha = .55 * (1 - since / 1.4);
        oval(c, "#e4e0d0", 48 + since * 30 + i * 7, -50 - since * 30 - i * 6, 6 + since * 16 + i);
        c.globalAlpha = 1;
      }
    } else {
      shape(c, "#3a3f3d", [-42, -2, -36, -20, -18, -14, -10, -30, 4, -12, 16, -22, 24, -9, 40, -16, 42, -2]);
      oval(c, "#141615", 2, -7, 27, 9);
      c.save(); c.translate(24, -12); c.rotate(.35); box(c, "#525b59", -4, -6, 36, 11); box(c, "#2d3332", 30, -7, 6, 13); c.restore();
      for (const [dx, dy, r] of [[-52, 4, 8], [48, 8, 6], [-28, 10, 5], [30, 13, 4]]) oval(c, "#6d706a", dx, dy, r, r * .6);
    }
    // Smoke, and fire once she is badly hurt.
    if (health < .66) {
      if (health < .33) for (let i = 0; i < 5; i++) {
        const fx = -22 + i * 11, h = (health ? 13 : 22) + Math.sin(time * 12 + i * 2.1) * 6;
        shape(c, "#e8732c", [fx - 6, -10, fx + Math.sin(time * 7 + i) * 4, -10 - h, fx + 6, -10]);
        shape(c, "#ffd35a", [fx - 3, -10, fx + Math.sin(time * 9 + i), -10 - h * .55, fx + 3, -10]);
      }
      for (let i = 0; i < 7; i++) {
        const rise = (time * .3 + i / 7) % 1;
        c.globalAlpha = .45 * (1 - rise);
        oval(c, "#34322f", rise * 34 + Math.sin(rise * 7 + i) * 7, -24 - rise * 110, 6 + rise * 17);
      }
      c.globalAlpha = 1;
    }
    c.restore();
    if (health > 0) {
      box(c, "#2d2418", x - 36, y + 17, 72, 7);
      box(c, health > .5 ? "#9fc56a" : health > .25 ? "#e3b44e" : "#d4624a", x - 35, y + 18, 70 * health, 5);
    }
  }

  // Where a shell leaves the cupola's howitzer, and the middle of its dome, where one strikes it.
  const muzzle = unit => ({x:unit.x + (16 + Math.cos(CUPOLA.angle) * 45) * size, y:unit.y + (-26 + Math.sin(CUPOLA.angle) * 45) * size});
  const heart = unit => ({x:unit.x, y:unit.y - 16 * size});

  return {CUPOLA, BERTHA, SHELTER, CORE_FIRE, CORE_ADVANCE, CUPOLAS, CORE_EDGE, FIELD_LINE, spots, ORDER, slot, paint, core, parapet, cupola, muzzle, heart};
})();
