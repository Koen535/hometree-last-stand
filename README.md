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

Peking's scenery evokes the international legations and the damaged Tartar City Wall. The wall's breach and the battlefield arrangement are artistic interpretations rather than a precise map. The [U.S. Navy's contemporary reports](https://www.history.navy.mil/research/library/online-reading-room/title-list-alphabetically/b/boxer-rebellion-usnavy-1900-1901/selected-documents-boxer-rebellion/siege-peking-may-august-1900/peking-reports-from-the-u-s-consulate.html) describe the legation defenses and fighting along the wall.

### Rorke's Drift: the burning hospital

The mission station has a hospital, storehouse and one continuous raised mealie-bag barricade. Each company can recruit eight riflemen in two ranks on the wall and eight in one exposed rank in front. The usual six starting riflemen are split between the two layers. Use the **WALL** and **FRONT** markers (or keys 4–6 and 1–3) to recruit separately. The wall starts at level one and protects its occupants from 30% of ranged damage; upgrading its sections increases protection or adds continuous obstacle rows ahead of the front rank. The exposed front rank receives no breastwork protection.

One forward emplacement accepts a Gatling gun; three positions in the rear courtyard accept artillery and rockets. All four guns are destructible. These weapons are optional, hypothetical additions rather than historical equipment at the battle.

During a wave, **Evacuate** sends two available riflemen away from their posts to carry the six patients, one at a time, from hospital to storehouse. Each delivery earns 60 gold. They cannot fire or benefit from breastwork shelter while rescuing, and remain vulnerable to enemy attacks. Recall them at any time; they deliver a patient already being carried before returning. A patient carried by a party that takes a casualty is lost. Evacuation continues between waves, but a new party can only be sent during battle.

Zulu torchbearers warn before throwing a torch at the hospital; stop them before the throw, or spend 120 gold to extinguish a fire after it lands. While it burns, one patient still inside is lost every 18 seconds. Later torches can restart the fire. White-shield veterans are tougher than ordinary warriors. Saving patients is a bonus objective: losing them does not itself end the battle, and the final results and battle report record the outcome.

The mission station, barricades and hospital fire draw on the [National Army Museum's account](https://www.nam.ac.uk/explore/defence-rorkes-drift?page=1). The repeated waves, evacuation rewards, torchbearer mechanics and available artillery are fictional gameplay choices, not a reconstruction of the battle.

### Liège: a layered fortress defense

Liège is modelled on Fort de Loncin, one of the Brialmont forts ringing the city, which German 42 cm howitzers shattered in August 1914. The defense is built in layers:

1. **Fort core:** three armored cupola howitzers lob slow 21 cm shells wherever you aim. Their individual health bars are separate from the main fortress's HUD health. The cupolas and fortress cannot be repaired or healed. Lose all three cupolas or the main fortress and the battle is lost. Once all defending personnel have fallen, the enemy advances more slowly to attack the rear fortress; its concrete reduces ordinary ranged damage by 50%, but not melee damage.
2. **Rampart:** up to 8 riflemen per lane (firing with extra range from the height) and three buyable, indestructible 5.7 cm high-explosive fortress guns set into the parapet. Personnel within the fort receive 50% protection from rifle and artillery fire, including snipers. The hero, bodyguard and band stand on the concrete apron between the cupolas and the rampart; exposed troops and melee are not protected by the fort.
3. **Field line:** up to 8 riflemen per lane, the usual buyable breastworks and obstacles, and two destructible Maxim nests between the companies. Both Maxims are in place free at the start. Attackers recover their normal movement speed once they have crossed this line while defenders remain.

Instead of German commanders, **Big Bertha** arrives with the first surge on waves 5, 10 and 15, remains beyond field-rifle range, brings infantry escorts every nine seconds, and shells one cupola at a time over both lines until destroyed. Her health bar appears while she is active. Aim the cupolas or fortress salvo at her. Her shield halves bullet damage; each shell bypasses the main building and deals 240 damage directly to the targeted cupola. German field guns fire high-explosive shells, and their machine guns stay and fight until destroyed. In the final wave, General Ludendorff calls a brigade of 12–16 infantry every second (14–18 when wounded) around him while advancing and fighting in melee, instead of calling an artillery barrage. Every fourth brigade includes a standard bearer, bugler or officer, and brigade troops pay a quarter bounty. He has 2,000 HP, so concentrated fire can stop his rapidly growing attack.

### Miyako Bay: the ironclad's deck

Each of the three companies holds up to 10 riflemen, spread in two ranks across their available deck frontage. The two forward positions accept only Gatling guns; the three raised stern positions accept only Armstrong artillery. The breech-loading 12-pounder fires powerful canister against groups, while the 300-pounder fires explosive shells. Both Armstrongs show their breeches opening and closing while reloading.

Ezo sends one boarding commander on wave 5, two on wave 10 and three on wave 15; Hijikata attacks with two commanders on wave 20. The final assault has 20% fewer planned boarders, a 12% armored chance where applicable, and three extra seconds between surges, giving the garrison more time to engage the leaders. From wave 7, a small number of Ezo marksmen fire from the raised foredeck: aim your deck guns at them. Their numbers rise on waves 12 and 17, and their ammunition is limited.

Historical references for context:
- [Battle of Miyako Bay](https://en.wikipedia.org/wiki/Battle_of_Miyako_Bay)
- [El Herri](https://en.wikipedia.org/wiki/Battle_of_El_Herri)
- [Paardeberg](https://www.britishbattles.com/great-boer-war/battle-of-paardeberg/)
- [Morhange](https://en.wikipedia.org/wiki/Battle_of_Morhange)

Unique defending heroes (game characters with scenario-specific bonuses) include figures such as Joshua Chamberlain, John Chard, Ishar Singh, and others. Bonuses are pure game mechanics.

## Scenario creation blueprint

Use this blueprint whenever a new scenario is requested. The goal is an exciting, fair battle with its own identity, not the same waves with different colors. Research the event first, make deliberate gameplay choices, and validate them against actual play and battle reports. Historical inspiration matters, but fun and readable game mechanics take priority over strict simulation. Clearly label invented or alternate-history elements; do not present them as historical fact.

### 1. Start with a scenario brief

Before implementing, fill in these decisions:

| Decision | Define for this scenario |
| --- | --- |
| Historical inspiration | Event, place, date, participants and outcome; reliable sources for the setting, uniforms, weapons and notable figures. Note uncertainties and deliberate fictional changes. |
| Player fantasy | What is being defended, why it matters, and the one-sentence hook that makes this battle different from existing scenarios. |
| Battlefield | Landmarks, terrain, defensive lines, three-lane layout, obstacles, gun positions, scenery, and any distinctive objective or lose condition. |
| Defenders | Starting forces, recruit limits, historically inspired soldiers and equipment, hero and bodyguard, support band, guns, unlocks and special order. |
| Attackers | Period-appropriate armies and a varied wave deck; infantry roles, cavalry or other special units, support weapons, commanders and their counterplay. |
| Key encounters | Commander waves and final boss: arrival timing and position, attacks or reinforcements, targets, damage, cadence, range, vulnerability, and death behavior. |
| Progression and economy | Early, middle and final-wave pressures; starting funds, prices, rewards and useful late-game choices. List any intentional exceptions to shared rules. |
| Balance plan | Expected threats and player responses at milestone waves; how long major threats can act, how they can be stopped, and which report measurements will be reviewed. |

Use the brief to pick a coherent combination of distinctive mechanics. For example, Morhange's heights and commanding general, Miyako's ship and boarders, and Liège's layered fortress and vulnerable cupolas play differently. A new scenario does not need all of these features or an invented gimmick for every wave.

### 2. Make the battle distinctive and readable

- **Place and atmosphere:** Give the battlefield recognizable period-specific terrain, landmarks, defenses and background details. Keep important combatants, projectiles and targets legible; vegetation and decoration must not obscure play. Animate suitable details such as crews, grazing horses, rotating artillery wheels or battlefield wrecks. Keep actors grounded and depth-sorted correctly, including on phones and stretched screens; extended sky must match the battlefield lighting.
- **Historical character:** Choose people who fit the event or explain an alternate-history choice. Distinguish armies, ranks and unit classes through appropriate uniforms, headgear, colors, weapons and music. Use visual references where available. Held, attacking, dropped and death-animation equipment must all depict the correct weapon; check silhouettes and proportions rather than relying on labels.
- **Defense as a whole:** Make matching defenses flow seamlessly across all three lanes. Place the first obstacle in front of, and following, the first defense's shape; place later rows farther forward along the same contour, bending around emplacements rather than through them. If a scenario has multiple lines, show where each stands, what protects it, and how attackers move between them.
- **Meaningful variety:** Mix appropriate attack formations and enemy roles, not just larger numbers. Give infantry, skirmishers, cavalry, sappers, officers, marksmen and support weapons distinct behavior where appropriate. Skirmishers fire only at infantry in their own lane until that lane is cleared; they should have a realistic opportunity to approach or fire. Sappers join the attack and throw grenades rather than remove obstacles. Avoid giving leaders armor or equipment accidentally inherited from their surrounding formation.
- **Memorable threats:** Make heroes and enemy leaders feel powerful through distinctive actions, damage, timing, movement and presentation rather than simply inflating HP. A leader may fight, command reinforcements or use a fitting special attack; choose what suits the event instead of adding the same artillery barrage everywhere. Telegraph dangerous attacks and give the player a meaningful response. Spawn supporting troops where they can participate, not where they are immediately erased. Command-post leaders and siege weapons must be reachable by the intended defenders, and their attack cadence and target selection must actually work in a live battle. Give leaders dramatic, equipment-correct deaths.
- **Consequential support weapons:** Make artillery and other special enemies visibly threatening without being unavoidable. Specify their arrival, movement, range, target, damage, reload, duration and counterplay. Persistent batteries, concentrated fire or destructible objectives can create interesting scenario-specific rules, but do not silently impose one scenario's rules on every other battle.

### 3. Preserve shared rules unless an exception is requested

- Start with two riflemen in each of the three companies; subsequent soldiers and gun crews must be recruited, not granted free between waves. Set sensible scenario-specific company limits and gun positions.
- Surviving defenders, guns and the fort retain damage between waves. Only a living, deployed band playing the anthem heals eligible living units and the fort; it does not revive destroyed units. Purchased breastworks are rebuilt between waves. Explicitly document any separate objective that cannot be repaired, as at Liège.
- Keep the existing defense protections and obstacle behavior described below, unless a clearly communicated scenario mechanic changes them. Sapper grenades use the shared triple-base damage; do not accidentally weaken or multiply them again.
- The defender's special order normally has a 20-second combat cooldown. Make it useful within the wave pacing, visually understandable and measurable in reports, but not a substitute for the rest of the defense.
- Preserve the unobtrusive pause/play control on desktop and phone. On victory, surviving defenders cheer and the anthem plays for five seconds before the results fade in; defeat also fades in. Keep these shared behaviors working for new objectives and scenarios.

### 4. Build and balance with evidence

1. Add the scenario definition, hero, commander/final-boss settings, attack deck, equipment, unlocks, enemy battery and difficulty entries as applicable in [scenarios.js](src/scenarios.js). Reuse existing mechanics and artwork where they fit; extend [attacks.js](src/attacks.js), [game.js](src/game.js), or scenario-specific modules only when the design requires it.
2. Connect the map and terrain in [maps.js](src/maps.js) and related layout modules; adapt [uniforms.js](src/uniforms.js), [artillery.js](src/artillery.js), [reactions.js](src/reactions.js), audio and the war-map presentation as needed. Ensure the scenario can be selected, started, played, won and lost; document its historical sources and deliberate deviations. Update [CODE_INDEX.md](CODE_INDEX.md) for new ownership or flows.
3. Before tuning, write down the intended budgets and interactions: recruitment and upgrade costs versus rewards; defender and attacker HP, armor and damage; weapon ranges, reloads and targeting; wave sizes and timing; boss spawn and reinforcement cadence; objective health and time under fire. Check effective damage after protection and actual travel time, not just nominal numbers. Keep late-game money useful through meaningful choices without forcing the player to buy everything.
4. Play through or simulate representative early, middle, commander and final waves, including waves 5, 10, 15 and 20 when applicable. Check that a competent player can win without free reinforcements, that early waves are not a brick wall, that later waves are not effortless, and that enemies and objectives have time to influence the fight. Try more than one loadout and repeat runs: randomness and player skill affect the result. An automated victory alone does not prove a scenario is balanced.
5. Export a battle report and compare wave duration, losses, remaining objective health, recruitment, spending and surplus with the intended plan. Review damage dealt **and received** by enemy class; damage dealt by the hero, bodyguard and riflemen; and commander, boss and special-order damage. Keep raw source/target data as well as proportional shares; interpret shares alongside unit counts, armor and opportunities to attack. Use the evidence to adjust specific causes, then retest rather than blanket-buffing HP or damage.
6. Add focused regression checks for new rules and edge cases, run the combat checks described below, and inspect the scene and key animations on desktop and phone. Verify actual targeting, damage, movement, spawn timing, pause, win/loss and reports—not merely configuration values. Update the scenario table and player-facing rules when behavior changes.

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
- **Miyako commanders**: Both Captain Kōga Gengo and Hijikata Toshizō can kill up to two nearby soldiers with one sword swing, throwing their bodies into the air, but wait 2.2 seconds between swings. They summon soldiers instead of using their former boarding/sword-sweep specials. Their HP and sword damage are unchanged. Leaders in every scenario retain their own armor and equipment instead of inheriting light-infantry or Shōgitai traits from their wave; Kōga no longer receives accidental 55% protection during sword rushes.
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
