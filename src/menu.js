// The war map: pick a battle, read the briefing, take command.
(() => {
  "use strict";

  const {list, get} = window.HometreeScenarios;
  const {armies} = window.HometreeUniforms;
  const game = window.HometreeGame;
  const $ = id => document.getElementById(id);

  // Equirectangular window from the Americas to the Far East.
  const west = -122, east = 148, north = 70, south = -38;
  const xPercent = lon => (lon - west) / (east - west) * 100;
  const yPercent = lat => (north - lat) / (north - south) * 100;
  // Where each battle was fought; its label sits at scenario.at, clear of the neighbours.
  const sites = {
    alamo:[-98.5,29.4], bighorn:[-107.4,45.6],
    sevastopol:[33.5,44.6], gettysburg:[-77.2,39.8], gravelotte:[6,49.1], pleven:[24.6,43.4], rorke:[30.5,-28.4], khartoum:[32.5,15.6],
    peking:[116.4,39.9], portarthur:[121.3,38.8], mons:[4,50.5], liege:[5.6,50.6], tsingtao:[120.3,36.1],
    tannenberg:[20.1,53.5], saragarhi:[71,33.5], baler:[121.6,15.8],
    elherri:[-5.7,32.8], paardenberg:[24.9,-29]
  };

  // Coarse hand-drawn coastlines as lon, lat pairs.
  const lands = [
    // The Americas
    [-122,70, -80,68, -78,62, -64,60, -56,52, -66,45, -70,43, -76,38, -81,31, -80,25, -84,30, -90,29, -97,28, -97,20, -88,16, -83,9, -86,12, -97,16, -106,23, -110,23, -117,32, -122,37, -122,47],
    [-83,9, -77,9, -71,12, -60,9, -50,0, -35,-6, -39,-15, -48,-26, -58,-38, -70,-38, -71,-18, -81,-5, -77,7],
    // Eurasia
    [-9,37, -9,43, -2,43.5, -5,48, 2,51, 8,54, 8,57, 11,58, 5,59, 5,62, 12,66, 40,66, 145,66, 145,60, 143,54, 135,44, 129,42, 129,35, 126,35, 126,39, 121,40, 118,39, 122,37, 119,35, 122,31, 120,26, 110,21, 106,20, 109,12, 105,9, 100,13, 103,1, 98,8, 94,16, 91,22, 80,15, 77,8, 73,17, 67,25, 57,25, 56,27, 50,30, 48,29, 52,24, 59,23, 55,17, 43,12, 39,21, 35,28, 34,31, 36,36, 27,37, 26,41, 29,41, 41,41, 37,45, 31,46, 29,45, 28,42, 23,40, 24,38, 22,36, 19,40, 13,45.5, 18,40, 16,38, 12,42, 8,44, 3,43, 0,39, -5,36],
    // Africa
    [-6,36, 10,37, 11,33, 20,31, 32,31, 37,22, 43,12, 51,12, 40,-3, 40,-15, 35,-24, 28,-33, 18,-35, 12,-18, 14,-6, 9,-1, 9,4, -8,4, -17,14, -16,22, -10,30],
    // Great Britain, Ireland, Japan (three islands), Madagascar, Sumatra, Borneo, New Guinea
    [-5,50, 1,51, 2,53, -2,56, -4,58.5, -6,57, -3,54, -5,52],
    [-10,52, -6,52, -6,55, -9,54],
    [130,31, 132,34, 136,35, 140,35, 142,39, 141,41, 140,40, 137,37, 133,36, 131,34],
    [140,42, 145,43, 142,45.5],
    [44,-25, 47,-25, 50,-15, 49,-12, 44,-17],
    [95,5, 98,4, 106,-6, 102,-4],
    [109,1, 117,7, 119,1, 116,-4, 110,-3],
    [131,-1, 141,-3, 145,-6, 141,-9, 138,-5],
    // Luzon and Mindanao
    [120,18.5, 122,18.5, 122,16, 124,13, 121,14, 120,14.5, 120,16],
    [122,8, 126,9.5, 126,6, 124,6]
  ];
  const seas = [[[28,41.5],[28,44],[31,46],[37,45],[41,42],[35,42]], [[47,44],[51,47],[54,45],[52,37],[49,38],[47,42]]];

  function drawMap() {
    const canvas = $("world-map"), c = canvas.getContext("2d"), W = canvas.width, H = canvas.height;
    const px = lon => xPercent(lon) / 100 * W, py = lat => yPercent(lat) / 100 * H;
    const trace = points => {
      c.beginPath(); c.moveTo(px(points[0][0]), py(points[0][1]));
      for (const [lon, lat] of points.slice(1)) c.lineTo(px(lon), py(lat));
      c.closePath();
    };
    const pairs = flat => flat.reduce((out, value, i) => (i % 2 ? out : [...out, [value, flat[i+1]]]), []);
    c.fillStyle = "#b9cac2"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#8aa29b55"; c.lineWidth = 1;
    for (let lon = -120; lon <= east; lon += 15) { c.beginPath(); c.moveTo(px(lon), 0); c.lineTo(px(lon), H); c.stroke(); }
    for (let lat = -30; lat <= 60; lat += 15) { c.beginPath(); c.moveTo(0, py(lat)); c.lineTo(W, py(lat)); c.stroke(); }
    for (const land of lands) {
      trace(pairs(land));
      c.lineJoin = "round"; c.strokeStyle = "#e8e2c455"; c.lineWidth = 14; c.stroke();
      c.fillStyle = "#e5dbb8"; c.fill(); c.strokeStyle = "#8d7a52"; c.lineWidth = 2.5; c.stroke();
    }
    for (const sea of seas) { trace(sea); c.fillStyle = "#b9cac2"; c.fill(); c.strokeStyle = "#8d7a52"; c.stroke(); }
    // Mountain ticks and a compass rose.
    for (const [lon, lat] of [[8,46], [11,47], [44,43], [70,36], [78,33], [85,29], [92,29], [30,-29], [28,-30]]) {
      c.strokeStyle = "#9c895f"; c.lineWidth = 2; c.beginPath(); c.moveTo(px(lon) - 11, py(lat) + 6); c.lineTo(px(lon), py(lat) - 10); c.lineTo(px(lon) + 11, py(lat) + 6); c.stroke();
    }
    const cx = px(75), cy = py(-18);
    c.strokeStyle = "#6f6242"; c.fillStyle = "#6f6242"; c.lineWidth = 1.5;
    c.beginPath(); c.arc(cx, cy, 52, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 4; i++) {
      c.save(); c.translate(cx, cy); c.rotate(i * Math.PI / 2);
      c.beginPath(); c.moveTo(0, -74); c.lineTo(9, -9); c.lineTo(0, 0); c.lineTo(-9, -9); c.fill(); c.restore();
    }
    c.font = "bold 24px Georgia"; c.textAlign = "center"; c.fillText("N", cx, cy - 84);
    c.font = "italic 30px Georgia"; c.fillStyle = "#5e7a75";
    c.fillText("Indian Ocean", px(78), py(-4)); c.fillText("Atlantic Ocean", px(-35), py(8));
    // Leader lines from each battlefield to its label.
    for (const s of list) {
      if (!s.at) continue;
      const [lon, lat] = sites[s.id] || s.at, x = px(lon), y = py(lat);
      c.strokeStyle = "#7c3f2f"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(px(s.at[0]), py(s.at[1])); c.stroke();
      c.fillStyle = "#9d3b2b"; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill();
    }
  }

  let selected = "hometree", test = game.testMode;

  function stored(key) {
    try { return Number(localStorage.getItem(key)) || 0; } catch (_) { return 0; }
  }

  function select(id) {
    selected = id;
    const s = get(id), best = stored(`hometree-best-${id}`), won = stored(`hometree-won-${id}`);
    for (const pin of document.querySelectorAll(".war-pin")) pin.setAttribute("aria-pressed", String(pin.dataset.id === id));
    $("info-place").textContent = `${s.place} · ${s.year}`;
    $("info-title").textContent = s.title;
    $("info-hero-preview").textContent = `★ ${s.hero.name} · ${s.hero.detail}`;
    $("info-blurb").textContent = s.blurb;
    $("info-sides").textContent = `${armies[s.defender].name} troops with the ${s.rifle.name} against ${s.enemy ? `the ${armies[s.enemy].name} army` : "five armies"}`;
    $("info-arms").replaceChildren(...s.arms.map((w, i) => {
      const item = document.createElement("li");
      item.innerHTML = game.weaponImage(s.id, i);
      item.append(w.name);
      return item;
    }));
    $("info-special").textContent = `${s.special.name} (Space)`;
    $("info-hero").textContent = `${s.hero.name} · ${s.hero.title}. ${s.hero.call}: ${s.hero.detail} while alive. Recruit behind the line from BAND + HERO once per battle.`;
    $("info-boss").textContent = `${s.champion.name}, wave 20`;
    $("info-best").textContent = won ? `★ Victory won${best ? ` · best wave ${best}` : ""}` : best ? `✦ Best: wave ${best} held` : "Not yet held";
    for (const pin of document.querySelectorAll(".war-pin")) pin.classList.toggle("won", !!stored(`hometree-won-${pin.dataset.id}`));
  }

  function setTest(value) {
    test = value;
    for (const button of document.querySelectorAll("[data-test]")) button.setAttribute("aria-pressed", String((button.dataset.test === "1") === value));
  }

  // Phones show either the map or the chosen battle's full briefing.
  function setBriefing(on) {
    document.querySelector(".war-sheet").classList.toggle("briefing", on);
    $("menu-brief").textContent = on ? "← MAP" : "BRIEFING";
    $("menu-brief").setAttribute("aria-pressed", String(on));
  }

  function open(resumable) {
    game.pause(true);
    setBriefing(false);
    setTest(game.testMode);
    select(game.current);
    $("menu-close").classList.toggle("hidden", !resumable);
    $("save-reports").classList.toggle("hidden", !window.HometreeStats.count());
    $("menu").classList.remove("hidden");
    document.querySelector(".app").inert = true;
    $("menu-start").focus();
  }

  function close() {
    $("menu").classList.add("hidden");
    document.querySelector(".app").inert = false;
    game.pause(false);
  }

  for (const s of list) {
    const pin = document.createElement("button");
    pin.className = "war-pin";
    pin.dataset.id = s.id;
    const name = document.createElement("strong"), year = document.createElement("small"), hero = document.createElement("span");
    name.textContent = s.title;
    year.textContent = s.at ? s.year.replace(/^[A-Za-z]+ /, "") : "Legend";
    hero.className = "war-pin-hero";
    hero.textContent = `★ ${s.hero.name} · ${s.hero.detail}`;
    hero.setAttribute("aria-hidden", "true");
    pin.setAttribute("aria-label", `${s.title}, ${s.year}. Unique defender: ${s.hero.name}, ${s.hero.detail}.`);
    pin.append(name, year, hero);
    if (!s.at || s.at[0] < -65) pin.classList.add("pin-left");
    else if (s.at[0] > 110) pin.classList.add("pin-right");
    if (s.at && s.at[1] > 40) pin.classList.add("pin-top");
    if (!s.at) pin.classList.add("legend");
    else {
      pin.style.left = `${xPercent(s.at[0])}%`;
      pin.style.top = `${yPercent(s.at[1])}%`;
    }
    pin.addEventListener("click", () => select(s.id));
    pin.addEventListener("dblclick", () => { select(s.id); $("menu-start").click(); });
    $("war-map").append(pin);
  }
  for (const button of document.querySelectorAll("[data-test]")) button.addEventListener("click", () => setTest(button.dataset.test === "1"));
  $("menu-start").addEventListener("click", () => { game.load(selected, test); close(); });
  $("menu-close").addEventListener("click", close);
  $("save-reports").addEventListener("click", window.HometreeStats.saveAll);
  $("menu-brief").addEventListener("click", () => setBriefing(!document.querySelector(".war-sheet").classList.contains("briefing")));
  $("map-button").addEventListener("click", () => open(true));
  $("defeat-map").addEventListener("click", () => open(false));
  $("victory-map").addEventListener("click", () => open(false));
  window.addEventListener("keydown", e => {
    if (e.key === "Escape" && !$("menu").classList.contains("hidden") && !$("menu-close").classList.contains("hidden")) close();
  });

  drawMap();
  open(false);
})();
