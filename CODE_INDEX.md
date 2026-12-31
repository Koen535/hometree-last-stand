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
| [uniforms.js](src/uniforms.js) | Army palettes, hats, flags, weapons and soldier poses. `armies` (~7), `figure` (~1171), `drawSoldier` (~1370), `carried` (~1477), `drawDropped` (~1517). |
| [artillery.js](src/artillery.js) | Gun artwork, muzzle positions, wrecks and historical enemy batteries. `draw` (~686), `muzzle`, `balance`, `park`, `battery`. Combat rules live in `game.js`. |
| [reactions.js](src/reactions.js) | Blood, smoke, impacts, deaths, dropped equipment and horse falls. `hit`, `kill`, `wreck`, `update`, `drawStains`, `drawAirborne`. |
| [maps.js](src/maps.js) | Terrain, sky, weather lighting and cached scenery. `paintSky` (~563), `scenery` (~618), `ambient` (~663), `hour`. |
| [walls.js](src/walls.js) | Fort wall shape, collision boundary and ruin slices. `at`, `slices`. |
| [works.js](src/works.js) | Upgrade prices, breastwork health/shelter and obstacle artwork. `levels` (~9), `upgrade`, `drawParapet`, `drawBelt`. |
| [camp.js](src/camp.js) | Morhange hill/camp geometry, gun pits, nests, animated horses and balloon artwork. `NESTS` (~13), `PITS` (~14), `HORSES` (~17), `balloon`, `mark`, `STATION` (~226). |
| [ship.js](src/ship.js) | Miyako Bay deck, raised foredeck/stern, water and ship scenery. `scenery` (~169), `HEIGHT`, `RAIL`. Boarding rules live in `game.js`. |
| [audio.js](src/audio.js) | Playback, ambience, music, enabling sound and failure notification. `play`, `ambience`, `music`, `setEnabled`, `onFail`. |
| [stats.js](src/stats.js) | Local-storage battle reports, damage/kill accounting, JSON export. `begin` (~24), `waveStart` (~28), `finish` (~38), `summarise` (~72), `saveMatch`, `saveAll`. |
| [menu.js](src/menu.js) | War map, battle selection, briefing and map pause. `select` (~95), `open` (~124), `close` (~135). |
| [camera.js](src/camera.js) / [style.css](src/style.css) | Canvas sizing and responsive HUD, menus, dialogs, touch/portrait layout. |

## Game rules: targeted entry points

All locations in this table refer to [game.js](src/game.js).

| Topic / search terms | Symbols (approximate lines) |
| --- | --- |
| Reset, scenario switching, initial units | `reset` (186), `load` (231), `stats` (89). |
| Pause, resume, wave countdown, weather freeze | `syncPause` (281), `togglePause` (296), `update` (1690), `frame` (2213); button/keyboard listeners near the end. |
| Recruiting, hero, bodyguard, band, gun purchases | `enlist`, `deployHero`, `callGuard`, `recruit`, `mount`, `build`, `hireBand`, `staffWeapon` (505), `renderPopup` (2289). |
| Wave start, spawning, victory, reserves, rewards | `startWave` (522), `addEnemy` (764), `spawnEnemy` (776), `clearWave` (1648), `relieve`, `win`. |
| Enemy artillery, counter-battery, gun health | `COUNTER` (50), `rollInHowitzers` (558), `lobCounter` (574), `updateCounter` (585), `counterLands` (601), `updateGun` (636), `gunTarget`, `wound`, `loseGuns`. |
| Balloon targeting, bounty, crash persistence | `onBalloon`, `damageBalloon`, `updateBalloon` (623), state `balloonWrecks`, `draw` (1894). |
| Bullets, shells, blasts, friendly firepower | `launch`, `damageEnemy` (876), `explode`, `updateProjectiles` (956), `updateSoldiers` (1023), `blastTargets`, `shellLands`. |
| Enemy rifle fire, light infantry, lane rules | `SKIRMISH` (1204), `openFire` (1241), `enemyShot`, `storm`, `wander`, `hunt`, `raid`, `updateEnemies` (1413). |
| Colonel vs final boss, summons, special attacks | `enemyKind`, `colonel`, `lead`, `bossSpecial` (1080), `specialLands` (1109), `SUMMONS`, `summon`, `gather`. Type `boss` is a wave-5/10/15 commander; `champion` is the wave-20 general. |
| Player special order, bombardment, grenades | `useSpecial`, `updateSupport` (1634), `throwBombs`, `flyGrenade`. |
| Scene composition, depth sorting, health bars | `draw` (1894), `drawUnit` (1835), `coverActors`, `drawEnemy` (2104), `drawChampionBar` (2141). Static scenery is cached; moving actors are sorted by ground Y. |

## Cross-module traces

- **Morhange:** find `id:"morhange"` in `scenarios.js`; configuration selects `camp.js`
  geometry and `jager14` / `french14` uniforms. Rules are in `game.js`; `maps.scenery`
  paints the static camp, while `game.draw` paints horses and balloon wrecks as actors.
- **Enemy boss attacks:** `bossAttacks` in `scenarios.js` supplies `commanderSpecial` /
  `champion.special` -> `bossSpecial` -> `state.counter` -> `updateCounter` ->
  `specialLands`. Barrages use `shellLands`; volleys use `enemyShot`; sweeps hit
  nearby defenders; rallies grant temporary `fury` movement/melee bonuses, never HP.
  Non-artillery windups cancel if the caster dies. Foch retains his three-lane barrage.
- **Soldier equipment:** scenario `defender` / hero `army`, `guardArmy`, `sidearm`,
  `guardSidearm` -> `staffWeapon` / `drawEnemy` -> `uniforms.drawSoldier`; `bandArmy`
  also gives Morhange's staff officers Pickelhauben. Deaths use
  `uniforms.carried` and `drawDropped`. Sabres/C96 artwork: `frenchSabre` (~950),
  `revolver` (~970), `c96` (~939) in `uniforms.js`. Miyako's commander uses
  `ezo_officer`; `head` fills the topknot skull before its hair is painted.
- **Morhange gun endurance / marksmen:** `updateGun` retains ammunition here, but
  other scenarios' guns still exhaust supply and retire. `spawnEnemy` gives Morhange
  snipers Chasseur light-infantry dress while retaining `updateSniper`.
- **Pause:** manual `togglePause` and `menu.open/close` map pause combine in `syncPause`;
  `frame` freezes simulation/rendering, with `update` also guarding paused calls.
- **Damage reports:** combat calls `stats.shot/dealt/taken/works/fort`; wave completion
  records summaries and exports via the war map/results buttons.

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
