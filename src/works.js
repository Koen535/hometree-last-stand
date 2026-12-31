// The works in front of each company: a breastwork, raised twice, and three obstacle belts.
window.HometreeWorks = (() => {
  "use strict";

  const TAU = Math.PI * 2;
  // What the breastwork takes before it is shot away, and how much enemy rifle and shell damage reaches the men behind it.
  // There is none until the first is built; after the second the levels add belts, not protection.
  const low = {hp:1500, shelter:.7}, strong = {hp:1500, shelter:.5};
  const levels = [{hp:0, shelter:1}, low, strong, strong, strong, strong], walls = 2;
  const costs = [120, 180, 260, 340, 480];
  // For each scenario: the first breastwork, the strengthened one and the belt, each [drawing, name].
  const plans = {
    hometree:[["logs", "Log barricade"], ["palisade", "Timber palisade"], ["stakes", "Sharpened stakes"]],
    alamo:[["logs", "Cottonwood logs"], ["palisade", "Crockett's palisade"], ["abatis", "Abatis of felled cottonwoods"]],
    sevastopol:[["gabions", "Gabion parapet"], ["gabions2", "Double gabion parapet"], ["abatis", "Abatis of felled trees"]],
    gettysburg:[["stones", "Fieldstone breastwork"], ["wall", "High stone wall"], ["rails", "Fence-rail abatis"]],
    bighorn:[["stones", "Scraped-up rocks"], ["horses", "Dead-horse barricade"], ["lariats", "Staked lariat lines"]],
    gravelotte:[["sacks", "Sandbagged firing line"], ["garden", "Loopholed farm wall"], ["orchard", "Orchard abatis"]],
    pleven:[["gabions", "Gabion breastwork"], ["redoubt", "Deep Ottoman trench"], ["pits", "Wolf pits and stakes"]],
    rorke:[["sacks", "Sandbag wall"], ["mealies", "Mealie-bag wall"], ["thorns", "Biscuit boxes and thorn abatis"]],
    khartoum:[["sacks", "Sandbag parapet"], ["mud", "Mud-brick parapet"], ["caltrops", "Crow's feet and broken glass"]],
    saragarhi:[["stones", "Loose-stone breastwork"], ["wall", "Dry-stone sangar"], ["thorns", "Thorn zariba"]],
    baler:[["sacks", "Sandbag barricade"], ["rubble", "Church stones and earth"], ["pits", "Ditch of sharpened bamboo"]],
    elherri:[["stones", "Riverbed stones"], ["wall", "Rocky riverbank cover"], ["thorns", "Thorn scrub"]],
    paardenberg:[["earth", "Shallow rifle pits"], ["timber", "Riverside trench"], ["abatis", "Wagon timber and thorn"]],
    peking:[["sacks", "Sandbag parapet"], ["rubble", "Brick and sandbag barricade"], ["chevaux", "Bamboo chevaux-de-frise"]],
    portarthur:[["earth", "Shallow trench"], ["headcover", "Trench with head cover"], ["electric", "Electrified wire"]],
    mons:[["earth", "Hasty scrapes"], ["slag", "Pit-slag parapet"], ["wire", "Farm-wire entanglement"]],
    liege:[["earth", "Earth breastwork"], ["concrete", "Concrete breastwork"], ["knives", "Wire knife-rests"]],
    tsingtao:[["earth", "Earth rampart"], ["concrete", "Concrete infantry line"], ["ditch", "Ditch and iron fence"]],
    tannenberg:[["earth", "Shallow trench"], ["timber", "Log-and-earth trench"], ["doubled", "Double wire entanglement"]],
    morhange:[["earth", "Jäger rifle scrapes"], ["timber", "Dug Jäger trench"], ["wire", "Farm-wire entanglement"]],
    miyako:[["hammocks", "Hammock nettings"], ["plating", "Iron bulwark"], ["chevaux", "Boarding pikes and nets"]]
  };
  const plan = id => plans[id] || plans.hometree;
  const cut = level => Math.round((1 - levels[level].shelter) * 100);
  // The upgrade offered to a company whose works stand at this level.
  function upgrade(id, level) {
    if (level >= costs.length) return null;
    const row = level + 1 - walls, name = plan(id)[Math.min(level, walls)][1];
    return {name:row > 1 ? `${row > 2 ? "Third" : "Second"} line: ${name}` : name, cost:costs[level],
      detail:row > 0 ? `obstacle row ${row} of ${costs.length - walls}: attackers slow down farther out` : `rifle and shell damage to this company −${cut(level + 1)}%`};
  }

  function ellipse(c, x, y, rx, ry, color) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
  function line(c, x1, y1, x2, y2, color, width = 1) {
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function box(c, x, y, w, h, color) { c.fillStyle = color; c.fillRect(x, y, w, h); }
  function sack(c, x, y, shade = "#8f8058", light = "#c3b283") { ellipse(c, x, y, 9, 5, shade); ellipse(c, x - 1, y - 1, 7, 3.5, light); }
  function spike(c, x, y, tx, ty, width = 4) { line(c, x, y, tx, ty, "#6a5132", width); line(c, x + (tx - x) * .72, y + (ty - y) * .72, tx, ty, "#d8bd87", width * .45); }

  const parapets = {
    earth(c, x, y, i) {
      ellipse(c, x, y - 4, 11, 8, "#7d6541"); ellipse(c, x - 1, y - 7, 8, 4, "#9c8256");
      if (i % 3 === 0) line(c, x - 6, y - 9, x + 5, y - 6, "#5d4a30", 2);
    },
    stones(c, x, y, i) { ellipse(c, x, y - 4, 9, 6, "#77766c"); ellipse(c, x - 2, y - 9 + i % 2 * 2, 6, 4, "#9b998c"); },
    logs(c, x, y) { line(c, x - 4, y - 4, x + 5, y + 2, "#5f4a2e", 8); line(c, x - 4, y - 11, x + 5, y - 5, "#8a6b42", 7); ellipse(c, x - 4, y - 11, 3, 3.5, "#c2a06a"); },
    gabions(c, x, y) {
      box(c, x - 6, y - 16, 12, 17, "#8d7246"); ellipse(c, x, y - 16, 6, 3, "#6d5636");
      for (let j = 0; j < 4; j++) line(c, x - 6, y - 13 + j * 4, x + 6, y - 12 + j * 4, "#5f4a2a", 1.2);
    },
    sacks(c, x, y) { for (const [dx, dy] of [[-1,-3], [2,0], [0,-10]]) sack(c, x + dx, y + dy); },
    palisade(c, x, y, i) { for (const dx of [-4, 3]) spike(c, x + dx, y + dx * .7, x + dx + 2, y - 24 - (i + dx) % 3, 6); line(c, x - 7, y - 12, x + 7, y - 3, "#4f3c24", 2.5); },
    gabions2(c, x, y, i) { parapets.gabions(c, x - 4, y - 3); parapets.gabions(c, x + 4, y + 1); if (i % 2) sack(c, x, y - 20); },
    wall(c, x, y, i) {
      for (let row = 0; row < 3; row++) ellipse(c, x + (row % 2 ? 3 : -1), y - 4 - row * 7, 10 - row, 5, row % 2 ? "#8b897d" : "#77766c");
      ellipse(c, x - 2, y - 22 + i % 2 * 2, 6, 4, "#a9a798");
    },
    horses(c, x, y, i) {
      if (i % 6 === 1) {
        ellipse(c, x, y - 7, 16, 9, "#6f4a31"); line(c, x - 9, y - 9, x - 18, y - 2, "#6f4a31", 7); ellipse(c, x - 19, y - 2, 6, 3.5, "#5a3a26");
        line(c, x + 6, y - 6, x + 19, y - 14, "#4a3020", 3); line(c, x + 9, y - 3, x + 22, y - 5, "#4a3020", 3); line(c, x + 13, y - 8, x + 20, y + 1, "#1f1a15", 2.5);
      } else {
        box(c, x - 8, y - 9, 15, 9, "#6b4a2c"); ellipse(c, x, y - 11, 8, 4, "#8a6238"); line(c, x - 6, y - 12, x + 6, y - 9, "#2f3d5c", 4);
        parapets.stones(c, x + 3, y + 2, i);
      }
    },
    garden(c, x, y, i) {
      box(c, x - 7, y - 24, 14, 25, "#b3a584"); box(c, x - 7, y - 27, 14, 4, "#8d5a44");
      for (let j = 0; j < 4; j++) line(c, x - 7, y - 18 + j * 5, x + 7, y - 18 + j * 5, "#8f8264", 1);
      if (i % 3 === 1) box(c, x - 2, y - 17, 4, 7, "#2a2620");
    },
    timber(c, x, y, i) {
      ellipse(c, x + 6, y - 3, 12, 8, "#7d6541"); ellipse(c, x + 6, y - 7, 9, 4, "#9c8256");
      for (const dy of [-3, -9, -15]) line(c, x - 5, y + dy - 3, x + 4, y + dy + 3, dy === -9 ? "#8a6b42" : "#6d5232", 5.5);
      line(c, x - 6, y - 21, x - 6, y - 1, "#4f3c24", 3);
      if (i % 2) sack(c, x + 1, y - 20);
    },
    redoubt(c, x, y, i) {
      ellipse(c, x + 5, y - 5, 13, 11, "#8a6c45"); ellipse(c, x + 3, y - 11, 10, 5, "#a9895a");
      if (i % 2 === 0) parapets.gabions(c, x, y - 9);
      line(c, x - 7, y - 6, x + 3, y, "#6d5232", 4);
    },
    headcover(c, x, y, i) {
      parapets.sacks(c, x, y);
      for (const dx of [-7, 7]) line(c, x + dx, y - 11 + dx * .4, x + dx, y - 25 + dx * .4, "#4f3c24", 3);
      line(c, x - 9, y - 30, x + 9, y - 20, "#7a5c38", 7);
      if (i % 2) sack(c, x, y - 30);
    },
    slag(c, x, y, i) {
      ellipse(c, x, y - 5, 12, 10, "#45434a"); ellipse(c, x - 2, y - 10, 8, 5, "#5f5c63");
      for (let j = 0; j < 3; j++) box(c, x - 8 + (j * 7 + i * 3) % 13, y - 12 + (j * 5 + i) % 11, 3, 2.5, j ? "#2c2b30" : "#9a5a45");
      if (i % 3 === 0) box(c, x - 6, y - 17, 11, 5, "#83493a");
    },
    mealies(c, x, y, i) { for (let row = 0; row < 4; row++) sack(c, x + (row % 2 ? 3 : -2), y - 2 - row * 6, "#97793f", i % 3 === row % 3 ? "#d9bd7c" : "#c9ab68"); },
    mud(c, x, y, i) {
      for (let row = 0; row < 4; row++) { box(c, x - 8 + row % 2 * 3, y - 5 - row * 6, 14, 5.5, row % 2 ? "#b98f5c" : "#a67c4c"); }
      if (i % 2) box(c, x - 7, y - 30, 9, 6, "#c29a66");
    },
    rubble(c, x, y, i) {
      for (let row = 0; row < 3; row++) box(c, x - 8 + row % 2 * 4, y - 6 - row * 6, 13, 5.5, row % 2 ? "#9a5a45" : "#83493a");
      sack(c, x + 1, y - 21, i % 2 ? "#6b3f56" : "#46607a", i % 2 ? "#a76a8a" : "#7493ad");
      if (i % 4 === 0) line(c, x - 9, y - 2, x + 9, y - 24, "#5f4a2e", 3.5);
    },
    hammocks(c, x, y, i) {
      line(c, x - 7, y, x - 7, y - 20, "#2f3336", 2);
      for (let row = 0; row < 3; row++) {
        ellipse(c, x + row % 2 * 2 - 1, y - 4 - row * 6, 9, 4.5, "#b9ad8c"); ellipse(c, x + row % 2 * 2 - 2, y - 5.5 - row * 6, 7, 2.6, "#ded4b4");
        line(c, x - 2 + i % 3, y - 8 - row * 6, x + i % 3, y - 1 - row * 6, "#6b5c40", 1.2);
      }
    },
    plating(c, x, y, i) {
      box(c, x - 8, y - 22, 16, 23, "#4a5257"); box(c, x - 9, y - 26, 18, 5, "#7b858a"); box(c, x + 4, y - 21, 4, 22, "#333a3f");
      for (const [dx, dy] of [[-5,-17], [1,-17], [-5,-4], [1,-4]]) ellipse(c, x + dx, y + dy, 1.3, 1.3, "#aab3b6");
      if (i % 3 === 1) box(c, x - 6, y - 13, 9, 3.5, "#1b1f22");
    },
    concrete(c, x, y, i) {
      box(c, x - 7, y - 20, 15, 21, "#9b9d93"); box(c, x - 9, y - 25, 18, 6, "#b8bab0"); box(c, x + 4, y - 19, 4, 20, "#80827a");
      if (i % 3 === 1) box(c, x - 6, y - 17, 8, 4, "#2b2d2a");
    }
  };

  /** One piece of a company's breastwork at this level, or the rubble where it was shot away. */
  function drawParapet(c, id, level, x, y, i, standing, size = 1) {
    if (!standing) { ellipse(c, x - 3, y, 7, 2.5, "#6d5a3c"); ellipse(c, x + 5, y + 2, 4, 2, "#8a7650"); return; }
    ellipse(c, x + 2, y + 1, (10 + level) * size, (3 + level * .5) * size, "#2f3a2444");
    c.save(); c.translate(x, y); c.scale(size, size);
    parapets[plan(id)[level < walls ? 0 : 1][0]](c, 0, 0, i);
    c.restore();
  }

  const obstacles = {
    stakes(c, x, y) { for (const [dx, dy] of [[-7,-3], [3,4]]) spike(c, x + dx, y + dy, x + dx + 17, y + dy - 13); },
    abatis(c, x, y, i) {
      line(c, x - 9, y - 2, x + 9, y - 5, "#5f4a2e", 6);
      for (const [dx, dy] of [[14,-20], [20,-9], [6,-24], [18,2]]) { line(c, x, y - 4, x + dx, y + dy, "#7a603c", 2.5); if ((i + dx) % 3) ellipse(c, x + dx, y + dy, 4, 2.5, "#6c7b3c"); }
    },
    rails(c, x, y, i) {
      for (const [ax, ay, bx, by] of [[-12,2, 16,-17], [-8,-12, 17,4], [-10,-4, 19,-8]]) line(c, x + ax, y + ay + i % 2 * 2, x + bx, y + by, "#8f8a78", 3.5);
      spike(c, x + 2, y + 4, x + 18, y - 15, 4);
    },
    orchard(c, x, y, i) {
      obstacles.abatis(c, x, y, i);
      for (const [dx, dy] of [[9,-17], [17,-12], [3,-20]]) if ((i + dx) % 2) ellipse(c, x + dx, y + dy, 2.6, 2.6, "#b8432f");
    },
    ditch(c, x, y) {
      ellipse(c, x, y + 2, 18, 9, "#8d7650"); ellipse(c, x, y + 3, 13, 6, "#2b2118");
      for (const dx of [-6, 3]) { line(c, x + dx, y + 2 + dx * .5, x + dx, y - 19 + dx * .5, "#2e3236", 2.4); ellipse(c, x + dx, y - 20 + dx * .5, 1.8, 3, "#8d949a"); }
      line(c, x - 12, y - 17, x + 12, y - 5, "#2e3236", 2);
    },
    knives(c, x, y) {
      line(c, x - 10, y - 17, x + 12, y - 4, "#565c60", 3);
      for (const [ax, ay] of [[-10,-17], [12,-4]]) { line(c, x + ax, y + ay, x + ax - 8, y + ay + 17, "#565c60", 3); line(c, x + ax, y + ay, x + ax + 7, y + ay + 16, "#565c60", 3); }
      for (let j = 0; j < 5; j++) {
        const at = x - 9 + j * 5, h = y - 15 + j * 3;
        c.strokeStyle = "#31363a"; c.lineWidth = 1; c.beginPath(); c.ellipse(at, h + 5, 4, 8, -.4, 0, TAU); c.stroke();
      }
    },
    doubled(c, x, y, i) { obstacles.wire(c, x - 9, y - 5, i); obstacles.wire(c, x + 11, y + 4, i + 1); },
    lariats(c, x, y, i) {
      spike(c, x, y, x - 2, y - 14, 4); spike(c, x + 14, y + 7, x + 16, y - 5, 4);
      line(c, x - 2, y - 11, x + 16, y - 4, "#d9c48f", 1.6); line(c, x - 2, y - 10, x + 13 - i % 2 * 26, y + 4, "#d9c48f", 1.2);
    },
    pits(c, x, y) {
      ellipse(c, x, y, 17, 7, "#8d7650"); ellipse(c, x, y + 1, 13, 4.5, "#2b2118");
      for (const dx of [-7, 0, 7]) spike(c, x + dx, y + 2, x + dx + 2, y - 8, 3);
    },
    thorns(c, x, y, i) {
      if (i % 2 === 0) { box(c, x - 8, y - 11, 16, 11, "#9a7645"); box(c, x - 8, y - 13, 16, 3, "#b89560"); line(c, x - 6, y - 8, x + 6, y - 3, "#5f4628", 1.5); }
      for (let j = 0; j < 11; j++) {
        const a = j * 2.3 + i, dx = 9 + Math.cos(a) * 13, dy = -7 + Math.sin(a) * 9;
        line(c, x + 9, y - 2, x + dx, y + dy, "#5d4a2c", 1.6); line(c, x + dx, y + dy, x + dx + 4, y + dy - 2, "#8b7440", 1);
      }
    },
    caltrops(c, x, y, i) {
      for (let j = 0; j < 9; j++) {
        const dx = (j * 13 + i * 7) % 31 - 15, dy = (j * 7 + i * 3) % 17 - 8;
        line(c, x + dx - 3, y + dy, x + dx + 3, y + dy - 1, "#3d403e", 1.8); line(c, x + dx, y + dy, x + dx + 1, y + dy - 6, "#55595a", 1.8);
        if (j % 3 === 0) line(c, x + dx + 5, y + dy + 1, x + dx + 7, y + dy - 3, "#dff0e8", 1.6);
      }
    },
    chevaux(c, x, y) {
      line(c, x - 9, y - 16, x + 9, y - 6, "#8c7a3e", 5);
      for (const dx of [-7, 0, 7]) { const at = y - 11 + dx * .55; spike(c, x + dx - 8, at + 12, x + dx + 8, at - 10, 3); spike(c, x + dx + 8, at + 11, x + dx - 8, at - 11, 3); }
    },
    wire(c, x, y, i) {
      for (const dx of [-8, 10]) spike(c, x + dx, y + dx * .4, x + dx, y - 19 + dx * .4, 3);
      for (const h of [-15, -9, -3]) line(c, x - 14, y + h - 8, x + 16, y + h + 8, "#4f5450", 1.1);
      line(c, x - 8, y - 16, x + 10, y, "#4f5450", 1); line(c, x - 8, y - 3, x + 10, y - 14, "#4f5450", 1);
      for (let j = 0; j < 4; j++) line(c, x - 10 + j * 7, y - 13 + j * 4 + i % 2, x - 7 + j * 7, y - 9 + j * 4, "#2f3230", 1.4);
    },
    electric(c, x, y, i, time) {
      box(c, x - 2, y - 30, 4, 31, "#5b4630");
      for (const h of [-27, -18, -9]) { line(c, x - 12, y + h - 13, x + 12, y + h + 13, "#3c4146", 1.2); ellipse(c, x, y + h, 2.6, 2.6, "#e8efe6"); }
      // Now and then a wire spits.
      if ((time * 3 + i * 1.7) % 4 < .18) { const h = y - 18; line(c, x - 6, h - 6, x + 1, h - 1, "#bfe6ff", 2); line(c, x + 1, h - 1, x - 2, h + 3, "#bfe6ff", 2); line(c, x - 2, h + 3, x + 6, h + 9, "#eef9ff", 2); }
    }
  };

  function drawBelt(c, id, x, y, i, time = 0, size = 1) {
    c.save(); c.translate(x, y); c.scale(size, size);
    obstacles[plan(id)[2][0]](c, 0, 0, i, time);
    c.restore();
  }

  return {levels, walls, upgrade, drawParapet, drawBelt};
})();
