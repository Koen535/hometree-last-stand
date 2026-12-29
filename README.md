# Hometree — The Last Stand

Open `index.html` in a modern browser, or serve this directory with any static web server.

The game opens on a war map. Pick a battle, choose Field test or Campaign, and take command. The War map button returns to it (the battle pauses).

## Battles

| Battle | You defend with | Against | Arsenal | Special order (Space) |
| --- | --- | --- | --- | --- |
| The Hometree | Forest riflemen | Five armies of the 1870s | Bombard to 1914 field gun | Rapid fire |
| Rorke's Drift, 1879 | British redcoats | Zulu impi | 7-pounder, 9-pounder RML, Gatling, Hale rocket | Volley fire |
| Gravelotte, 1870 | French | Prussians | La Hitte 4-pounder, canon-obusier, mitrailleuse, siege mortar | Volley fire |
| Pleven, 1877 | Ottomans | Russians | Krupp mountain gun, Gatling, Krupp 8 cm, mortar | Volley fire |
| Port Arthur, 1904 | Russians | Japanese | Trench mortar, Maxim, Putilov field gun, naval gun | Fleet barrage |
| Tsingtao, 1914 | Germans | Japanese | 8.8 cm naval gun, MG 08, FK 96, 15 cm howitzer | Coastal battery |

Weapon sets are representative of each war rather than an exact order of battle; the real garrison at Rorke's Drift had no artillery.

Waves are endless. Each battle has its own attack styles, a commander leads every fifth wave, and from wave 3 a wave may bring night, fog, rain, enemy shelling, marksmen, a forced march or veteran troops. The best wave held in each battle is saved in browser local storage.

## Code

The page entry point is `index.html`. In `src/`, `game.js` holds the rules, `scenarios.js` the battles and their weapons, `maps.js` the landscapes and forts, `menu.js` the war map, `attacks.js` the wave plans, `uniforms.js` the uniforms, soldier poses and flags, `artillery.js` the guns, `reactions.js` the hit reactions, blood, smoke and ground impacts, `audio.js` the sound playback, and `style.css` the layout.

Sounds are CC0 recordings, listed in [CREDITS.md](CREDITS.md). They are bundled into the generated `src/sound-bank.js`, so they also work when `index.html` is opened directly. To change them, edit and run `tools/build_sounds.py`. There is no music.

## Playing

Hover over or tap a gun position (a branch, bastion or embrasure), then choose an armament from its menu. Choosing another weapon for an occupied position replaces it at full price. The armory button opens the full weapon details. Recruit riflemen into the upper, middle or lower lane (24 each); they form two ranks, the front one kneeling and the rear one firing over it. Or select a defense and click open ground to place it; press Escape to cancel placement. Begin a wave and point into the field to aim and fire. On a touchscreen, hold and move a finger on the battlefield to aim.

Field test is the default, with 10,000 gold and every weapon unlocked. Campaign (or `?test=0` in the URL) starts with 120 gold and unlocks one weapon per wave. Sound can be toggled in the top bar.
