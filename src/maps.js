// Battlefield scenery: the landscape behind each battle and the fortification you defend.
window.HometreeMaps = (() => {
  "use strict";

  const W = 1800, H = 700, TAU = Math.PI * 2;
  const {drawFlag} = window.HometreeUniforms;

  const themes = {
    forest:{sky:["#c6d9c4","#e2e5ca"], sun:"#f3edcf", halo:"#eee9c7", far:"#aabfa5", mid:"#94ad93", ground:["#b4c6a3","#c7d0ac","#b4c39d"], tuft:"#8fa881", trees:["#789779","#829f81"], note:"the old woods"},
    natal:{sky:["#b9d3dc","#f4e6c0"], sun:"#fbeeb8", halo:"#f7e6ae", far:"#bfae8c", mid:"#a99368", ground:["#c9b57c","#d4c28c","#bda76e"], tuft:"#9a8a4d", trees:["#7d8350","#8b8f58"], note:"the Oskarsberg"},
    lorraine:{sky:["#bfd0da","#e9e5cf"], sun:"#f4efd4", halo:"#eeeacb", far:"#a9b9a4", mid:"#8ea482", ground:["#b9bd82","#d2c585","#aeb476"], tuft:"#8f9455", trees:["#5f7f58","#6d8b60"], note:"the Mance ravine"},
    balkan:{sky:["#c3c9d6","#efdcc0"], sun:"#f7e3ae", halo:"#f3d9a4", far:"#b3a4a0", mid:"#a0876f", ground:["#b49a6c","#c2a877","#a68d62"], tuft:"#8a6f45", trees:["#b0763c","#8f7a45"], note:"the road to Pleven"},
    liaodong:{sky:["#aebfcb","#e8d9c5"], sun:"#f2d9b0", halo:"#eecfa2", far:"#96a0a4", mid:"#8d8a78", ground:["#a9a284","#b9b092","#9b9477"], tuft:"#7a7758", trees:["#667458","#727d5f"], note:"the harbour heights", sea:"#7f9aa8"},
    shandong:{sky:["#b4cdd8","#e6e3d0"], sun:"#f5efd8", halo:"#efe9cc", far:"#9fb0b4", mid:"#8b9c87", ground:["#aaad86","#bbba95","#9ca07c"], tuft:"#7d8560", trees:["#5d7a63","#6b8669"], note:"Kiautschou bay", sea:"#7ea0b0"}
  };

  // Tier tops sit just under the gun platforms; each lower tier reaches further towards the enemy.
  const tiers = [{top:274, right:292}, {top:359, right:348}, {top:444, right:384}, {top:534, right:404}];
  const materials = {
    natal:{face:"#b59b6a", dark:"#8d744b", light:"#d0ba88", kind:"sacks"},
    lorraine:{face:"#b7ab92", dark:"#8c806a", light:"#d3c9b0", kind:"stone"},
    balkan:{face:"#a2805a", dark:"#795c3f", light:"#c3a277", kind:"gabions"},
    liaodong:{face:"#a6a79c", dark:"#7c7e75", light:"#c5c6b9", kind:"concrete"},
    shandong:{face:"#9b9a86", dark:"#74735f", light:"#bcbaa2", kind:"concrete"}
  };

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
  function ridge(c, color, start, curves, bottom) {
    c.fillStyle = color; c.beginPath(); c.moveTo(0, start);
    for (const curve of curves) c.bezierCurveTo(...curve);
    c.lineTo(W, bottom); c.lineTo(0, bottom); c.fill();
  }

  function pine(c, color, x, y, h) {
    shape(c, color, [x, y - h, x - 11, y, x + 11, y]); box(c, color, x - 2, y - 2, 4, 8);
  }
  function thorn(c, color, x, y, h) { // flat-topped acacia
    line(c, x, y + 4, x + 3, y - h * .6, "#7a6547", 3);
    oval(c, color, x + 3, y - h * .7, h * .75, h * .22); oval(c, color, x - 6, y - h * .55, h * .4, h * .15);
  }
  function poplar(c, color, x, y, h) { line(c, x, y + 4, x, y - h * .3, "#6d5a40", 3); oval(c, color, x, y - h * .8, h * .18, h * .65); }
  function autumn(c, color, x, y, h) { line(c, x, y + 4, x, y - h * .4, "#6d5a40", 3); oval(c, color, x, y - h * .6, h * .38, h * .45); }

  function warship(c, x, y, s) {
    shape(c, "#56626a", [x - 70*s, y - 9*s, x + 62*s, y - 9*s, x + 78*s, y - 14*s, x + 62*s, y, x - 66*s, y]);
    box(c, "#69767e", x - 34*s, y - 20*s, 62*s, 11*s);
    for (const at of [-22, -2, 18]) { box(c, "#3f484f", x + at*s, y - 37*s, 8*s, 18*s); box(c, "#b8a06a", x + at*s, y - 37*s, 8*s, 3*s); }
    line(c, x - 44*s, y - 9*s, x - 44*s, y - 46*s, "#56626a", 2);
    line(c, x + 40*s, y - 9*s, x + 40*s, y - 44*s, "#56626a", 2);
    for (let i = 0; i < 4; i++) oval(c, "#77776f55", x - (20 + i*26)*s, y - (48 + i*7)*s, (10 + i*4)*s, (7 + i*3)*s);
  }

  function house(c, x, y, w, h, wall, roof) {
    box(c, wall, x, y - h, w, h);
    shape(c, roof, [x - 7, y - h + 2, x + w * .18, y - h - h * .6, x + w * .82, y - h - h * .6, x + w + 7, y - h + 2]);
    for (let i = x + 9; i < x + w - 10; i += 24) box(c, "#4a4438", i, y - h + 11, 8, 13);
  }

  // Distant features that make each theatre recognisable.
  const features = {
    natal(c) {
      shape(c, "#9c8763", [520,400, 600,300, 660,286, 760,292, 850,330, 960,405]);
      shape(c, "#b19c74", [600,300, 660,286, 690,330, 640,370]);
      for (const x of [1180, 1240, 1310]) { oval(c, "#a98d5c", x, 428, 24, 17); box(c, "#8d744b", x - 24, 428, 48, 12); box(c, "#4a3a28", x - 5, 430, 10, 10); }
    },
    lorraine(c) {
      for (let i = 0; i < 9; i++) poplar(c, "#56774f", 980 + i * 34, 412 - i % 2 * 5, 66);
      house(c, 1400, 404, 90, 38, "#d8ccb0", "#a4503b");
      house(c, 1500, 398, 56, 30, "#cfc2a4", "#8f4636");
      box(c, "#d8ccb0", 1568, 340, 26, 58); shape(c, "#5d6470", [1564,342, 1581,292, 1598,342]);
    },
    balkan(c) {
      for (const [x, s] of [[1330,1], [1385,.8], [1440,.9], [1500,.7]]) house(c, x, 396, 50 * s, 26 * s, "#d9c9a8", "#9d5a3c");
      box(c, "#e3d7bb", 1550, 310, 11, 86); box(c, "#c4b597", 1545, 340, 21, 5); shape(c, "#5f6b72", [1548,311, 1555.5,282, 1563,311]);
      oval(c, "#cbbd9d", 1590, 385, 28, 22);
    },
    liaodong(c, theme) {
      box(c, theme.sea, 820, 330, 980, 62);
      warship(c, 1050, 372, 1); warship(c, 1370, 358, .7); warship(c, 1630, 376, .9);
      shape(c, theme.mid, [760,400, 860,286, 930,300, 1010,400]);
      box(c, "#777a70", 872, 284, 46, 12); line(c, 895, 284, 895, 250, "#565a52", 3);
    },
    shandong(c, theme) {
      box(c, theme.sea, 700, 330, 1100, 62);
      warship(c, 1160, 364, .65); warship(c, 1560, 374, .8);
      for (const [x, w] of [[760,70], [842,54], [906,82], [1000,48]]) house(c, x, 400, w, 30, "#e2d6b6", "#a94d36");
      box(c, "#e2d6b6", 1060, 346, 24, 54); shape(c, "#a94d36", [1054,348, 1072,314, 1090,348]);
    }
  };

  function parapet(c, m, tier) {
    const {top, right} = tier;
    if (m.kind === "sacks") {
      // Mealie bags and biscuit boxes.
      for (let row = 0; row < 3; row++) for (let x = -10 + (row % 2) * 17; x < right - 10; x += 34) {
        const y = top + 8 + row * 15;
        if (x > right - 90 && row === 2) { box(c, "#9b7444", x, y - 8, 32, 15); line(c, x + 3, y - 1, x + 29, y - 1, "#6f5130", 2); }
        else { oval(c, m.dark, x + 17, y + 1, 18, 9); oval(c, m.light, x + 17, y - 1, 16, 7.5); line(c, x + 6, y - 1, x + 9, y - 1, m.dark, 2); }
      }
    } else if (m.kind === "gabions") {
      box(c, m.light, 0, top, right, 10);
      for (let x = 8; x < right - 18; x += 30) {
        box(c, "#8a6b40", x, top + 10, 24, 36);
        for (let y = top + 14; y < top + 44; y += 6) line(c, x, y, x + 24, y + 3, "#5f4628", 2);
        oval(c, m.light, x + 12, top + 10, 12, 4);
      }
    } else if (m.kind === "stone") {
      box(c, m.light, 0, top, right + 5, 9);
      for (let row = 0; row < 3; row++) for (let x = -((row % 2) * 19); x < right - 8; x += 38) {
        box(c, (x + row) % 3 ? "#a99c81" : "#beb299", x, top + 12 + row * 15, 35, 12);
      }
    } else {
      box(c, m.light, 0, top, right + 6, 13); box(c, m.dark, 0, top + 13, right, 4);
      for (let x = 40; x < right - 30; x += 96) { box(c, m.dark, x, top + 30, 42, 16); box(c, "#22241f", x + 5, top + 35, 32, 7); }
      for (let x = 14; x < right; x += 62) line(c, x, top + 20, x + 2, top + 78, "#8b8d8344", 3);
    }
  }

  function fort(c, scenario) {
    const theme = scenario.theme, m = materials[theme];
    // Buildings crowning the position.
    if (theme === "natal") {
      house(c, 6, 276, 190, 62, "#c9ad7c", "#9c8246");
      for (let x = 14; x < 196; x += 9) line(c, x, 214, x - 6, 184, "#b59a58", 2);
      house(c, 196, 276, 70, 40, "#b8996a", "#8a7340");
    } else if (theme === "lorraine") {
      house(c, 16, 276, 170, 72, "#d5c8ab", "#a4503b");
      box(c, "#b7ab92", 150, 160, 22, 40);
    } else if (theme === "balkan") {
      shape(c, m.face, [0,276, 0,208, 60,190, 150,214, 230,276]);
      for (let x = 14; x < 180; x += 30) { box(c, "#8a6b40", x, 222, 22, 26); oval(c, m.light, x + 11, 222, 11, 4); }
    } else {
      shape(c, m.face, [0,276, 0,206, 40,192, 150,192, 196,276]);
      box(c, m.light, 0, 190, 158, 9); box(c, "#22241f", 30, 218, 60, 14);
      if (theme === "shandong") { oval(c, "#6f7268", 112, 192, 36, 22); box(c, "#565a52", 140, 178, 42, 6); }
    }
    for (let i = 0; i < tiers.length; i++) {
      const tier = tiers[i];
      shape(c, m.face, [0, tier.top, tier.right, tier.top, tier.right + (i === 3 ? 22 : 12), H, 0, H]);
      shape(c, m.dark, [tier.right - 14, tier.top, tier.right, tier.top, tier.right + (i === 3 ? 22 : 12), H, tier.right - 4, H]);
      parapet(c, m, tier);
    }
    // Spoil and debris at the foot of the works.
    for (let i = 0; i < 46; i++) oval(c, i % 2 ? m.dark : m.light, (i * 97) % 440, 658 + (i * 31) % 40, 4 + i % 6, 3 + i % 4);
  }

  function background(scenario) {
    const theme = themes[scenario.theme];
    const bg = document.createElement("canvas"); bg.width = W; bg.height = H;
    const c = bg.getContext("2d");
    const sky = c.createLinearGradient(0, 0, 0, 500); sky.addColorStop(0, theme.sky[0]); sky.addColorStop(1, theme.sky[1]); box(c, sky, 0, 0, W, H);
    oval(c, theme.halo, 1370, 105, 66); oval(c, theme.sun, 1370, 105, 49);
    for (const [x, y, s] of [[770,87,1.3], [1580,185,.9], [1080,180,.7]]) {
      oval(c, "#f0eedd99", x, y, 55*s, 12*s); oval(c, "#f0eedd99", x + 35*s, y - 9*s, 38*s, 15*s); oval(c, "#f0eedd99", x - 30*s, y - 5*s, 29*s, 10*s);
    }
    ridge(c, theme.far, 355, [[240,270,375,350,575,290], [850,200,1010,355,1230,275], [1460,205,1630,310,1800,260]], 500);
    ridge(c, theme.mid, 390, [[250,320,350,425,570,345], [780,275,960,380,1160,340], [1410,285,1580,405,1800,320]], 505);
    features[scenario.theme]?.(c, theme);
    const tree = {forest:pine, natal:thorn, lorraine:poplar, balkan:autumn, liaodong:pine, shandong:pine}[scenario.theme];
    const spacing = scenario.theme === "forest" ? 1 : 3;
    for (let i = 0; i < 100; i += spacing) {
      tree(c, theme.trees[i % 3 === 0 ? 0 : 1], i * 20 + ((i * 37) % 13), 390 + Math.sin(i * .27) * 11, 20 + (i * 19) % 37);
    }
    ridge(c, theme.ground[0], 425, [[410,383,635,450,900,409], [1230,363,1530,430,1800,395]], H);
    ridge(c, theme.ground[1], 500, [[360,452,650,505,950,465], [1250,440,1570,488,1800,453]], H);
    ridge(c, theme.ground[2], 615, [[340,570,580,640,950,595], [1300,560,1580,620,1800,580]], H);
    c.strokeStyle = theme.tuft + "88"; c.lineWidth = 2;
    for (let i = 0; i < 20; i++) { const y = 475 + i * 12; c.beginPath(); c.moveTo(490 + (i*179) % 1000, y); c.quadraticCurveTo(700 + (i*179) % 800, y - 5, 850 + (i*179) % 800, y); c.stroke(); }
    for (let i = 0; i < 240; i++) {
      const x = 410 + (i * 137) % 1390, y = 455 + (i * 73) % 235, s = 2 + (i * 17) % 5;
      line(c, x, y, x - 2, y - s, theme.tuft); line(c, x, y, x + 3, y - s * .7, theme.tuft);
      if (i % 11 === 0) oval(c, i % 2 ? "#eee6bd" : "#d6b77d", x + 2, y - s, 2);
    }
    c.fillStyle = "#f7f3e0"; c.font = "italic 15px Georgia"; c.fillText(theme.note, 1500, 423);
    if (materials[scenario.theme]) fort(c, scenario);
    return bg;
  }

  // The defenders' colours flying over the works.
  function banner(c, scenario, time) {
    if (!materials[scenario.theme]) return;
    line(c, 62, 200, 62, 92, "#5f4a2f", 4); oval(c, "#d4ad51", 62, 90, 4);
    drawFlag(c, scenario.defender, 64, 96, 62, 40, time * 5);
  }

  return {background, banner};
})();
