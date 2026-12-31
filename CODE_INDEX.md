# Code navigation index

Compact semantic map of module responsibilities, gameplay concepts and symbol locations.
This is a navigation index, not an embedding/vector database. Read it first, search the
named symbol in its file, then read only the surrounding code. Line hints can move.

## Architecture and module ownership

Plain JavaScript canvas game: scripts publish `window.Hometree*` APIs from IIFEs.
[index.html](index.html) controls dependency order, HUD, dialogs and cache versions;
there is no package manifest or bundled build.

| Module | Concepts / API landmarks |
| --- | --- |
| [ground.js](src/ground.js) | Shared geometry: handset detection, lanes, figure/gun scale, wall height. |
| [scenarios.js](src/scenarios.js) | Battle definitions, weapons, unlocks, starting forces, balance, heroes, final generals. `list` (~69), `heroes` (~516), `bossAttacks` (~540), `modifiers` (~602), `get`. |
| [attacks.js](src/attacks.js) | Wave styles, surges, lane weighting, rosters, light-infantry waves, sniper/commander insertion. `plan` (~51). |
| [game.js](src/game.js) | State, combat, recruiting, economy, input, timing and actor rendering. Use the detailed table below. Public API: `load`, `pause`, `weaponImage`, `current`. |
| [uniforms.js](src/uniforms.js) | Army palettes, hats, flags, weapons and soldier poses. `armies` (~7), `figure`, `drawSoldier`, `carried`, `drawDropped`; `regularSword` (~947) shares the normal blade across officers, cavalry and fallen equipment. |
| [artillery.js](src/artillery.js) | Gun artwork, muzzle positions, wrecks and historical enemy batteries. `draw` passes distance-based `wheelTurn` to wheeled painters; `bertha` draws the side-view carriage and loading gear, and `armstrong` / `armstrongNaval` animate breech loading. `muzzle`, `balance`, `park`, `battery`. Combat rules live in `game.js`. |
| [reactions.js](src/reactions.js) | Blood, smoke, impacts, deaths, dropped equipment and horse falls. `hit`, `kill`, `wreck`, `update`, `drawStains`, `drawAirborne`. |
| [maps.js](src/maps.js) | Terrain, sky, weather lighting and cached scenery. `liegeField` adds small decorative vegetation; `pekingDistrict` paints the breached city wall and legation buildings; `paintSky`, `scenery`, `ambient`, `hour`. |
| [walls.js](src/walls.js) | Fort wall shape, collision boundary and ruin slices. `at`, `slices`. |
| [liege.js](src/liege.js) | Liège layered fort: cupola/Bertha tuning (`CUPOLA`, `BERTHA`), concrete resistance and empty-fort advance (`SHELTER`, `CORE_FIRE`, `CORE_ADVANCE`), positions (`CUPOLAS`, `CORE_EDGE`, `FIELD_LINE`, `spots`, rampart `slot`), fort artwork (`paint`, `core`, `parapet`, `cupola`). |
| [rorke.js](src/rorke.js) | Rorke's Drift station, continuous `lineAt` / `frontage`, layered rifle `slot` / `ORDER`, four gun `spots`, hospital constants, raised wall and building artwork, `flames` and `torch`. Combat lives in `game.js`. |
| [works.js](src/works.js) | Upgrade prices, breastwork health/shelter and obstacle artwork. `levels` (~9), `upgrade`, `drawParapet`, `drawBelt`. |
| [camp.js](src/camp.js) | Morhange hill/camp geometry, gun pits, nests, animated horses and balloon artwork. `NESTS` (~13), `PITS` (~14), `HORSES` (~17), `balloon`, `mark`, `STATION` (~226). |
| [ship.js](src/ship.js) | Miyako Bay deck, raised foredeck/stern, water and ship scenery. `scenery` (~169), `HEIGHT`, `RAIL`. Boarding rules live in `game.js`. |
| [audio.js](src/audio.js) | Playback, ambience, music, enabling sound and failure notification. `play`, `ambience`, `music`, `setEnabled`, `onFail`. |
| [stats.js](src/stats.js) | Local-storage reports and JSON exports. `dealt` records defender roles, received class damage and source/target matrices; `specialUsed` records activations. `taken`, `works`, `fort` record attacking classes. `classTotals`, `damageBreakdown`, `enemyBreakdown`, `summarise`, `saveMatch`, `saveAll` preserve raw counters and legacy reports. |
| [menu.js](src/menu.js) | War map, battle selection, briefing and map pause. `select` (~95), `open` (~124), `close` (~135). |
| [camera.js](src/camera.js) / [style.css](src/style.css) | Canvas sizing and responsive HUD, menus, dialogs, touch/portrait layout. |

## Game rules: targeted entry points

All locations in this table refer to [game.js](src/game.js).

| Topic / search terms | Symbols (approximate lines) |
| --- | --- |
| Reset, scenario switching, initial units | `reset`, `load`, `stats`. |
| Pause, resume, wave countdown, weather freeze | `syncPause`, `togglePause`, `update`, `frame`; button/keyboard listeners near the end. The HUD pause button stays usable; no pause overlay. |
| Rorke hospital, rescue and fire | `syncHospital`, `rescuePatients`, `extinguishHospital`, `firebrandAttack`, `updateHospital`; `soldierPosition` and `shelter` handle exposed rescuers. |
| Recruiting, hero, bodyguard, band, gun purchases | `companyCap`, `enlist`, `deployHero`, `callGuard`, `recruit`, `frontGun`, `fits`, `mount`, `build`, `hireBand`, `staffWeapon`, `popupContent`. |
| Wave start, spawning, victory, rewards | `startWave`, `addEnemy`, `spawnEnemy`, `clearWave`, `win`, `holdOn`. No free soldiers or gun crews arrive between waves. `state.victory` delays results five seconds while defenders cheer and the band plays the anthem. |
| Obstacle contours and slowdown | `rowsIn`, `slowFrom`, `pastFieldLine`, `coreAssault`, `closePace`, `roundNests`, `beltX`, `coverActors`. First row follows breastworks/gun works; second copies its contour farther forward. Miyako rows share the full continuous deck frontage; Liège attackers regain speed after the field line while defenders remain, but slow when attacking the empty fort. |
| Assault toughness and lethal sword knockback | `ASSAULT_ARMOR`, `spawnEnemy`, `updateEnemies`; light infantry and Miyako Shōgitai have 40% protection. `attacks.plan` clears leader assault traits and `spawnEnemy` prevents inherited armor/equipment. `commanderCleave` / `champion.cleave` configure Miyako's two-target melee. Death cause `cleave` uses airborne throws in `reactions.js`. |
| Damage attribution and balance snapshots | `attackingClass`, projectile/grenade `enemyClass`, `hurt`, `wound`, `batter`, `damageFort`, `damageEnemy`, `balanceSheet`. Preserve class metadata through shrapnel and impact handlers. |
| Enemy artillery, counter-battery, gun health | `COUNTER` (50), `rollInHowitzers` (558), `lobCounter` (574), `updateCounter` (585), `counterLands` (601), `updateGun` (636), `gunTarget`, `wound`, `loseGuns`. |
| Balloon targeting, bounty, crash persistence | `onBalloon`, `damageBalloon`, `updateBalloon` (623), state `balloonWrecks`, `draw` (1894). |
| Bullets, shells, blasts, friendly firepower | `launch`, `damageEnemy` (876), `explode`, `updateProjectiles` (956), `updateSoldiers` (1023), `blastTargets`, `shellLands`. |
| Enemy rifle fire, light infantry, lane rules | `SKIRMISH` (1204), `openFire` (1241), `enemyShot`, `storm`, `wander`, `hunt`, `raid`, `updateEnemies` (1413). |
| Colonel vs final boss, summons, special attacks | `enemyKind`, `colonel`, `lead`, `bossSpecial`, `specialLands`, `SUMMONS`, `summon`, `gather`, `command`, `updateEnemies`. Type `boss` is a wave-5/10/15 commander; `champion` is the wave-20 general. Ludendorff's `advancing` reinforcements call independently of his movement and melee. |
| Player special order, bombardment, grenades | `useSpecial`, `SPECIAL_COOLDOWN` (20 seconds), `updateSupport`, projectile `specialAttack`, `directSpecial`, `throwBombs`, `flyGrenade`. Direct and rapid-fire-assisted damage are tracked without increasing total damage twice. |
| Band-only recovery and persistent wounds | `healDefenders`, `hasMusicians`, `chooseTune`, `clearWave`. Only the anthem heals living personnel, guns and fort in prep/battle; waves and charges do not restore HP. Losses are only replaced by recruiting. |
| Scene composition, depth sorting, health bars | `draw`, `drawUnit`, `coverActors`, `drawEnemy`, `drawChampionBar`, `paintBody`. Leaders pass `dramatic` into `reactions.kill`; `chest` holds then `dismount` separates a mounted rider/horse. `uniforms.rider` uses the same chest grip as foot figures. |

## Cross-module traces

- **Rorke's Drift:** `scenario.mission` selects the raised station barricade, continuous
  `lineAt` / `frontage` and layered `slot` geometry in `rorke.js`. Each company has an
  exposed eight-man front rank and two sheltered wall ranks of four; the opening six
  riflemen are split between layers. `recruit` / `rampartSpot` and keys 1–6 choose the
  layer; `shelter` gives wall occupants the purchased protection but not the front rank.
  `coverActors` joins the breastworks across company boundaries and around the single
  forward Gatling nest; `beltX` follows the same contour ahead of the exposed soldiers.
  `frontGun` / `fits` reserve that destructible nest for Gatling fire and the three rear
  destructible positions for artillery. The initial wall is level one. `attacks.plan`
  adds a torchbearer to each surge and converts some warriors to armored veterans.
  `firebrandAttack` telegraphs a thrown torch; `updateHospital` advances its flight,
  persistent fire, patient losses and the two-soldier evacuation party. A last airborne
  torch must land before the wave clears. Rescuers cannot fire or use breastwork shelter,
  but remain targetable; a carrier casualty loses the patient. `muster` and `balanceSheet`
  capture hospital outcomes/tuning, and `attackingClass` attributes firebrand damage.
  Other scenarios have no hospital state or torchbearers.
- **Liège:** `scenario.fort` in `scenarios.js` switches `game.js` to the layered fort from
  `liege.js`: two destructible free starting Maxims and three buyable indestructible rampart gun spots, `company(lane,rampart)` with an
  eight-man `companyCap`, keys 4-6 and `rampartSpot`. `fireCupolas` fires at the aim;
  destroying all three cupolas or the separate main fortress causes defeat. `damageFort`
  protects the main building until all defending personnel fall; `wallGoal` sends attackers
  to its rear position at `CORE_ADVANCE` pace. `fortressGun` keeps rampart guns out of enemy
  targeting and damage without protecting the cupolas. `inFort` / `shelter` reduce ranged damage to occupants by 50%,
  including sniper hits; `CORE_FIRE` reduces ordinary ranged damage to the core by 50%,
  without affecting melee or Bertha's cupola shells. Neither objective heals. On boss waves,
  `attacks.plan` places Bertha in the first surge, then `spawnEnemy` calls `rollInBertha`.
  `updateGun` / `gather` handle escorts and rolling wheels; `drawChampionBar` displays her
  health while she is alive. Bertha stops at x=1350-1380,
  beyond field-rifle range; cupolas and the fortress salvo can reach her. `lobBertha` ->
  `updateCounter` -> `berthaLands` fire successive 240-damage shots at the same cupola
  until it is destroyed. `artillery.park` gives Liège field guns high-explosive shells,
  while `updateGun` keeps its machine guns firing until destroyed.
- **Morhange:** find `id:"morhange"` in `scenarios.js`; configuration selects `camp.js`
  geometry and `jager14` / `french14` uniforms. Rules are in `game.js`; `maps.scenery`
  paints the static camp, while `game.draw` paints horses and balloon wrecks as actors.
- **Miyako:** `scenario.ship` uses `ship.js` and ten-man companies spread across each lane by
  `enlist` / `soldierSlot`. `frontGun` / `fits`
  allow Gatlings only on the two forward mounts and artillery on the three stern mounts;
  `popupContent` uses the same restriction. `armstrong` and `armstrongNaval` in `artillery.js`
  animate the breech-loading 12- and 300-pounders. `attacks.plan` uses `commandersPerWave`
  for multiple simultaneous boarding leaders, `finalAssault` for wave-20 boarder count,
  armor chance and surge spacing, and `foredeckSnipers` for Ezo riflemen who
  stop and fire from the raised bow instead of leaping down. `spawnEnemy` positions them
  on the deck; `updateSniper` handles their fire and retreat. The cleaving leaders use their
  configured 2.2-second melee reload. `balanceSheet` records the leader and marksman tuning.
- **Enemy boss attacks:** `bossAttacks` in `scenarios.js` supplies `commanderSpecial` /
  `champion.special` -> `bossSpecial` -> `state.counter` -> `updateCounter` ->
  `specialLands`. Barrages use `shellLands`; volleys use `enemyShot`; sweeps hit
  nearby defenders; rallies grant temporary `fury` movement/melee bonuses, never HP.
  Non-artillery windups cancel if the caster dies. Foch rides at `champion.commandPost`
  (x=1000, behind the obstacle rows); `command` paces him across the lanes and calls
  `gather` every `reinforcements.interval` second. Brigade men (`brigade` flag) charge,
  are armored and pay a quarter bounty; every third rifleman targets him.
  `balanceSheet.finalBoss` records the post and brigade tuning. Miyako's two leaders
  use lethal two-target melee and normal summons, not signature specials. Ludendorff's
  `advancing` calls bring 12-16 troops every second (two more when wounded), with an
  occasional leader and reduced brigade bounties, throughout movement and melee. His
  2,000 HP gives focused fire a chance to stop the much larger brigades.
- **Soldier equipment:** scenario `defender` / hero `army`, `guardArmy`, `sidearm`,
  `guardSidearm` -> `staffWeapon` / `drawEnemy` -> `uniforms.drawSoldier`; `bandArmy`
  also gives Morhange's staff officers Pickelhauben. Deaths use
  `uniforms.carried` and `drawDropped`. Regular sword/C96 artwork: `regularSword` (~947),
  `revolver` (~970), `c96` (~939) in `uniforms.js`. Miyako's commander uses
  `ezo_officer`; `head` fills the topknot skull before its hair is painted.
- **Enemy gun endurance / Morhange marksmen:** `updateGun` retains ammunition for all
  Morhange guns and Liège machine guns; other guns still exhaust supply and retire.
  `spawnEnemy` gives Morhange snipers Chasseur light-infantry dress while retaining
  `updateSniper`.
- **Pause:** manual `togglePause` and `menu.open/close` map pause combine in `syncPause`;
  `frame` freezes simulation/rendering, with `update` also guarding paused calls.
  Player victory uses a separate five-second `state.victory` celebration and restores
  the saved tune when `holdOn` resumes preparation.
- **Extended sky:** `maps.sky` uses the same haze profile and sunset tint as
  `maps.haze` / `drawGlow`, then the night/rain veils; `turnWeather` updates the frame.
- **Damage reports:** combat calls `stats.shot/dealt/taken/works/fort/specialUsed`;
  `attackingClass` labels the victim in `damageEnemy` as well as enemy fire.
  Projectiles retain rapid-fire `specialAttack` attribution until impact.
  Wave completion saves raw source/target matrices, received and dealt class damage,
  defender roles and direct/assisted special damage. Summary shares use explicit
  source/class denominators; works and fort damage remain separate. Both exports
  preserve these fields and legacy reports.

## Large payloads: skip by default

Do not read [sound-bank.js](src/sound-bank.js), [call-bank.js](src/call-bank.js),
[field-bank.js](src/field-bank.js) or [nature-bank.js](src/nature-bank.js) wholesale:
they hold roughly 3 MB of embedded audio, not gameplay logic. Their generators are
[build_sounds.py](tools/build_sounds.py), [build_field.py](tools/build_field.py) and
[build_nature.py](tools/build_nature.py). Music builders:
[build_music.py](tools/build_music.py), [build_sarie_marais.py](tools/build_sarie_marais.py).
[CREDITS.md](CREDITS.md) identifies licensed source recordings.
The banks and [assets/](assets/) are required runtime files and stay tracked.

## Smallest validation / maintenance

- Serve locally: `python -m http.server 8765 --bind 127.0.0.1`.
- Open the game; browser console:
  `await eval(await (await fetch("tools/check-combat.js")).text())`.
  [check-combat.js](tools/check-combat.js) tests combat/pause in an isolated frame.
- Patch hygiene: `git diff --check`. No dependency installation is needed for navigation.
- When a loaded source file changes, increment its `?v=` in `index.html`.
- After each completed, validated change in this repository, commit the task's changes,
  push `main` to `origin`, and verify https://koen535.github.io/hometree-last-stand/.
  Do not publish individual edits or unrelated user work.
- Keep this map current when ownership/flows change; confirm symbol names before using
  line hints. Local caches, scratch output and environments belong in `.gitignore`.
