// The front wall of each position: what the attackers stand before and batter.
// It runs into the depth of the field, so it is built from slices that are sorted with the figures.
window.HometreeWalls = (() => {
  "use strict";

  const TOP = window.HometreeGround.wallTop, BOTTOM = 668, STEP = 16, TAU = Math.PI * 2;
  // The outer (enemy) side of the wall at depth y.
  const at = y => 474 - (660 - Math.max(TOP, Math.min(BOTTOM, y))) * .08;

  const kinds = {
    forest:{kind:"stakes"}, natal:{kind:"sacks"}, bighorn:{kind:"sacks", saddles:true},
    liaodong:{kind:"sacks"}, shandong:{kind:"sacks"}, liege:{kind:"blocks", bags:true},
    alamo:{kind:"blocks"}, crimea:{kind:"gabions"}, balkan:{kind:"gabions"},
    pennsylvania:{kind:"rubble"}, lorraine:{kind:"blocks"}, peking:{kind:"blocks", merlons:true},
    sudan:{kind:"blocks", merlons:true}, mons:{kind:"blocks", bags:true}, tannenberg:{kind:"sacks"},
    samana:{kind:"rubble"}, baler:{kind:"blocks", bags:true},
    elherri:{kind:"rubble"}, paardenberg:{kind:"sacks"}, morhange:{kind:"sacks"}, kotetsu:{kind:"plating"}
  };

  function shape(c, color, points) {
    c.fillStyle = color; c.beginPath(); c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
    c.closePath(); c.fill();
  }
  function oval(c, color, x, y, rx, ry = rx) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
  function line(c, x1, y1, x2, y2, color, width = 1) {
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  const noise = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

  const painters = {
    stakes(c, m, x, y, i, h) {
      for (const [dx, dy, extra] of [[-13, -8, 0], [-7, 0, 3]]) {
        const top = y + dy - h - 8 - extra * noise(i);
        shape(c, extra ? "#8a6a42" : "#76593a", [x + dx - 5, y + dy, x + dx - 5, top + 7, x + dx, top, x + dx + 5, top + 7, x + dx + 5, y + dy]);
        line(c, x + dx - 2, top + 9, x + dx - 2, y + dy - 2, "#a88655", 1.5);
      }
      line(c, x - 2, y - h * .55, x - 2, y - h * .55 - STEP, "#5a4128", 3);
    },
    sacks(c, m, x, y, i, h, style) {
      const rows = Math.max(1, Math.round(h / 9));
      for (let row = 0; row < rows; row++) {
        const sx = x - 14 + (row % 2) * 4 - row, sy = y - 5 - row * 8.5;
        oval(c, m.dark, sx, sy, 15, 7); oval(c, row % 2 ? m.face : m.light, sx - 1, sy - 1.5, 13, 5.2);
        line(c, sx + 6, sy - 3, sx + 10, sy, m.dark, 1.5);
      }
      if (style.saddles && i % 4 === 1 && h > 20) {
        oval(c, "#6a432a", x - 14, y - rows * 8.5 - 4, 10, 6); line(c, x - 14, y - rows * 8.5 - 3, x - 9, y - rows * 8.5 + 9, "#3f2a1b", 2);
      }
    },
    gabions(c, m, x, y, i, h) {
      const left = x - 24;
      c.fillStyle = "#8a6b40"; c.fillRect(left, y - h, 23, h);
      for (let j = y - h + 4; j < y - 2; j += 6) line(c, left, j, left + 23, j + 3, "#5f4628", 2);
      for (let px = left + 3; px < left + 23; px += 6) line(c, px, y - h, px, y, "#b08a55", 1);
      oval(c, m.dark, left + 11.5, y - h, 12, 5.5); oval(c, m.face, left + 11.5, y - h - 2, 9, 4);
    },
    rubble(c, m, x, y, i, h) {
      for (let j = 0; j < Math.round(h / 7); j++) {
        const sx = x - 13 + noise(i * 7 + j) * 10 - 5 - j * .6, sy = y - 5 - j * 7;
        oval(c, m.dark, sx, sy, 12, 7); oval(c, (i + j) % 3 ? m.face : m.light, sx - 1, sy - 2, 9.5, 5);
      }
    },
    // Riveted armour of the casemate, with a gunport every few plates.
    plating(c, m, x, y, i, h) {
      const far = y - STEP, top = h + 14;
      shape(c, m.light, [x - 26, far - top, x - 8, far - top, x - 8, y - top, x - 26, y - top]);
      shape(c, m.face, [x - 8, far - top, x - 8, y - top, x + 2, y, x + 2, far]);
      shape(c, m.dark, [x - 26, y - top, x - 8, y - top, x + 2, y, x - 26, y]);
      line(c, x - 8, far - top, x + 2, far, "#1d2226", 1.5);
      for (let row = 8; row < top; row += 10) oval(c, "#b8c0c2", x - 4 + 5 * row / top, far - top + row + 3, 1.3);
      line(c, x - 26, y - top, x - 8, y - top, "#c6cfd1", 1.5);
      if (i % 4 === 2 && h > 20) {
        shape(c, "#171a1d", [x - 6, far - top + 10, x - 1, far - top + 15, x - 1, far - top + 25, x - 6, far - top + 20]);
        line(c, x - 4, far - top + 17, x + 12, far - top + 21, "#22272b", 5);
      }
    },
    blocks(c, m, x, y, i, h, style) {
      const far = y - STEP;
      shape(c, m.light, [x - 26, far - h, x - 8, far - h, x - 8, y - h, x - 26, y - h]);
      shape(c, m.face, [x - 8, far - h, x - 8, y - h, x + 2, y, x + 2, far]);
      shape(c, m.dark, [x - 26, y - h, x - 8, y - h, x + 2, y, x - 26, y]);
      for (let row = 1; row * 9 < h; row++) line(c, x - 8 + 10 * row * 9 / h, far - h + row * 9, x - 8 + 10 * row * 9 / h, y - h + row * 9, m.dark, 1.2);
      line(c, x - 8, far - h + (i % 2) * 4, x + 2, far + (i % 2) * 4, m.dark, 1.2);
      line(c, x - 26, y - h, x - 8, y - h, "#00000033");
      if (style.merlons && i % 2 && h > 24) {
        c.fillStyle = m.face; c.fillRect(x - 24, y - h - 17, 16, 11);
        c.fillStyle = m.light; c.fillRect(x - 24, y - h - 17, 16, 4);
      }
      if (style.bags && h > 24) { oval(c, "#8d7a52", x - 16, y - h - 7, 11, 6); oval(c, "#c2ac7c", x - 17, y - h - 8, 9, 4.5); }
    }
  };

  // health runs from 100 down to 0; the wall crumbles as it falls.
  function slices(theme, material, health) {
    const style = kinds[theme] || kinds.lorraine, lost = 1 - Math.max(0, health) / 100;
    const list = [];
    for (let y = TOP + STEP, i = 0; y <= BOTTOM; y += STEP, i++) {
      const broken = noise(i + 3) < lost * .75;
      const h = (style.kind === "stakes" ? 34 : 28) * (broken ? Math.max(.3, 1 - lost) : 1);
      list.push({y, draw(c) {
        const x = at(y);
        oval(c, "#2f3a2433", x - 8, y, 20, 5);
        painters[style.kind](c, material, x, y, i, h, style);
        if (broken) for (let j = 0; j < 4; j++) oval(c, j % 2 ? material.dark : material.light, x + 2 + noise(i * 5 + j) * 14, y - noise(i * 9 + j) * 9, 2 + noise(j + i) * 3);
        if (lost > .25 && noise(i + 11) < lost) line(c, x - 14, y - h + 2, x - 8 + noise(i) * 6, y - h * .4, "#3b2d1fbb", 1.5);
      }});
    }
    return list;
  }

  return {at, slices};
})();
