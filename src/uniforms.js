// Procedural uniforms (1870-1914), Zulu regalia and national flags. Figures are drawn facing right, feet at (0,0).
window.HometreeUniforms = (() => {
  "use strict";

  const SCALE = 1.2, TAU = Math.PI * 2, KNEEL_DROP = 11;
  // style picks the cut of the tunic and pack; hat and mounted pick the headgear.
  const armies = {
    prussian:{name:"Prussian", style:"prussian", hat:"pickelhaube", mounted:"czapka", flag:"Prussian", stripe:"#b23a32", highBoots:true, pennon:["#f3f0e4","#1c1b19"],
      coat:"#263650", trim:"#b23a32", pants:"#33373d", boots:"#1d1c1a", strap:"#22211f", pack:"#8a6a48", horse:"#6f4c33", cavalry:"#2b4265"},
    ottoman:{name:"Ottoman", style:"ottoman", hat:"fez", mounted:"fez", flag:"Ottoman", lever:true, gaiters:"#e8e2cf", pennon:["#c4302b","#f5f2e8"],
      coat:"#2b3f63", trim:"#b8382c", pants:"#34486a", boots:"#2a241f", strap:"#4a3829", pack:"#7d6b4c", horse:"#8a5533", cavalry:"#2b3f63"},
    french:{name:"French", style:"french", hat:"kepi", mounted:"cuirassier", flag:"French", gaiters:"#ece8da", sabre:true, cuirass:true,
      coat:"#2f4266", trim:"#c23b30", pants:"#bd3a2e", boots:"#24201c", strap:"#24201c", pack:"#6c5640", horse:"#35302c", cavalry:"#2b3a57"},
    british:{name:"British", style:"british", hat:"pith", mounted:"pith", flag:"British", stripe:"#b8382c", sabre:true,
      coat:"#bd3328", trim:"#f1ecdb", pants:"#252c3d", boots:"#1b1a19", strap:"#f4f0e2", pack:"#2c2b28", horse:"#7a5034", cavalry:"#bd3328"},
    russian:{name:"Russian", style:"russian", hat:"forage", mounted:"papakha", flag:"Romanov", highBoots:true, pennon:["#e0ab2c","#f5f2e8"],
      coat:"#35513a", trim:"#b8382c", pants:"#2f4432", boots:"#1d1b18", strap:"#3b2f22", pack:"#c4b795", horse:"#5b4a3c", cavalry:"#283652"},
    russian77:{name:"Russian", style:"russian", hat:"cap", capColor:"#ece8d8", band:"#b8382c", mounted:"papakha", flag:"Romanov", highBoots:true, pennon:["#e0ab2c","#f5f2e8"],
      coat:"#2f4f3b", trim:"#b8382c", pants:"#283a2e", boots:"#1d1b18", strap:"#3b2f22", pack:"#d8ceb0", horse:"#5b4a3c", cavalry:"#283652"},
    russian04:{name:"Russian", style:"russian", hat:"cap", capColor:"#f1eee0", band:"#2f4432", flag:"RussianTricolour", highBoots:true,
      coat:"#e4e0cd", trim:"#b8382c", pants:"#33433a", boots:"#1d1b18", strap:"#4a3829", pack:"#c4b795"},
    // 1914: khaki-olive field shirt, peaked cap and the greatcoat rolled across the chest.
    russian14:{name:"Russian", style:"russian", hat:"peaked", capColor:"#7b7648", mounted:"papakha", flag:"RussianTricolour", highBoots:true,
      pennon:["#f5f2e8","#2b4a9a"], coat:"#878048", trim:"#5f5a34", pants:"#6d683f", boots:"#1d1b18", strap:"#4a3829", pack:"#a39673", horse:"#5b4a3c", cavalry:"#878048"},
    german14:{name:"German", style:"plain", hat:"covered", capColor:"#8c8a68", flag:"German", highBoots:true,
      coat:"#77795f", trim:"#b23a32", pants:"#696b54", boots:"#2e261d", strap:"#4a3823", pack:"#7c6645"},
    german14_officer:{name:"German", style:"germanOfficer", hat:"pickelhaube", flag:"German", highBoots:true,
      coat:"#697368", trim:"#a43832", pants:"#5b655a", stripe:"#a43832", boots:"#211c17", strap:"#29251e"},
    german14_general:{name:"German", style:"germanOfficer", hat:"covered", capColor:"#757a70", flag:"German", highBoots:true, general:true,
      coat:"#697368", trim:"#a43832", pants:"#5b655a", stripe:"#a43832", boots:"#211c17", strap:"#29251e", moustache:"#4e473e"},
    japan04:{name:"Japanese", style:"plain", hat:"cap", capColor:"#1f2740", band:"#d9a93a", flag:"Japanese", gaiters:"#ece9dc", officer:true,
      coat:"#242d49", trim:"#d9a93a", pants:"#222a42", boots:"#211d19", strap:"#8a6a48", pack:"#9b7b50", horse:"#4a372a", cavalry:"#242d49", sabre:true},
    // Boshin War: the Imperial forces in dark Western drill and lacquered war hats.
    japan69:{name:"Japanese", style:"plain", hat:"jingasa", flag:"Japanese", gaiters:"#e6e0ce", officer:true, katana:true,
      coat:"#27314f", trim:"#c8332d", pants:"#3a3f55", boots:"#2a211b", strap:"#efe9da", pack:"#8a6a48", sabre:true},
    // Imperial officers: braided frock coat, gold-banded cap, scarlet sash and high boots.
    japan69_officer:{name:"Japanese", style:"officer69", hat:"kepi", capColor:"#1a2140", band:"#e0b84e", flag:"Japanese", officer:true, katana:true, highBoots:true,
      coat:"#1c2444", trim:"#e0b84e", pants:"#1c2038", stripe:"#c8332d", boots:"#14110f", strap:"#c8332d", pack:"#8a6a48", sabre:true},
    // The Republic of Ezo: black coats and white head cloths; half its foot still fight with the sword.
    ezo:{name:"Ezo", style:"plain", hat:"hachimaki", flag:"Ezo", sabre:true, noSappers:true, swordsmen:true, katana:true,
      coat:"#26252a", trim:"#c9ccd4", pants:"#4a4750", boots:"#1d1a17", strap:"#a8402f", pack:"#4a3b2a", horse:"#2f2620", cavalry:"#26252a"},
    // Its riflemen, its sword corps in pale blue haori and wide hakama, and an old master come out of retirement.
    ezo_rifles:{name:"Ezo", style:"plain", hat:"hachimaki", flag:"Ezo", noSappers:true,
      coat:"#26252a", trim:"#c9ccd4", pants:"#4a4750", boots:"#1d1a17", strap:"#a8402f", pack:"#4a3b2a"},
    shogitai:{name:"Ezo", style:"samurai", hat:"hachimaki", flag:"Ezo", noSappers:true, swordsmen:true, allSwords:true, hakama:true, katana:true,
      coat:"#5d86a3", trim:"#f1ede2", pants:"#3b3f55", boots:"#2a211b", strap:"#e8e2d0"},
    sword_master:{name:"Ezo", style:"samurai", hat:"topknot", flag:"Ezo", noSappers:true, master:true, hakama:true, katana:true, armour:"#8e2b22",
      coat:"#343042", trim:"#d9a93a", pants:"#2b2e42", boots:"#2a211b", strap:"#e0b84e", beard:"#eceae4"},
    ezo_officer:{name:"Ezo", style:"officer69", hat:"kepi", capColor:"#202333", band:"#c9ccd4", flag:"Ezo", noSappers:true, master:true, katana:true, highBoots:true,
      coat:"#202333", trim:"#c9ccd4", pants:"#262a38", boots:"#1d1a17", strap:"#a8402f"},
    japan14:{name:"Japanese", style:"plain", hat:"cap", capColor:"#9a8a57", band:"#b8382c", flag:"Japanese", officer:true,
      coat:"#a08f5c", trim:"#b8382c", pants:"#918052", boots:"#3a2d1f", strap:"#5d4528", pack:"#806a44", horse:"#4a372a", cavalry:"#a08f5c", sabre:true},
    zulu:{name:"Zulu", zulu:true, coat:"#70442b", pants:"#70442b", boots:"#5a3421", trim:"#e9e2cc"},
    colonial:{name:"British", style:"british", hat:"pith", flag:"British", stripe:"#b8382c", lever:true,
      coat:"#b9352a", trim:"#3c6a4a", pants:"#252c3d", boots:"#1b1a19", strap:"#f0ebda", pack:"#2c2b28"},
    forest:{name:"Forest", style:"forest", hat:"slouch", flag:"Forest", coat:"#5d7650", trim:"#d0b77a", pants:"#a99c78", boots:"#4a3a28", strap:"#6b4f33", pack:"#7c6645"},
    union63:{name:"Union", style:"plain", hat:"kepi", capColor:"#1f2c4c", band:"#172038", flag:"Union", officer:true,
      coat:"#22305a", trim:"#22305a", pants:"#7f9bb8", boots:"#211c17", strap:"#1e1b18", pack:"#4a3b2a"},
    confederate:{name:"Confederate", style:"forest", hat:"campaign", capColor:"#6d6354", flag:"Confederate", pennon:["#c8332d","#f5f2e8"],
      coat:"#8f8a7a", trim:"#a39a7c", pants:"#7d7460", boots:"#3a2d1f", strap:"#5a4630", pack:"#9b8c68"},
    russian55:{name:"Russian", style:"greatcoat", hat:"cap", capColor:"#d9d4c2", band:"#b8382c", flag:"Romanov", highBoots:true,
      coat:"#8b8673", trim:"#b8382c", pants:"#6f6b5c", boots:"#1d1b18", strap:"#d8d0b8", pack:"#4a3b2a"},
    french55:{name:"French", style:"greatcoat", hat:"kepi", flag:"French", gaiters:"#ece8da", sabre:true,
      coat:"#5b6c8c", trim:"#c23b30", pants:"#b8382c", boots:"#24201c", strap:"#e8e2d0", pack:"#6c5640", horse:"#35302c", cavalry:"#2b3a57"},
    british14:{name:"British", style:"plain", hat:"peaked", capColor:"#8a7c4f", flag:"British", gaiters:"#7c6f47", officer:true,
      coat:"#8c7d50", trim:"#6f6340", pants:"#837549", boots:"#3a2a1b", strap:"#b3a476", pack:"#9d8d60"},
    british99:{name:"British", style:"plain", hat:"campaign", capColor:"#b6a36f", flag:"British", gaiters:"#aa9869", officer:true,
      coat:"#b3a071", trim:"#9a885b", pants:"#ad9a6d", boots:"#4a3422", strap:"#d0bd8b", pack:"#98845b"},
    boer:{name:"Boer", style:"plain", hat:"campaign", capColor:"#68583e", flag:"Transvaal", officer:true,
      coat:"#8d8066", trim:"#776a50", pants:"#9c9072", boots:"#453629", strap:"#544433", pack:"#8b7b5d", beard:"#604c39"},
    boer2:{name:"Boer", style:"plain", hat:"campaign", capColor:"#9a8868", flag:"Transvaal", officer:true,
      coat:"#b1a184", trim:"#8b795f", pants:"#77776b", boots:"#49392c", strap:"#5d4c38", pack:"#918363", beard:"#6c5642"},
    frenchcolonial:{name:"French colonial", style:"plain", hat:"kepi", capColor:"#d8cbb1", band:"#32435e", flag:"French", gaiters:"#c4b38d",
      coat:"#d2c4a4", trim:"#43516a", pants:"#b9a982", boots:"#493b2c", strap:"#66553e", pack:"#857454"},
    tirailleur:{name:"French colonial", style:"plain", hat:"fez", flag:"French", gaiters:"#c1af88",
      skin:"#795038", coat:"#465d78", trim:"#b94235", pants:"#d4c4a0", boots:"#453426", strap:"#66543d", pack:"#897554"},
    zaian:{name:"Zaian", irregular:true, firearms:true, noSappers:true, noStandards:true, hat:"turban", turban:"#e1d7bc", turbanBand:"#a99a78", sabre:true,
      beard:"#31251e", skin:"#aa7957", coat:"#e4d8be", trim:"#a68d6c", pants:"#c8b99a", boots:"#73583e", sash:"#7e4333", horse:"#805b3d", cavalry:"#d9cdb5"},
    zaian2:{name:"Zaian", irregular:true, firearms:true, noSappers:true, noStandards:true, hat:"turban", turban:"#6c6451", sabre:true,
      beard:"#2b211b", skin:"#a36f50", coat:"#998a70", trim:"#cab99c", pants:"#d0c0a3", boots:"#71543b", sash:"#754a38", horse:"#5f4938", cavalry:"#998a70"},
    usmc:{name:"Coalition", style:"plain", hat:"campaign", capColor:"#8d7a55", flag:"Union", gaiters:"#8a7a52",
      coat:"#2c3a5c", trim:"#b8382c", pants:"#a89669", boots:"#2e241a", strap:"#8b6c43", pack:"#8d7a55"},
    egyptian:{name:"Egyptian", style:"ottoman", hat:"fez", flag:"Egyptian", gaiters:"#e8e2cf", lever:true,
      coat:"#e8e3d0", trim:"#c2382d", pants:"#ddd7c2", boots:"#2a241f", strap:"#5a4129", pack:"#8a7a58"},
    cavalry7:{name:"US Cavalry", style:"plain", hat:"campaign", capColor:"#5f5038", flag:"Union", highBoots:true, lever:true, officer:true,
      coat:"#2b3a60", trim:"#e0ab2c", pants:"#7f98b6", boots:"#221c16", strap:"#6b4a2c", pack:"#8d7a55"},
    lakota:{name:"Lakota and Cheyenne", plains:true, pinto:true,
      coat:"#c4a06a", trim:"#a63f2c", pants:"#9b7a4c", boots:"#7a5a38", skin:"#a86e48", horse:"#7a4a30", cavalry:"#c4a06a"},
    mahdist:{name:"Mahdist", irregular:true, hat:"turban", turban:"#f4f0e0", flag:"Mahdist", sabre:true, patches:["#3d6a86","#a63f2c","#2e2a24"],
      coat:"#e6dfc6", trim:"#3d6a86", pants:"#d9d0b4", boots:"#6b4a30", skin:"#8a5c3c", horse:"#3a2d24"},
    boxer:{name:"Boxer", irregular:true, hat:"headband", turban:"#c3302a", flag:"Boxer", blade:true, sabre:true,
      coat:"#4a4f5e", trim:"#c3302a", pants:"#30333d", boots:"#1f1c19", skin:"#d5ab80", sash:"#c3302a"},
    kansu:{name:"Qing", style:"plain", hat:"turban", turban:"#2b2b33", flag:"Qing", sabre:true,
      coat:"#35405c", trim:"#c59b45", pants:"#2e3448", boots:"#1f1c19", strap:"#8a2f28", pack:"#6c5a40", horse:"#5b4a3c"},
    belgian:{name:"Belgian", style:"greatcoat", hat:"shako", flag:"Belgian", gaiters:"#3b332a",
      coat:"#27304a", trim:"#b8382c", pants:"#596277", boots:"#1f1a16", strap:"#2a2017", pack:"#5a4a33"},
    german_liege:{name:"German", style:"plain", hat:"covered", capColor:"#77775c", number:true, mounted:"czapka_covered", flag:"German", highBoots:true,
      pennon:["#1c1b19","#f5f2e8"], coat:"#6f7a6b", trim:"#b23a32", pants:"#687264", boots:"#5a3f27", strap:"#6d5130", pack:"#8a6a44", horse:"#5d4532"},
    // Jäger of 1914: field grey with green facings and the covered Tschako of the light infantry.
    jager14:{name:"German", style:"plain", hat:"tschako", capColor:"#7b806a", number:true, mounted:"czapka_covered", flag:"German", highBoots:true,
      coat:"#697565", trim:"#3f7a42", pants:"#626b5d", boots:"#4a3422", strap:"#5d4528", pack:"#8a6a44", horse:"#5d4532"},
    // Light infantry, who skirmish ahead of the line in darker, plainer dress.
    prussian_jager:{name:"Prussian", style:"prussian", hat:"tschako", capColor:"#1b1d1a", flag:"Prussian", highBoots:true,
      coat:"#24402f", trim:"#b23a32", pants:"#2f332f", boots:"#1d1c1a", strap:"#171715", pack:"#6d5130"},
    chasseur55:{name:"French", style:"greatcoat", hat:"kepi", capColor:"#1d2438", band:"#d9b63c", flag:"French", gaiters:"#4a3a28",
      coat:"#1f2a44", trim:"#d9b63c", pants:"#6b7280", boots:"#24201c", strap:"#1c1b19", pack:"#4a3b2a"},
    chasseur14:{name:"French", style:"french", hat:"kepi", capColor:"#1c2540", band:"#d9b63c", flag:"French", gaiters:"#1d2230",
      coat:"#1d2742", trim:"#d9b63c", pants:"#46597a", boots:"#1f1b17", strap:"#4a3423", pack:"#6c5640"},
    mexican_cazador:{name:"Mexican", style:"british", hat:"shako36", flag:"Mexican",
      coat:"#2e5239", trim:"#c5352d", pants:"#d9d4c2", boots:"#2a211b", strap:"#1c1b19", pack:"#4a3b2a"},
    confederate_sharp:{name:"Confederate", style:"forest", hat:"campaign", capColor:"#3f4a36", flag:"Confederate",
      coat:"#646b58", trim:"#3f6b3f", pants:"#6a624f", boots:"#3a2d1f", strap:"#2a241d", pack:"#9b8c68"},
    russian_strelki:{name:"Russian", style:"russian", hat:"cap", capColor:"#24382c", band:"#a3294a", flag:"Romanov", highBoots:true,
      coat:"#233a2d", trim:"#a3294a", pants:"#1f3027", boots:"#1d1b18", strap:"#171715", pack:"#c4b795"},
    russian14_rifles:{name:"Russian", style:"russian", hat:"peaked", capColor:"#5f6240", flag:"RussianTricolour", highBoots:true,
      coat:"#6b6f45", trim:"#a3294a", pants:"#54573a", boots:"#1d1b18", strap:"#2f261c", pack:"#a39673"},
    british_light:{name:"British", style:"plain", hat:"pith", capColor:"#b6a36f", flag:"British", gaiters:"#5d6b4a",
      coat:"#a5976a", trim:"#2f5238", pants:"#9b8b62", boots:"#3a2a1b", strap:"#2a2a22", pack:"#7d6b45"},
    // The French went to war in August 1914 still in blue greatcoats, red trousers and red képis.
    french14:{name:"French", style:"french", hat:"kepi", capColor:"#bd3a2e", band:"#23304e", mounted:"cuirassier", flag:"French", gaiters:"#33251a", sabre:true, cuirass:true,
      coat:"#2c3a5e", trim:"#c23b30", pants:"#bd3a2e", boots:"#1f1b17", strap:"#4a3423", pack:"#6c5640", horse:"#4a372a", cavalry:"#2b3a57"},
    // The Alamo garrison had no uniform: settlers, Tennesseans in fur caps and the grey-jacketed New Orleans Greys.
    texian:{name:"Texian", style:"forest", hat:"campaign", capColor:"#6a4f34", flag:"LoneStar",
      coat:"#8a6240", trim:"#c9ab78", pants:"#6f6049", boots:"#3a2a1b", strap:"#4a3523", pack:"#9b8c68"},
    tennessee:{name:"Texian", style:"forest", hat:"coonskin", flag:"LoneStar",
      coat:"#b08c58", trim:"#7a5a38", pants:"#8d7048", boots:"#6b4a2c", strap:"#4a3523", pack:"#7c6645"},
    greys:{name:"Texian", style:"plain", hat:"forage", flag:"LoneStar",
      coat:"#7f858a", trim:"#3d4248", pants:"#666b70", boots:"#2a241f", strap:"#3b2f22", pack:"#8d7a55"},
    mexican:{name:"Mexican", style:"british", hat:"shako36", mounted:"cuirassier", flag:"Mexican", sabre:true, pennon:["#c8332d","#f5f2e8"],
      coat:"#27396b", trim:"#c5352d", pants:"#d9d4c2", boots:"#2a211b", strap:"#f1eddc", pack:"#4a3b2a", horse:"#4f382a", cavalry:"#27396b"},
    // 36th Sikhs on the Samana Ridge: khaki drill, tall khaki turbans with a red fringe, puttees and Martini-Henrys.
    sikh36:{name:"Punjab", style:"plain", hat:"turban", turban:"#c2a66b", turbanBand:"#a5332a", tall:true, flag:"IndiaColonial", lever:true, gaiters:"#6f6346",
      beard:"#1d1713", skin:"#b47a50", coat:"#a68d58", trim:"#a5332a", pants:"#b39b68", boots:"#2e241a", strap:"#5a4129", pack:"#7d6b45"},
    // Tirah tribesmen: their own loose clothes, sheepskin coats, jezails and captured Martinis, then the tulwar.
    afridi:{name:"Afridi", irregular:true, firearms:true, hat:"turban", turban:"#3b4768", turbanBand:"#b9c0d6", tall:true, flag:"Tirah",
      beard:"#1f1812", coat:"#77603f", trim:"#cdbb94", pants:"#cfc6ae", boots:"#6b4a30", skin:"#b98560", sash:"#8f2f27"},
    orakzai:{name:"Orakzai", irregular:true, firearms:true, hat:"turban", turban:"#e4ddc8", tall:true, flag:"Tirah",
      beard:"#3a2618", coat:"#55544e", trim:"#cdbb94", pants:"#b9ad8e", boots:"#6b4a30", skin:"#b98560", sash:"#2f4a5d"},
    pashtun_sword:{name:"Afridi", irregular:true, blade:true, hat:"turban", turban:"#2a2826", tall:true, flag:"Tirah",
      beard:"#17120e", coat:"#e1d8c0", trim:"#8f2f27", pants:"#8d8776", boots:"#5a3f2a", skin:"#a87752", sash:"#8f2f27"},
    // Spanish Cazadores in the Philippines: striped blue-grey rayadillo and a straw hat with the red cockade.
    spanish98:{name:"Spanish", style:"plain", hat:"straw", flag:"Spanish", stripes:"#6c84a0",
      coat:"#c3d0da", trim:"#b8382c", pants:"#aebdca", boots:"#2e241a", strap:"#4a3523", pack:"#8d7a55"},
    filipino:{name:"Philippine", irregular:true, firearms:true, hat:"salakot", flag:"Philippine",
      coat:"#ece7d8", trim:"#2b4a9a", pants:"#66748a", boots:"#9c6a45", skin:"#b07a52", sash:"#b8382c"},
    filipino_bolo:{name:"Philippine", irregular:true, blade:true, hat:"headband", turban:"#b8382c", flag:"Philippine",
      coat:"#c9b48c", trim:"#b8382c", pants:"#e6dfcc", boots:"#9c6a45", skin:"#a56f48"}
  };
  // What each army's sappers throw: an iron ball with a fuse unless listed here.
  const grenades = {german14:"stick", german_liege:"stick", jager14:"stick", russian14:"stick", british14:"tin", japan04:"tin", japan14:"tin", mahdist:"pot", boxer:"pot", kansu:"pot",
    afridi:"pot", orakzai:"pot", pashtun_sword:"pot"};
  for (const [key, a] of Object.entries(armies)) {
    a.horse = a.horse || "#6f4c33"; a.cavalry = a.cavalry || a.coat; a.grenade = grenades[key] || "ball";
  }
  // The long arm each army carried. Warriors with their own mix of weapons have none listed.
  const armoury = {
    musket:["russian55", "french55", "union63", "confederate", "mexican", "chasseur55", "mexican_cazador", "confederate_sharp"],
    dreyse:["prussian", "prussian_jager"], chassepot:["french", "ezo"], berdan:["russian", "russian77", "russian_strelki"],
    martini:["ottoman", "british", "colonial", "sikh36"], remington:["egyptian"], trapdoor:["cavalry7", "japan69", "japan69_officer"],
    mosin:["russian04", "russian14", "russian14_rifles"], gewehr98:["german14", "german_liege", "jager14"], mauser:["boer", "boer2", "belgian", "spanish98", "usmc", "kansu"],
    enfield:["british14", "british99", "british_light"], arisaka:["japan04", "japan14"], lebel:["frenchcolonial", "tirailleur", "french14", "chasseur14"]
  };
  for (const [arm, keys] of Object.entries(armoury)) for (const key of keys) armies[key].arm = arm;
  // Breech-loaders opened with a lever or hammer under the block instead of a bolt.
  const FALLING_BLOCK = ["martini", "remington", "trapdoor"];
  const LENGTHS = {longrifle:42, musket:38, mosin:39, lebel:38, dreyse:38, berdan:38, chassepot:37, gewehr98:36, arisaka:36, mauser:35, enfield:33, trapdoor:31};
  // How the bolt-action rifles differ: the wood, the bayonet and what hangs under the breech.
  const BOLT_RIFLES = {
    mosin:{wood:"#94501f", bayonet:"spike", magazine:"box"},
    gewehr98:{wood:"#4a2a18", bayonet:"knife", sight:true},
    enfield:{wood:"#6b4028", bayonet:"sword", magazine:"deep", full:true},
    mauser:{wood:"#6b4028", bayonet:"knife", magazine:"flush"},
    arisaka:{wood:"#7d3a22", bayonet:"sword", hook:true},
    lebel:{wood:"#7a4a26", bayonet:"spike", receiver:true},
    berdan:{wood:"#70452a", bayonet:"spike"},
    dreyse:{wood:"#5d3a24", bayonet:"sword"},
    chassepot:{wood:"#5d3a24", bayonet:"yataghan"}
  };
  // The order in which armies march on the Hometree.
  const cycle = ["prussian", "ottoman", "french", "british", "russian"];

  function shape(c, color, points) {
    c.fillStyle = color; c.beginPath(); c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
    c.closePath(); c.fill();
  }
  function box(c, color, x, y, w, h) { c.fillStyle = color; c.fillRect(x, y, w, h); }
  function oval(c, color, x, y, rx, ry) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
  function stroke(c, color, width, x1, y1, x2, y2) {
    c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }

  // Flags are painted once onto 60x40 canvases.
  function paintFlag(c, name) {
    if (name === "Prussian") {
      box(c, "#f3f0e4", 0, 0, 60, 40); box(c, "#1c1b19", 0, 3, 60, 4); box(c, "#1c1b19", 0, 33, 60, 4);
      const eagle = "#1c1b19";
      shape(c, eagle, [28,17, 15,9, 17,14, 13,14, 16,18, 13,19, 18,22, 16,24, 27,24]);
      shape(c, eagle, [32,17, 45,9, 43,14, 47,14, 44,18, 47,19, 42,22, 44,24, 33,24]);
      oval(c, eagle, 30, 21, 4, 7); oval(c, eagle, 30, 13, 2.6, 3);
      shape(c, eagle, [28,25, 24,31, 28,29, 30,32, 32,29, 36,31, 32,25]);
      box(c, "#c9a13f", 32, 12, 3, 1.5); box(c, "#c9a13f", 27, 8, 6, 2); box(c, "#c9a13f", 29, 19, 2, 3);
    } else if (name === "Ottoman") {
      box(c, "#c4302b", 0, 0, 60, 40);
      oval(c, "#fbf8ee", 23, 20, 10, 10); oval(c, "#c4302b", 26, 20, 8, 8);
      c.fillStyle = "#fbf8ee"; c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = Math.PI + i * Math.PI / 5, r = i % 2 ? 2.5 : 6;
        c[i ? "lineTo" : "moveTo"](38 + Math.cos(a) * r, 20 + Math.sin(a) * r);
      }
      c.closePath(); c.fill();
    } else if (name === "French") {
      box(c, "#263f83", 0, 0, 20, 40); box(c, "#f5f2e8", 20, 0, 20, 40); box(c, "#c8332d", 40, 0, 20, 40);
    } else if (name === "British") {
      c.save(); c.scale(1, 40/30);
      box(c, "#22356b", 0, 0, 60, 30);
      c.lineCap = "butt";
      const saltire = () => { c.beginPath(); c.moveTo(0,0); c.lineTo(60,30); c.moveTo(60,0); c.lineTo(0,30); c.stroke(); };
      c.strokeStyle = "#f5f2e8"; c.lineWidth = 6; saltire();
      c.save(); c.beginPath();
      for (const [x1,y1,x2,y2] of [[60,15,60,30],[30,30,0,30],[0,15,0,0],[30,0,60,0]]) { c.moveTo(30,15); c.lineTo(x1,y1); c.lineTo(x2,y2); c.closePath(); }
      c.clip(); c.strokeStyle = "#c22f2b"; c.lineWidth = 4; saltire(); c.restore();
      box(c, "#f5f2e8", 25, 0, 10, 30); box(c, "#f5f2e8", 0, 10, 60, 10);
      box(c, "#c22f2b", 27, 0, 6, 30); box(c, "#c22f2b", 0, 12, 60, 6);
      c.restore();
    } else if (name === "IndiaColonial") {
      // The colonial Indian red ensign with the crowned Star of India.
      box(c, "#b8322c", 0, 0, 60, 40);
      c.save(); c.scale(.5, .5); paintFlag(c, "British"); c.restore();
      oval(c, "#e5bf62", 45, 22, 8, 8);
      oval(c, "#6a92b1", 45, 22, 6, 6);
      shape(c, "#f5f2e8", [45,16, 46.5,20, 51,20, 47.5,23, 49,28, 45,25, 41,28, 42.5,23, 39,20, 43.5,20]);
      shape(c, "#e5bf62", [39,13, 40,9, 43,11, 45,7, 47,11, 50,9, 51,13]);
    } else if (name === "Ezo") {
      // The Republic of Ezo: a red star within a yellow chrysanthemum on deep blue.
      box(c, "#1f2f63", 0, 0, 60, 40);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; oval(c, "#e8c14a", 30 + Math.cos(a) * 9, 20 + Math.sin(a) * 9, 3.6, 3.6); }
      oval(c, "#e8c14a", 30, 20, 9, 9);
      c.fillStyle = "#c22f2b"; c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.2 : 8;
        c[i ? "lineTo" : "moveTo"](30 + Math.cos(a) * r, 20 + Math.sin(a) * r);
      }
      c.closePath(); c.fill();
    } else if (name === "Romanov") {
      box(c, "#1c1b19", 0, 0, 60, 14); box(c, "#e0ab2c", 0, 14, 60, 13); box(c, "#f5f2e8", 0, 27, 60, 13);
    } else if (name === "Transvaal") {
      box(c, "#bd292c", 0, 0, 60, 13.4); box(c, "#f5f2e8", 0, 13.4, 60, 13.3); box(c, "#284b8a", 0, 26.7, 60, 13.3); box(c, "#307047", 0, 0, 15, 40);
    } else if (name === "RussianTricolour") {
      box(c, "#f5f2e8", 0, 0, 60, 14); box(c, "#2b4a9a", 0, 14, 60, 13); box(c, "#c8332d", 0, 27, 60, 13);
    } else if (name === "Union") {
      for (let i = 0; i < 13; i++) box(c, i % 2 ? "#f5f2e8" : "#b8322c", 0, i * 40 / 13, 60, 40 / 13 + .4);
      box(c, "#27386b", 0, 0, 28, 21.5);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) oval(c, "#f5f2e8", 3 + x * 4.4 + (y % 2) * 2, 3.5 + y * 4.8, 1.1, 1.1);
    } else if (name === "Confederate") { // first national flag
      box(c, "#b8322c", 0, 0, 60, 40); box(c, "#f5f2e8", 0, 13.3, 60, 13.4); box(c, "#27386b", 0, 0, 27, 26.7);
      for (let i = 0; i < 7; i++) oval(c, "#f5f2e8", 13.5 + Math.cos(i * TAU / 7) * 8, 13.3 + Math.sin(i * TAU / 7) * 8, 1.7, 1.7);
    } else if (name === "Belgian") {
      box(c, "#1c1b19", 0, 0, 20, 40); box(c, "#e6b52c", 20, 0, 20, 40); box(c, "#c8332d", 40, 0, 20, 40);
    } else if (name === "Egyptian") { // the Khedive's three crescents and stars
      box(c, "#b8322c", 0, 0, 60, 40);
      for (const [x, y] of [[17,11], [17,29], [36,20]]) {
        oval(c, "#f5f2e8", x, y, 7, 7); oval(c, "#b8322c", x + 2.5, y, 5.8, 5.8); oval(c, "#f5f2e8", x + 6, y, 1.6, 1.6);
      }
    } else if (name === "Mahdist") { // appliqued banner of the Ansar
      box(c, "#f4f0e0", 0, 0, 60, 40); box(c, "#2f6b46", 0, 0, 60, 5); box(c, "#2f6b46", 0, 35, 60, 5); box(c, "#2f6b46", 55, 0, 5, 40);
      for (const [y, colour] of [[12,"#a63f2c"], [21,"#2b2b28"], [29,"#3d6a86"]]) {
        c.strokeStyle = colour; c.lineWidth = 2.4; c.beginPath(); c.moveTo(6, y);
        for (let x = 6; x < 46; x += 8) c.quadraticCurveTo(x + 4, y + (x % 16 === 6 ? -5 : 4), x + 8, y);
        c.stroke();
      }
    } else if (name === "Boxer") {
      box(c, "#c3302a", 0, 0, 60, 40); box(c, "#e9c95a", 6, 5, 48, 30);
      for (const y of [11, 19, 28]) box(c, "#8f1f1c", 20, y, 20, 2.5);
      box(c, "#8f1f1c", 29, 9, 2.5, 23);
    } else if (name === "Qing") { // yellow dragon flag
      box(c, "#e9c348", 0, 0, 60, 40);
      c.strokeStyle = "#2b4a7a"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(10, 30);
      c.bezierCurveTo(18, 6, 28, 38, 36, 18); c.quadraticCurveTo(40, 8, 48, 14); c.stroke();
      oval(c, "#2b4a7a", 49, 15, 4, 3); oval(c, "#c22f2b", 51, 8, 3.5, 3.5);
    } else if (name === "Forest") { // a gold oak on green
      box(c, "#3f6238", 0, 0, 60, 40); box(c, "#d9b354", 0, 0, 60, 3); box(c, "#d9b354", 0, 37, 60, 3);
      box(c, "#e6c36a", 27.5, 20, 5, 14);
      for (const [x, y, r] of [[30, 13, 8], [22, 18, 6], [38, 18, 6]]) oval(c, "#e6c36a", x, y, r, r);
    } else if (name === "LoneStar") { // one white star on the blue, white over red
      box(c, "#f5f2e8", 0, 0, 60, 20); box(c, "#bf2b33", 0, 20, 60, 20); box(c, "#1f3a78", 0, 0, 22, 40);
      c.fillStyle = "#fbf8ee"; c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3.4 : 8.5;
        c[i ? "lineTo" : "moveTo"](11 + Math.cos(a) * r, 20 + Math.sin(a) * r);
      }
      c.closePath(); c.fill();
    } else if (name === "Mexican") { // eagle on the cactus inside a laurel
      box(c, "#2f7a4a", 0, 0, 20, 40); box(c, "#f5f2e8", 20, 0, 20, 40); box(c, "#c8332d", 40, 0, 20, 40);
      c.strokeStyle = "#4f7a3a"; c.lineWidth = 2; c.beginPath(); c.arc(30, 20, 8, .15 * Math.PI, .85 * Math.PI); c.stroke();
      oval(c, "#6b4a2a", 30, 19, 3.5, 4.5); oval(c, "#6b4a2a", 31, 14, 2, 2.2);
      shape(c, "#6b4a2a", [28,18, 22,13, 24,19, 28,22]); shape(c, "#6b4a2a", [32,18, 38,13, 36,19, 32,22]);
    } else if (name === "Spanish") { // red and gold with the crowned arms
      box(c, "#b8282c", 0, 0, 60, 40); box(c, "#efbc2e", 0, 10, 60, 20);
      shape(c, "#b8282c", [13,15, 23,15, 23,23, 18,27, 13,23]); box(c, "#f5f2e8", 18, 15, 5, 6);
      shape(c, "#d8a22a", [13,14, 14,11, 16,13, 18,10, 20,13, 22,11, 23,14]);
    } else if (name === "Philippine") { // the 1898 revolutionary colours: sun and three stars
      box(c, "#2b4a9a", 0, 0, 60, 20); box(c, "#c22f2b", 0, 20, 60, 20); shape(c, "#f5f2e8", [0,0, 32,20, 0,40]);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8;
        stroke(c, "#e9b72c", 1.6, 11, 20, 11 + Math.cos(a) * 8, 20 + Math.sin(a) * 8);
      }
      oval(c, "#e9b72c", 11, 20, 4, 4);
      for (const [x, y] of [[3,6], [3,34], [26,20]]) oval(c, "#e9b72c", x, y, 1.8, 1.8);
    } else if (name === "Tirah") { // a tribal war banner: white hand on green, red border
      box(c, "#9e2f27", 0, 0, 60, 40); box(c, "#2f5d42", 5, 5, 50, 30);
      oval(c, "#f0ead6", 28, 24, 6, 6);
      for (const [x, y] of [[20,18], [24,10], [28,9], [32,10]]) stroke(c, "#f0ead6", 3, 28, 24, x, y);
      stroke(c, "#f0ead6", 3, 30, 27, 37, 20);
    } else if (name === "German") {
      box(c, "#1c1b19", 0, 0, 60, 14); box(c, "#f5f2e8", 0, 14, 60, 13); box(c, "#c22f2b", 0, 27, 60, 13);
    } else if (name === "Japanese") { // army colour: rising sun
      box(c, "#f5f2e8", 0, 0, 60, 40);
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16;
        shape(c, "#c22f2b", [27,20, 27 + Math.cos(a - .1) * 60, 20 + Math.sin(a - .1) * 60, 27 + Math.cos(a + .1) * 60, 20 + Math.sin(a + .1) * 60]);
      }
      oval(c, "#c22f2b", 27, 20, 10, 10);
    }
  }
  const flags = {};
  for (const army of Object.values(armies)) {
    if (!army.flag || flags[army.flag]) continue;
    const canvas = document.createElement("canvas"); canvas.width = 60; canvas.height = 40;
    paintFlag(canvas.getContext("2d"), army.flag);
    flags[army.flag] = canvas;
  }

  // How cloth hangs and billows at u (0 at the hoist, 1 at the fly): a long swell with a quicker ripple over it,
  // both growing towards the free end, which also droops a little.
  const cloth = (u, phase, height) => u * height * (Math.sin(phase - u * 6.5) * .14 + Math.sin(phase * 1.7 - u * 13) * .05 + u * .08);

  function drawFlag(c, army, x, y, width, height, phase) {
    const image = flags[armies[army].flag];
    if (!image) return;
    const slices = 18, source = 60 / slices, step = width / slices;
    let left = x;
    for (let i = 0; i < slices; i++) {
      const u = i / slices, y0 = cloth(u, phase, height), y1 = cloth((i + 1) / slices, phase, height);
      const slope = (y1 - y0) / step, w = step / Math.sqrt(1 + slope * slope * .6), swell = 1 + Math.sin(phase - u * 6.5 + 1.2) * .04 * u;
      // Each strip is sheared to meet its neighbours, then lit or shaded by the way it turns.
      c.save(); c.transform(1, (y1 - y0) / w, 0, 1, left, y + y0);
      c.drawImage(image, i * source, 0, source, 40, 0, 0, w + .5, height * swell);
      const fold = Math.max(-1, Math.min(1, slope * 1.8)) * Math.min(1, u * 3);
      c.fillStyle = fold > 0 ? `rgba(20,14,8,${fold * .34})` : `rgba(255,250,232,${-fold * .26})`;
      c.fillRect(0, 0, w + .2, height * swell);
      c.restore();
      left += w;
    }
  }

  // The colours an army plants on a taken fort; those without a flag raise their own standard.
  function drawStandard(c, army, x, y, width, height, phase) {
    const a = armies[army];
    if (a.flag) return drawFlag(c, army, x, y, width, height, phase);
    const sway = i => cloth(i / 5, phase, height);
    const band = (colour, top, depth) => shape(c, colour, [
      ...[0,1,2,3,4,5].flatMap(i => [x + width * i / 5, y + height * top + sway(i)]),
      ...[5,4,3,2,1,0].flatMap(i => [x + width * i / 5, y + height * (top + depth) + sway(i)])]);
    band(a.sash || a.cavalry || (a.zulu ? "#efe9d8" : a.coat), 0, 1);
    band(a.trim, .38, .24);
    if (a.zulu) { // a war shield on the cloth
      const cx = x + width * .45, cy = y + height * .5 + sway(2);
      stroke(c, "#6b4a2d", 2, cx - 18, cy + 18, cx + 18, cy - 18); stroke(c, "#6b4a2d", 2, cx + 18, cy + 18, cx - 18, cy - 18);
      oval(c, "#4a3326", cx, cy, height * .24, height * .42); oval(c, "#efe9d8", cx, cy - 5, 4, 6);
    } else if (a.plains) for (const i of [1, 2, 3, 4]) feather(c, x + width * i / 5, y + height + sway(i), 2, 12);
  }

  // Weapon thrust into the air and the free fist pumping.
  let summoning = false;
  function raise(c, a, sleeve, wave, held, weapon) {
    const skin = a.skin || "#dcb592", x = 9 + wave * 2, y = -43 - wave * 4;
    // A commander calling up his men holds steel aloft and keeps the other arm by his side.
    if (summoning && held !== "spear") held = "sword";
    if (weapon === "c96") {
      c96(c, x, y, -1.3 + wave * .15);
    } else if (held === "sword" && weapon === "revolver" && !a.katana) {
      frenchSabre(c, x, y, -1.3 + wave * .2);
    } else if (held === "rifle" && weapon === "revolver") {
      sixShooter(c, x, y, -1.3 + wave * .15);
    } else if (held === "rifle") {
      c.save(); c.translate(x, y); c.rotate(-Math.PI / 2 + .25 + wave * .15);
      if (weapon) { c.translate(-9, 0); drawLongArm(c, weapon, 30); }
      else { stroke(c, "#6b4a2d", 3, -13, 0, 2, 0); stroke(c, "#35332e", 2, 1, -.5, 18, -.5); stroke(c, "#d8dad2", 1.2, 18, -.5, 27, -1); }
      c.restore();
    } else if (held === "sword" && a.katana) {
      nihonto(c, x, y, -1.3 + wave * .2, 29);
    } else if (held === "sword") {
      stroke(c, "#eef0e8", 2.2, x + 1, y - 1, x + 9 + wave * 5, y - 23); stroke(c, "#d4ad51", 2.8, x - 2, y - 2, x + 4, y);
    } else {
      stroke(c, "#6b4a2d", 1.8, x - 3, y + 14, x + 6, y - 22);
      shape(c, "#d9dcd4", [x + 4,y - 20, x + 9,y - 34, x + 9,y - 19]);
    }
    stroke(c, sleeve, 3.4, 1, -27, x, y); oval(c, skin, x, y, 2, 2);
    if (summoning) {
      oval(c, "#fff7d6", x + 9 + wave * 5, y - 23, 2.2, 2.2);
      stroke(c, sleeve, 3.4, -2, -27, -7, -18); oval(c, skin, -7, -17, 2, 2);
      return;
    }
    stroke(c, sleeve, 3.4, -2, -27, -10, -34 - wave); stroke(c, sleeve, 3.2, -10, -34 - wave, -9 + wave * 3, -46 + wave * 3);
    oval(c, skin, -9 + wave * 3, -46 + wave * 3, 2.4, 2.4);
  }

  function headgear(c, a, mounted) {
    const hat = mounted ? a.mounted || a.hat : a.hat;
    if (hat === "turban") {
      if (a.tall) { // wound high, with a tail of cloth falling behind
        oval(c, a.turban, 0, -43, 5.6, 4.6); stroke(c, a.turban, 3, -4.5, -38, -8.5, -27);
      }
      oval(c, a.turban, .2, -38.5, 7.2, 4.6); oval(c, a.turban, 1, -42, 4.6, 3);
      if (a.turbanBand) { stroke(c, a.turbanBand, 1.6, -5.5, -41.5, 6, -38.5); if (a.tall) oval(c, a.turbanBand, 2, -47, 1.6, 2.4); }
      stroke(c, "#00000033", 1, -6, -40, 6, -37);
    } else if (hat === "straw") { // wide plaited brim, black band and cockade
      oval(c, "#d9bd7c", .5, -36.5, 10.5, 2.6); shape(c, "#d9bd7c", [-5,-37, -4,-44, 5,-44, 6,-37]);
      box(c, "#2b2621", -5, -39.5, 11, 2); oval(c, "#c5352d", 4, -39, 1.5, 1.5); oval(c, "#efbc2e", 4, -39, .6, .6);
    } else if (hat === "salakot") { // domed, broad woven hat with a metal spike
      shape(c, "#b58a4a", [-11,-35, -5,-42, .5,-44, 6,-42, 12,-35]);
      stroke(c, "#8a6432", 1, -8, -37.5, 9, -37.5); stroke(c, "#8a6432", 1, -5, -40.5, 6, -40.5);
      stroke(c, "#d9d4c2", 1.4, .5, -44, .5, -48);
    } else if (hat === "headband") { // shaved brow, red cloth and queue
      stroke(c, "#17130f", 2.4, -4, -36, -9, -22); oval(c, "#17130f", -1, -37.5, 5, 3);
      box(c, a.turban, -4.5, -38, 10, 3); stroke(c, a.turban, 2, -4, -37, -10, -34);
    } else if (hat === "shako") { // Belgian infantry, oilcloth covered
      shape(c, "#161514", [-5,-36, -4,-47, 5,-46, 6,-36]); box(c, "#2b2a28", -4, -47, 9, 2);
      shape(c, "#161514", [4,-36, 11,-34, 4,-34]); oval(c, "#d4ad51", 2, -42, 1.3, 1.3);
    } else if (hat === "tschako") { // Jäger shako under its cloth cover, with the battalion number
      shape(c, a.capColor, [-5.5,-36, -4.5,-45, 5,-44, 6.5,-36]); oval(c, a.capColor, .3, -44.5, 4.8, 1.8);
      shape(c, "#2a2a22", [4,-36, 11,-34, 4,-34]); box(c, "#3f7a42", 1.5, -41, 1, 3); box(c, "#3f7a42", 3.5, -41, 1.5, 3);
    } else if (hat === "peaked") { // 1914 service dress cap
      shape(c, a.capColor, [-7,-38, -5.5,-43, 6,-43.5, 7,-39, 5.5,-36, -5,-36]);
      box(c, "#6f6340", -5, -37.5, 11, 2); shape(c, "#3a2a1b", [4,-36, 11,-33.5, 4,-33.5]); oval(c, "#d4ad51", 1.5, -40, 1.2, 1.2);
    } else if (hat === "shako36") { // tall leather shako with cords and pompom
      shape(c, "#1b1a19", [-4,-37, -5.5,-49, 6.5,-49, 5.5,-37]); box(c, "#d4ad51", -5, -47, 11, 1.5);
      shape(c, "#161514", [4,-37, 11,-35, 4,-35]); oval(c, "#d4ad51", 2, -42, 1.6, 2); oval(c, "#c5352d", .5, -52, 2.6, 3.4);
    } else if (hat === "coonskin") { // fur cap with the tail hanging behind
      oval(c, "#8a6a47", .5, -38.5, 6.5, 5); box(c, "#6d5136", -6, -38, 13, 3);
      stroke(c, "#8a6a47", 3.6, -5, -37, -10, -27); stroke(c, "#3f2e22", 3.6, -7, -33.5, -7.8, -32); stroke(c, "#3f2e22", 3.6, -9, -29.5, -10, -27.5);
    } else if (hat === "bicorne") { // a general's cocked hat
      shape(c, "#161514", [-10,-37, -5,-45, 1,-43, 7,-45, 11,-37]); box(c, "#d4ad51", -9, -38.5, 19, 1.4);
      oval(c, "#f5f2e8", -1, -45, 4, 2); oval(c, "#c5352d", 2, -46, 2, 1.6);
    } else if (hat === "campaign") {
      oval(c, a.capColor, .5, -36.5, 9.5, 2.4); oval(c, a.capColor, 0, -39.5, 5.5, 4.2); box(c, "#3a2f22", -5, -39, 10, 1.6);
    } else if (hat === "czapka_covered") {
      box(c, "#77775c", -5, -40, 11, 5); box(c, "#77775c", -3, -44, 7, 4); box(c, "#6b6b52", -6, -47, 13, 3);
    } else if (hat === "czapka") { // uhlan
      box(c, "#1d1c1a", -5, -40, 11, 5); box(c, "#1d1c1a", -3, -44, 7, 4); box(c, "#24344f", -6, -47, 13, 3);
      box(c, "#cfa84e", 2, -40, 4, 3); box(c, "#f2eee0", -2, -51, 3, 4);
    } else if (hat === "cuirassier") { // helmet with horsehair crest
      oval(c, "#b9bcb5", .5, -38, 6, 5); box(c, "#c9a34c", -5, -37, 12, 2); box(c, "#c9a34c", -1, -45, 4, 3);
      shape(c, "#1f1c19", [1,-45, -7,-43, -11,-30, -7,-33, -5,-40]);
    } else if (hat === "papakha") { // cossack
      oval(c, "#24201d", .5, -40, 7, 6); box(c, "#24201d", -6, -40, 13, 4); box(c, "#b8382c", -3, -46, 7, 2);
    } else if (hat === "pickelhaube" || hat === "covered") {
      const shell = hat === "covered" ? a.capColor : "#171716";
      c.save(); if (a.style === "germanOfficer") c.translate(0, -3);
      oval(c, shell, .5, -37, 6.5, 6); box(c, shell, -7, -37, 14, 3); shape(c, shell, [4,-35, 10,-33, 4,-33]);
      const general = a.general && a.style === "germanOfficer";
      box(c, shell, -1, -45, 3, 3); shape(c, general ? "#e5dfd1" : hat === "covered" ? shell : "#e2c064", [-.5,-44, .8,general ? -57 : -51, 2,-44]);
      if (hat === "covered") { if (a.number) { box(c, "#b23a32", 1, -40, 1, 3); box(c, "#b23a32", 3, -40, 1.5, 3); } else if (!general) box(c, "#b23a32", 1, -40, 3, 2); }
      else box(c, "#d4ad51", 2, -40, 4, 4);
      c.restore();
    } else if (hat === "fez") {
      shape(c, "#b42f27", [-5,-35, -3.5,-45, 4.5,-45, 6,-35]);
      stroke(c, "#171716", 1.3, .5, -45, -6, -42); stroke(c, "#171716", 2.2, -6, -42, -7, -36);
    } else if (hat === "kepi") {
      shape(c, a.capColor || "#c23b30", [-4,-39, -3,-45, 6,-43, 6,-39]); box(c, a.band || "#1f2d49", -5, -39, 11, 4);
      shape(c, "#161514", [4,-36, 11,-34, 4,-34]); box(c, "#d4ad51", 1, -39, 2, 3);
    } else if (hat === "pith") { // white foreign service helmet
      const cover = a.capColor || "#f4f1e4";
      oval(c, cover, .5, -39, 6.5, 7); box(c, cover, -8, -38, 17, 3); box(c, "#cbb98d", -6, -38, 13, 1.5);
      box(c, "#d4ad51", -.5, -49, 2, 4);
    } else if (hat === "forage") { // peaked forage cap
      shape(c, "#2f4935", [-6,-37, -7,-44, 6,-43, 6,-37]); box(c, "#b8382c", -5.5, -38, 12, 3);
      shape(c, "#161514", [4,-35, 10,-33, 4,-33]); oval(c, "#e2c064", 2, -40, 1.2, 1.2);
    } else if (hat === "cap") {
      shape(c, a.capColor, [-5.5,-37, -6,-43, 6,-42, 6,-37]); box(c, a.band, -5.5, -39, 11.5, 2.5);
      shape(c, "#161514", [4,-36, 10.5,-34, 4,-34]); oval(c, "#e2c064", 2, -38, 1, 1);
    } else if (hat === "jingasa") { // low lacquered war hat with the gold crest
      shape(c, "#161514", [-10.5,-36, -3,-43, .5,-44.5, 4,-43, 11.5,-36]); stroke(c, "#8d2f27", 1.2, -9.5,-36.4, 10.5,-36.4);
      oval(c, "#e2c064", 2.5, -40, 1.6, 1.6);
    } else if (hat === "hachimaki") { // white head cloth knotted behind, dark hair
      oval(c, "#17130f", 0, -38.5, 5.6, 4.4); box(c, "#f1ede2", -5, -39, 11, 2.6);
      stroke(c, "#f1ede2", 1.6, -5, -38, -10, -33); stroke(c, "#f1ede2", 1.4, -5, -38, -11, -37);
      oval(c, "#c8332d", 3.4, -37.8, 1, 1);
    } else if (hat === "topknot") { // grey-white hair tied high, a red band across the brow
      shape(c, "#e8e6e0", [-5,-35, -5.5,-41, 0,-43, 5.5,-41, 6,-38, -1,-38, -2,-31, -6,-29]);
      stroke(c, "#e8e6e0", 3.4, -1, -42, -4, -49); stroke(c, "#e8e6e0", 2.6, -4, -49, -10, -45);
      box(c, "#8e2b22", -5, -39.5, 11.5, 2.2); stroke(c, "#8e2b22", 1.6, -5, -38.5, -11, -34);
    } else if (hat === "shaguma") { // the flowing bear-hair mane worn by Imperial officers
      oval(c, "#c8332d", .5, -39.5, 7.5, 5.5); shape(c, "#c8332d", [-4,-42, -13,-33, -12,-22, -8,-28, -7,-20, -3,-36]);
      shape(c, "#161514", [1,-40, 11,-35.5, 1,-37]); oval(c, "#e2c064", 3, -40.5, 1.4, 1.4);
    } else { // defenders' slouch hat with a sprig
      oval(c, "#3f5737", .5, -36, 9, 2.5); oval(c, "#3f5737", 0, -39, 5.5, 4.5);
      shape(c, "#c2b766", [-3,-40, -9,-47, -4,-45]);
    }
  }

  function legs(c, a, walk, kneel) {
    const hips = [-2.5, 2.5], hipY = kneel ? -14 + KNEEL_DROP : -14;
    const feet = kneel ? [-11, 9] : [-4 + walk, 4 - walk];
    for (let i = 0; i < 2; i++) {
      const kneeX = kneel ? (i ? 9 : -1) : (hips[i] + feet[i]) / 2 + 1;
      const kneeY = kneel ? (i ? -9 : -1) : -7;
      // Wide pleated trousers, flaring to the ankle.
      if (a.hakama) {
        stroke(c, a.pants, 6, hips[i], hipY, kneeX, kneeY); stroke(c, a.pants, 7.2, kneeX, kneeY, feet[i], -3);
        stroke(c, "#00000040", 1, hips[i], hipY, feet[i], -3); stroke(c, a.boots, 3.4, feet[i] - 1, 0, feet[i] + 3, 0);
        continue;
      }
      stroke(c, a.pants, 4.6, hips[i], hipY, kneeX, kneeY);
      stroke(c, a.pants, 4, kneeX, kneeY, feet[i], -1);
      if (a.stripe) stroke(c, a.stripe, 1, hips[i], hipY, kneeX, kneeY);
      if (a.gaiters) stroke(c, a.gaiters, 4.4, (kneeX + feet[i]) / 2, (kneeY - 1) / 2, feet[i], -2);
      else if (a.highBoots) stroke(c, a.boots, 4.6, kneeX, kneeY, feet[i], -1);
      stroke(c, a.boots, 3.4, feet[i] - 1, 0, feet[i] + 3, 0);
    }
  }

  function backpack(c, a) {
    const style = a.style;
    if (style === "germanOfficer") {
      stroke(c, "#4b5052", 3, -2, -18, -14, -4);
      box(c, "#6b4930", 3, -18, 5, 7);
      return;
    }
    // Samurai and Japanese officers carry no pack, only the curved scabbard thrust through the sash.
    if (style === "samurai" || style === "officer69") {
      c.strokeStyle = "#17110f"; c.lineWidth = 3.2;
      c.beginPath(); c.moveTo(3, -18); c.quadraticCurveTo(-9, -15, -19, -5); c.stroke();
      stroke(c, "#c9a34c", 3.4, -17.6, -6.4, -19.2, -4.8);
      if (style === "samurai") { stroke(c, "#17110f", 3, 3, -18, 10, -21); stroke(c, "#ece3cc", 1, 5.5, -18.8, 7.5, -19.7); oval(c, "#2a2320", 3.6, -18.2, 1.1, 2.6); }
      return;
    }
    if (style === "russian") { box(c, a.pack, -10, -22, 6, 9); return; }
    box(c, a.pack, -11, -28, 6, 12);
    if (style === "prussian") { oval(c, "#77756a", -8, -29, 4.5, 2.6); box(c, "#22211f", -11, -23, 6, 1.5); }
    if (style === "french") { oval(c, "#8d8a78", -8.5, -31, 5, 3); box(c, "#b7b5a8", -11, -34, 5, 3); }
    if (style === "ottoman") oval(c, "#8f8567", -8, -29, 4.5, 2.6);
    if (style === "british") box(c, "#f4f0e2", -11, -26, 6, 1.5);
    if (style === "forest" || style === "plain") oval(c, "#9aa374", -8, -29, 4.5, 2.6);
  }

  function torso(c, a, coat, kind) {
    const style = a.style, greatcoat = (style === "french" || style === "greatcoat") && kind !== "cavalry", longCoat = greatcoat || style === "germanOfficer";
    shape(c, coat, [-6,-30, 6,-30, 6.5,-18, longCoat ? 8 : 7, longCoat ? -8 : -12, longCoat ? -8 : -7, longCoat ? -8 : -12, -5.5,-18]);
    if (greatcoat) shape(c, a.pants, [2,-16, 7,-8, 1,-8]);
    if (a.stripes && kind !== "cavalry") for (let x = -3.5; x < 6; x += 2.8) stroke(c, a.stripes, .8, x, -29, x + .4, -13);
    box(c, a.trim, -3, -31, 7, 2.5);
    if (style === "samurai") { // crossed collar and sash; the old master wears laced lacquer over it
      stroke(c, a.trim, 1.4, -3, -29, 3, -19); box(c, a.strap, -6, -18, 12.5, 3);
      if (a.armour) {
        shape(c, a.armour, [-6,-27, 6,-27, 6.5,-17, -6,-17]);
        for (let y = -25; y < -17; y += 2.8) stroke(c, a.trim, .8, -5.5, y, 6, y);
        for (const x of [-9, 4]) { box(c, a.armour, x, -31, 6, 8); stroke(c, a.trim, .8, x, -27, x + 6, -27); }
        for (const x of [-6.5, -1.5, 3.5]) box(c, a.armour, x, -15, 4, 6);
      }
    } else if (style === "officer69") {
      for (let y = -27; y < -19; y += 3) { stroke(c, a.trim, 1, -1.5, y, 5, y); oval(c, "#f8dc8a", -1.5, y, .9, .9); }
      box(c, a.strap, -6, -19, 12.5, 4); stroke(c, a.strap, 2, -3, -16, -5, -10);
      for (const x of [-8, 3]) { box(c, a.trim, x, -31, 6, 3); for (let i = 0; i < 4; i++) stroke(c, a.trim, .7, x + .8 + i * 1.5, -28, x + .8 + i * 1.5, -26.4); }
    } else if (style === "germanOfficer") {
      stroke(c, a.trim, .8, 2, -29, 2, -8);
      box(c, a.strap, -6, -18, 12.5, 2.5); box(c, "#d4ad51", 0, -18, 3, 2.5);
      for (const y of [-27, -23, -20, -13]) oval(c, "#d8dbd3", 2, y, .8);
      for (const x of [-5, 3]) {
        shape(c, a.trim, [x,-25, x+4,-25, x+3.5,-22.5, x+.5,-22.5]); box(c, coat, x+.5, -24.5, 3, 1.3);
      }
      for (const x of [-8, 3]) {
        stroke(c, "#d8dbd3", 2, x, -30, x+5, -30.5);
        for (let i=0;i<4;i++) stroke(c, "#969f97", .7, x+i*1.3, -31, x+1+i*1.3, -29.5);
      }
      for (const x of [-2, 1]) stroke(c, "#d8dbd3", .7, x, -30.5, x+1, -29);
    } else if (style === "prussian") {
      stroke(c, a.trim, 1, 2, -29, 2, -12);
      box(c, a.strap, -6, -18, 12.5, 2.5); box(c, "#d4ad51", 1, -18, 3, 2.5);
    } else if (style === "ottoman") {
      stroke(c, a.trim, 1.4, -2, -29, 4, -20); box(c, "#c2382d", -6, -19, 12.5, 4.5); box(c, a.strap, -6, -18, 12.5, 1.5);
    } else if (style === "french") {
      box(c, "#d9473a", -7, -30.5, 6, 3); box(c, a.strap, -6.5, -19, 13, 2.8);
      for (let y = -27; y < -20; y += 3.5) { oval(c, "#d4ad51", -.5, y, .8, .8); oval(c, "#d4ad51", 3.5, y, .8, .8); }
    } else if (style === "british") {
      stroke(c, a.strap, 2, -5, -29, 5, -17); stroke(c, a.strap, 2, 5, -29, -5, -17);
      box(c, a.strap, -6, -18, 12.5, 2.5); box(c, "#d4ad51", 0, -18, 3, 2.5);
    } else if (style === "russian") {
      stroke(c, "#989387", 4.5, -5, -28, 6, -16); box(c, a.strap, -6, -17, 12.5, 2.5);
    } else if (style === "plain") {
      stroke(c, a.strap, 1.4, -4, -29, -1, -18); box(c, a.strap, -6, -18, 12.5, 2.5);
      box(c, a.strap, 1, -18, 4, 4.5);
    } else {
      stroke(c, a.strap, 2, -5, -29, 5, -17); box(c, a.strap, -6, -18, 12.5, 2.5);
    }
  }

  // Zulu warrior: cowhide shield and iklwa. Veterans carry white shields, the young regiments dark ones.
  // Where a man's elbows and hands go: simply empty, at his throat or chest, or flung up.
  const grips = {
    loose:[[7,-21, 14,-23], [-8,-22, -10,-15]],
    throat:[[10,-23, 3,-30], [7,-19, 0,-29]],
    chest:[[10,-19, 3,-22], [6,-17, 0,-21]],
    reel:[[10,-33, 13,-45], [-11,-32, -13,-44]]
  };
  let grip = grips.loose;
  // The empty hands of a man who has let go of whatever he carried.
  function looseArms(c, a, sleeve) {
    const skin = a.skin || "#dcb592";
    for (const [i, [ex, ey, hx, hy]] of [...grip.entries()].reverse()) {
      stroke(c, sleeve, 3.6, i * -2, -27 - i, ex, ey); stroke(c, sleeve, 3.2, ex, ey, hx, hy); oval(c, skin, hx, hy, 2.2, 2.2);
    }
    if (grip === grips.throat || grip === grips.chest) oval(c, "#a8261d", 2, grip === grips.throat ? -29 : -21, 2.6, 2);
  }

  // An attacker's firearm: levelled until he has fired, then recoil and reloading. since = seconds after his shot.
  function firing(c, a, flash, since, weapon) {
    if (since < Infinity) boltRifle(c, a, since, weapon); else aimedRifle(c, a, flash, weapon);
  }

  function warrior(c, a, kind, walk, hit, charging, firearm, flash, stab, cheer, unarmed, since) {
    const skin = hit > 0 ? "#c98f72" : a.coat;
    const veteran = kind === "armored" || kind === "flag" || kind === "captain";
    for (const [hip, foot] of [[-2.5, -4 + walk], [2.5, 4 - walk]]) {
      stroke(c, skin, 4.2, hip, -15, (hip + foot) / 2 + 1, -7); stroke(c, skin, 3.4, (hip + foot) / 2 + 1, -7, foot, -1);
      stroke(c, "#f1ecda", 4.6, (hip + foot) / 2 + 1, -8, (hip + foot) / 2 + 1, -6);
      stroke(c, a.boots, 3, foot - 1, 0, foot + 3, 0);
    }
    shape(c, skin, [-5.5,-30, 5.5,-30, 5,-15, -4.5,-15]);
    shape(c, "#8a6238", [-6,-17, 6,-17, 7,-9, 3,-11, 0,-8, -3,-11, -7,-9]);
    stroke(c, "#e9e2cc", 1.4, -4, -29, 4, -23); stroke(c, "#e9e2cc", 1.4, 4, -29, -3, -23);
    oval(c, skin, .5, -34, 4.6, 4.8); oval(c, "#1c1512", 2.6, -35, .8, .8);
    box(c, "#9b6b3c", -4.5, -39, 10, 2.6);
    if (kind === "flag") {
      for (const [x, h] of [[-3, 11], [0, 15], [3, 12]]) { stroke(c, "#f4f1e4", 2.4, x, -39, x - 3, -39 - h); oval(c, "#8fa6b8", x - 3, -39 - h, 1.8, 3); }
    } else if (kind === "captain") { // an induna's crane plumes and brass armbands
      for (const x of [-3, 1]) { stroke(c, "#8fa6b8", 2.6, x, -39, x - 7, -55); oval(c, "#c3302a", x - 7, -55, 2.2, 3.4); }
      box(c, "#d9b354", -8, -27, 4, 3); box(c, "#d9b354", 4, -27, 4, 3);
    } else if (veteran) oval(c, "#1c1b19", -3, -43, 2.4, 4.5);
    else stroke(c, "#e9e2cc", 1.8, -3, -39, -7, -46);
    if (unarmed) return looseArms(c, a, skin);
    if (cheer !== undefined) return raise(c, a, skin, cheer, "spear");
    if (kind === "bugler") { // ox-horn war caller
      stroke(c, skin, 3.4, 0, -27, 7, -29);
      c.strokeStyle = "#e9ddb8"; c.lineWidth = 3.4; c.beginPath(); c.arc(11, -34, 7, 2.6, .2, true); c.stroke();
      return;
    }
    if (firearm) { // a Martini-Henry at the shoulder, the shield slung low
      oval(c, "#4a3326", -7, -18, 4.5, 11); oval(c, "#e6dcc4", -7, -21, 1.8, 3);
      firing(c, {coat:skin, skin}, flash, since, "martini");
      return;
    }
    // Spear drawn back, or thrust forward at the charge and in the stab.
    const level = charging || stab !== undefined, reach = (level ? 9 : 0) + thrust(stab);
    stroke(c, "#6b4a2d", 1.8, -12 + reach, level ? -24 : -38, 14 + reach, -26);
    shape(c, "#d9dcd4", [13 + reach,-28, 24 + reach,-24.5, 14 + reach,-23.5]);
    if (stab === undefined) stroke(c, skin, 3.4, -2, -28, -5 + reach, -28);
    else { stroke(c, skin, 3.4, -2, -28, reach - 4, -25); oval(c, skin, reach - 3, -25, 2, 2); }
    if (kind === "flag") return;
    const big = veteran ? 1.15 : 1, base = veteran ? "#efe9d8" : "#4a3326", patch = veteran ? "#6d4a33" : "#e6dcc4";
    c.save(); c.translate(8, -21); c.scale(big, big);
    oval(c, base, 0, 0, 6.5, 15); oval(c, patch, 1.5, -5, 2.6, 4); oval(c, patch, -2, 6, 2.4, 3.5);
    stroke(c, "#8a6238", 1.8, 0, -19, 0, 19); box(c, "#e9e2cc", -1.5, -22, 3, 4);
    for (const y of [-9, -4, 1, 6, 11]) stroke(c, patch, 1.4, -2, y, 2, y + 1);
    c.restore();
  }

  function head(c, a) {
    if (a.hat === "topknot") oval(c, a.skin || "#dcb592", .25, -36, 4.5, 6);
    box(c, a.skin || "#dcb592", -4, -36, 8.5, 6.5); box(c, a.skin || "#dcb592", 4, -34, 1.5, 2);
    oval(c, "#2a241e", 2.3, -34, .8, .8); box(c, "#5a3f2a", 1.5, -32.3, 4, 1.4);
    if (a.beard) shape(c, a.beard, [-1,-32.5, 6,-32.5, 5,-26, 1,-25]);
    if (a.moustache) shape(c, a.moustache, [0,-33, 5,-33, 6,-31, 3,-31.7, -.5,-31]);
  }

  // Epaulettes, sash and medals mark out a general.
  function regalia(c, a) {
    if (a.style === "germanOfficer") {
      stroke(c, "#e1ded1", 1.3, -2, -29, -2, -26);
      for (const [x,y] of [[-2,-26],[-1,-22],[4,-15]]) {
        stroke(c, "#e1ded1", 2.2, x-1.5, y, x+1.5, y); stroke(c, "#e1ded1", 2.2, x, y-1.5, x, y+1.5);
        stroke(c, "#252b29", 1.2, x-1.3, y, x+1.3, y); stroke(c, "#252b29", 1.2, x, y-1.3, x, y+1.3);
      }
      return;
    }
    stroke(c, a.sash || "#c2382d", 2.6, -5, -28, 6, -17);
    box(c, "#e2c064", -8, -31, 6, 3); box(c, "#e2c064", 3, -31, 6, 3);
    for (const x of [-1, 2.5]) oval(c, "#f4d77a", x, -24, 1.3, 1.3);
  }

  function feather(c, x, y, dx, dy) {
    stroke(c, "#f2eee0", 2.4, x, y, x + dx, y + dy); stroke(c, "#201c18", 2.4, x + dx * .75, y + dy * .75, x + dx, y + dy);
  }

  // Lakota and Cheyenne: fringed buckskin, braids and eagle feathers, with repeating rifle, lance or war club.
  function plains(c, a, kind, walk, hit, charging, flash, stab, cheer, unarmed, pose, since, weapon) {
    if (kind !== "cavalry") legs(c, a, walk, false);
    const coat = hit > 0 ? "#f1d3bd" : kind === "armored" ? "#8e4a34" : a.coat;
    shape(c, coat, [-5.5,-30, 5.5,-30, 6.5,-13, -6.5,-13]);
    shape(c, a.trim, [-4,-15, 4,-15, 3,-7, -3,-7]);
    for (let x = -6; x <= 6; x += 3) stroke(c, "#e3c997", 1, x, -13, x - 1, -9);
    stroke(c, "#2f5d78", 1.8, -4, -29, 4, -29);
    box(c, a.skin, -4, -36, 8.5, 6.5); oval(c, "#2a241e", 2.3, -34, .8, .8);
    shape(c, "#17120e", [-5,-33, -5,-38, 0,-39.5, 5,-37.5, 4.5,-35.5, -1,-36, -2,-31]);
    stroke(c, "#17120e", 2.6, -3, -33, -5, -22); stroke(c, a.trim, 2.8, -4.6, -25, -4.9, -23);
    if (a.general) { // Crazy Horse: a single hawk feather and his lightning mark
      feather(c, -3, -39, -6, -7);
      c.strokeStyle = "#f4f0e0"; c.lineWidth = 1; c.beginPath(); c.moveTo(3, -36); c.lineTo(1, -33); c.lineTo(3, -33); c.lineTo(1.5, -30); c.stroke();
    } else if (kind === "captain") { // a war chief's trailing bonnet
      for (let i = 0; i < 9; i++) feather(c, -4 + i, -39, -14 + i * 2.2, -10 - Math.sin(i / 8 * Math.PI) * 6);
      for (let i = 0; i < 5; i++) feather(c, -5 - i, -36 + i * 5, -8, 3);
      box(c, "#a63f2c", -5, -40, 10, 2.4);
    } else if (kind === "armored" || kind === "flag") {
      for (let i = 0; i < 6; i++) feather(c, -4 + i * 1.4, -39, -12 + i * 2.4, -5 - i * 1.6);
      box(c, "#a63f2c", -5, -40, 10, 2.4);
    } else {
      feather(c, -3, -39, -5, -8);
    }
    if (kind === "cavalry") return;
    if (unarmed) return looseArms(c, a, coat);
    if (cheer !== undefined && (kind !== "flag" || summoning)) return raise(c, a, coat, cheer, "rifle");
    if (kind === "flag") { stroke(c, coat, 3.5, 0, -27, 8, -23); oval(c, a.skin, 8, -23, 2, 2); return; }
    if (kind === "bugler") { // eagle-bone whistle
      stroke(c, coat, 3.5, -1, -27, 7, -28); stroke(c, "#efe8d2", 2, 6, -31, 14, -32); feather(c, 12, -31, 2, 8);
    } else if (kind === "armored") {
      const reach = thrust(stab);
      if (stab !== undefined) { stroke(c, coat, 3.6, -2, -27, 2 + reach, -28); oval(c, a.skin, 2 + reach, -28, 2, 2); }
      stroke(c, "#6b4a2d", 1.8, reach - 14, -30, reach + 26, -26); shape(c, "#c8cbc4", [reach + 25,-28.5, reach + 34,-25.5, reach + 26,-23.5]);
      oval(c, "#d9c295", 8, -20, 8, 10); oval(c, a.trim, 8, -20, 3, 4);
      for (const x of [3, 8, 13]) feather(c, x, -11, -1, 7);
    } else if (charging || stab !== undefined) {
      // The war club is raised behind the head and brought down in front.
      c.save();
      if (stab !== undefined) { c.translate(-2, -27); c.rotate(stab < .25 ? -stab * 3 : -.75 + Math.min(1, (stab - .25) / .25) * 2.1); c.translate(2, 27); }
      stroke(c, coat, 3.6, -2, -27, 7, -32); oval(c, a.skin, 7, -32, 2, 2);
      stroke(c, "#6b4a2d", 2, 4, -27, 15, -40); oval(c, "#77756a", 15, -40, 4, 3.4); feather(c, 5, -27, -6, 6);
      c.restore();
    } else if (pose === "aim") {
      firing(c, {...a, coat}, flash, since, weapon);
    } else {
      rifle(c, {...a, coat}, flash);
    }
  }

  /** A grenade at (x,y): stick grenade, jam-tin bomb, clay fire pot or iron ball, the lit ones sparking. */
  function drawGrenade(c, type, x, y, spin = 0, time = 0) {
    c.save(); c.translate(x, y); c.rotate(spin);
    if (type === "stick") {
      stroke(c, "#8a6a40", 2.4, 0, 6, 0, -1); box(c, "#4b5045", -3.2, -7, 6.4, 6.5); box(c, "#2f332c", -3.2, -7, 6.4, 1.5);
    } else {
      if (type === "tin") { box(c, "#8d8a7e", -3, -4, 6, 8); box(c, "#b9522f", -3, -1, 6, 2); }
      else if (type === "pot") { oval(c, "#a05a34", 0, .5, 4.2, 4); box(c, "#6e3c22", -2.2, -5, 4.4, 2.2); }
      else oval(c, "#232528", 0, 0, 4.2, 4.2);
      stroke(c, "#d8c9a0", 1, 0, -4, 3, -7);
      const flicker = 1.6 + Math.sin(time * 30) * .6;
      oval(c, "#ff9b2f", 3, -7, flicker * 1.5, flicker * 1.5); oval(c, "#fff3b0", 3, -7, flicker * .7, flicker * .7);
    }
    c.restore();
  }

  function shovel(c, x1, y1, x2, y2) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    stroke(c, "#8a6a40", 2.6, x1, y1, x2, y2);
    c.save(); c.translate(x2, y2); c.rotate(angle);
    shape(c, "#2f3236", [-1,-5.5, 8,-5.5, 13,0, 8,5.5, -1,5.5]);
    shape(c, "#aeb4b6", [0,-4.2, 7.5,-4.2, 11,0, 7.5,4.2, 0,4.2]);
    c.restore();
  }

  // Sappers: leather apron, a shovel carried on the shoulder, swung as a weapon or slung while they throw.
  function sapper(c, a, coat, pose, time, reach = 0) {
    shape(c, "#9a6a3c", [-3,-19, 6,-19, 7.5,-8, -4,-8]); stroke(c, "#5d3d22", 1.2, -5, -19, 7, -19);
    if (pose === "throw") {
      shovel(c, 4, -10, -11, -36);
      stroke(c, coat, 3.6, -1, -27, -9, -34); stroke(c, coat, 3.2, -9, -34, -6, -43); oval(c, "#dcb592", -6, -44, 2, 2);
      drawGrenade(c, a.grenade, -6, -48, -.4, time);
    } else if (pose === "dig") {
      shovel(c, reach - 10, -28, reach + 17, -18);
      stroke(c, coat, 3.6, -2, -27, reach - 4, -21); stroke(c, coat, 3.2, -1, -27, reach + 8, -21); oval(c, "#dcb592", reach + 8, -21, 2, 2); oval(c, "#dcb592", reach - 4, -22, 2, 2);
    } else if (reach) { // levelled and driven forward, blade first
      shovel(c, reach - 6, -18, reach + 26, -22);
      stroke(c, coat, 3.6, -2, -27, -2 + reach * .4, -19); stroke(c, coat, 3.2, -2 + reach * .4, -19, reach, -19); oval(c, "#dcb592", reach, -19, 2, 2);
      stroke(c, coat, 3.2, 1, -27, reach + 10, -20); oval(c, "#dcb592", reach + 10, -20, 2, 2);
    } else {
      shovel(c, 8, -19, -11, -40);
      stroke(c, coat, 3.6, -1, -27, -1, -20); stroke(c, coat, 3.2, -1, -20, 6, -22); oval(c, "#dcb592", 6, -22, 2, 2);
    }
  }

  // An officer urging his men on: plume, epaulettes, sash and a sword swung overhead.
  function captain(c, a, coat, beat, swing = true) {
    if (a.style !== "germanOfficer") {
      stroke(c, "#d5362b", 2.8, -5, -28, 6, -17);
      box(c, "#f0cd5e", -8, -31, 6, 3); box(c, "#f0cd5e", 3, -31, 6, 3);
      stroke(c, "#e0402e", 4.5, -1, -45, -8, -54 + beat); oval(c, "#f8f2e2", -8, -54 + beat, 2.6, 2.6);
    }
    if (!swing) return;
    const x = 9 + beat * 2, y = -35 - beat * 3;
    stroke(c, coat, 3.6, 0, -27, x, y);
    if (a.katana) nihonto(c, x, y, -1.05 + beat * .2, 29);
    else { stroke(c, "#eef0e8", 2.2, x + 1, y - 1, x + 11 + beat * 6, y - 20); stroke(c, "#d4ad51", 2.8, x - 2, y - 2, x + 3, y + 1); }
    oval(c, "#dcb592", x, y, 2, 2);
  }

  // Irregulars fight in their own clothes with spear and broadsword; some shoot first and draw steel for the charge.
  function irregular(c, a, kind, walk, hit, charging, pose, beat, stab, flash, cheer, unarmed, firearm, since, weapon) {
    if (kind !== "cavalry") legs(c, a, walk, false);
    const coat = hit > 0 ? "#f1d3bd" : a.coat;
    shape(c, coat, [-5.5,-30, 5.5,-30, 7,-10, -7,-10]);
    for (const [i, colour] of (a.patches || []).entries()) box(c, colour, -4 + i * 3, -26 + i * 6, 3.5, 3.5);
    if (a.sash) { box(c, a.sash, -6, -20, 12.5, 4); stroke(c, a.sash, 2.4, -4, -18, -8, -8); }
    box(c, a.skin, -4, -36, 8.5, 6.5); oval(c, "#2a241e", 2.3, -34, .8, .8);
    if (a.beard) shape(c, a.beard, [-1,-32.5, 6,-32.5, 5,-25, 1,-24]);
    headgear(c, a, false);
    if (a.general) regalia(c, a);
    if (unarmed && kind !== "cavalry") return looseArms(c, a, coat);
    if (cheer !== undefined && kind !== "cavalry" && (kind !== "flag" || summoning)) return raise(c, a, coat, cheer, a.blade || a.firearms || kind === "captain" ? "sword" : "spear");
    const level = charging || stab !== undefined, reach = (level ? 8 : 0) + thrust(stab);
    if (kind === "sapper") return sapper(c, a, coat, pose, beat, thrust(stab));
    if (kind === "captain") {
      captain(c, a, coat, beat, stab === undefined);
      if (stab !== undefined) swordThrust(c, a, coat, thrust(stab));
      return;
    }
    if ((a.firearms || firearm || pose === "aim") && !charging && stab === undefined && (kind === "infantry" || kind === "armored")) {
      if (pose === "aim") firing(c, {coat, skin:a.skin}, flash, since, weapon); else rifle(c, {coat}, flash);
      return;
    }
    stroke(c, coat, 3.6, -2, -27, 4 + reach, -23); oval(c, a.skin, 5 + reach, -23, 2, 2);
    if (kind === "cavalry" || kind === "flag") return;
    if (kind === "bugler") { // war drum
      oval(c, "#8a5a36", 9, -18, 7, 8); oval(c, "#e9dcb8", 9, -18, 4, 5); stroke(c, "#5e4a32", 1.6, 5, -23, 12, -30);
    } else if (a.blade || a.firearms) {
      if (stab === undefined) {
        stroke(c, "#6b4a2d", 2.6, 3, -22, 7, -24);
        shape(c, "#dfe2da", [7,-26, 17,-37, 22,-37, 20,-32, 9,-22]);
      } else { // the broadsword driven point first
        stroke(c, "#6b4a2d", 2.6, reach + 2, -23, reach + 7, -23);
        shape(c, "#dfe2da", [reach + 7,-25.5, reach + 24,-27, reach + 29,-23, reach + 7,-20.5]);
      }
    } else {
      stroke(c, "#6b4a2d", 1.8, -12 + reach, level ? -24 : -36, 16 + reach, -25);
      shape(c, "#d9dcd4", [15 + reach,-27.5, 27 + reach,-23, 16 + reach,-22.5]);
    }
    if (kind === "armored") { oval(c, "#6d4a33", 8, -19, 7, 9); oval(c, "#d9b354", 8, -19, 2, 2); }
  }

  function drum(c, a, beat) {
    stroke(c, a.strap || "#3b2f22", 1.6, -3, -29, 7, -17);
    box(c, "#9c3b2c", 3, -20, 13, 10); box(c, "#e2c064", 3, -20, 13, 2); box(c, "#e2c064", 3, -12, 13, 2);
    stroke(c, "#f2eee0", .8, 4, -18, 9, -12); stroke(c, "#f2eee0", .8, 9, -12, 15, -18);
    oval(c, "#e9dcb8", 9.5, -20, 6.5, 1.8);
    for (const side of [1, -1]) {
      const lift = Math.max(0, beat * side) * 8, x = 7 + side * 3;
      stroke(c, a.coat, 3.2, -1, -27, x - 3, -24 - lift / 2); stroke(c, "#6b4a2d", 1.4, x - 3, -24 - lift / 2, x + 4, -20 - lift);
    }
  }

  function rifle(c, a, flash, weapon) {
    if (weapon) {
      c.save(); c.translate(0, -19); c.rotate(-.28); drawLongArm(c, weapon, 31); c.restore();
    } else {
      stroke(c, "#6b4a2d", 3, -4, -18, 9, -23);
      stroke(c, "#35332e", 2, 7, -22.5, 21, -26);
      blade(c, 21, -26, 33, -29);
    }
    stroke(c, a.coat, 3.6, -2, -27, 4, -19); stroke(c, a.coat, 3.2, 4, -19, 10, -23);
    oval(c, "#dcb592", 10, -23, 2, 2);
    if (flash > 0) {
      shape(c, "#fbe29a", [22,-27, 34,-33, 30,-27, 39,-25, 30,-24, 33,-20]);
      oval(c, "#fff7d6", 25, -26, 3, 3);
    }
  }

  // How far a thrust has travelled as progress runs 0 to 1: drawn back, driven home, held and recovered.
  function thrust(p) {
    if (p === undefined) return 0;
    if (p < .2) return -6 * p / .2;
    if (p < .4) return -6 + 21 * (p - .2) / .2;
    return p < .65 ? 15 : 15 * (1 - p) / .35;
  }

  // Levelled for the charge; reach drives it forward in a stab.
  function bayonet(c, a, reach = 0, weapon) {
    if (weapon) {
      c.save(); c.translate(reach, -20); drawLongArm(c, weapon, 23); c.restore();
    } else {
      stroke(c, "#6b4a2d", 3, reach - 7, -18, reach + 8, -19);
      stroke(c, "#35332e", 2, reach + 7, -19.5, reach + 23, -20);
      blade(c, reach + 23, -20, reach + 37, -20.6);
    }
    stroke(c, a.coat, 3.6, -2, -27, -2 + reach * .4, -20); stroke(c, a.coat, 3.2, -2 + reach * .4, -20, 8 + reach, -19);
    stroke(c, a.coat, 3, -3, -27, reach - 3, -18);
    oval(c, a.skin || "#dcb592", 8 + reach, -19, 2, 2); oval(c, a.skin || "#dcb592", reach - 3, -18, 2, 2);
  }

  // A shot fired from the hip on the run.
  function hipFlash(c) {
    shape(c, "#fbe29a", [22,-23, 34,-28, 30,-22.5, 39,-21, 30,-19.5, 34,-15, 22,-19]);
    oval(c, "#fff7d6", 25, -21, 3, 3);
  }

  // A sword run straight through.
  function swordThrust(c, a, coat, reach) {
    stroke(c, coat, 3.6, 0, -27, 7 + reach, -25);
    if (a.katana) nihonto(c, 7 + reach, -25, .03, 29);
    else { stroke(c, "#eef0e8", 2, 8 + reach, -25, 30 + reach, -24); stroke(c, "#d4ad51", 2.8, 9 + reach, -28, 9 + reach, -22); }
    oval(c, a.skin || "#dcb592", 7 + reach, -25, 2, 2);
  }

  // A Japanese sword held just behind the guard at (x,y): long wrapped grip, round tsuba and a curved single edge.
  function nihonto(c, x, y, angle, length = 30) {
    c.save(); c.translate(x, y); c.rotate(angle);
    stroke(c, "#15100e", 3.6, -11, .5, 1, 0);
    for (const at of [-9, -6, -3]) shape(c, "#f1e8d0", [at - 1.2,.3, at,-1, at + 1.2,.3, at,1.5]);
    oval(c, "#a8843c", -11.6, .5, 1.3, 2);
    c.fillStyle = "#d5d9d8";
    c.beginPath(); c.moveTo(3, -1.4); c.quadraticCurveTo(length * .55, -1.6, length, -6.2);
    c.quadraticCurveTo(length - 1, -3.4, length - 3.6, -2.4); c.quadraticCurveTo(length * .5, 1.7, 3, 1.3); c.closePath(); c.fill();
    c.strokeStyle = "#fbfcf8"; c.lineWidth = .7;
    c.beginPath(); c.moveTo(4, .8); c.quadraticCurveTo(length * .52, 1, length - 3.5, -2.6); c.stroke();
    c.strokeStyle = "#5d6568"; c.lineWidth = .6;
    c.beginPath(); c.moveTo(3, -1.4); c.quadraticCurveTo(length * .55, -1.6, length, -6.2); c.stroke();
    box(c, "#d4ad51", 2.4, -1.5, 2, 3);
    oval(c, "#c9a34c", 2.2, 0, 1.6, 4); oval(c, "#2a2320", 2.2, 0, 1, 3.3);
    c.restore();
  }

  // A percussion revolver with its grip in the fist at (x,y).
  function sixShooter(c, x, y, angle) {
    c.save(); c.translate(x, y); c.rotate(angle);
    stroke(c, "#6b4024", 3, -2.2, 3.6, .2, -.5);
    box(c, "#3a3d42", -1.5, -3.6, 6.5, 3.6); box(c, "#8d9297", 0, -3.2, 3.6, 2.8);
    stroke(c, "#2c2f33", 1.9, 5, -2.6, 14, -2.6); box(c, "#2c2f33", 12.4, -4.6, 1.2, 1.4);
    stroke(c, "#2c2f33", 1.2, -1.5, -3, -3.2, -5);
    c.restore();
  }
  function c96(c, x, y, angle) {
    c.save(); c.translate(x, y); c.rotate(angle);
    shape(c, "#704024", [-3,0, 1,-1, 2,7, -1,8, -4,5]);
    box(c, "#353a3e", -3, -4.5, 10, 4.5);
    box(c, "#353a3e", 4, -1, 5, 5);
    stroke(c, "#899196", 1, -1, -4, 6, -4);
    stroke(c, "#252a2e", 2.4, 7, -3.5, 20, -3.5);
    box(c, "#252a2e", 18, -5.5, 1.5, 2);
    stroke(c, "#252a2e", 1.5, -3, -3, -5, -5);
    c.restore();
  }
  function frenchSabre(c, x, y, angle) {
    c.save(); c.translate(x, y); c.rotate(angle);
    stroke(c, "#39271a", 3.2, -6, 0, 0, 0);
    c.fillStyle = "#cbd3d8"; c.beginPath(); c.moveTo(3, -2.5);
    c.quadraticCurveTo(24, -2, 43, -10); c.lineTo(39, -5);
    c.quadraticCurveTo(23, 3.5, 3, 2.5); c.closePath(); c.fill();
    c.strokeStyle = "#f4f8fa"; c.lineWidth = 1; c.beginPath(); c.moveTo(4, 1.5); c.quadraticCurveTo(24, 2, 40, -7); c.stroke();
    stroke(c, "#d4ad51", 2.5, 1, -5, 1, 5);
    c.strokeStyle = "#d4ad51"; c.lineWidth = 2; c.beginPath(); c.moveTo(1, 5); c.quadraticCurveTo(-9, 7, -7, -1); c.stroke();
    c.restore();
  }
  function sabreCut(c, a, stab, charging) {
    const angle = stab === undefined ? (charging ? -1.5 : -1.05)
      : stab < .3 ? -1.05 - stab / .3 : -2.05 + Math.min(1, (stab - .3) / .35) * 2.7;
    stroke(c, a.coat, 3.6, 0, -27, 10, -29);
    frenchSabre(c, 10, -29, angle); oval(c, a.skin || "#dcb592", 10, -29, 2);
    stroke(c, a.coat, 3.2, -2, -27, 1, -18); sixShooter(c, 2, -17, .6);
  }

  // An officer firing at arm's length, his other hand on his sword.
  function revolver(c, a, since, weapon) {
    const skin = a.skin || "#dcb592", up = since < 1.3, kick = since < .2 ? 1 - since / .2 : 0;
    const x = up ? 15 - kick * 2 : 9, y = up ? -29 - kick * 3 : -17, angle = up ? -kick * .5 : .55;
    stroke(c, a.coat, 3.2, -2, -27, -3, -20); stroke(c, a.coat, 3, -3, -20, 4, -19); oval(c, skin, 4, -19, 1.8, 1.8);
    stroke(c, a.coat, 3.6, 0, -28, x * .5, (y - 28) / 2 + (up ? 2.5 : 0)); stroke(c, a.coat, 3.2, x * .5, (y - 28) / 2 + (up ? 2.5 : 0), x, y);
    if (weapon === "c96") c96(c, x, y, angle); else sixShooter(c, x, y, angle);
    oval(c, skin, x, y, 2.1, 2.1);
    if (a.sabre && !a.katana) frenchSabre(c, 4, -19, -1.3);
    if (since < .09) {
      shape(c, "#f4a23a", [x+15,y-4, x+23,y-8, x+20,y-3, x+28,y-2.5, x+20,y-1, x+23,y+3, x+15,y-1]);
      oval(c, "#fff9e0", x + 16, y - 2.6, 2.6, 2.2);
    }
  }

  // A two-handed katana: held out before the body, swung up over the shoulder in the rush and brought down in a cut.
  function katana(c, a, stab, charging) {
    const skin = a.skin || "#dcb592";
    const angle = stab === undefined ? (charging ? -2.2 : -.75)
      : stab < .35 ? -.75 - stab / .35 * 1.6 : -2.35 + Math.min(1, (stab - .35) / .25) * 2.65;
    const raised = Math.max(0, Math.min(1, (-.75 - angle) / 1.5));
    const x = 10 - 8 * raised + (angle > 0 ? 3 : 0), y = -22 - 13 * raised;
    // The left hand takes the foot of the long grip.
    const rearX = x - 8.5 * Math.cos(angle), rearY = y - 8.5 * Math.sin(angle);
    stroke(c, a.coat, 3.4, -2, -27, rearX, rearY); stroke(c, a.coat, 3.6, 1, -26, x, y);
    nihonto(c, x, y, angle, 31);
    oval(c, skin, x - Math.cos(angle) * .8, y - Math.sin(angle) * .8, 2.2, 2.2); oval(c, skin, rearX, rearY, 2, 2);
  }

  // Levelled to fire a volley, the butt seated in the front of the shoulder.
  function aimedRifle(c, a, flash, weapon) {
    if (weapon) {
      c.save(); c.translate(10, -28.5); drawLongArm(c, weapon, 33); c.restore();
    } else {
      shape(c, "#6b4a2d", [3,-28, 11,-30, 21,-29, 21,-26.5, 10,-26, 4,-22]);
      stroke(c, "#35332e", 2, 17, -28.6, 32, -29);
      blade(c, 32, -29, 44, -29.4);
    }
    stroke(c, a.coat, 3.2, 1, -27, 10, -21); stroke(c, a.coat, 3, 10, -21, 21, -27); oval(c, a.skin || "#dcb592", 21, -27.5, 2, 2);
    stroke(c, a.coat, 3.6, -2, -28, -2, -18); stroke(c, a.coat, 3.2, -2, -18, 11, -26); oval(c, a.skin || "#dcb592", 11, -26, 2, 2);
    if (flash > 0) {
      shape(c, "#fbe29a", [43,-31, 55,-36, 51,-30, 60,-29, 51,-27.5, 55,-23, 43,-28]);
      oval(c, "#fff7d6", 46, -29.3, 3, 3);
    }
  }

  // Carried across the body on the march, muzzle up and bayonet fixed.
  function marchRifle(c, a, weapon) {
    const skin = a.skin || "#dcb592", length = weapon === "longrifle" ? 36 : 30;
    c.save(); c.translate(1, -18); c.rotate(-1.02); drawLongArm(c, weapon, length); c.restore();
    stroke(c, a.coat, 3.6, -2, -27, -4, -18); stroke(c, a.coat, 3.2, -4, -18, 2, -18); oval(c, skin, 2, -18, 2, 2);
    stroke(c, a.coat, 3.6, 1, -28, 9, -22); stroke(c, a.coat, 3.2, 9, -22, 8, -29); oval(c, skin, 8, -29, 2, 2);
  }

  // A fixed bayonet running from the muzzle at (x1,y1) towards (x2,y2).
  function blade(c, x1, y1, x2, y2) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1));
    swordBayonet(c, 0, 1.4, length);
    c.restore();
  }

  // A sword bayonet under the muzzle at (m,y): ridged brass grip, crossguard with muzzle ring and a slim fullered blade.
  function swordBayonet(c, m, y, long, hook) {
    stroke(c, "#c79a3c", 2.8, m - 4.5, y, m + .8, y);
    for (const x of [m - 3.4, m - 1.8, m - .2]) stroke(c, "#7d5c1e", .6, x, y - 1.3, x + .6, y + 1.3);
    stroke(c, "#a4a8aa", 1.5, m + 1.4, y - 4.2, m + 1.4, y + 2.2);
    if (hook) stroke(c, "#a4a8aa", 1.2, m + 1.4, y + 2.2, m + 3.4, y + 3.8);
    const tip = m + 2 + long;
    shape(c, "#e6e8e2", [m+2,y-1.7, tip-4,y-1.7, tip,y-.7, tip-4,y+.3, m+2,y+.3]);
    stroke(c, "#8d9294", .5, m + 3, y - .7, tip - 5, y - .7);
  }

  // A socket bayonet: a banded sleeve over the muzzle and an elbow carrying the blade clear of the bore.
  function socketBayonet(c, m, long) {
    stroke(c, "#a4a8aa", 2.8, m - 4, -2.5, m + .5, -2.5);
    stroke(c, "#5f6366", .7, m - 2.4, -4, m - 2.4, -1);
    stroke(c, "#a4a8aa", 1.4, m, -2.8, m + 2, -4.8);
    const tip = m + 2 + long;
    shape(c, "#e6e8e2", [m+1.5,-5.6, tip-4,-5.3, tip,-4.7, tip-4,-4.2, m+1.5,-4]);
    stroke(c, "#8d9294", .45, m + 3, -4.8, tip - 5, -4.8);
  }

  // Side view around the breech; the barrel ends at length, leaving the flash at the muzzle. The bayonet stays fixed.
  function drawLongArm(c, weapon, length = 34, lever = 0, lift = 0, pull = 0) {
    const model = BOLT_RIFLES[weapon];
    const wood = model?.wood || (weapon === "longrifle" ? "#80502e" : "#6b4028");
    const end = model?.full ? length - 1 : model ? length - 6 : length - 4;
    shape(c, wood, [-9,-1, 2,-2.5, end,-2, end,1, 3,2, -7,5]);
    stroke(c, "#303235", 2, 1, -2.5, length, -2.5);
    if (model) {
      if (model.receiver) box(c, "#70757a", -2, -3, 9, 4.6);
      if (model.magazine === "box") box(c, "#3a3d40", 3, 1, 4, 4);
      else if (model.magazine === "deep") shape(c, "#2d3033", [2,1, 8,1, 7.5,5.5, 2.5,5]);
      else if (model.magazine === "flush") box(c, "#3a3d40", 2, 1, 6, 1.8);
      for (const x of [length * .45, end - 1.5]) stroke(c, "#8d9092", 1.3, x, -3.6, x, 1.2);
      if (model.full) box(c, "#55585a", length - 3, -3.8, 3, 4.6);
      if (model.sight) shape(c, "#26282a", [6,-3, 8,-5.6, 12,-4.6, 13,-3]);
      const x = 1 - pull * 5;
      stroke(c, "#d5d7d0", 1.4, x, -2.5, x - 2 + lift * 2, -5.2 - lift * 1.4);
      oval(c, "#d5d7d0", x - 2 + lift * 2, -5.2 - lift * 1.4, 1.1, 1.1);
      if (model.bayonet === "spike") socketBayonet(c, length, 16); // the long socket bayonet, thin as a skewer
      else if (model.bayonet === "knife") swordBayonet(c, length, -.4, 12);
      else if (model.bayonet === "yataghan") swordBayonet(c, length, -.4, 21); // the Chassepot's long sword bayonet
      else swordBayonet(c, length, -.4, 16, model.hook);
    } else if (FALLING_BLOCK.includes(weapon)) {
      if (weapon !== "martini") stroke(c, "#3b3c3e", 1.5, -1, -3, weapon === "remington" ? -4 : -2.5, -6.5);
      box(c, "#383c3c", -1, -3.2, 7, 4.5);
      stroke(c, "#b0a38c", 1.2, 10, -3, 10, 1);
      stroke(c, "#b0a38c", 1.2, length-7, -3, length-7, 1);
      stroke(c, "#353739", 1.5, 1, 2, 4 - lever * 3, 3 + lever * 5);
      blade(c, length, -2.6, length+12, -2.6);
    } else if (weapon === "musket") { // percussion muzzle-loader: barrel bands, ramrod and side hammer, no bolt
      stroke(c, "#a9aaa2", .9, 8, 1.8, length-1, 1.4);
      for (const x of [11, 21, length-6]) stroke(c, "#c4a35c", 1.4, x, -3.4, x, 1.2);
      box(c, "#8e9089", -1, -2, 6, 3);
      stroke(c, "#3b3c3e", 1.4, 0, -2, -1.5, -6); stroke(c, "#3b3c3e", 1.4, -1.5, -6, 1.5, -5.5);
      socketBayonet(c, length, 13);
    } else {
      stroke(c, "#bdb7a1", .8, 5, 1.8, length-1, 1.2);
      box(c, "#bb985d", -1, -2.7, 5, 2.8);
      stroke(c, "#b9b8a9", 1.2, 1, -2.5, -1, -5.2);
      oval(c, "#d1b16d", -6, 3, 1, 1);
      blade(c, length, -2.6, length+12, -2.6);
    }
  }

  // Butt on the ground, ramming the next ball home.
  function ramMusket(c, a, since) {
    const skin = a.skin || "#dcb592", pump = Math.abs(Math.sin((since - .4) * 6.5)) * 7;
    c.save(); c.translate(10, -13); c.rotate(-Math.PI / 2); drawLongArm(c, "musket", 40); c.restore();
    stroke(c, "#4b4d50", 1.4, 9, -53, 9, -56 - pump);
    stroke(c, a.coat, 3.6, -2, -28, 1, -40); stroke(c, a.coat, 3.2, 1, -40, 9, -55 - pump); oval(c, skin, 9, -55 - pump, 2, 2);
    stroke(c, a.coat, 3.6, 1, -27, 4, -20); stroke(c, a.coat, 3.2, 4, -20, 10, -27); oval(c, skin, 10, -27, 2, 2);
  }

  // A defender's rifle: aim, recoil, then reload. since = seconds after the shot.
  function boltRifle(c, a, since, weapon) {
    if (weapon === "musket" && since > .4 && since < 2.3) return ramMusket(c, a, since);
    const kick = since < .28 ? (1 - since / .28) ** 2 : 0;
    const cycle = since > .35 && since < 1.35 ? (since - .35) : -1;
    const lowered = cycle < 0 ? 0 : Math.min(1, cycle / .15, (1 - cycle) / .15);
    // Handle up, back, forward and down again.
    const lift = cycle < 0 ? 0 : Math.min(1, Math.max(0, (cycle - .1) / .12), Math.max(0, (.9 - cycle) / .12));
    const draw = cycle < .25 ? 0 : cycle < .45 ? (cycle - .25) / .2 : cycle < .7 ? 1 - (cycle - .5) / .2 : 0;
    const pull = Math.max(0, Math.min(1, draw));
    // Falling-block rifles (Martini, Peabody) open with a lever under the breech instead of a bolt.
    const muzzleLoader = weapon === "longrifle" || weapon === "musket";
    const fallingBlock = FALLING_BLOCK.includes(weapon) || (!weapon && a.lever), muzzle = LENGTHS[weapon] || 34;
    const lever = fallingBlock ? lift : 0, bolt = fallingBlock || muzzleLoader ? 0 : lift;
    // The rifle turns about the butt, which stays seated in the front of the shoulder.
    c.save();
    c.translate(2 - kick * 3, -26);
    c.rotate(-kick * .14 + (weapon === "musket" ? 0 : lowered * (weapon === "longrifle" ? -.55 : .16)));
    c.translate(8, -2.5);
    const boltX = fallingBlock || muzzleLoader ? 6 : (weapon ? 1 - pull * 5 : 6 - pull * 6);
    if (weapon) {
      drawLongArm(c, weapon, muzzle, lever, bolt, fallingBlock ? 0 : pull);
      if (weapon === "longrifle" && lowered > 0) stroke(c, "#d1c6a9", 1, muzzle - 3, -3, muzzle - 3 + 9 * lowered, -3);
    } else {
      if (lever > 0) stroke(c, "#b9bcb5", 1.6, 2, 2, 7 - lever * 3, 3 + lever * 5);
      shape(c, "#6b4a2d", [-7,-1, 3,-2, 14,0, 14,2.5, 2,2.5, -5,5]);
      stroke(c, "#35332e", 2, 8, -.8, 25, -1.2);
      blade(c, 25, -1.3, 37, -1.9);
      stroke(c, "#b9bcb5", 2, boltX - 3, -2, boltX + 3, -2);
      if (!fallingBlock) { stroke(c, "#e4e6de", 1.6, boltX, -2, boltX, -2 - bolt * 4); oval(c, "#e4e6de", boltX, -2.5 - bolt * 4, 1.3, 1.3); }
    }
    stroke(c, a.coat, 3.2, -8, 3, 1, 8); stroke(c, a.coat, 3, 1, 8, 12, 2); oval(c, a.skin || "#dcb592", 12, 1.5, 2, 2);
    const handX = cycle < 0 || weapon === "musket" ? 3 : weapon === "longrifle" ? 6 + lowered * 24 : boltX;
    const handY = cycle < 0 || weapon === "musket" ? 3 : weapon === "longrifle" ? -2 : -2 - bolt * 3 + lever * 8;
    stroke(c, a.coat, 3.6, -10, 1, -12, 10); stroke(c, a.coat, 3.2, -12, 10, handX, handY);
    oval(c, a.skin || "#dcb592", handX, handY, 2, 2);
    if (since < .09) {
      shape(c, "#f4a23a", [muzzle,-4, muzzle+13,-9, muzzle+9,-3, muzzle+21,-2, muzzle+9,0, muzzle+13,5, muzzle,1]);
      shape(c, "#ffe58c", [muzzle,-3, muzzle+10,-4, muzzle+15,-2, muzzle+10,0, muzzle,0]);
      oval(c, "#fff9e0", muzzle+2, -2, 3, 2.5);
    }
    c.restore();
    // Spent cartridge thrown clear as the bolt comes back.
    if (!muzzleLoader && cycle > .42 && cycle < .8) {
      const t = (cycle - .42) / .38;
      box(c, "#e0bb62", 11 - t * 13, -30 - Math.sin(t * Math.PI) * 9 + t * 16, 3, 1.6);
    }
  }

  function bagpipe(c, a, beat) {
    for (const [x,top] of [[-9,-57],[-6,-61],[-3,-54]]) {
      stroke(c, "#30271e", 2.5, x+4, -26, x, top);
      stroke(c, "#ded0ae", 2.8, x, top+3, x+.4, top+6);
      oval(c, "#ded0ae", x, top, 1.8, 1.5);
    }
    oval(c, "#304d3c", 2, -25, 8, 6);
    stroke(c, "#a4332b", 1.2, -3, -28, 7, -22);
    stroke(c, "#30271e", 2, 4, -28, 5, -36);
    stroke(c, "#30271e", 2.5, 6, -23, 12, -9);
    stroke(c, a.coat, 3.5, -2, -28, 2, -21);
    stroke(c, a.coat, 3.2, 2, -21, 8, -20+beat);
    oval(c, a.skin||"#dcb592", 8, -20+beat, 1.8, 1.8);
    stroke(c, a.coat, 3.4, 1, -28, 9, -24);
    oval(c, a.skin||"#dcb592", 9, -24, 1.8, 1.8);
  }

  function figure(c, a, kind, walk, kneel, hit, flash, since, charging, beat = 0, pose, firearm, stab, weapon, cheer, unarmed) {
    const armored = kind === "armored", reach = thrust(stab);
    weapon = weapon || a.arm;
    if (a.zulu) {
      warrior(c, a, kind, walk, hit, charging, firearm, flash, stab, cheer, unarmed, since);
      if (a.general) { shape(c, "#d59b35", [-6,-29, -13,-10, -4,-14]); for (const x of [-4, 0, 4]) stroke(c, "#c3302a", 2.4, x, -39, x - 3, -51); }
      return;
    }
    if (a.irregular) return irregular(c, a, kind, walk, hit, charging, pose, beat, stab, flash, cheer, unarmed, firearm, since, weapon);
    if (a.plains) return plains(c, a, kind, walk, hit, charging, flash, stab, cheer, unarmed, pose, since, weapon);
    if (kind !== "cavalry") legs(c, a, walk, kneel);
    if (kind === "piper") {
      shape(c, "#263e39", [-7,-17, 7,-17, 9,-7, -9,-7]);
      for (const x of [-5,0,5]) stroke(c, "#56705a", 1, x, -16, x, -8);
      for (const y of [-14,-10]) stroke(c, "#9a4940", .8, -7, y, 7, y);
      oval(c, "#d4c7a2", 2, -10, 2.6, 3);
    }
    c.save();
    if (kneel) c.translate(0, KNEEL_DROP);
    if (kind !== "cavalry") backpack(c, a);
    torso(c, a, hit > 0 ? "#f1d3bd" : kind === "cavalry" ? a.cavalry : a.coat, kind);
    if (armored || kind === "cavalry" && a.cuirass) {
      shape(c, "#a9aea6", [-5,-29, 5,-29, 7,-23, 5,-16, -5,-16]); stroke(c, "#e8eae0", 1.4, 2, -27, 3, -19);
      stroke(c, "#c9a34c", 1.2, -5, -16.5, 5, -16.5);
    }
    head(c, a);
    if (kind === "piper") {
      shape(c, "#26334a", [-7,-42, -6,-49, 3,-51, 8,-46, 7,-42]);
      stroke(c, "#a43b36", 1.5, -7, -43, 7, -43);
      oval(c, "#d8d1bd", 3, -46, 1.4, 1.4);
    } else headgear(c, a, kind === "cavalry");
    if (a.general) regalia(c, a);
    if (unarmed) {
      if (kind === "captain") captain(c, a, a.coat, 0, false);
      if (kind !== "cavalry") looseArms(c, a, a.coat);
    } else if (kind === "flag" && !summoning) {
      stroke(c, a.coat, 3.5, 0, -27, 8, -23); oval(c, "#dcb592", 8, -23, 2, 2);
    } else if (cheer !== undefined && kind !== "cavalry") {
      raise(c, a, a.coat, cheer, a.general || kind === "officer" || kind === "captain" || weapon === "katana" ? "sword" : "rifle", weapon);
    } else if (weapon === "revolver" && a.sabre && !a.katana && (stab !== undefined || since > 1.3)) {
      sabreCut(c, a, stab, charging);
    } else if (weapon === "katana" || weapon === "revolver" && a.katana && stab !== undefined) {
      katana(c, a, stab, charging);
    } else if (weapon === "c96" && stab !== undefined) {
      swordThrust(c, a, a.coat, reach);
    } else if (weapon === "revolver" || weapon === "c96") {
      revolver(c, a, since, weapon);
    } else if (kind === "sapper") {
      sapper(c, a, a.coat, pose, beat, reach);
    } else if (kind === "captain") {
      if (stab === undefined) captain(c, a, a.coat, beat); else { captain(c, a, a.coat, beat, false); swordThrust(c, a, a.coat, reach); }
    } else if (kind === "drummer") {
      drum(c, a, beat);
    } else if (kind === "piper") {
      bagpipe(c, a, beat);
    } else if (kind === "bugler") {
      stroke(c, a.coat, 3.5, -1, -27, 6, -26); stroke(c, "#d9b354", 2.2, 5, -31, 13, -31);
      shape(c, "#e6c36a", [12,-32, 17,-35, 17,-27, 12,-30]);
      c.strokeStyle = "#d9b354"; c.lineWidth = 1.4; c.beginPath(); c.arc(8, -28.5, 2.8, 0, TAU); c.stroke();
    } else if (kind !== "cavalry") {
      const sword = a.general || kind === "officer";
      if (stab !== undefined && !sword) bayonet(c, a, reach, weapon);
      else if (pose === "march" && !sword) marchRifle(c, a, weapon);
      else if (kind === "friendly") boltRifle(c, a, since, weapon);
      else if (sword) { // sword raised to urge the men on
        if (kind === "officer") { stroke(c, "#c8332d", 2.2, -4, -28, 5, -16); stroke(c, "#e0b84e", 2.4, -5, -29, -1, -29); }
        if (stab !== undefined) { swordThrust(c, a, a.coat, reach); c.restore(); return; }
        stroke(c, a.coat, 3.6, 0, -27, 9, -30);
        if (a.katana) nihonto(c, 9, -30, -.95, 27);
        else { stroke(c, "#d9dcd4", 1.8, 10, -31, 24, -46); stroke(c, "#d4ad51", 2.6, 7, -32, 12, -28); }
        oval(c, "#dcb592", 9, -30, 2, 2);
      }
      else if (charging) { bayonet(c, a, 0, weapon); if (flash > 0) hipFlash(c); }
      else if (pose === "aim") firing(c, a, flash, since, weapon);
      else if (pose === "ready") bayonet(c, a, 0, weapon);
      else rifle(c, a, flash, weapon);
    }
    c.restore();
  }

  function horse(c, color, walk) {
    const stride = [[-13,-18, walk], [-7,-16, -walk], [9,-16, -walk], [15,-18, walk]];
    for (const [x, y, step] of stride) { stroke(c, color, 3.6, x, y, x + step, -1); stroke(c, "#211c18", 3.6, x + step - .5, -1, x + step + 1.5, 0); }
    stroke(c, "#2a211b", 4, -18, -24, -25, -10);
    oval(c, color, 0, -21, 19, 10);
    shape(c, color, [10,-27, 20,-40, 27,-37, 19,-17]);
    shape(c, color, [19,-42, 26,-41, 34,-32, 31,-29, 22,-33]);
    shape(c, color, [20,-41, 20,-47, 24,-41]);
    stroke(c, "#2a211b", 3, 12, -28, 20, -41);
    oval(c, "#1b1714", 27, -37, 1, 1);
    stroke(c, "#3a2b1e", 1.2, 32, -31, 11, -28);
  }

  function rider(c, a, seated, hit, cheer) {
    c.save(); c.translate(-2, seated ? -14 : 0);
    figure(c, a, "cavalry", 0, false, hit, 0, Infinity, false);
    if (seated) {
      stroke(c, a.pants, 4.6, 0, -15, 8, -11); stroke(c, a.boots, 4, 8, -11, 7, -1);
    } else {
      legs(c, a, 3, false);
    }
    if (cheer !== undefined) raise(c, a, a.cavalry || a.coat, cheer, a.plains ? "rifle" : "sword");
    else { stroke(c, a.cavalry, 3.4, -1, -27, 8, -20); oval(c, "#dcb592", 8, -20, 2, 2); }
    c.restore();
  }

  // Poses of a horse going down. c: barrel centre, r: its tilt, head: poll and muzzle, legs: knee and hoof.
  const pose = (x, y, r, head, legs, tail) => [x, y, r, ...head, ...legs, ...tail];
  const horsePoses = {
    stand:pose(0,-21,0, [22,-44,33,-31], [-14,-9,-13,-1, -8,-8,-7,-1, 9,-8,9,-1, 15,-9,16,-1], [-25,-10]),
    side:pose(0,-8,.04, [28,-9,40,-2], [-2,-1,10,3, -9,1,0,6, 20,-2,33,1, 14,3,25,7], [-31,-1]),
    knees:pose(3,-17,.42, [27,-24,34,-7], [-16,-9,-14,-1, -9,-8,-8,-1, 19,-1,8,-1, 22,0,13,0], [-24,-16]),
    belly:pose(0,-10,.08, [26,-15,37,-3], [-5,-1,-17,0, 1,0,-10,2, 19,-1,7,0, 24,0,13,2], [-28,-5]),
    rear:pose(-4,-31,-.95, [6,-64,19,-57], [-18,-11,-13,-1, -10,-10,-6,-1, 17,-34,23,-23, 20,-44,30,-36], [-24,-6]),
    back:pose(0,-9,-.06, [27,-6,39,-2], [-20,-22,-12,-30, -8,-26,-15,-34, 9,-26,18,-28, 17,-20,13,-34], [-29,-2])
  };
  // Each way of falling: the poses it passes through and how long it takes.
  const horseFalls = {
    collapse:{through:["stand", "side"], time:.45},
    pinned:{through:["stand", "side"], time:.55},
    buckle:{through:["stand", "knees", "belly"], time:.7},
    rear:{through:["stand", "rear", "side"], time:1},
    flip:{through:["rear", "back"], time:.5}
  };

  /** A falling or fallen horse; progress runs from 0 (hit) to 1 (at rest). */
  function drawFallenHorse(c, x, y, {army, seed = 0, facing = -1, fall, progress, scale = 1, lost}) {
    const a = armies[army], {through} = horseFalls[fall];
    const at = Math.min(.999, Math.max(0, progress)) * (through.length - 1), step = Math.floor(at);
    const ease = (at - step) ** (step ? 2 : 1.4), from = horsePoses[through[step]], to = horsePoses[through[step + 1]];
    const [bx, by, r, hx, hy, nx, ny, ...rest] = from.map((v, i) => v + (to[i] - v) * ease);
    const legs = rest.slice(0, 16), [tx, ty] = rest.slice(16);
    const on = (dx, dy) => [bx + dx * Math.cos(r) - dy * Math.sin(r), by + dx * Math.sin(r) + dy * Math.cos(r)];
    const hide = a.horse, hips = [[-13,3], [-7,5], [9,5], [15,3]];
    const leg = i => {
      const [sx, sy] = on(...hips[i]), [kx, ky, fx, fy] = legs.slice(i * 4, i * 4 + 4);
      if (lost === (i < 2 ? "hind" : "fore")) { // torn off above the knee
        const mx = sx + (kx - sx) * .5, my = sy + (ky - sy) * .5;
        stroke(c, hide, 4.2, sx, sy, mx, my); oval(c, "#6e1512", mx, my, 2.8, 2.8); oval(c, "#a8261d", mx, my, 1.5, 1.5);
        return;
      }
      stroke(c, hide, 4.2, sx, sy, kx, ky); stroke(c, hide, 3, kx, ky, fx, fy); stroke(c, "#211c18", 3.6, fx, fy, fx + 2, fy);
    };
    c.save(); c.translate(x, y); c.scale(facing * SCALE * scale, SCALE * scale); c.lineCap = "round";
    stroke(c, "#2a211b", 4, ...on(-18,-3), tx, ty);
    leg(0); leg(2);
    c.fillStyle = hide; c.beginPath();     c.ellipse(bx, by, 19, 10, r, 0, TAU); c.fill();
    if (a.pinto && !a.general && Math.floor(seed) % 3) for (const [dx, dy, size] of [[-9,-1,7], [7,3,5]]) oval(c, "#efe8d8", ...on(dx, dy), size, size * .75);
    if (lost === "head") { // a ragged stump of neck
      const [sx, sy] = on(12,-3), mx = sx + (hx - sx) * .45, my = sy + (hy - sy) * .45;
      stroke(c, hide, 9, sx, sy, mx, my); oval(c, "#6e1512", mx, my, 4.6, 4.6); oval(c, "#b02a1f", mx, my, 2.6, 2.6);
      oval(c, "#e8d9c4", mx, my, 1, 1);
      for (const [dx, dy] of [[5,-2], [6,3], [2,6]]) stroke(c, "#8f1e17", 1.4, mx, my, mx + dx, my + dy);
    } else {
      shape(c, hide, [...on(8,-7), hx, hy - 3, hx + 5, hy + 2, ...on(19,3)]);
      stroke(c, "#2a211b", 3, ...on(12,-8), hx - 1, hy - 2);
      stroke(c, hide, 8, hx + 1, hy, nx - (nx - hx) * .3, ny - (ny - hy) * .3); stroke(c, hide, 5.5, hx + 1, hy, nx, ny);
      shape(c, hide, [hx - 2, hy - 2, hx - 1, hy - 8, hx + 3, hy - 3]);
      stroke(c, "#1b1714", 1.4, hx + 4, hy + 1, hx + 6, hy + 2);
    }
    // Saddle cloth in the army's colour.
    shape(c, a.cavalry, [...on(-9,-10), ...on(5,-10), ...on(7,0), ...on(-11,0)]);
    stroke(c, "#3a2b1e", 2.4, ...on(-7,-10), ...on(3,-10));
    leg(1); leg(3);
    c.restore();
  }

  // A horse's severed head or leg, centred on the origin.
  function drawHorsePart(c, army, piece, scale = 1) {
    const hide = armies[army].horse;
    c.save(); c.scale(SCALE * scale, SCALE * scale); c.lineCap = "round";
    if (piece === "head") {
      stroke(c, hide, 9, -9, -2, 0, 0); shape(c, hide, [-3,-5, 4,-4, 13,3, 10,6, 0,3]);
      shape(c, hide, [-3,-4, -3,-10, 2,-5]); stroke(c, "#2a211b", 3, -10, -6, 1, -5);
      oval(c, "#1b1714", 5, -1, 1, 1); oval(c, "#6e1512", -10, -2, 3, 4.6); oval(c, "#b02a1f", -10, -2, 1.6, 2.6);
    } else {
      stroke(c, hide, 4.2, -10, -1, -1, 1); stroke(c, hide, 3, -1, 1, 9, -1); stroke(c, "#211c18", 3.6, 9, -1, 11, -1);
      oval(c, "#6e1512", -10, -1, 2.6, 2.6); oval(c, "#b02a1f", -10, -1, 1.4, 1.4);
    }
    c.restore();
  }

  // Where a shell parts a man: the box holding the piece, its middle, and where the wound shows.
  const cuts = {
    head:{box:[-12,-58,24,26.5], middle:[0,-39], wound:[.5,-31.5,3.8,2]},
    arm:{box:[3,-34,45,21], middle:[14,-23], wound:[3.5,-25,2.2,3.6]},
    upper:{box:[-22,-62,72,48], middle:[0,-27], wound:[0,-14,6,2.6]},
    legs:{box:[-18,-14,36,20], middle:[0,-6], wound:[0,-14,6,2.6]}
  };

  /**
   * options: army (key of armies), kind, time, seed, facing (1 right, -1 left), moving, kneel, hit, flash,
   * part ("horse" or "rider" for a fallen cavalryman), mounted (a standard bearer or bugler on horseback),
   * charging (bayonet levelled, running), unarmed (a dead man who has dropped what he carried),
   * pose ("aim" or "ready" for a halted rifleman; "march" with the rifle carried; "summon" for a
   * commander calling up men; a sapper's "carry", "throw" or "dig"), rifle (a Zulu carrying a Martini-Henry), since (seconds after a defender last fired), scale (for commanders),
   * weapon (optional long-arm pattern), stab (progress 0 to 1 of a blow with bayonet, lance, spear or blade),
   * sever (a cuts name: that part is gone), piece (a cuts name: draw only that part, centred on x, y).
   */
  function drawSoldier(c, x, y, options) {
    const {army = "forest", kind = "infantry", time = 0, seed = 0, facing = -1, moving = true, hit = 0, flash = 0, part,
      mounted = false, charging = false, since = Infinity, scale = 1, playing = false, sever, piece, pose, stab, unarmed, grasp, stride} = options;
    const a = armies[army];
    grip = grips[grasp] || grips.loose;
    const onHorse = mounted || kind === "cavalry";
    const reach = thrust(stab), lunging = stab !== undefined && !onHorse;
    summoning = pose === "summon";
    const cheer = summoning ? .8 : pose === "cheer" ? Math.sin(time * 8 + seed * 3) : undefined;
    // A man stabbing on foot rises, plants his leading foot and throws his weight behind the point.
    const kneel = options.kneel && !lunging;
    const walk = lunging ? -Math.max(0, reach) * .55 : moving ? Math.sin((stride ?? time * (charging ? 12 : 7)) + seed) * (charging ? 6 : 4) : 0;
    c.save();
    c.translate(x, y);
    c.scale(SCALE * scale, SCALE * scale);
    c.lineCap = "round";
    c.save();
    c.scale(facing, 1);
    if (lunging) { c.translate(reach * .25, 0); c.rotate(reach * .012); }
    else if (charging && !onHorse) c.rotate(.2);
    const cut = cuts[piece || sever];
    if (cut) {
      if (piece) c.translate(-cut.middle[0], -cut.middle[1]);
      c.save();
      c.beginPath();
      if (!piece) c.rect(-90, -110, 180, 130);
      c.rect(...cut.box);
      c.clip("evenodd");
    }
    if (onHorse) {
      if (part !== "rider") {
        horse(c, a.horse, walk * 1.6);
        if (a.pinto && !a.general && Math.floor(seed) % 3) for (const [px, py, rx] of [[-9, -22, 7], [7, -18, 5], [22, -37, 3]]) oval(c, "#efe8d8", px, py, rx, rx * .75);
      }
      if (part !== "horse") {
        rider(c, a, part !== "rider", hit, cheer);
        if (kind === "captain") { // the officer's plume
          const top = part === "rider" ? -45 : -59;
          stroke(c, "#e0402e", 4.5, -3, top, -11, top - 9); oval(c, "#f8f2e2", -11, top - 9, 2.6, 2.6);
        }
        const lance = !a.plains && !a.sabre && !a.general && a.pennon;
        if (!part && !unarmed && kind === "bugler") {
          stroke(c, "#d9b354", 2.2, 3, -45, 13, -45); shape(c, "#e6c36a", [12,-46, 17,-49, 17,-41, 12,-44]);
        } else if (!part && !unarmed && kind !== "flag" && cheer === undefined) {
          if (lance && (charging || stab !== undefined)) { // couched, then driven forward
            stroke(c, a.cavalry, 3.4, -3, -41, 6 + reach, -34);
            stroke(c, "#6b4a2d", 2, -16 + reach, -36, 44 + reach, -28); shape(c, "#d9dcd4", [43 + reach,-30.5, 54 + reach,-26.7, 43 + reach,-25.8]);
            oval(c, "#dcb592", 6 + reach, -33, 2, 2);
            const flutter = Math.sin(time * 9 + seed) * 2;
            shape(c, a.pennon[0], [39 + reach,-29, 28 + reach,-36 + flutter, 36 + reach,-29.5]);
            shape(c, a.pennon[1], [36 + reach,-29.5, 28 + reach,-36 + flutter, 27 + reach,-30 + flutter]);
          } else if (stab !== undefined) { // a cut from overhead down past the horse's shoulder
            c.save(); c.translate(6, -34); c.rotate(stab < .25 ? -stab * 2.4 : -.6 + Math.min(1, (stab - .25) / .25) * 2);
            stroke(c, a.cavalry, 3.4, -6, -5, 0, 0);
            if (a.plains) { stroke(c, "#6b4a2d", 2, -2, 2, 10, -14); oval(c, "#77756a", 10, -14, 4, 3.4); }
            else { stroke(c, "#d9dcd4", 2, 0, 0, 16, -18); stroke(c, "#d4ad51", 2.6, -3, 2, 1, -1); }
            oval(c, a.skin || "#dcb592", 0, 0, 2, 2); c.restore();
          } else if (a.plains) { // repeating rifle brandished above the head
            stroke(c, "#6b4a2d", 3, -4, -44, 8, -46); stroke(c, "#35332e", 2, 7, -46, 24, -49); oval(c, a.skin, 6, -44, 2, 2);
            blade(c, 24, -49, 35, -51);
            if (Math.floor(seed) % 2) for (const x of [0, 8, 16]) feather(c, x, -44, -4, 7);
          } else if (a.sabre || a.general || !a.pennon) {
            stroke(c, "#d9dcd4", 1.8, 6, -34, 19, -50); stroke(c, "#d4ad51", 2.6, 3, -32, 7, -35);
          } else {
            stroke(c, "#6b4a2d", 1.8, -10, -28, 36, -46); shape(c, "#d9dcd4", [35,-47, 42,-49, 37,-44]);
            const flutter = Math.sin(time * 6 + seed) * 2;
            shape(c, a.pennon[0], [31,-44, 20,-48 + flutter, 30,-40]);
            shape(c, a.pennon[1], [30,-40, 20,-48 + flutter, 21,-41 + flutter]);
          }
        }
      }
    } else {
      const beat = kind === "captain" ? Math.sin(time * 7 + seed) : kind === "sapper" ? time : playing ? Math.sin(time * 10 + seed) : 0;
      // Warriors have no kneeling legs of their own, so a dying one sinks into a crouch.
      if (grasp && kneel && (a.zulu || a.irregular || a.plains)) {
        c.beginPath(); c.rect(-90, -110, 180, 112); c.clip(); c.translate(0, KNEEL_DROP);
      }
      figure(c, a, kind, walk, kneel, hit, flash, since, charging, beat, pose, options.rifle, stab, options.weapon, cheer, unarmed);
      // The hero's picked men wear a scarlet sash, gold shoulder cords and a red plume.
      if (options.elite && a.style !== "officer69" && a.style !== "germanOfficer") {
        stroke(c, "#c23a30", 2.6, -5, -28, 5, -17); stroke(c, "#e8c35a", 2.4, -6, -28.5, -2, -29); stroke(c, "#e8c35a", 2.4, 2, -29, 6, -28.5);
        stroke(c, "#d8372c", 3.2, -2, -44, -9, -52); oval(c, "#f8f2e2", -9, -52, 1.8, 1.8);
      }
    }
    if (cut) {
      c.restore();
      const [wx, wy, rx, ry] = cut.wound;
      oval(c, "#6e1512", wx, wy, rx, ry); oval(c, "#a8261d", wx, wy, rx * .55, ry * .55);
    }
    c.restore();
    if (piece) { c.restore(); return; }
    if (unarmed) { c.restore(); return; }
    if (kind === "flag" && part !== "horse" && a.flag) {
      const pole = facing * 8, lift = mounted && !part ? 14 : 0;
      stroke(c, "#5e4a32", 2, pole, -8 - lift, pole, -72 - lift);
      oval(c, "#d9b354", pole, -73 - lift, 2.4, 2.4);
      drawFlag(c, army, pole + 1, -71 - lift, 33, 22, time * (charging ? 11 : 5) + seed);
    } else if (kind === "flag" && part !== "horse" && a.plains) { // crooked lance hung with eagle feathers
      const pole = facing * 8, lift = mounted && !part ? 14 : 0;
      stroke(c, "#a63f2c", 2.4, pole, -8 - lift, pole, -74 - lift);
      stroke(c, "#a63f2c", 2.4, pole, -74 - lift, pole - facing * 9, -77 - lift);
      for (let y = -68; y < -30; y += 7) feather(c, pole, y - lift, -facing * 11, 5 + Math.sin(time * 6 + y) * 2);
    }
    c.restore();
  }

  // What a figure has in his hands, so that it can leave them when he falls.
  function carried(army, kind, {weapon, rifle: firearm, mounted} = {}) {
    const a = armies[army];
    weapon = weapon || a.arm;
    if (weapon === "katana") return [{item:"sword"}];
    if (weapon === "c96") return [{item:"c96"}];
    if (weapon === "revolver") return [{item:"revolver"}, ...(a.sabre && !a.katana ? [{item:"sword"}] : [])];
    const arm = {item:"longarm", weapon};
    const flag = a.flag ? [{item:"flag"}] : a.plains ? [{item:"featherlance"}] : [];
    if (mounted || kind === "cavalry") {
      if (kind === "flag") return flag;
      if (kind === "bugler") return [{item:"bugle"}];
      if (a.plains) return [arm];
      return [{item:a.sabre || a.general || !a.pennon ? "sword" : "lance"}];
    }
    if (a.zulu) {
      if (kind === "bugler") return [{item:"horn"}];
      if (firearm) return [{item:"longarm", weapon:"martini"}, {item:"hideshield"}];
      return kind === "flag" ? [...flag, {item:"spear"}] : [{item:"spear"}, {item:"hideshield"}];
    }
    if (kind === "flag") return flag;
    if (kind === "sapper") return [{item:"shovel"}];
    if (a.irregular) {
      if (kind === "captain") return [{item:"sword"}];
      if (kind === "bugler") return [{item:"wardrum"}];
      if (a.firearms && (kind === "infantry" || kind === "armored")) return [arm];
      const main = [{item:a.blade || a.firearms ? "broadsword" : "spear"}];
      return kind === "armored" ? [...main, {item:"shield"}] : main;
    }
    if (a.plains) {
      if (kind === "bugler") return [{item:"whistle"}];
      return kind === "armored" ? [{item:"featherlance"}, {item:"shield"}] : [arm];
    }
    if (kind === "drummer") return [{item:"drum"}];
    if (kind === "piper") return [{item:"pipes"}];
    if (kind === "bugler") return [{item:"bugle"}];
    if (kind === "captain" || kind !== "friendly" && (a.general || kind === "officer")) return [{item:"sword"}];
    return [arm];
  }

  // A thing let fall, centred on the origin and lying along x.
  function drawDropped(c, {item, weapon, half}, army, scale = 1) {
    const a = armies[army];
    c.save(); c.scale(SCALE * scale, SCALE * scale); c.lineCap = "round";
    if (half) { // one side of a staff broken in two, splinters and all
      const wood = item === "flag" ? "#5e4a32" : "#a63f2c", end = half === "top" ? -15 : 15;
      stroke(c, wood, item === "flag" ? 2.4 : 2.8, end, 0, half === "top" ? 17 : -17, 0);
      for (const [dx, dy] of [[5,-2.4], [7,.2], [4,2.2]]) stroke(c, "#e8d2a0", 1, end, dy * .4, end + (half === "top" ? -dx : dx), dy);
      if (half === "top") {
        if (item === "flag") { oval(c, "#d9b354", 18, 0, 2.4, 2.4); drawFlag(c, army, -13, 1, 29, 18, 1.2); }
        else { shape(c, "#c8cbc4", [16,-2.5, 26,0, 16,2]); for (let x = -8; x < 14; x += 7) feather(c, x, 0, -9, 6); }
      }
    } else if (item === "longarm") {
      const length = LENGTHS[weapon] || 34;
      c.translate(-length / 2, 1); drawLongArm(c, weapon, length);
    } else if (item === "spear") {
      stroke(c, "#6b4a2d", 1.8, -16, 0, 10, 0); shape(c, "#d9dcd4", [9,-2, 21,0, 9,2]);
    } else if (item === "revolver") {
      sixShooter(c, -5, 1, 0);
    } else if (item === "c96") {
      c96(c, -8, 1, 0);
    } else if (item === "sword" && a.katana) {
      nihonto(c, -7, 1, .08, 28);
    } else if (item === "sword" && a.sabre) {
      frenchSabre(c, -15, 0, .08);
    } else if (item === "sword") {
      stroke(c, "#eef0e8", 2.2, -6, 0, 16, 0); stroke(c, "#d4ad51", 2.8, -10, 0, -6, 0); stroke(c, "#d4ad51", 2, -6, -3.5, -6, 3.5);
    } else if (item === "broadsword") {
      stroke(c, "#6b4a2d", 2.6, -12, 0, -7, 0); shape(c, "#dfe2da", [-7,-2.5, 11,-4, 16,0, -7,2.5]);
    } else if (item === "lance") {
      stroke(c, "#6b4a2d", 2, -32, 0, 28, 0); shape(c, "#d9dcd4", [27,-2.5, 38,0, 27,2]);
      shape(c, a.pennon[0], [23,0, 12,8, 20,0]); shape(c, a.pennon[1], [20,0, 12,8, 9,1]);
    } else if (item === "featherlance") {
      stroke(c, "#a63f2c", 2.4, -30, 0, 30, 0); shape(c, "#c8cbc4", [29,-2.5, 39,0, 29,2]);
      for (let x = -18; x < 24; x += 8) feather(c, x, 0, -9, 6);
    } else if (item === "flag") {
      stroke(c, "#5e4a32", 2, -32, 0, 32, 0); oval(c, "#d9b354", 33, 0, 2.4, 2.4);
      drawFlag(c, army, 0, 1, 31, 17, 1.2);
    } else if (item === "hideshield") {
      stroke(c, "#8a6238", 1.8, -19, 0, 19, 0); oval(c, "#4a3326", 0, 0, 15, 5.5);
      oval(c, "#e6dcc4", 4, -1, 4, 2); oval(c, "#e6dcc4", -6, 1, 3.5, 1.8);
    } else if (item === "shield") {
      oval(c, "#6d4a33", 0, 0, 9, 4.5); oval(c, "#d9b354", 0, 0, 2.5, 1.4);
    } else if (item === "drum") {
      box(c, "#9c3b2c", -6.5, -5, 13, 10); box(c, "#e2c064", -6.5, -5, 13, 2); box(c, "#e2c064", -6.5, 3, 13, 2);
      oval(c, "#e9dcb8", 0, -5, 6.5, 1.8); stroke(c, "#6b4a2d", 1.4, 9, 4, 18, 2);
    } else if (item === "wardrum") {
      oval(c, "#8a5a36", 0, 0, 7, 8); oval(c, "#e9dcb8", 0, 0, 4, 5); stroke(c, "#5e4a32", 1.6, 9, 6, 17, 3);
    } else if (item === "bugle") {
      stroke(c, "#d9b354", 2.2, -6, 0, 3, 0); shape(c, "#e6c36a", [2,-1, 7,-4, 7,4, 2,1]);
      c.strokeStyle = "#d9b354"; c.lineWidth = 1.4; c.beginPath(); c.arc(-2, 2, 2.8, 0, TAU); c.stroke();
    } else if (item === "horn") {
      c.strokeStyle = "#e9ddb8"; c.lineWidth = 3.4; c.beginPath(); c.arc(0, 4, 7, 3.4, 6); c.stroke();
    } else if (item === "whistle") {
      stroke(c, "#efe8d2", 2, -5, 0, 4, 0); feather(c, 2, 0, 5, 5);
    } else if (item === "pipes") {
      for (const y of [-6, -2, 2]) stroke(c, "#30271e", 2.5, -3, y / 3, -24, y);
      oval(c, "#304d3c", 2, 0, 8, 5); stroke(c, "#a4332b", 1.2, -3, -3, 7, 2); stroke(c, "#30271e", 2.5, 8, 1, 20, 3);
    } else if (item === "shovel") shovel(c, -16, 0, 10, 0);
    c.restore();
  }

  /**
   * A gun crewman built like the soldiers in the line, standing at (x,0) with his leading hand at (hx,hy).
   * scale is relative to the caller's units; a crouching man goes down on one knee.
   */
  function drawCrewman(c, army, x, hx, hy, crouch, scale, arms = true) {
    const a = armies[army], kneel = crouch >= 4, drop = kneel ? KNEEL_DROP : 0;
    c.save(); c.translate(x, 0); c.scale(scale, scale); c.lineCap = "round";
    legs(c, a, 0, kneel);
    c.translate(0, drop);
    if (a.irregular) {
      shape(c, a.coat, [-5.5,-30, 5.5,-30, 7,-10, -7,-10]);
      if (a.sash) box(c, a.sash, -6, -20, 12.5, 4);
      box(c, a.skin, -4, -36, 8.5, 6.5); oval(c, "#2a241e", 2.3, -34, .8, .8);
      if (a.beard) shape(c, a.beard, [-1,-32.5, 6,-32.5, 5,-25, 1,-24]);
    } else {
      backpack(c, a); torso(c, a, a.coat, "infantry"); head(c, a);
    }
    headgear(c, a, false);
    if (arms) {
      const handX = (hx - x) / scale, handY = hy / scale - drop;
      stroke(c, a.coat, 3.4, 1, -27, handX, handY); oval(c, a.skin || "#dcb592", handX, handY, 2, 2);
    }
    c.restore();
  }

  function healthBarHeight(kind, mounted = false) {
    return (kind === "flag" ? (mounted ? 96 : 82) : mounted || kind === "cavalry" ? 72 : kind === "captain" ? 64 : 56) * SCALE;
  }

  return {armies, cycle, SCALE, carried, drawDropped, drawSoldier, drawCrewman, drawLongArm, drawGrenade, drawFallenHorse, drawHorsePart, horseFalls, drawFlag, drawStandard, healthBarHeight};
})();
