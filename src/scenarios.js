// Everything that makes one battle different from another: armies, weapons, map, economy, bosses and attack styles.
window.HometreeScenarios = (() => {
  "use strict";

  const {armies} = window.HometreeUniforms;
  const {balance} = window.HometreeArtillery;

  // mechanic: round, canister, bullets, volley, shrapnel, shell (bursts where aimed), mortar (lobbed), rocket.
  // art picks the drawing in artillery.js, sound is [sample, playback rate], smoke is the size of the powder cloud.
  // Heavy guns trade a little blast radius for more damage.
  const HEAVY = {splash:90, damage:1.2, radius:.9};
  const RAPID_RELOAD = .2, SHRED = 1.2;
  const arm = (mechanic, art, price, reload, damage, speed, extra) => {
    const w = balance({mechanic, art, price, reload, damage, speed, ...extra});
    if (w.splash >= HEAVY.splash) Object.assign(w, {damage:Math.round(w.damage * HEAVY.damage), splash:Math.round(w.splash * HEAVY.radius)});
    const factor = (mechanic==="shrapnel" || (mechanic==="bullets" && w.damage>damage)) ? .9 : w.splash>=50 ? 1.1 : 1;
    w.price = Math.round(price * factor / 10) * 10;
    // The defenders' rapid-firing guns shred: each round hits harder and carries through into a second man.
    if (mechanic==="bullets" && reload<=RAPID_RELOAD) Object.assign(w, {damage:Math.round(w.damage * SHRED), pierce:2});
    return w;
  };
  const gatling = sub => arm("bullets", "gatling", 260, .18, 5, 900, {name:"Gatling gun", sub, spread:.024, sound:["machinegun"], smoke:.3});

  // Black powder smokes and single-shot breeches are slow; the 1900s magazine rifles are quick and clean.
  const rifle = (name, min, max, smoke, pitch = 1, art) => ({name, reload:[min, max], smoke, pitch, art});
  const rifles = {
    huntsman:rifle("hunting rifle", 2.2, 2.6, .18),
    martini:rifle("Martini-Henry", 2.2, 2.5, .34, .85, "martini"),
    chassepot:rifle("Chassepot M1866", 2.1, 2.5, .3),
    peabody:rifle("Peabody-Martini", 2.2, 2.5, .3, .9),
    mosin:rifle("Mosin-Nagant M1891", 1.7, 2.1, .08),
    gewehr:rifle("Gewehr 98", 1.7, 2, .08, 1.05),
    mauser:rifle("Mauser M1889", 1.8, 2.1, .08, 1.08),
    springfield:rifle("Springfield rifle-musket", 2.7, 3.2, .5, .72, "musket"),
    trapdoor:rifle("Springfield 1873 carbine", 1.9, 2.3, .26, .92),
    longrifle:rifle("Kentucky long rifle", 2.6, 3.1, .42, .8, "longrifle"),
    musket:rifle("percussion musket", 2.8, 3.3, .5, .75, "musket"),
    enfield:rifle("Lee-Enfield SMLE", 1.3, 1.6, .08, 1.12),
    remington:rifle("Remington rolling-block", 2.3, 2.7, .34, .88),
    assorted:rifle("service rifle", 1.9, 2.4, .12),
    mauser93:rifle("Mauser M1893", 1.6, 2, .08, 1.08),
    mauser95:rifle("Mauser M1895", 1.7, 2, .08, 1.05),
    lebel:rifle("Lebel M1886", 1.8, 2.2, .1, 1),
    snider:rifle("Snider-Enfield rifle", 2.1, 2.5, .3, .92)
  };

  const tune = (file, title) => ({file, title});
  const tunes = {
    britain:{anthem:tune("britain-anthem", "God Save the Queen"), march:tune("britain-march", "Rule, Britannia!")},
    britain14:{anthem:tune("britain-anthem", "God Save the King"), march:tune("britain-march", "Rule, Britannia!")},
    scotland:{anthem:tune("scotland-lament", "The Mist Covered Mountains"), march:tune("scotland-march", "Scotland the Brave")},
    france:{anthem:tune("france-anthem", "La Marseillaise"), march:tune("france-march", "Sambre et Meuse")},
    ottoman:{anthem:tune("ottoman-anthem", "the Hamidiye March"), march:tune("ottoman-march", "the Plevna March")},
    russia:{anthem:tune("russia-anthem", "God Save the Tsar"), march:tune("russia-march", "Farewell of Slavianka")},
    germany:{anthem:tune("germany-anthem", "Heil dir im Siegerkranz"), march:tune("germany-march", "Preußens Gloria")},
    belgium:{anthem:tune("belgium-anthem", "La Brabançonne"), march:tune("france-march", "Sambre et Meuse")},
    union:{anthem:tune("usa-anthem", "The Star-Spangled Banner"), march:tune("usa-march", "a Union march")},
    texas:{anthem:tune("usa-anthem", "The Star-Spangled Banner"), march:tune("usa-march", "a frontier march")},
    coalition:{anthem:tune("usa-anthem", "The Star-Spangled Banner"), march:tune("britain-march", "Rule, Britannia!")},
    khartoum:{anthem:tune("britain-anthem", "God Save the Queen"), march:tune("ottoman-march", "a Khedival march")},
    punjab:{anthem:tune("punjab-march", "the Punjaub March"), march:tune("punjab-march", "the Punjaub March")},
    transvaal:{anthem:tune("dutch-songs", "National Songs of Holland"), march:tune("dutch-songs", "National Songs of Holland")},
    spain:{anthem:tune("spain-anthem", "the Marcha Real"), march:tune("spain-march", "the Marcha de Cádiz")},
    japan:{anthem:tune("japan-anthem", "the Japanese National March"), march:tune("japan-march", "the Japanese Naval March")},
    forest:{anthem:tune("france-march", "Sambre et Meuse"), march:tune("forest-march", "Alte Kameraden")}
  };

  // spots: [x, y, mount, width] for every gun position; the mount picks what is built under it in maps.js.
  const list = [
    {
      id:"hometree", title:"The Hometree", place:"The Old Woods", year:"Out of time", at:null,
      blurb:"The original last stand. Five armies of the 1870s take turns marching on one old tree, and every gun from the medieval bombard to the 1914 field gun answers them.",
      hold:"The Hometree", fallen:"The Hometree has fallen, but your courage will take root again.", spot:"BRANCH", troops:"Riflemen",
      theme:"forest", defender:"forest", enemy:null, light:{prussian:"prussian_jager", ottoman:"ottoman", french:"chasseur55", british:"british_light", russian:"russian_strelki"}, cavalry:true, gold:340, rifle:rifles.huntsman, tunes:tunes.forest,
      arms:[
        arm("round", "bombard", 80, 4, 80, 420, {name:"Medieval bombard", sub:"C. 1450 · STONE SHOT", scatter:110, sound:["bombard"], smoke:1.8}),
        arm("canister", "cannon", 180, 3.2, 58, 800, {name:"Napoleonic 9-pounder", sub:"C. 1805 · CANISTER", scatter:70, pellets:11, sound:["canister"], smoke:1.5}),
        gatling("1862 · HAND-CRANKED"),
        arm("shrapnel", "krupp", 340, 2.4, 36, 950, {name:"Krupp breech-loader", sub:"1873 · SHRAPNEL SHELL", scatter:42, sound:["breech"], smoke:.9}),
        arm("bullets", "maxim", 440, .085, 6, 1700, {name:"Maxim gun", sub:"1884 · RAPID REPEATER", spread:.011, sound:["machinegun",1.14], smoke:.12}),
        arm("shell", "fieldgun", 560, 1.8, 85, 2400, {name:"1914 field gun", sub:"QUICK-FIRING, SHIELDED", scatter:11, splash:60, sound:["fieldgun"], smoke:.55})
      ],
      spots:[[340,530],[430,480],[305,460],[382,410],[275,385],[455,350],[342,335],[435,270],[295,260],[365,205]],
      unlocks:[1,2,3,4,5,6],
      special:{name:"Rapid fire", kind:"rapid"},
      commander:"enemy colonel",
      champion:{name:"The Iron Marshal", title:"He has felled a hundred forests", army:"prussian", hp:9000, mounted:true,
        look:{coat:"#3b3f45", trim:"#d8b35a", horse:"#1d1a19", cavalry:"#3b3f45", beard:"#c9c6bd"}}
    },
    {
      id:"alamo", title:"The Alamo", place:"San Antonio de Béxar, Texas", year:"March 1836", at:[-101,22],
      blurb:"Thirteen days under the red flag of no quarter. Crockett, Bowie and Travis hold the old mission walls with long rifles and cannon full of horseshoes while Santa Anna's columns form for the final assault.",
      hold:"The Alamo", fallen:"The walls are taken. Remember the Alamo!", spot:"GUN PLATFORM", troops:"Volunteers",
      theme:"alamo", defender:"texian", defenders:["texian", "tennessee", "texian", "greys"], enemy:"mexican", light:"mexican_cazador", cavalry:true, gold:320, rifle:rifles.longrifle, tunes:tunes.texas, flagAt:[206,196],
      deck:["line", "grenadier", "bayonet", "cavalry", "great", "combined"],
      names:{line:"Soldado columns", grenadier:"Grenadier companies", bayonet:"El Degüello", cavalry:"Dolores lancers", great:"The final dawn assault", combined:"Four-column assault"},
      modifiers:["night", "fog", "bombardment", "march", "veterans"],
      arms:[
        arm("canister", "cannon", 120, 3.2, 56, 780, {name:"The Gonzales cannon", sub:"\"COME AND TAKE IT\" · SCRAP SHOT", scatter:75, pellets:12, sound:["canister"], smoke:1.6}),
        arm("volley", "squad", 190, 2.6, 42, 1200, {name:"Crockett's Tennesseans", sub:"LONG RIFLES · VOLLEY", spread:.025, pellets:4, sound:["rifle",.8], smoke:.8, paint:{smallArm:"longrifle"}}),
        arm("round", "cannon", 330, 3.4, 150, 750, {name:"The 18-pounder", sub:"SOUTHWEST CORNER · SOLID SHOT", scatter:55, sound:["bombard",1.15], smoke:2, paint:{barrel:"#34373a", light:"#6e7377", band:"#222427"}}),
        arm("bullets", "scout", 420, .3, 18, 1100, {name:"Marksman with loaded muskets", sub:"HANDED UP READY TO FIRE", spread:.022, sound:["rifle",1.1], smoke:.55, paint:{smallArm:"longrifle"}})
      ],
      spots:[[396,540,"wall",80],[262,522,"mud",100],[108,514,"mud",90],[382,430,"deck",72],[226,420,"deck",80],[70,412,"deck",80],[322,338,"deck",74],[110,300,"deck",74],[388,262,"deck",62]],
      special:{name:"Bowie knives!", kind:"charge"},
      commander:"Mexican colonel",
      champion:{name:"General Santa Anna", title:"The Napoleon of the West", army:"mexican", hp:9000, mounted:true,
        look:{coat:"#1c2648", trim:"#e2c064", horse:"#d9d4c8", cavalry:"#1c2648", mounted:"bicorne"}}
    },
    {
      id:"sevastopol", title:"Sevastopol", place:"Crimea", year:"September 1855", at:[50,53],
      blurb:"The Malakoff is the key to the harbour. Russian gunners and grey-coated infantry man its earthworks as the French columns storm up the glacis at noon.",
      hold:"The Malakoff redoubt", fallen:"The tricolour is planted on the Malakoff and the city is lost.", spot:"EMBRASURE", troops:"Infantrymen",
      theme:"crimea", defender:"russian55", enemy:"french55", light:"chasseur55", cavalry:false, gold:320, rifle:rifles.musket, tunes:tunes.russia, flagAt:[96,232],
      deck:["line", "grenadier", "bayonet", "great", "combined"],
      names:{line:"Infantry lines", skirmish:"Chasseurs' skirmish line", grenadier:"Guard columns", bayonet:"Zouave rush", great:"Storming columns", combined:"Allied assault"},
      modifiers:["fog", "bombardment", "rain", "veterans", "marksmen"],
      arms:[
        arm("canister", "cannon", 120, 3.4, 58, 760, {name:"24-pounder carronade", sub:"SHIP'S GUN · GRAPESHOT", scatter:75, pellets:13, sound:["canister",.8], smoke:1.8, paint:{barrel:"#3d4043", light:"#7f8488", band:"#292b2e"}}),
        arm("round", "cannon", 180, 3, 120, 700, {name:"36-pounder naval gun", sub:"SOLID SHOT", scatter:65, sound:["bombard",1.2], smoke:1.9, paint:{barrel:"#34373a", light:"#6e7377", band:"#222427"}}),
        arm("mortar", "mortar", 340, 4.2, 120, 0, {name:"5-pood mortar", sub:"HIGH-ANGLE BOMB", scatter:65, splash:90, sound:["bombard",1.05], smoke:1.8}),
        arm("rocket", "rocket", 400, 2.8, 95, 700, {name:"Konstantinov rocket", sub:"1850 · UNRULY", scatter:90, splash:76, sound:["breech",.7], smoke:1.4})
      ],
      spots:[[392,548,"wall",90],[292,520,"wall",90],[170,478,"wall",110],[388,452,"gabion",80],[276,416,"wall",90],[88,398,"wall",100],[186,366,"wall",90],[372,344,"gabion",80],[282,298,"tower",70],[60,290,"wall",90],[170,262,"tower",90],[300,192,"deck",60]],
      special:{name:"Ship broadside", kind:"barrage"},
      commander:"French colonel",
      champion:{name:"General MacMahon", title:"J'y suis, j'y reste", army:"french55", hp:9000, mounted:true,
        look:{coat:"#1f2d49", trim:"#e2c064", horse:"#3a2a20", cavalry:"#1f2d49", beard:"#8a6b52", mounted:"kepi"}}
    },
    {
      id:"gettysburg", title:"Little Round Top", place:"Gettysburg, Pennsylvania", year:"July 1863", at:[-77,39.8],
      blurb:"The end of the Union line, on a hill of boulders. The 20th Maine must not give an inch as Alabama comes up the slope again and again. When all else fails: bayonets.",
      hold:"Little Round Top", fallen:"The hill is taken and the Union flank rolls up.", spot:"ROCK SHELF", troops:"Maine volunteers",
      theme:"pennsylvania", defender:"union63", enemy:"confederate", light:"confederate_sharp", cavalry:false, gold:300, rifle:rifles.springfield, tunes:tunes.union, flagAt:[128,214],
      deck:["line", "bayonet", "grenadier", "great", "banzai"],
      names:{line:"Rebel lines", skirmish:"Sharpshooters' skirmish line", bayonet:"Rebel yell charge", grenadier:"Veteran brigade", great:"Hood's whole division", banzai:"Texans' rush", combined:"Flank attack"},
      modifiers:["fog", "march", "veterans", "marksmen"],
      arms:[
        arm("canister", "cannon", 120, 3.2, 58, 800, {name:"12-pounder Napoleon", sub:"1857 · CANISTER", scatter:65, pellets:12, sound:["canister"], smoke:1.6}),
        arm("shell", "mountain", 190, 3, 80, 900, {name:"10-pounder Parrott rifle", sub:"1861 · EXPLOSIVE SHELL", scatter:45, splash:56, sound:["breech",1.1],         smoke:1.2, paint:{muzzle:true}}),
        arm("bullets", "gatling", 280, .2, 6, 900, {name:"Ager \"coffee mill\" gun", sub:"1861 · HAND-CRANKED", spread:.028, sound:["machinegun",.9], smoke:.4}),
        arm("shell", "cannon", 420, 2.6, 105, 1200, {name:"3-inch Ordnance rifle", sub:"WROUGHT IRON · ACCURATE", scatter:22, splash:66, sound:["canister",1.2], smoke:1.3, paint:{barrel:"#3a3d40", light:"#777c80", band:"#26282b"}})
      ],
      spots:[[392,540,"rock",90],[262,500,"rock",110],[388,424,"rock",84],[150,436,"rock",110],[292,362,"rock",90],[66,344,"rock",100],[196,290,"rock",96],[330,236,"rock",80]],
      special:{name:"Bayonets!", kind:"charge"},
      commander:"Alabama major",
      champion:{name:"Colonel William Oates", title:"15th Alabama Infantry", army:"confederate", hp:8500, mounted:false,
        look:{coat:"#767a78", trim:"#d8b35a", capColor:"#3d3a35", beard:"#3f2e22"}}
    },
    {
      id:"bighorn", title:"Little Bighorn", place:"Montana Territory", year:"June 1876", at:[-101,55],
      blurb:"Custer's battalion is cornered on a bare hill above the great village. Few guns made this march: hold with scouts, buffalo rifles and carbines while Lakota and Cheyenne riders close the ring.",
      hold:"Last Stand Hill", fallen:"The guidon falls on the hill above the Greasy Grass.", spot:"RIFLE PIT", troops:"Troopers",
      theme:"bighorn", defender:"cavalry7", enemy:"lakota", light:"lakota", cavalry:true, gold:320, rifle:rifles.trapdoor, tunes:tunes.union, flagAt:[200,148],
      deck:["line", "cavalry", "combined", "banzai", "cavalry"],
      names:{line:"Warriors on foot", cavalry:"Mounted charge", combined:"Encircling attack", banzai:"Swift rush", great:"The whole village rides"},
      modifiers:["fog", "march", "veterans", "marksmen"],
      modifierText:{fog:{name:"Dust cloud", note:"Hundreds of ponies raise the dust."}, marksmen:{name:"Riflemen on the ridge", note:"Repeating rifles are picking at your men."}},
      arms:[
        arm("volley", "squad", 90, 2.2, 30, 1150, {name:"Carbine section", sub:"SPRINGFIELD 1873 · VOLLEY", spread:.035, pellets:4, sound:["rifle",.9], smoke:.7}),
        arm("bullets", "scout", 140, .42, 17, 1100, {name:"Scout with Winchester", sub:"WINCHESTER '73 · LEVER ACTION", spread:.016, sound:["rifle",1.2], smoke:.25}),
        arm("round", "sharps", 220, 2.3, 115, 2000, {name:"Buffalo hunter", sub:"SHARPS .50 · PIERCING SHOT", scatter:8, sound:["rifle",.65], smoke:1.1}),
        arm("bullets", "colts", 260, .13, 7, 950, {name:"Trooper's Colts", sub:"TWIN SINGLE ACTION ARMY", spread:.05, sound:["pistol",1.05], smoke:.3}),
        arm("shell", "mountain", 380, 3, 95, 800, {name:"12-pounder mountain howitzer", sub:"MULE-PACKED · SHELL", sound:["canister",1.1], smoke:1.4, paint:{muzzle:true}}),
        arm("bullets", "gatling", 460, .15, 7, 1000, {name:"The Gatling left behind", sub:"HAD CUSTER BROUGHT IT", spread:.026, sound:["machinegun",.95], smoke:.35})
      ],
      unlocks:[1,1,2,4,7,10],
      spots:[[398,540,"mound",80],[296,506,"sacks",80],[160,524,"sacks",90],[386,450,"sacks",80],[240,430,"mound",100],[80,446,"sacks",80],[318,366,"mound",90],[146,348,"mound",110],[402,330,"rock",66],[238,282,"mound",100],[86,262,"rock",80]],
      special:{name:"Garryowen charge", kind:"charge"},
      commander:"war chief",
      champion:{name:"Crazy Horse", title:"Oglala Lakota war leader", army:"lakota", hp:8500, mounted:true,
        look:{coat:"#b58f58", trim:"#3d6a86", horse:"#8a5a38", cavalry:"#b58f58", pinto:false}}
    },
    {
      id:"gravelotte", title:"Gravelotte", place:"Lorraine, France", year:"August 1870", at:[-19,40],
      blurb:"Hold the walled farms and shelter trenches above the ravine. The French Chassepot and the mitrailleuse against dense Prussian columns and charging uhlans.",
      hold:"The farm of Saint-Hubert", fallen:"The Prussians are through the farm walls.", spot:"EMBRASURE", troops:"Infantrymen",
      theme:"lorraine", defender:"french", enemy:"prussian", light:"prussian_jager", cavalry:true, gold:320, rifle:rifles.chassepot, tunes:tunes.france, flagAt:[206,214],
      deck:["line", "grenadier", "cavalry", "bayonet", "combined"],
      names:{line:"Infantry lines", skirmish:"Jäger skirmish line", grenadier:"Guard columns", cavalry:"Uhlan charge", bayonet:"Prussian bayonet charge", combined:"Combined assault", great:"Massed infantry charge"},
      modifiers:["night", "fog", "bombardment", "march", "veterans"],
      arms:[
        arm("shell", "cannon", 120, 2.8, 65, 820, {name:"4-pounder La Hitte", sub:"1858 · RIFLED MUZZLE-LOADER", scatter:55, splash:48, sound:["canister",1.2], smoke:1.3, paint:{barrel:"#9a7a45", light:"#d6b878", band:"#6f5630"}}),
        arm("canister", "cannon", 190, 3.2, 58, 800, {name:"12-pounder canon-obusier", sub:"1853 · CANISTER", scatter:70, pellets:12, sound:["canister"], smoke:1.6}),
        arm("volley", "mitrailleuse", 330, 2.4, 14, 1300, {name:"Reffye mitrailleuse", sub:"1866 · 25-BARREL VOLLEY", spread:.05, pellets:25, sound:["canister",1.4], smoke:.8}),
        arm("mortar", "mortar", 460, 4.2, 140, 0, {name:"22 cm siege mortar", sub:"HIGH-ANGLE BOMB", scatter:55, splash:96, sound:["bombard",1.1], smoke:1.7})
      ],
      spots:[[398,536,"wall",80],[252,528,"wall",100],[372,438,"wall",80],[150,444,"roof",120],[292,368,"roof",90],[58,356,"roof",100],[392,300,"deck",56],[190,286,"roof",96],[64,214,"tower",70]],
      special:{name:"Volley fire", kind:"rapid"},
      commander:"Prussian colonel",
      champion:{name:"General von Steinmetz", title:"The Lion of Nachod", army:"prussian", hp:9000, mounted:true,
        look:{coat:"#1c2a44", trim:"#e2c064", horse:"#d9d4c8", cavalry:"#1c2a44", beard:"#f1efe6", mounted:"pickelhaube"}}
    },
    {
      id:"pleven", title:"Pleven", place:"Bulgaria", year:"September 1877", at:[17,31],
      blurb:"Osman Pasha's earthen redoubts stopped an empire for five months. Man the gabions with Peabody-Martini rifles and Krupp steel while the Russian columns come on shouting.",
      hold:"The great redoubt", fallen:"The redoubt is stormed and the road to the town lies open.", spot:"EMBRASURE", troops:"Nizam riflemen",
      theme:"balkan", defender:"ottoman", enemy:"russian77", light:"russian_strelki", cavalry:true, gold:320, rifle:rifles.peabody, tunes:tunes.ottoman, flagAt:[58,206],
      deck:["line", "grenadier", "bayonet", "cavalry", "great"],
      names:{line:"Infantry lines", skirmish:"Riflemen's skirmish line", grenadier:"Massed columns", bayonet:"Hurrah charge", cavalry:"Cossack charge", great:"Grand assault", combined:"Assault with Cossacks"},
      modifiers:["night", "fog", "rain", "bombardment", "veterans"],
      arms:[
        arm("shell", "mountain", 120, 2.8, 65, 850, {name:"Krupp mountain gun", sub:"1873 · LIGHT STEEL", scatter:50, splash:48, sound:["breech",1.15], smoke:.9}),
        gatling("IMPORTED · HAND-CRANKED"),
        arm("shrapnel", "krupp", 340, 2.4, 38, 950, {name:"Krupp 8 cm steel gun", sub:"1873 · SHRAPNEL", scatter:40, sound:["breech"], smoke:.9}),
        arm("mortar", "mortar", 440, 4, 135, 0, {name:"Redoubt mortar", sub:"HIGH-ANGLE BOMB", scatter:55, splash:92, sound:["bombard",1.15], smoke:1.6})
      ],
      spots:[[396,552,"gabion",76],[288,510,"gabion",90],[160,534,"gabion",100],[384,446,"gabion",76],[226,424,"mound",100],[90,460,"gabion",90],[316,350,"mound",90],[132,338,"mound",110],[402,296,"deck",54],[240,270,"mound",90],[176,192,"deck",60]],
      special:{name:"Volley fire", kind:"rapid"},
      commander:"Russian colonel",
      champion:{name:"General Skobelev", title:"The White General", army:"russian77", hp:9500, mounted:true,
        look:{coat:"#f2efe3", trim:"#e2c064", capColor:"#f6f3e8", horse:"#ece9e0", cavalry:"#f2efe3", mounted:"cap", beard:"#b0743c", pants:"#e4e0d0"}}
    },
    {
      id:"rorke", title:"Rorke's Drift", place:"Natal, South Africa", year:"January 1879", at:[48,-27],
      blurb:"A mission station walled with mealie bags and biscuit boxes. Redcoats and their Martini-Henrys face the Zulu impi: shields, stabbing spears and the horns of the buffalo.",
      hold:"The mission station", fallen:"The barricades are overrun and the storehouse burns.", spot:"BASTION", troops:"Redcoats",
      theme:"natal", defender:"colonial", enemy:"zulu", cavalry:false, gold:300, rifle:rifles.martini, tunes:tunes.britain, flagAt:[232,236],
      deck:["line", "impi", "horns", "great", "grenadier", "banzai"],
      names:{impi:"Impi rush", horns:"Horns of the buffalo", line:"Chest of the buffalo", great:"Great war charge", grenadier:"Veteran regiments", banzai:"Young regiments' dash"},
      modifiers:["night", "marksmen", "veterans", "march"],
      arms:[
        arm("shell", "mountain", 120, 3, 70, 800, {name:"7-pounder mountain gun", sub:"1873 · COMMON SHELL", scatter:60, splash:52, sound:["breech",1.15], smoke:1, paint:{muzzle:true}}),
        arm("canister", "cannon", 190, 3, 55, 850, {name:"9-pounder RML", sub:"1871 · CASE SHOT", scatter:55, pellets:12, sound:["canister"], smoke:1.4, paint:{barrel:"#4a4e52", light:"#8d949a", band:"#2e3135"}}),
        gatling("1862 · HAND-CRANKED"),
        arm("rocket", "rocket", 400, 2.8, 100, 720, {name:"Hale war rocket", sub:"24-POUNDER · UNRULY", scatter:90, splash:78, sound:["breech",.7], smoke:1.3})
      ],
      spots:[[394,544,"sacks",84],[300,498,"boxes",90],[168,510,"sacks",110],[380,420,"boxes",70],[118,400,"roof",130],[262,346,"sacks",80],[86,256,"roof",120]],
      special:{name:"Volley fire", kind:"rapid"},
      commander:"induna",
      champion:{name:"Prince Dabulamanzi", title:"Commander of the impi", army:"zulu", hp:8000, mounted:false,
        look:{sash:"#d59b35"}}
    },
    {
      id:"khartoum", title:"Khartoum", place:"The Sudan", year:"January 1885", at:[32.5,15.6],
      blurb:"General Gordon's garrison, three hundred days besieged where the Niles meet. Egyptian and Sudanese soldiers hold the rampart while the Mahdi's Ansar gather to the war drums.",
      hold:"Gordon's palace", fallen:"The Ansar are in the palace and the relief is two days too late.", spot:"RAMPART", troops:"Garrison soldiers",
      theme:"sudan", defender:"egyptian", enemy:"mahdist", cavalry:true, gold:320, rifle:rifles.remington, tunes:tunes.khartoum, flagAt:[128,190],
      deck:["line", "impi", "banzai", "cavalry", "great", "horns"],
      names:{impi:"Ansar rush", line:"Spear line", banzai:"Dervish charge", cavalry:"Baggara horsemen", great:"Host of the Mahdi", horns:"Encircling banners", grenadier:"Jihadiyya riflemen", combined:"Horse and foot"},
      modifiers:["night", "veterans", "march", "marksmen"],
      arms:[
        arm("shell", "mountain", 120, 3, 70, 800, {name:"Krupp mountain gun", sub:"1873 · KHEDIVAL ARTILLERY", scatter:55, splash:52, sound:["breech",1.15], smoke:1}),
        arm("volley", "nordenfelt", 240, 2.2, 12, 1200, {name:"Nordenfelt volley gun", sub:"1880 · MULTI-BARREL", spread:.055, pellets:18, sound:["canister",1.4], smoke:.8}),
        gatling("BRITISH PATTERN · HAND-CRANKED"),
        arm("shell", "naval", 440, 4, 150, 1500, {name:"Steamer's gun", sub:"SHIPPED ASHORE", scatter:34, splash:100, sound:["fieldgun",.72], smoke:1.4})
      ],
      spots:[[398,540,"mud",70],[282,530,"mud",100],[364,460,"mud",70],[168,474,"mud",110],[58,492,"mud",90],[304,384,"mud",90],[104,372,"roof",110],[408,336,"tower",52],[232,296,"roof",100],[64,266,"tower",80],[330,222,"deck",60]],
      special:{name:"Gunboat bombardment", kind:"barrage"},
      commander:"emir of the Ansar",
      champion:{name:"Muhammad Ahmad, the Mahdi", title:"Leader of the Ansar", army:"mahdist", hp:9500, mounted:false,
        look:{coat:"#f7f3e4", turban:"#2f6b46", sash:"#2f6b46", beard:"#1d1712"}}
    },
    {
      id:"saragarhi", title:"Saragarhi", place:"Samana Ridge, North-West Frontier", year:"September 1897", at:[66,24],
      blurb:"A little signal post between two forts, held by twenty-one Sikhs of the 36th. Ten thousand Afridi and Orakzai stand between them and relief. Havildar Ishar Singh will not leave the wall, and Sepoy Gurmukh Singh flashes the count to Fort Lockhart until the end. Jo Bole So Nihal, Sat Sri Akal!",
      hold:"The Saragarhi signal post", fallen:"The post is silent, but all twenty-one are remembered. Sat Sri Akal.", spot:"LOOPHOLE", troops:"Sikh sepoys",
      theme:"samana", defender:"sikh36", enemy:"afridi", enemies:["afridi", "orakzai", "afridi", "pashtun_sword", "orakzai"], light:"orakzai", cavalry:false, gold:320, rifle:rifles.martini, tunes:tunes.punjab, flagAt:[84,156],
      deck:["line", "banzai", "impi", "great", "horns", "bayonet"],
      names:{line:"Jezail riflemen", banzai:"Tulwar rush", impi:"Lashkar from the hills", great:"The whole of Tirah", horns:"Encirclement of the ridge", bayonet:"Breach in the wall", combined:"Assault from both spurs"},
      modifiers:["night", "fog", "march", "veterans", "marksmen"],
      arms:[
        arm("volley", "squad", 120, 2.5, 40, 1300, {name:"Section volley", sub:"MARTINI-HENRY · .450", spread:.022, pellets:4, sound:["rifle",.85], smoke:.8}),
        arm("bullets", "scout", 190, .32, 17, 1200, {name:"Sikh marksman", sub:"INDEPENDENT RAPID FIRE", spread:.02, sound:["rifle",.95], smoke:.5}),
        arm("shrapnel", "mountain", 330, 2.3, 38, 950, {name:"Kohat mountain battery", sub:"2.5-INCH SCREW GUN", scatter:36, sound:["breech",1.15], smoke:1, paint:{carriage:"#8a7448", muzzle:true}}),
        arm("bullets", "maxim", 440, .09, 6, 1700, {name:"Fort Lockhart Maxim", sub:"RELIEF ACROSS THE RIDGE", spread:.012, sound:["machinegun",1.14], smoke:.12})
      ],
      spots:[[392,546,"wall",90],[268,524,"rock",110],[108,512,"wall",100],[390,434,"rock",80],[230,416,"wall",90],[72,404,"wall",90],[318,332,"tower",70],[120,296,"rock",100],[384,254,"tower",60]],
      special:{name:"Jo Bole So Nihal!", kind:"charge"},
      commander:"Orakzai chief",
      champion:{name:"Mullah Sayyid Akbar", title:"Firebrand of the Tirah rising", army:"afridi", hp:9000, mounted:false,
        look:{coat:"#2f4a37", trim:"#e2c064", turban:"#f1ebd8", turbanBand:"#e2c064", beard:"#d8d4c8"}}
    },
    {
      id:"baler", title:"Baler", place:"Luzon, the Philippines", year:"June 1898", at:[129,3],
      blurb:"Some fifty Spanish Cazadores barricade themselves in the church of San Luis de Tolosa. For 337 days they refuse to believe the war is over: they sink a well inside the nave, stitch their own shoes and answer every summons with the Mauser.",
      hold:"The church of San Luis de Tolosa", fallen:"The flag over the church comes down after all.", spot:"LOOPHOLE", troops:"Cazadores",
      theme:"baler", defender:"spanish98", enemy:"filipino", enemies:["filipino", "filipino", "filipino_bolo"], light:"filipino", cavalry:false, gold:320, rifle:rifles.mauser93, tunes:tunes.spain, flagAt:[62,128],
      deck:["line", "bayonet", "impi", "grenadier", "great"],
      names:{line:"Riflemen from the trenches", bayonet:"Night assault", impi:"Bolo rush", grenadier:"Storming companies", great:"General assault", combined:"Assault on all sides", banzai:"Bolo charge"},
      modifiers:["night", "rain", "bombardment", "marksmen", "veterans"],
      unlocks:[1,3,5,7,9],
      arms:[
        arm("volley", "squad", 120, 2.4, 40, 1500, {name:"Loophole volley", sub:"MAUSER · SMOKELESS", spread:.018, pellets:4, sound:["rifle",1.05], smoke:.15}),
        arm("bullets", "colts", 180, .3, 13, 900, {name:"Officer's revolvers", sub:"SPANISH OFFICER · CLOSE FIRE", spread:.04, sound:["pistol"], smoke:.3}),
        arm("shell", "cannon", 320, 3, 90, 850, {name:"The old church cannon", sub:"HIGH-EXPLOSIVE SHELL", scatter:40, splash:62, sound:["canister",1.1], smoke:1.5, paint:{carriage:"#6b5a3a"}}),
        arm("bullets", "maxim", 400, .09, 6, 1700, {name:"Maxim gun", sub:"1884 · WATER-COOLED", spread:.012, sound:["machinegun",1.14], smoke:.12}),
        arm("bullets", "scout", 420, .28, 19, 1600, {name:"Marksman in the belfry", sub:"MAUSER · PICKED SHOT", spread:.008, sound:["rifle",1.1], smoke:.12})
      ],
      spots:[[394,542,"sacks",90],[262,520,"wall",100],[108,508,"sacks",100],[386,430,"wall",70],[230,418,"deck",80],[78,406,"wall",90],[318,332,"deck",70],[132,296,"wall",100],[386,256,"tower",60]],
      special:{name:"¡Viva España!", kind:"rapid"},
      commander:"Filipino captain",
      champion:{name:"Colonel Simón Tecson", title:"Commander of the siege", army:"filipino", hp:9000, mounted:false,
        look:{coat:"#d9d2bc", trim:"#e2c064", beard:"#2a1f17"}}
    },
    {
      id:"paardenberg", title:"Paardeberg", place:"Modder River, South Africa", year:"February 1900", at:[8,-29],
      blurb:"Cronjé's Boer commandos dig into the banks of the Modder beside their wagon laager. On Bloody Sunday British infantry attack across open ground; the surviving defenders endure days of bombardment before surrendering on 27 February. Can you hold the river line?",
      hold:"The Modder River laager", fallen:"The laager is surrounded and Cronjé surrenders.", spot:"RIFLE PIT", troops:"Boer commandos",
      theme:"paardenberg", defender:"boer", defenders:["boer","boer2","boer","boer2"], enemy:"british99", light:"british_light", cavalry:true, gold:320, rifle:rifles.mauser95, tunes:tunes.transvaal, flagAt:[128,210],
      deck:["line","bayonet","cavalry","grenadier","combined"],
      names:{line:"Khaki lines",bayonet:"Bloody Sunday assault",cavalry:"Mounted infantry",grenadier:"Highland brigade",combined:"Converging columns",great:"General assault"},
      modifiers:["night","fog","bombardment","march","marksmen"],
      arms:[
        arm("volley","squad",110,2.1,37,1400,{name:"Mauser commando",sub:"M1895 · RIFLE VOLLEY",spread:.02,pellets:4,sound:["rifle",1.05],smoke:.18}),
        arm("bullets","scout",180,.34,18,1500,{name:"Boer marksman",sub:"MAUSER · AIMED FIRE",spread:.012,sound:["rifle",1.05],smoke:.12}),
        arm("bullets","maxim",300,.1,6,1600,{name:"Boer Maxim",sub:"WATER-COOLED",spread:.013,sound:["machinegun",1.1],smoke:.12}),
        arm("shell","pompom",420,1.4,30,1200,{name:"1-pounder pom-pom",sub:"MAXIM-NORDENFELT · SHELL",scatter:24,splash:28,sound:["breech",1.3],smoke:.4})
      ],
      spots:[[394,540,"mound",78],[262,522,"sacks",98],[120,508,"mound",92],[386,432,"sacks",70],[230,416,"mound",90],[76,404,"sacks",90],[318,332,"mound",70],[132,296,"mound",90],[386,256,"rock",60]],
      special:{name:"Commando volley",kind:"rapid"},
      commander:"British brigadier",
      champion:{name:"General Herbert Kitchener",title:"Commander of the Bloody Sunday assault",army:"british99",hp:9500,mounted:true,
        look:{coat:"#ad9a6d",trim:"#d5bc77",horse:"#5d4937",cavalry:"#ad9a6d",beard:"#6b513d"}}
    },
    {
      id:"peking", title:"Peking", place:"The Legation Quarter", year:"Summer 1900", at:[93,49],
      blurb:"Fifty-five days behind the Tartar Wall. Marines and volunteers of many nations stand shoulder to shoulder against the Boxers and the Kansu braves of the imperial army.",
      hold:"The legations", fallen:"The barricades break before the relief column arrives.", spot:"LOOPHOLE", troops:"Coalition marines",
      theme:"peking", defender:"usmc", defenders:["colonial", "usmc", "japan04", "russian04", "french", "german14"], enemy:"boxer", enemies:["boxer", "boxer", "kansu"], light:"kansu", cavalry:false, gold:320, rifle:rifles.assorted, tunes:tunes.coalition, flagAt:[196,188],
      deck:["banzai", "line", "impi", "great", "grenadier", "bayonet"],
      names:{banzai:"Boxer frenzy", line:"Kansu columns", impi:"Red Lantern rush", great:"Great uprising", grenadier:"Imperial columns", bayonet:"Night sortie", combined:"General assault"},
      modifiers:["night", "rain", "marksmen", "veterans", "bombardment"],
      arms:[
        arm("canister", "cannon", 120, 3.2, 58, 800, {name:"The International Gun", sub:"IMPROVISED · SCRAP CANISTER", scatter:80, pellets:12, sound:["bombard",1.2], smoke:1.6, paint:{barrel:"#5a554c", light:"#8a857a", band:"#c59b45"}}),
        arm("shell", "mountain", 210, 1.9, 55, 1100, {name:"Italian 1-pounder", sub:"QUICK-FIRING", scatter:28, splash:42, sound:["breech",1.3], smoke:.5}),
        arm("bullets", "colt1895", 300, .14, 6, 1200, {name:"Colt M1895", sub:"THE \"POTATO DIGGER\"", spread:.02, sound:["machinegun",1.05], smoke:.15}),
        arm("bullets", "maxim", 440, .09, 6, 1700, {name:"Austrian Maxim", sub:"WATER-COOLED", spread:.012, sound:["machinegun",1.14], smoke:.12})
      ],
      spots:[[396,534,"sacks",80],[300,536,"boxes",90],[388,430,"brick",70],[204,452,"brick",100],[72,440,"brick",110],[300,344,"roof",90],[150,330,"brick",100],[388,252,"tower",66],[78,240,"tower",100]],
      special:{name:"Volley fire", kind:"rapid"},
      commander:"Kansu captain",
      champion:{name:"General Dong Fuxiang", title:"Commander of the Kansu Braves", army:"kansu", hp:9000, mounted:true,
        look:{coat:"#7d2c26", trim:"#e2c064", horse:"#4a372a", cavalry:"#7d2c26", beard:"#cfccc2", mounted:"turban"}}
    },
    {
      id:"portarthur", title:"Port Arthur", place:"Liaodong, China", year:"1904", at:[134,49],
      blurb:"Concrete forts ring the Russian harbour. The Imperial Japanese Army comes wave upon wave with the banzai cry. Trench mortars, machine guns and a fleet at your back.",
      hold:"Fort Erlong", fallen:"The rising sun flies over the fort and the harbour is lost.", spot:"CASEMATE", troops:"Siberian riflemen",
      theme:"liaodong", defender:"russian04", enemy:"japan04", light:"japan04", cavalry:false, gold:340, rifle:rifles.mosin, tunes:tunes.russia, flagAt:[62,200],
      deck:["line", "banzai", "grenadier", "bayonet", "combined"],
      names:{line:"Probing advance", banzai:"Banzai charge", grenadier:"Sapper columns", bayonet:"Human-bullet assault", combined:"General assault", great:"Great banzai charge"},
      modifiers:["night", "fog", "bombardment", "march", "veterans"],
      arms:[
        arm("mortar", "mortar", 160, 3.4, 90, 0, {name:"Gobyato trench mortar", sub:"1904 · IMPROVISED", scatter:60, splash:76, sound:["bombard",1.3], smoke:.9}),
        arm("bullets", "maxim", 320, .1, 6, 1600, {name:"Maxim M1895", sub:"WATER-COOLED", spread:.013, sound:["machinegun",1.1], smoke:.12}),
        arm("shell", "putilov", 420, 1.9, 75, 2200, {name:"76 mm M1900 field gun", sub:"QUICK-FIRING", scatter:16, splash:58, sound:["fieldgun"], smoke:.55}),
        arm("shell", "naval", 620, 4.2, 190, 2100, {name:"6-inch naval gun", sub:"LANDED FROM THE FLEET", scatter:20, splash:104, sound:["fieldgun",.72], smoke:1.2})
      ],
      spots:[[388,542,"casemate",110],[238,518,"casemate",100],[400,436,"casemate",60],[296,424,"casemate",90],[140,450,"casemate",100],[52,398,"casemate",80],[210,356,"cupola",90],[352,338,"casemate",70],[110,296,"cupola",90],[300,262,"casemate",80],[196,214,"cupola",80],[52,190,"deck",56]],
      special:{name:"Fleet barrage", kind:"barrage"},
      commander:"Japanese colonel",
      champion:{name:"General Nogi Maresuke", title:"Commander of the Third Army", army:"japan04", hp:9500, mounted:true,
        look:{coat:"#1b2240", trim:"#e2c064", horse:"#d9d4c8", cavalry:"#1b2240", beard:"#f1efe6"}}
    },
    {
      id:"mons", title:"Mons", place:"Belgium", year:"August 1914", at:[-19,54],
      blurb:"The British Expeditionary Force lines the Condé canal among the pit heads and slag heaps. Their rifle fire is so fast the Germans think they face machine guns.",
      hold:"The canal line at Nimy", fallen:"The canal is crossed and the long retreat begins.", spot:"FIRE POSITION", troops:"Old Contemptibles",
      theme:"mons", defender:"british14", enemy:"german_liege", light:"jager14", cavalry:true, gold:340, rifle:rifles.enfield, tunes:tunes.scotland, piper:true, flagAt:[244,206],
      deck:["line", "grenadier", "cavalry", "great", "combined"],
      names:{line:"Field-grey lines", grenadier:"Close columns", cavalry:"Uhlan charge", great:"Massed assault", combined:"Brigade attack", bayonet:"Storm the bridge"},
      modifiers:["fog", "rain", "bombardment", "march", "veterans"],
      arms:[
        arm("bullets", "vickers", 220, .1, 6, 1800, {name:"Vickers machine gun", sub:"1912 · .303", spread:.011, sound:["machinegun",1.14], smoke:.1}),
        arm("shrapnel", "qf18", 320, 1.7, 42, 1500, {name:"18-pounder QF", sub:"1904 · SHRAPNEL", scatter:18, sound:["fieldgun"], smoke:.55}),
        arm("mortar", "howitzer", 440, 3.6, 140, 0, {name:"4.5-inch howitzer", sub:"PLUNGING FIRE", scatter:34, splash:94, sound:["fieldgun",.8], smoke:1.1}),
        arm("shell", "naval", 600, 4, 190, 2200, {name:"60-pounder gun", sub:"HEAVY BATTERY", scatter:18, splash:102, sound:["fieldgun",.7], smoke:1.2, paint:{barrel:"#6a704c"}})
      ],
      spots:[[396,544,"brick",70],[292,492,"sacks",100],[150,500,"brick",120],[386,398,"deck",60],[252,372,"roof",110],[86,320,"slag",150],[330,268,"deck",60]],
      special:{name:"Mad minute", kind:"rapid"},
      commander:"German major",
      champion:{name:"General von Kluck", title:"Commander of the First Army", army:"german_liege", hp:10000, mounted:true,
        look:{coat:"#5d6858", trim:"#e2c064", horse:"#6f4c33", cavalry:"#5d6858", beard:"#d8d5cc", mounted:"covered"}}
    },
    {
      id:"liege", title:"Liège", place:"Belgium", year:"August 1914", at:[8,63],
      blurb:"A ring of armoured forts guards the Meuse. Belgian infantry and their steel cupolas must hold while the German assault columns, and then the monster howitzers, come for them.",
      hold:"Fort Loncin", fallen:"The cupolas are cracked and the road to France is open.", spot:"CUPOLA", troops:"Fortress infantry",
      theme:"liege", defender:"belgian", enemy:"german_liege", light:"jager14", cavalry:true, gold:340, rifle:rifles.mauser, tunes:tunes.belgium, flagAt:[206,210],
      deck:["line", "grenadier", "bayonet", "combined", "cavalry"],
      names:{line:"Field-grey lines", grenadier:"Assault columns", bayonet:"Night storm", combined:"Brigade attack", cavalry:"Uhlan charge", great:"Massed assault"},
      modifiers:["night", "rain", "bombardment", "march", "veterans"],
      arms:[
        arm("canister", "naval", 140, 1.6, 34, 1100, {name:"5.7 cm fortress gun", sub:"QUICK-FIRING CANISTER", scatter:35, pellets:9, sound:["canister",1.25], smoke:.6}),
        arm("bullets", "dogcart", 240, .11, 6, 1700, {name:"Dog-drawn Maxim", sub:"CARABINIERS · 1911", spread:.014, sound:["machinegun",1.14], smoke:.1}),
        arm("shell", "fieldgun", 420, 1.7, 75, 2200, {name:"75 mm Krupp M1905", sub:"BELGIAN FIELD GUN", scatter:16, splash:58, sound:["fieldgun"], smoke:.55}),
        arm("mortar", "cupola", 600, 4, 190, 0, {name:"21 cm cupola howitzer", sub:"BRIALMONT ARMOURED MOUNT", scatter:30, splash:110, sound:["fieldgun",.65], smoke:1.3})
      ],
      spots:[[396,540,"casemate",80],[262,504,"cupola",120],[118,520,"casemate",90],[386,426,"cupola",80],[180,404,"cupola",110],[54,356,"casemate",90],[300,330,"cupola",100],[122,268,"cupola",100],[384,252,"tower",56]],
      special:{name:"Fortress salvo", kind:"barrage"},
      commander:"German colonel",
      champion:{name:"Erich Ludendorff", title:"He took command when the brigadier fell", army:"german_liege", hp:10000, mounted:true,
        look:{coat:"#55604f", trim:"#e2c064", horse:"#2b2522", cavalry:"#55604f", mounted:"covered"}}
    },
    {
      id:"tsingtao", title:"Tsingtao", place:"Shandong, China", year:"1914", at:[131,24],
      blurb:"The Kaiser's far-off harbour, held by a small German garrison in covered spiked helmets. The Japanese return ten years after Port Arthur, this time in khaki.",
      hold:"Infantry Work Three", fallen:"The last redoubt is silent and Tsingtao surrenders.", spot:"EMPLACEMENT", troops:"Marines",
      theme:"shandong", defender:"german14", enemy:"japan14", light:"japan14", cavalry:false, gold:340, rifle:rifles.gewehr, tunes:tunes.germany, flagAt:[62,200],
      deck:["line", "grenadier", "banzai", "combined", "bayonet"],
      names:{line:"Infantry advance", grenadier:"Sapper columns", banzai:"Banzai charge", combined:"General assault", bayonet:"Night bayonet rush", great:"Great infantry charge"},
      modifiers:["night", "fog", "rain", "bombardment", "veterans"],
      arms:[
        arm("shell", "naval", 180, 1.7, 60, 1900, {name:"8.8 cm naval gun", sub:"SK L/35 · SHIP'S GUN", scatter:20, splash:50, sound:["breech",1.1], smoke:.6}),
        arm("bullets", "mg08", 260, .09, 6, 1700, {name:"MG 08", sub:"1908 · RAPID REPEATER", spread:.011, sound:["machinegun",1.14], smoke:.12}),
        arm("shrapnel", "fk96", 340, 1.8, 40, 1400, {name:"7.7 cm FK 96 n.A.", sub:"SHRAPNEL SHELL", scatter:20, sound:["fieldgun"], smoke:.55}),
        arm("mortar", "howitzer", 540, 4.2, 180, 0, {name:"15 cm howitzer", sub:"PLUNGING FIRE", scatter:36, splash:102, sound:["fieldgun",.7], smoke:1.2})
      ],
      spots:[[394,530,"casemate",90],[206,540,"sacks",100],[310,440,"casemate",90],[96,436,"casemate",120],[382,332,"tower",60],[228,328,"cupola",100],[70,292,"casemate",90],[166,216,"cupola",90]],
      special:{name:"Coastal battery", kind:"barrage"},
      commander:"Japanese colonel",
      champion:{name:"General Kamio Mitsuomi", title:"Commander of the siege army", army:"japan14", hp:10000, mounted:true,
        look:{coat:"#8d7c4d", trim:"#e2c064", horse:"#2b2522", cavalry:"#8d7c4d", beard:"#cfccc2"}}
    },
    {
      id:"elherri", title:"El Herri", place:"Near Khénifra, Morocco", year:"November 1914", at:[-29,29],
      blurb:"After attacking the Zaian camp against orders, Laverdure's French-led column retreats toward Khénifra. Zaian fighters close around its rearguard at the river crossing. The wounded reach safety, but the guns and the last square are overwhelmed.",
      hold:"The rearguard at the crossing", fallen:"The rearguard is overrun; the surviving wounded continue toward Khénifra.", spot:"GUN POSITION", troops:"Tirailleurs",
      theme:"elherri", defender:"frenchcolonial", defenders:["tirailleur","frenchcolonial","tirailleur","frenchcolonial"], enemy:"zaian", enemies:["zaian","zaian2","zaian"], light:"zaian", cavalry:true, gold:320, rifle:rifles.lebel, tunes:tunes.france, flagAt:[88,214],
      deck:["line","cavalry","banzai","impi","combined"],
      names:{line:"Zaian riflemen",cavalry:"Mounted warriors",banzai:"Warriors' rush",impi:"Closing around the column",combined:"Attack from the hills",great:"The last square"},
      modifiers:["fog","march","veterans","marksmen"],
      arms:[
        arm("volley","squad",110,2.3,36,1400,{name:"Tirailleur volley",sub:"LEBEL · 8 MM",spread:.022,pellets:4,sound:["rifle",1],smoke:.2}),
        arm("shell","mountain",190,2.8,65,850,{name:"65 mm mountain gun",sub:"M1906 · PACK BATTERY",scatter:50,splash:48,sound:["breech",1.15],smoke:.9,paint:{carriage:"#77735a"}}),
        arm("bullets","hotchkiss",300,.12,6,1600,{name:"Hotchkiss machine gun",sub:"FRENCH AUTOMATIC · 8 MM",spread:.014,sound:["machinegun",1.05],smoke:.12}),
        arm("shrapnel","fieldgun",420,1.8,40,1400,{name:"French 75 mm gun",sub:"M1897 · SHRAPNEL",scatter:20,sound:["fieldgun"],smoke:.55,paint:{carriage:"#707b60"}})
      ],
      spots:[[394,540,"rock",78],[264,516,"mound",90],[120,508,"rock",90],[384,430,"mound",72],[230,416,"rock",90],[72,404,"mound",90],[318,332,"rock",70],[132,296,"mound",90],[386,256,"rock",60]],
      special:{name:"Hold the square",kind:"rapid"},
      commander:"Zaian war leader",
      champion:{name:"Mouha ou Hammou Zayani",title:"Leader of the Zaian Confederation",army:"zaian",hp:9500,mounted:true,
        look:{coat:"#e8dbc1",turban:"#f1ead9",turbanBand:"#8c795b",horse:"#7a593f",cavalry:"#e8dbc1",beard:"#ddd3c1"}}
    },
    {
      id:"tannenberg", title:"Tannenberg", place:"East Prussia", year:"August 1914", at:[37,64],
      blurb:"Two Russian armies pour into East Prussia. Among the Masurian lakes and pine forests the German Eighth Army must hold its line until the trap can close on the Second Army.",
      hold:"The Tannenberg line", fallen:"The line breaks and the road to Königsberg lies open.", spot:"BATTERY", troops:"Landsers",
      theme:"tannenberg", defender:"german_liege", enemy:"russian14", light:"russian14_rifles", cavalry:true, gold:340, rifle:rifles.gewehr, tunes:tunes.germany, flagAt:[48,190],
      deck:["line", "banzai", "cavalry", "grenadier", "combined", "bayonet"],
      names:{line:"Brown-green lines", banzai:"The \"Urrah!\" charge", cavalry:"Cossack charge", grenadier:"Dense columns", bayonet:"Bayonet storm", combined:"Corps assault", great:"The steamroller"},
      modifiers:["night", "fog", "bombardment", "march", "veterans"],
      arms:[
        arm("shell", "fk96", 180, 1.8, 65, 2100, {name:"7.7 cm FK 96 n.A.", sub:"FIELD GUN", scatter:18, splash:52, sound:["fieldgun"], smoke:.55}),
        arm("bullets", "mg08", 270, .09, 6, 1700, {name:"MG 08", sub:"1908 · WATER-COOLED", spread:.011, sound:["machinegun",1.14], smoke:.12}),
        arm("mortar", "howitzer", 430, 3.3, 130, 0, {name:"10.5 cm leFH 98/09", sub:"LIGHT FIELD HOWITZER", scatter:32, splash:92, sound:["fieldgun",.82], smoke:1.05}),
        arm("shell", "naval", 600, 4, 190, 2200, {name:"10 cm K 04", sub:"HEAVY CORPS ARTILLERY", scatter:18, splash:102, sound:["fieldgun",.7], smoke:1.2, paint:{barrel:"#6d766a"}})
      ],
      spots:[[392,540,"sacks",90],[252,530,"mound",110],[104,508,"sacks",100],[396,434,"mound",70],[216,418,"brick",100],[74,384,"roof",110],[318,316,"tower",60],[176,264,"brick",80],[390,250,"deck",60]],
      special:{name:"Artillery by rail", kind:"barrage"},
      commander:"Russian colonel",
      champion:{name:"General Samsonov", title:"Commander of the Russian Second Army", army:"russian14", hp:10000, mounted:true,
        look:{coat:"#77713f", trim:"#e2c064", horse:"#d9d4c8", cavalry:"#77713f", beard:"#6b6259", mounted:"peaked"}}
    },
    {
      id:"morhange", title:"Morhange", place:"Lorraine, German Empire", year:"August 1914", at:[-19,66],
      blurb:"Foch's XX Corps storms up the slope into German Lorraine in blue coats and red trousers. Bavarian Jäger hold the crest from scraped cover, with two machine guns dug into their line and their batteries in the camp behind it. The French guns must silence those batteries before they can touch the position. Watch the sky: when the French balloon goes up, their howitzers come looking for your guns.",
      hold:"The Morhange heights", fallen:"The heights are lost and the French pour into Lorraine.", spot:"BATTERY", troops:"Jäger",
      theme:"morhange", camp:true, defender:"jager14", enemy:"french14", light:"chasseur14", cavalry:true, gold:340, rifle:rifles.gewehr, tunes:tunes.germany, flagAt:[48,190],
      deck:["line", "bayonet", "grenadier", "banzai", "combined", "cavalry"],
      names:{line:"Red-trousered lines", bayonet:"À la baïonnette!", grenadier:"Massed columns", banzai:"The élan charge", combined:"Corps offensive", cavalry:"Cuirassier charge", great:"The grand offensive"},
      modifiers:["night", "fog", "bombardment", "march", "veterans"],
      arms:[
        arm("shell", "fk96", 180, 1.8, 65, 2100, {name:"7.7 cm FK 96 n.A.", sub:"FIELD GUN", scatter:18, splash:52, sound:["fieldgun"], smoke:.55}),
        arm("bullets", "mg08", 270, .09, 6, 1700, {name:"MG 08", sub:"1908 · WATER-COOLED", spread:.011, sound:["machinegun",1.14], smoke:.12}),
        arm("mortar", "howitzer", 430, 3.3, 130, 0, {name:"10.5 cm leFH 98/09", sub:"LIGHT FIELD HOWITZER", scatter:32, splash:92, sound:["fieldgun",.82], smoke:1.05}),
        arm("mortar", "sfh02", 580, 4.2, 180, 0, {name:"15 cm sFH 02", sub:"HEAVY FIELD HOWITZER", scatter:36, splash:104, sound:["fieldgun",.65], smoke:1.3})
      ],
      // The two nests in the line come first, already manned by MG 08s.
      spots:[...window.HometreeCamp.NESTS, ...window.HometreeCamp.PITS].map(([x,y]) => [x,y,"deck",60]),
      start:[[0,1],[1,1]],
      special:{name:"Heavy howitzer barrage", kind:"barrage"},
      commander:"French colonel",
      commanderSidearm:"revolver",
      champion:{name:"General Ferdinand Foch", title:"Commander of the French XX Corps", army:"french14", hp:24000, mounted:true,
        speed:42, armor:.65, melee:180, reload:.85, siege:24,
        special:{name:"XX Corps grand barrage", first:7, cooldown:14, damage:110, splash:70},
        look:{coat:"#23304e", trim:"#e2c064", horse:"#d9d4c8", cavalry:"#23304e", beard:"#d8d5cc", mounted:"kepi", cuirass:false}}
    },
    {
      id:"miyako", title:"Miyako Bay", place:"Iwate, Japan", year:"May 1869", at:[140,36],
      blurb:"At dawn the Ezo Republic's paddle steamer Kaiten has driven her bow hard against the ironclad Kōtetsu. Shinsengumi swordsmen come running over your raised foredeck and leap down among you. Hold the ship with your riflemen in one firing line, Gatling guns set into it and Armstrong guns up on the high stern behind.",
      hold:"The Kōtetsu", fallen:"The Kōtetsu is taken and the Republic of Ezo rules the northern seas.", spot:"DECK GUN", troops:"Imperial infantry",
      theme:"kotetsu", ship:true, defender:"japan69", enemy:"ezo", cavalry:false, gold:340, rifle:rifles.snider, tunes:tunes.japan, flagAt:[232,44],
      deck:["line", "shogitai", "bayonet", "banzai", "grenadier", "combined"],
      names:{line:"Boarding parties", bayonet:"Sword charge", banzai:"Shinsengumi death charge", grenadier:"Massed boarders", combined:"All hands boarding", skirmish:"Boarding riflemen fire fight", great:"The great boarding"},
      modifiers:["night", "fog", "rain", "march", "veterans"],
      arms:[
        gatling("1861 PATTERN · SIX BARRELS"),
        arm("canister", "cannon", 300, 3.2, 58, 800, {name:"Armstrong 12-pounder", sub:"DECK GUN · CANISTER", scatter:60, pellets:13, sound:["canister"], smoke:1.4}),
        arm("shell", "naval", 450, 3.6, 130, 900, {name:"Armstrong 300-pounder", sub:"THE KŌTETSU'S GREAT GUN", scatter:30, splash:80, sound:["fieldgun",.75], smoke:1.6})
      ],
      // Deck guns stand in the gaps between the companies, part of the one firing line, which lies
      // differently on phones. Three more can go up on the raised stern, out of reach of the swords.
      spots:(window.HometreeGround.handset?[[681,356],[706,526],[320,250],[320,410],[320,568]]:[[683,396],[705,540],[320,268],[320,410],[320,540]]).map(([x,y])=>[x,y,"deck",60]),
      start:[[0,0]],
      special:{name:"Fire by ranks!", kind:"rapid"},
      commander:"Captain Kōga Gengo", commanderArmy:"ezo_officer", light:"ezo_rifles",
      champion:{name:"Hijikata Toshizō", title:"Vice-commander of the Shinsengumi", army:"ezo", hp:9000, mounted:false,
        look:{coat:"#1f2330", trim:"#c9b97a", master:true}}
    }
  ];

  const mechanicText = {
    round:w => `${w.damage} damage · solid shot`,
    canister:w => `${w.pellets} pellets · ${w.damage} damage`,
    bullets:w => `${w.damage} damage · automatic`,
    volley:w => `${w.pellets} bullets · ${w.damage} damage`,
    shrapnel:w => `11 fragments · ${w.damage} per target`,
    shell:w => `${w.damage} damage · blast ${w.splash}`,
    mortar:w => `${w.damage} damage · lobbed`,
    rocket:w => `${w.damage} damage · erratic`
  };
  // Bonuses are deliberately modest and only last while the named defender is alive.
  const heroes = {
    hometree:{name:"Captain Rowan", title:"Keeper of the old woods", bonus:"drill", call:"Forest watch"},
    alamo:{name:"Davy Crockett", title:"Tennessee volunteer and frontiersman", army:"tennessee", bonus:"power", call:"Tennessee rifles"},
    sevastopol:{name:"General Stepan Khrulyov", title:"Defender of the Sevastopol redoubts", bonus:"resilience", call:"Hold the redoubts"},
    gettysburg:{name:"Colonel Joshua Chamberlain", title:"20th Maine, Little Round Top", bonus:"drill", call:"Hold the flank"},
    bighorn:{name:"Captain Tom Custer", title:"7th Cavalry officer", bonus:"power", call:"Carbine fire"},
    gravelotte:{name:"Marshal François Canrobert", title:"Defender of Saint-Privat", bonus:"resilience", call:"Stand at Saint-Privat"},
    pleven:{name:"Osman Pasha", title:"Commander of the Pleven garrison", bonus:"resilience", call:"Hold the redoubts"},
    rorke:{name:"Lieutenant John Chard", title:"Commander at Rorke's Drift", bonus:"resilience", call:"Hold the post"},
    khartoum:{name:"General Charles Gordon", title:"Commander of the Khartoum garrison", bonus:"resilience", call:"Defend Khartoum"},
    saragarhi:{name:"Havildar Ishar Singh", title:"Commander of the 36th Sikhs at Saragarhi", bonus:"drill", call:"Stand together"},
    baler:{name:"Lieutenant Martín Cerezo", title:"Spanish commander at Baler", bonus:"resilience", call:"The last of the Philippines"},
    paardenberg:{name:"General Piet Cronjé", title:"Commander of the Boer laager", bonus:"drill", call:"Hold the Modder"},
    elherri:{name:"Lieutenant-Colonel René Laverdure", title:"Commander of the French-led column", bonus:"resilience", call:"The last square"},
    peking:{name:"Captain John T. Myers", title:"US Marine defender of the legations", army:"usmc", bonus:"drill", call:"Hold the wall"},
    portarthur:{name:"General Roman Kondratenko", title:"Commander of the land defences", bonus:"resilience", call:"Defend Port Arthur"},
    mons:{name:"Lieutenant Maurice Dease", title:"Machine-gun officer at Nimy Bridge", bonus:"drill", call:"Nimy Bridge"},
    liege:{name:"General Gérard Leman", title:"Commander of the fortified position", bonus:"resilience", call:"Fortress resolve"},
    tsingtao:{name:"Governor Meyer-Waldeck", title:"Commander of the Tsingtao garrison", bonus:"power", call:"Coastal defence"},
    tannenberg:{name:"General Paul von Hindenburg", title:"Commander of the Eighth Army", bonus:"power", call:"Eighth Army"},
    morhange:{name:"Crown Prince Rupprecht", title:"Commander of the German Sixth Army", army:"german14_general", guardArmy:"german14_officer", sidearm:"c96", guardSidearm:"c96", bonus:"resilience", call:"Hold the heights"},
    miyako:{name:"Lieutenant Tōgō Heihachirō", title:"Gunnery officer of the Kasuga, later admiral", army:"japan69_officer", sidearm:"revolver", bonus:"power", call:"Repel boarders"}
  };
  const heroBonuses = {power:"+15% riflemen damage", drill:"+15% riflemen firing speed", resilience:"−15% defender wounds"};
  const bossAttacks = {
    hometree:{commander:{name:"Marshal's firing squad", kind:"volley", damage:75, count:3},
      champion:{name:"Forest-breaking grand battery", kind:"barrage", damage:150, splash:80}},
    alamo:{commander:{name:"Storm the mission", kind:"sweep", damage:150, range:130},
      champion:{name:"Presidential guard fusillade", kind:"volley", damage:120, count:5}},
    sevastopol:{commander:{name:"Zouave covering volley", kind:"volley", damage:80, count:4},
      champion:{name:"Malakoff siege bombardment", kind:"barrage", damage:170, splash:85}},
    gettysburg:{commander:{name:"Alabama bayonet rush", kind:"charge", duration:5, range:230},
      champion:{name:"15th Alabama flank sweep", kind:"sweep", damage:240, range:150}},
    bighorn:{commander:{name:"War-chief's rally", kind:"charge", duration:5, range:260},
      champion:{name:"Oglala riding sweep", kind:"sweep", damage:250, range:170}},
    gravelotte:{commander:{name:"Prussian guard volley", kind:"volley", damage:85, count:4},
      champion:{name:"Saint-Privat grand battery", kind:"barrage", damage:170, splash:80}},
    pleven:{commander:{name:"Redoubt storming column", kind:"charge", duration:5, range:240},
      champion:{name:"White General's siege salvo", kind:"barrage", damage:170, splash:85}},
    rorke:{commander:{name:"Induna's assegai sweep", kind:"sweep", damage:160, range:130},
      champion:{name:"Horns of the buffalo", kind:"charge", duration:7, range:320}},
    khartoum:{commander:{name:"Ansar battle cry", kind:"charge", duration:5, range:260},
      champion:{name:"Mahdi's blade circle", kind:"sweep", damage:250, range:170}},
    saragarhi:{commander:{name:"Tirah ridge fusillade", kind:"volley", damage:90, count:3},
      champion:{name:"Orakzai mass assault", kind:"charge", duration:7, range:300}},
    baler:{commander:{name:"Besiegers' covering fire", kind:"volley", damage:85, count:4},
      champion:{name:"Baler siege battery", kind:"barrage", damage:160, splash:75}},
    paardenberg:{commander:{name:"British assault volley", kind:"volley", damage:90, count:4},
      champion:{name:"Bloody Sunday bombardment", kind:"barrage", damage:175, splash:85}},
    peking:{commander:{name:"Kansu sword sweep", kind:"sweep", damage:160, range:135},
      champion:{name:"Kansu Braves crossfire", kind:"volley", damage:125, count:6}},
    portarthur:{commander:{name:"Third Army storming rush", kind:"charge", duration:5, range:250},
      champion:{name:"203-Metre Hill siege salvo", kind:"barrage", damage:190, splash:90, salvos:2}},
    mons:{commander:{name:"First Army rifle volley", kind:"volley", damage:95, count:4},
      champion:{name:"Mons canal bombardment", kind:"barrage", damage:180, splash:85}},
    liege:{commander:{name:"Fort-breaching salvo", kind:"barrage", damage:105, splash:60},
      champion:{name:"Heavy siege-gun hammer", kind:"barrage", damage:200, splash:95, salvos:2}},
    tsingtao:{commander:{name:"Landing force gunfire", kind:"barrage", damage:100, splash:60},
      champion:{name:"Shandong siege broadside", kind:"barrage", damage:185, splash:85, salvos:2}},
    elherri:{commander:{name:"Zaian encirclement rally", kind:"charge", duration:5, range:270},
      champion:{name:"Confederation cavalry sweep", kind:"sweep", damage:250, range:175}},
    tannenberg:{commander:{name:"Second Army fusillade", kind:"volley", damage:100, count:4},
      champion:{name:"Russian corps gunstorm", kind:"barrage", damage:185, splash:90, salvos:2}},
    morhange:{commander:{name:"Colonel's sabre sweep", kind:"sweep", damage:200, range:145},
      champion:{name:"XX Corps grand barrage", kind:"barrage", damage:150, splash:70}},
    miyako:{commander:{name:"Kaiten boarding cut", kind:"sweep", damage:180, range:145},
      champion:{name:"Shinsengumi whirlwind", kind:"sweep", damage:270, range:170, cooldown:11}}
  };
  for (const scenario of list) {
    scenario.hero = {...heroes[scenario.id], detail:heroBonuses[heroes[scenario.id].bonus], cost:180};
    const attacks = bossAttacks[scenario.id];
    scenario.commanderMelee = 120;
    scenario.commanderReload = .85;
    scenario.commanderSiege = 20;
    scenario.commanderSpecial = {first:6, cooldown:13, ...attacks.commander};
    scenario.champion.melee = Math.max(220, (scenario.champion.melee || 110) * 1.5);
    scenario.champion.reload = Math.min(.8, scenario.champion.reload || 1.15);
    scenario.champion.siege = Math.max(24, (scenario.champion.siege || 14) * 1.5);
    scenario.champion.special = {first:7, cooldown:14, ...scenario.champion.special, ...attacks.champion};
    // Over a twenty-wave battle the heavier pieces arrive as it goes on.
    scenario.arms = scenario.arms.map((w, i) => ({...w, wave:(scenario.unlocks || [1,3,6,9])[i], detail:mechanicText[w.mechanic](w)}));
    const {army, look} = scenario.champion;
    scenario.champion.key = `champion_${scenario.id}`;
    armies[scenario.champion.key] = {...armies[army], ...look, general:true};
  }

  const modifiers = {
    night:{name:"Night assault", note:"Only muzzle flashes and lanterns light the field."},
    fog:{name:"Thick fog", note:"They loom out of the murk."},
    rain:{name:"Driving rain", note:"Wet cartridges slow your riflemen."},
    bombardment:{name:"Enemy bombardment", note:"Field guns are coming up to shell your line!"},
    marksmen:{name:"Marksmen on the hill", note:"Extra snipers are picking at your men."},
    march:{name:"Forced march", note:"The enemy comes faster. Bounties are up."},
    veterans:{name:"Veteran troops", note:"Tougher foes, richer bounties."}
  };

  // The guns each attacker could really bring up: [field guns, machine guns, first wave they appear].
  // Those left out had no artillery at all.
  const batteries = {
    hometree:[2,1,5], alamo:[2,0,7], sevastopol:[5,0,4], gettysburg:[2,0,7], gravelotte:[6,0,4], pleven:[4,1,4],
    khartoum:[2,1,6], baler:[1,0,6], paardenberg:[4,1,6], peking:[2,0,6], portarthur:[3,2,4], mons:[3,2,4],
    liege:[3,2,4], tsingtao:[3,1,5], tannenberg:[3,2,5], morhange:[2,1,6]
  };
  for (const scenario of list) {
    const [field, mg, from] = batteries[scenario.id] || [0, 0, 1];
    scenario.battery = {field, mg, from};
  }

  // How hard each battle is: [share of their pattern's punch the defenders' pieces keep, size of the attacking armies].
  // Strong arsenals face more men with weaker guns; weak or early ones get some help.
  const difficulty = {
    hometree:[.9, 1.05], alamo:[1.1, .8], sevastopol:[1.2, .75], gettysburg:[1.1, .8], bighorn:[.9, 1.05],
    gravelotte:[1.4, .6], pleven:[1.2, .78], rorke:[.8, 1.2], khartoum:[.88, 1.18], saragarhi:[.84, 1.12],
    baler:[1, .95], paardenberg:[.95, .97], peking:[.76, 1.32], portarthur:[1.16, .8], mons:[.72, 1.4],
    liege:[.8, 1.2], tsingtao:[.96, 1.02], elherri:[.76, 1.32], tannenberg:[.9, 1.05], morhange:[.86, 1.04], miyako:[1, 1]
  };
  for (const scenario of list) {
    const [gunnery, strength] = difficulty[scenario.id];
    scenario.strength = strength;
    for (const w of scenario.arms) w.damage = Math.max(1, Math.round(w.damage * gunnery * 10) / 10);
  }

  return {list, modifiers, get:id => list.find(s => s.id === id) || list[0]};
})();
