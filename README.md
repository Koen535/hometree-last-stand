# The Last Stand

**A browser-based historical strategy game**

<img src="assets/logo.png" alt="The Last Stand logo" width="240">

This is a single-player historical strategy / tower-defense style game. Players take command of small historical garrisons in famous last-stand battles and manage limited resources, fortifications, and period-inspired weapon systems against successive waves of attackers.

All scenarios are inspired by real historical events but are presented as playable game scenarios with abstracted rules, balance adjustments, and (in several cases) alternate-history framing for gameplay purposes. Nothing in the game is intended as a real-world simulation, tactical manual, or instructional material. Weapon systems, unit behaviors, and combat outcomes are simplified game mechanics designed for entertainment and historical interest.

Open `index.html` in a modern browser, or serve this directory with any static web server.

The game opens on a war map. Select a battle scenario and take command. The ⚑ button returns to the map (the current battle pauses).

## Scenarios

Each scenario features a unique defending force, opposing army, available equipment, and special order. Equipment sets are representative of the period for flavor and gameplay variety rather than exact historical orders of battle.

| Scenario | Defending force | Opposing force | Available equipment | Special order (Space) |
| --- | --- | --- | --- | --- |
| The Hometree | Forest riflemen | Five armies of the 1870s | Bombard to 1914 field gun | Rapid fire |
| The Alamo, 1836 | Texian volunteers | Mexican forces | Gonzales cannon, Tennessee long rifles, 18-pounder, loaded muskets | Bowie knives! |
| Sevastopol, 1855 | Russian garrison | French forces | Carronade, 36-pounder, mortar, Konstantinov rocket | Ship broadside |
| Little Round Top, 1863 | 20th Maine | Confederate forces | Napoleon, Parrott, coffee mill gun, 3-inch rifle | Bayonets! |
| Little Bighorn, 1876 | 7th Cavalry | Lakota and Cheyenne | Carbine section, Winchester scout, Sharps hunter, twin Colts, howitzer, Gatling | Garryowen charge |
| Gravelotte, 1870 | French forces | Prussian forces | La Hitte 4-pounder, canon-obusier, mitrailleuse, siege mortar | Volley fire |
| Pleven, 1877 | Ottoman forces | Russian forces | Krupp mountain gun, Gatling, Krupp 8 cm, mortar | Volley fire |
| Rorke's Drift, 1879 | British redcoats | Zulu impi | 7-pounder, 9-pounder RML, Gatling, Hale rocket | Volley fire |
| Khartoum, 1885 | Gordon's garrison | The Mahdi's Ansar | Krupp mountain gun, Nordenfelt, Gatling, steamer's gun | Gunboat bombardment |
| Saragarhi, 1897 | 36th Sikhs | Afridi and Orakzai | Martini-Henry section, Sikh marksman, mountain screw gun, Fort Lockhart's Maxim | Jo Bole So Nihal! |
| Baler, 1898 | Spanish Cazadores | Philippine revolutionaries | Mauser volley, officer's revolvers, old church cannon (high explosive), Maxim, belfry marksman | ¡Viva España! |
| Paardeberg, 1900 | Boer commandos | British forces | Mauser volley, marksman, Maxim, 1-pounder pom-pom | Commando volley |
| Peking, 1900 | International coalition | Boxers and Kansu braves | International Gun, 1-pounder, Colt M1895, Maxim | Volley fire |
| Port Arthur, 1904 | Russian forces | Japanese forces | Trench mortar, Maxim, M1900 field gun, naval gun | Fleet barrage |
| Mons, 1914 | British Expeditionary Force | German forces | Vickers, 18-pounder, 4.5-inch howitzer, 60-pounder | Mad minute |
| Liège, 1914 | Belgian fortress infantry | German forces and Big Bertha | 5.7 cm fortress guns, dog-drawn Maxims, 21 cm cupola howitzers | Fortress salvo |
| Tsingtao, 1914 | German forces | Japanese forces | 8.8 cm naval gun, MG 08, FK 96, 15 cm howitzer | Coastal battery |
| Tannenberg, 1914 | German forces | Russian and Cossack forces | FK 96, MG 08, 10.5 cm howitzer, 10 cm K 04 | Artillery by rail |
| El Herri, 1914 | French-led colonial column | Zaian Confederation | Lebel volley, 65 mm mountain gun, Hotchkiss, French 75 | Hold the square |
| Morhange, 1914 | Bavarian Jäger | French Second Army | FK 96, MG 08, 10.5 cm howitzer, 15 cm sFH 02 | Heavy howitzer barrage |
| Miyako Bay, 1869 | Imperial Japanese aboard the Kōtetsu | The Republic of Ezo | Gatling, Armstrong 12-pounder, Armstrong 300-pounder | Fire by ranks! |

### Scenario notes

Several scenarios use alternate-history framing for gameplay length and challenge (for example Miyako Bay, El Herri, Paardeberg, and Morhange). These are presented as extended “what-if” last stands rather than strict historical recreations.

### Liège: a layered fortress defense

Liège is modelled on Fort de Loncin, one of the Brialmont forts ringing the city, which German 42 cm howitzers shattered in August 1914. The defense is built in layers:

1. **Fort core:** three armored cupola howitzers lob slow 21 cm shells wherever you aim. Their individual health bars are separate from the main fortress's HUD health. The cupolas and fortress cannot be repaired or healed. Lose all three cupolas or the main fortress and the battle is lost. Once all defending personnel have fallen, the enemy can attack the rear fortress; its concrete reduces ordinary ranged damage by 80%, but not melee damage.
2. **Rampart:** up to 8 riflemen per lane (firing with extra range from the height) and three 5.7 cm high-explosive fortress guns set into the parapet. Defenders and guns within the fort receive 80% protection from rifle and artillery fire, including snipers. The hero, bodyguard and band stand on the concrete apron between the cupolas and the rampart; exposed troops and melee are not protected by the fort.
3. **Field line:** up to 8 riflemen per lane, the usual buyable breastworks and obstacles, and two Maxim nests between the companies. Attackers recover their normal movement speed once they have crossed this line.

Instead of German commanders, **Big Bertha** arrives with the first surge on waves 5, 10 and 15, rolls into field-rifle range, brings infantry escorts every nine seconds, and shells one cupola at a time over both lines until destroyed. Her shield halves bullet damage. Her shells bypass the main building and damage the targeted cupola directly. In the final wave, General Ludendorff calls 2–3 infantry every second (4–5 when wounded) while advancing and fighting in melee, instead of calling an artillery barrage.

Historical references for context:
- [Battle of Miyako Bay](https://en.wikipedia.org/wiki/Battle_of_Miyako_Bay)
- [El Herri](https://en.wikipedia.org/wiki/Battle_of_El_Herri)
- [Paardeberg](https://www.britishbattles.com/great-boer-war/battle-of-paardeberg/)
- [Morhange](https://en.wikipedia.org/wiki/Battle_of_Morhange)

Unique defending heroes (game characters with scenario-specific bonuses) include figures such as Joshua Chamberlain, John Chard, Ishar Singh, and others. Bonuses are pure game mechanics.

## Game systems

- **Fortifications**: Each company can upgrade works in five stages: two breastworks, then three obstacle rows. Purchased defenses must flow seamlessly into one another across all three lanes, so matching upgrades form one attractive, unified defensive system rather than disconnected company sections. In every scenario, the first obstacle row stands several paces in front of the first-level defense and follows its shape, including curves around gun emplacements. The second and third rows stand progressively farther forward and follow the same contour. Level one blocks 30% of incoming fire damage and level two blocks 50%; neither protects against blades. Obstacles slow attackers but cannot be removed by sappers. Breastworks are rebuilt between waves.
- **Equipment**: Gun positions can be filled with period-inspired pieces (field guns, machine guns, mortars, etc.). Replacing a piece costs the full price of the new one. Some scenarios start with certain guns already placed.
- **Riflemen and support**: Recruit riflemen per lane (up to company strength). A band (officer, flag, musician) provides buffs. A unique hero and optional bodyguards can be deployed once per battle.
- **No free reinforcements**: Every battle starts with two riflemen per company. After that, every soldier and gun crew must be bought; nothing arrives free between waves.
- **Healing**: Surviving personnel, artillery and the fort retain their HP between waves. Neither a charge nor clearing a wave heals or repairs them. Only a living, deployed band's anthem restores HP, during combat or preparation; other songs and a silent or absent band do not heal. The anthem does not revive destroyed units.
- **Waves**: Campaigns consist of 20 waves of increasing strength. Special waves may include weather effects, light infantry skirmishers, sappers, officers, snipers, or enemy support weapons. Clear a wave to earn gold and prepare for the next.
- **Enemy behaviors**: Attackers follow scripted wave plans. Some units fire on the move, some halt to shoot, some close for melee. Enemy support weapons unlimber at range and can be countered by the player’s artillery and machine guns. Commanders and final bosses use powerful melee attacks, signature abilities with visual warnings, or reinforcements.
- **Skirmishers**: Light-infantry waves in every scenario have 40% damage protection. They shoot only at infantry in their own lane and charge only after that lane is cleared. Miyako's Shōgitai also have 40% damage protection, reduced from 55% after reviewing a wave-ten collapse. They remain tougher than ordinary infantry without overwhelming the line. Snipers keep their separate long-range behavior and armor.
- **Sappers**: They join the assault rather than dismantling obstacles, and throw up to three grenades. Grenades now deal three times their original personnel and breastwork damage.
- **Morhange commanders**: The colonel carries a scaled-up version of the same thin, straight infantry/cavalry sword and a revolver, fires once, then closes for lethal sword attacks. Officers and cuirassiers drop their own regular swords, never the former oversized curved design. Foch takes post behind the obstacle rows at x=1000 and rides up and down across all three lanes. Every second he sends 2-3 men charging forward from behind him (one more when wounded); they are armored (40% protection), and every other group includes a standard bearer, bugler or officer. These brigade men pay a quarter bounty. Every third rifleman keeps his sights on Foch while he is in range, unless an enemy is at bayonet distance. Foch stops only when killed; his HP and armor are unchanged.
- **Leader deaths**: Commanders and final bosses clutch their chest before collapsing. Mounted leaders fall out of the saddle while their horse rears and falls separately. These dramatic animations pause with the game and do not delay the kill, bounty or damage statistics.
- **Miyako commanders**: Both Captain Kōga Gengo and Hijikata Toshizō can kill up to two nearby soldiers with one sword swing, throwing their bodies into the air. They summon soldiers instead of using their former boarding/sword-sweep specials. Their HP and sword damage are unchanged. Leaders in every scenario retain their own armor and equipment instead of inheriting light-infantry or Shōgitai traits from their wave; Kōga no longer receives accidental 55% protection during sword rushes.
- **Special orders**: Each scenario has one special ability activated with Space (or the on-screen button), with a 20-second combat cooldown. Reports record uses and damage, including damage dealt by rapid-fire-assisted riflemen and bodyguards.
- **Persistence**: Best waves and victories are stored in browser local storage. Battle reports can be exported as JSON for balance review.
- **Victory**: In every scenario, surviving defenders cheer and the anthem plays for five seconds before the results screen appears. Victory and defeat screens fade in. A hired band plays along. Pausing freezes the celebration timer; continuing the endless campaign restores the previous band tune.

All combat is resolved by simplified game rules (range checks, damage modifiers, cover, cooldowns, etc.). Outcomes are deterministic given the same inputs and are balanced per scenario in `scenarios.js`.

## Playing

- **Guns**: Hover or tap a gun position and select from its menu.
- **Recruiting**: Use the `+` controls (or number keys) to add riflemen, band members, the hero, or bodyguards. Units march out from the fort to their positions.
- **Aiming and firing**: Point or touch into the field. On touchscreens the marker is offset so it stays visible.
- **Special order**: Space (or the round button on phones).
- **Pause**: The pause button, P, or Escape freezes combat, projectiles, weather and countdowns without covering the battlefield with a menu. The same button changes to Play and resumes the game.
- **Mobile**: Hold the device sideways. Add to Home Screen on iOS for a cleaner experience. Sound starts on first interaction.

The battlefield fills the screen. Gold, fort health, wave number, and controls appear along the top. Extra sky on taller screens uses the battlefield's same sunset, haze, night and rain lighting.

## Battle reports

The game records statistics for balance work. “Save stats” on the end screen downloads the current battle as JSON. “Battle reports” on the war map downloads the last 20 battles kept in local storage. Reports include damage shares, gold efficiency, wave progress, and enemy fire sources.

- `summary.enemyClasses`: each attacking class's damage dealt to defending personnel/artillery (`damage`), kills, damage received (`damageTaken`), hits received and deaths. Breastwork (`worksDamage`) and fort (`fortDamage`) damage remain separate. Classes include infantry, light infantry, Shōgitai, snipers, sappers, cavalry, officers, commanders, final bosses, field artillery, machine guns and howitzers; the observation balloon is also a damage target.
- `summary.defenderRoles`: separate damage, hits and kills for the hero, bodyguard and regular riflemen. Riflemen's rifle and bayonet damage are combined; the older weapon/source totals remain in `summary.units`.
- Each defender role and weapon/source has `targets`, breaking actual damage, hits and kills down by enemy class. `sourceSharePct` says what percentage of that source's damage went into the class; `classSharePct` says what percentage of the class's received damage came from that source. Class-level shares compare received damage with all player damage, and dealt damage with all enemy damage to defending units. Works and fort shares use their own totals rather than mixing unlike HP scales.
- `summary.specialAttacks`: uses, damage, hits, kills, damage per use and target-class shares. `directDamage` covers charges and barrages; `assistedDamage` is the full damage of shots fired under rapid fire, not a claim about the extra damage the buff caused. Assisted hits remain in their normal rifleman/bodyguard totals too; never add them to `damageTotal` a second time.
- Keep raw damage in `detail` as the source of truth for future balancing; summary percentages are convenient comparisons, not replacements. A high share alone does not prove an attack is overpowered: consider enemy composition, armor, special uses and damage per use.
- Each entry in `summary.waves` includes class/role/special breakdowns and `damageBySource`; `detail` keeps their raw counters and target matrices. Damage measures HP actually removed, not excess overkill. `balance` records grenade damage, assault armor, defense protection, special cooldown and healing settings. `balance.finalBoss` also records the boss's HP, armor, command-post position, brigade interval, size and armor.

Reports are saved after each wave and include the new fields in both JSON exports. Older reports remain available, but their missing class attribution cannot be reconstructed retrospectively. Storage failures are logged to the browser console.

## Code

See [CODE_INDEX.md](CODE_INDEX.md) for a module map and gameplay flow notes.

To validate combat, serve the repository, open the game and run `await eval(await (await fetch("tools/check-combat.js")).text())` in the browser console. Checks run in an isolated frame without changing the visible battle or its saved reports.

Main files:
- `index.html` — entry point
- `src/game.js` — core rules
- `src/scenarios.js` — battles and equipment
- `src/maps.js`, `src/walls.js` — terrain and fort visuals
- `src/menu.js` — war map
- `src/attacks.js` — wave planning
- `src/artillery.js`, `src/uniforms.js`, `src/reactions.js` — equipment, appearance, and effects
- `src/audio.js` and generated sound banks — playback
- `src/stats.js` — battle reports
- `src/style.css` — layout

Sound effects are openly licensed (mostly CC0); music is public domain. Credits are in [CREDITS.md](CREDITS.md). Rebuild scripts live under `tools/`.

Local dependencies, caches, and secrets are excluded by `.gitignore`.

## Notes

This project is a game design exercise exploring historical last stands through interactive scenarios. It uses stylized visuals, abstracted mechanics, and period-inspired assets for entertainment. It is not a military simulation or historical documentary.

Victories and high scores are saved only in the browser. No external accounts or data collection are required.
