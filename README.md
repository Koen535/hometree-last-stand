# Hometree — The Last Stand

Open `index.html` in a modern browser, or serve this directory with any static web server.

The page entry point is `index.html`. In `src/`, `game.js` holds the rules, `attacks.js` the wave plans, `uniforms.js` the 1870s uniforms, soldier poses and national flags, `artillery.js` the branch guns, `reactions.js` the hit reactions, blood, smoke and ground impacts, `audio.js` the sound playback, and `style.css` the layout.

Sounds are CC0 recordings, listed in [CREDITS.md](CREDITS.md). They are bundled into the generated `src/sound-bank.js`, so they also work when `index.html` is opened directly. To change them, edit and run `tools/build_sounds.py`. There is no music.

The Russian army flies the black-yellow-white flag that served as the Russian Empire's state flag in the 1870s.

Hover over or tap a tree branch, then choose an armament from its menu. Choosing another weapon for an occupied branch replaces it at full price. The armory button opens the full weapon details. Recruit riflemen into the upper, middle or lower lane (24 each); they form two ranks, the front one kneeling and the rear one firing over it. Or select a defense and click open ground to place it; press Escape to cancel placement. Begin a wave and point into the field to aim and fire. On a touchscreen, hold and move a finger on the battlefield to aim.

## Guns

The medieval bombard, Napoleonic 9-pounder and Krupp breech-loader fire slower shot that scatters around the aim point, less so with each newer piece. The 1914 field gun fires a fast, accurate shell. The Gatling and Maxim spray around the line of fire.

## Attacks

Each wave strikes chosen lanes (whole line, one flank, centre, pincer, or lane by lane) in surges, with flag bearers who heal and buglers who speed up those nearby. The preparation message says what is coming.

| Wave | Attack |
| --- | --- |
| 1 | Line advance along all three lanes |
| 2, 8, 14… | Cavalry charge |
| 3, 9, 15… | Banzai charge |
| 4, 10, 16… | Massed bayonet charge that breaks into a run |
| 5, 11, 17… | Grenadier column |
| 6, 12, 18… | Great infantry charge |
| 7, 13, 19… | Combined assault: infantry in front, cavalry on the flanks |

Test mode is enabled by default, with 10,000 gold and every weapon unlocked. Add `?test=0` to the URL for normal progression and 120 starting gold. Sound can be toggled in the top bar. The last cleared wave's battle record is saved in browser local storage.
