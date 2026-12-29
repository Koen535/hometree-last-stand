// Everything that makes one battle different from another: armies, weapons, map and attack styles.
window.HometreeScenarios = (() => {
  "use strict";

  // mechanic: round, canister, bullets, volley, shrapnel, shell (bursts where aimed), mortar (lobbed), rocket.
  // art picks the drawing in artillery.js, sound is [sample, playback rate], smoke is the size of the powder cloud.
  const arm = (mechanic, art, price, reload, damage, speed, extra) => ({mechanic, art, price, reload, damage, speed, ...extra});
  const gatling = sub => arm("bullets", "gatling", 120, .18, 5, 900, {name:"Gatling gun", sub, spread:.024, sound:["machinegun"], smoke:.3, icon:"▥"});

  // The Hometree stands outside history and keeps the whole arsenal.
  const hometreeArms = [
    arm("round", "bombard", 40, 4, 60, 390, {name:"Medieval bombard", sub:"C. 1450 · STONE SHOT", scatter:110, sound:["bombard"], smoke:1.8, icon:"◒", detail:"60 damage · very inaccurate"}),
    arm("canister", "cannon", 90, 3.2, 58, 800, {name:"Napoleonic 9-pounder", sub:"C. 1805 · CANISTER", scatter:70, pellets:11, sound:["canister"], smoke:1.5, icon:"◓"}),
    {...gatling("1862 · HAND-CRANKED"), price:110},
    arm("shrapnel", "krupp", 160, 2.4, 32, 950, {name:"Krupp breech-loader", sub:"1873 · SHRAPNEL SHELL", scatter:42, sound:["breech"], smoke:.9, icon:"◉"}),
    arm("bullets", "maxim", 200, .085, 5, 1700, {name:"Maxim gun", sub:"1884 · RAPID REPEATER", spread:.011, sound:["machinegun",1.14], smoke:.12, icon:"▤"}),
    arm("shell", "fieldgun", 260, 1.8, 55, 2400, {name:"1914 field gun", sub:"QUICK-FIRING, SHIELDED", scatter:11, splash:56, sound:["fieldgun"], smoke:.55, icon:"◔"})
  ];

  // Ten gun platforms stepped up the face of a fortification.
  const fortSpots = [[370,530],[350,440],[230,530],[305,355],[250,440],[240,270],[130,440],[195,355],[110,270],[80,355]];

  const list = [
    {
      id:"hometree", title:"The Hometree", place:"The Old Woods", year:"Out of time", lon:null,
      blurb:"The original last stand. Five armies of the 1870s take turns marching on one old tree, and every gun from the medieval bombard to the 1914 field gun answers them.",
      hold:"The Hometree", fallen:"The Hometree has fallen, but your courage will take root again.", spot:"BRANCH", troops:"Riflemen",
      theme:"forest", defender:"forest", enemy:null, cavalry:true, arms:hometreeArms,
      spots:[[340,530],[430,480],[305,460],[382,410],[275,385],[455,350],[342,335],[435,270],[295,260],[365,205]],
      special:{name:"Rapid fire", kind:"rapid"}
    },
    {
      id:"rorke", title:"Rorke's Drift", place:"Natal, South Africa", year:"January 1879", lon:30.5, lat:-28.4, label:[0, 0],
      blurb:"A mission station walled with mealie bags and biscuit boxes. Redcoats and their Martini-Henrys face the Zulu impi: shields, stabbing spears and the horns of the buffalo.",
      hold:"The mission station", fallen:"The barricades are overrun and the storehouse burns.", spot:"BASTION", troops:"Redcoats",
      theme:"natal", defender:"colonial", enemy:"zulu", cavalry:false, spots:fortSpots,
      deck:["impi", "horns", "line", "great", "grenadier", "banzai"],
      names:{impi:"Impi rush", horns:"Horns of the buffalo", line:"Chest of the buffalo", great:"Great war charge", grenadier:"Veteran regiments", banzai:"Young regiments' dash"},
      boss:"Induna commander", modifiers:["night", "marksmen", "veterans", "march"],
      arms:[
        arm("shell", "mountain", 60, 3, 45, 800, {name:"7-pounder mountain gun", sub:"1873 · COMMON SHELL", scatter:60, splash:46, sound:["breech",1.15], smoke:1, icon:"◒"}),
        arm("canister", "cannon", 100, 3, 55, 850, {name:"9-pounder RML", sub:"1871 · CASE SHOT", scatter:55, pellets:12, sound:["canister"], smoke:1.4, icon:"◓", paint:{barrel:"#4a4e52", light:"#8d949a", band:"#2e3135"}}),
        {...gatling("1862 · HAND-CRANKED"), price:120},
        arm("rocket", "rocket", 190, 2.8, 75, 720, {name:"Hale war rocket", sub:"24-POUNDER · UNRULY", scatter:90, splash:74, sound:["breech",.7], smoke:1.3, icon:"➶"})
      ],
      special:{name:"Volley fire", kind:"rapid"}
    },
    {
      id:"gravelotte", title:"Gravelotte", place:"Lorraine, France", year:"August 1870", lon:6, lat:49.1, label:[-4, -4],
      blurb:"Hold the walled farms and shelter trenches above the ravine. The French Chassepot and the mitrailleuse against dense Prussian columns and charging uhlans.",
      hold:"The farm of Saint-Hubert", fallen:"The Prussians are through the farm walls.", spot:"EMBRASURE", troops:"Infantrymen",
      theme:"lorraine", defender:"french", enemy:"prussian", cavalry:true, spots:fortSpots,
      deck:["line", "grenadier", "cavalry", "bayonet", "combined"],
      names:{line:"Skirmish line", grenadier:"Guard columns", cavalry:"Uhlan charge", bayonet:"Prussian bayonet charge", combined:"Combined assault", great:"Massed infantry charge"},
      boss:"Prussian colonel", modifiers:["night", "fog", "bombardment", "march", "veterans"],
      arms:[
        arm("shell", "cannon", 60, 2.8, 45, 820, {name:"4-pounder La Hitte", sub:"1858 · RIFLED MUZZLE-LOADER", scatter:55, splash:44, sound:["canister",1.2], smoke:1.3, icon:"◒", paint:{barrel:"#9a7a45", light:"#d6b878", band:"#6f5630"}}),
        arm("canister", "cannon", 100, 3.2, 58, 800, {name:"12-pounder canon-obusier", sub:"1853 · CANISTER", scatter:70, pellets:12, sound:["canister"], smoke:1.6, icon:"◓"}),
        arm("volley", "mitrailleuse", 160, 2.4, 11, 1300, {name:"Reffye mitrailleuse", sub:"1866 · 25-BARREL VOLLEY", spread:.05, pellets:25, sound:["canister",1.4], smoke:.8, icon:"▦"}),
        arm("mortar", "mortar", 230, 4.2, 110, 0, {name:"22 cm siege mortar", sub:"HIGH-ANGLE BOMB", scatter:55, splash:92, sound:["bombard",1.1], smoke:1.7, icon:"◕"})
      ],
      special:{name:"Volley fire", kind:"rapid"}
    },
    {
      id:"pleven", title:"Pleven", place:"Bulgaria", year:"September 1877", lon:24.6, lat:43.4, label:[4, 3],
      blurb:"Osman Pasha's earthen redoubts stopped an empire for five months. Man the gabions with Peabody-Martini rifles and Krupp steel while the Russian columns come on shouting.",
      hold:"The great redoubt", fallen:"The redoubt is stormed and the road to the town lies open.", spot:"EMBRASURE", troops:"Nizam riflemen",
      theme:"balkan", defender:"ottoman", enemy:"russian77", cavalry:true, spots:fortSpots,
      deck:["line", "grenadier", "bayonet", "cavalry", "great"],
      names:{line:"Skirmish line", grenadier:"Massed columns", bayonet:"Hurrah charge", cavalry:"Cossack charge", great:"Grand assault", combined:"Assault with Cossacks"},
      boss:"Russian general", modifiers:["night", "fog", "rain", "bombardment", "veterans"],
      arms:[
        arm("shell", "mountain", 60, 2.8, 45, 850, {name:"Krupp mountain gun", sub:"1873 · LIGHT STEEL", scatter:50, splash:44, sound:["breech",1.15], smoke:.9, icon:"◒"}),
        {...gatling("IMPORTED · HAND-CRANKED"), price:110},
        arm("shrapnel", "krupp", 160, 2.4, 34, 950, {name:"Krupp 8 cm steel gun", sub:"1873 · SHRAPNEL", scatter:40, sound:["breech"], smoke:.9, icon:"◉"}),
        arm("mortar", "mortar", 220, 4, 100, 0, {name:"Redoubt mortar", sub:"HIGH-ANGLE BOMB", scatter:55, splash:88, sound:["bombard",1.15], smoke:1.6, icon:"◕"})
      ],
      special:{name:"Volley fire", kind:"rapid"}
    },
    {
      id:"portarthur", title:"Port Arthur", place:"Liaodong, China", year:"1904", lon:121.3, lat:38.8, label:[-9, -9],
      blurb:"Concrete forts ring the Russian harbour. The Imperial Japanese Army comes wave upon wave with the banzai cry. Trench mortars, machine guns and a fleet at your back.",
      hold:"Fort Erlong", fallen:"The rising sun flies over the fort and the harbour is lost.", spot:"CASEMATE", troops:"Siberian riflemen",
      theme:"liaodong", defender:"russian04", enemy:"japan04", cavalry:false, spots:fortSpots,
      deck:["line", "banzai", "grenadier", "bayonet", "combined"],
      names:{line:"Probing advance", banzai:"Banzai charge", grenadier:"Sapper columns", bayonet:"Human-bullet assault", combined:"General assault", great:"Great banzai charge"},
      boss:"Japanese colonel", modifiers:["night", "fog", "bombardment", "march", "veterans"],
      arms:[
        arm("mortar", "mortar", 80, 3.4, 70, 0, {name:"Gobyato trench mortar", sub:"1904 · IMPROVISED", scatter:60, splash:72, sound:["bombard",1.3], smoke:.9, icon:"◕"}),
        arm("bullets", "maxim", 160, .1, 5, 1600, {name:"Maxim M1905", sub:"WATER-COOLED", spread:.013, sound:["machinegun",1.1], smoke:.12, icon:"▤"}),
        arm("shell", "fieldgun", 200, 1.9, 55, 2200, {name:"76 mm Putilov M1902", sub:"QUICK-FIRING FIELD GUN", scatter:16, splash:56, sound:["fieldgun"], smoke:.55, icon:"◔"}),
        arm("shell", "naval", 320, 4.2, 150, 2100, {name:"6-inch naval gun", sub:"LANDED FROM THE FLEET", scatter:20, splash:100, sound:["fieldgun",.72], smoke:1.2, icon:"◉"})
      ],
      special:{name:"Fleet barrage", kind:"barrage"}
    },
    {
      id:"tsingtao", title:"Tsingtao", place:"Shandong, China", year:"1914", lon:120.3, lat:36.1, label:[4, 9],
      blurb:"The Kaiser's far-off harbour, held by a small German garrison in covered spiked helmets. The Japanese return ten years after Port Arthur, this time in khaki.",
      hold:"Infantry Work Three", fallen:"The last redoubt is silent and Tsingtao surrenders.", spot:"EMPLACEMENT", troops:"Marines",
      theme:"shandong", defender:"german14", enemy:"japan14", cavalry:false, spots:fortSpots,
      deck:["line", "grenadier", "banzai", "combined", "bayonet"],
      names:{line:"Skirmish advance", grenadier:"Sapper columns", banzai:"Banzai charge", combined:"General assault", bayonet:"Night bayonet rush", great:"Great infantry charge"},
      boss:"Japanese colonel", modifiers:["night", "fog", "rain", "bombardment", "veterans"],
      arms:[
        arm("shell", "naval", 100, 1.7, 45, 1900, {name:"8.8 cm naval gun", sub:"SK L/35 · SHIP'S GUN", scatter:20, splash:46, sound:["breech",1.1], smoke:.6, icon:"◉"}),
        arm("bullets", "maxim", 150, .09, 5, 1700, {name:"MG 08", sub:"1908 · RAPID REPEATER", spread:.011, sound:["machinegun",1.14], smoke:.12, icon:"▤"}),
        arm("shrapnel", "fieldgun", 180, 1.8, 36, 1400, {name:"7.7 cm FK 96 n.A.", sub:"SHRAPNEL SHELL", scatter:20, sound:["fieldgun"], smoke:.55, icon:"◔"}),
        arm("mortar", "howitzer", 300, 4.2, 140, 0, {name:"15 cm howitzer", sub:"PLUNGING FIRE", scatter:36, splash:98, sound:["fieldgun",.7], smoke:1.2, icon:"◕"})
      ],
      special:{name:"Coastal battery", kind:"barrage"}
    }
  ];

  const mechanicText = {
    round:w => `${w.damage} damage · solid shot`,
    canister:w => `${w.pellets} pellets · ${w.damage} damage, falls to 35%`,
    bullets:w => `${w.damage} damage · automatic`,
    volley:w => `${w.pellets} bullets · ${w.damage} damage each`,
    shrapnel:w => `11 shrapnel · ${w.damage} damage`,
    shell:w => `${w.damage} damage · blast ${w.splash}`,
    mortar:w => `${w.damage} damage · lobbed, blast ${w.splash}`,
    rocket:w => `${w.damage} damage · blast ${w.splash}, erratic`
  };
  // Each battle's weapons unlock one wave apart, in the order listed.
  for (const scenario of list) scenario.arms = scenario.arms.map((w, i) => ({...w, wave:i + 1, detail:w.detail || mechanicText[w.mechanic](w)}));

  const modifiers = {
    night:{name:"Night assault", note:"Only muzzle flashes and lanterns light the field."},
    fog:{name:"Thick fog", note:"They loom out of the murk."},
    rain:{name:"Driving rain", note:"Wet cartridges slow your riflemen."},
    bombardment:{name:"Enemy bombardment", note:"Shells are falling on your lines!"},
    marksmen:{name:"Marksmen on the hill", note:"Captured rifles are picking at your men."},
    march:{name:"Forced march", note:"The enemy comes faster. Bounties are up."},
    veterans:{name:"Veteran troops", note:"Tougher foes, richer bounties."}
  };

  return {list, modifiers, get:id => list.find(s => s.id === id) || list[0]};
})();
