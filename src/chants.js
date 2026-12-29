// What the defenders' field officer shouts, and the device voice that says it.
// Some cries are on record, the rest are written in the manner of the day.
window.HometreeChants = (() => {
  "use strict";

  // Each line is [cry, translation, language]; the language defaults to the company's own.
  const company = (officer, lang, lines) => ({officer, lines:lines.map(([cry, meaning = "", own = lang]) => ({cry, meaning, lang:own}))});
  const companies = {
    hometree:company("The Warden", "en-GB", [["For the old tree!"], ["Hold fast!"], ["Not one step back!"], ["Stand tall, lads!"]]),
    alamo:company("Col. Travis", "en-US", [["Victory or death!"], ["Come and take it!"], ["Give 'em hell, boys!"], ["Texas forever!"], ["Be sure you're right, then go ahead!"], ["Keep your powder dry!"]]),
    sevastopol:company("Kapitan", "ru-RU", [["Ура!", "Hurrah!"], ["За веру, царя и Отечество!", "For Faith, Tsar and Fatherland!"], ["Не робей, ребята!", "Don't flinch, lads!"], ["Стоять насмерть!", "Stand to the death!"]]),
    gettysburg:company("Col. Chamberlain", "en-US", [["Bayonet! Forward!"], ["Stand firm, boys of Maine!"], ["Rally round the flag, boys!"], ["Dirigo!", "I lead!"], ["Hurrah for the Union!"]]),
    bighorn:company("Lt. Col. Custer", "en-US", [["Garryowen!"], ["Hurrah boys, we've got them!"], ["Come on, you Wolverines!"], ["Save your cartridges!"], ["Give 'em hell, Seventh!"]]),
    gravelotte:company("Capitaine", "fr-FR", [["Vive la France !", "Long live France!"], ["En avant !", "Forward!"], ["Vive l'Empereur !", "Long live the Emperor!"], ["Tenez bon, mes braves !", "Hold on, my brave lads!"], ["On ne passe pas !", "They shall not pass!"]]),
    pleven:company("Binbaşı", "tr-TR", [["Allah Allah!", "The Ottoman war cry"], ["Padişahım çok yaşa!", "Long live the Sultan!"], ["Dayanın aslanlarım!", "Hold on, my lions!"], ["Geri dönmek yok!", "No turning back!"]]),
    rorke:company("Lt. Chard", "en-GB", [["Steady, lads!"], ["Front rank, fire!"], ["Mark your target!"], ["Men of Harlech, stand!"], ["God save the Queen!"]]),
    khartoum:company("Bimbashi", "ar-SA", [["اثبتوا!", "Stand fast!"], ["إلى الأمام!", "Forward!"], ["يحيا الخديوي!", "Long live the Khedive!"], ["النصر أو الشهادة!", "Victory or martyrdom!"]]),
    peking:company("Capt. Myers", "en-US", [["Semper fidelis!", "Always faithful!"], ["Stick it, lads!", "", "en-GB"], ["天皇陛下万歳!", "Long live the Emperor!", "ja-JP"], ["Vive la France !", "Long live France!", "fr-FR"], ["Ура!", "Hurrah!", "ru-RU"], ["Hurra!", "Hurrah!", "de-DE"]]),
    portarthur:company("Kapitan", "ru-RU", [["Ура!", "Hurrah!"], ["Русские не сдаются!", "Russians don't surrender!"], ["За царя и Отечество!", "For Tsar and Fatherland!"], ["Ни шагу назад!", "Not a step back!"]]),
    mons:company("Capt. Fusilier", "en-GB", [["Fifteen rounds, rapid fire!"], ["Stick it, the Fusiliers!"], ["Give 'em the mad minute!"], ["Cheerio, Jerry!"], ["Mind your bolts, lads!"]]),
    liege:company("Commandant", "fr-BE", [["L'union fait la force !", "Unity makes strength!"], ["Vive le Roi !", "Long live the King!"], ["Leve België!", "Long live Belgium!", "nl-BE"], ["Tenez bon !", "Hold fast!"]]),
    tsingtao:company("Kapitänleutnant", "de-DE", [["Pflichterfüllung bis zum Äußersten!", "Duty to the utmost!"], ["Feuer frei!", "Fire at will!"], ["Haltet stand!", "Stand firm!"], ["Hurra!", "Hurrah!"]]),
    tannenberg:company("Hauptmann", "de-DE", [["Für Ostpreußen!", "For East Prussia!"], ["Standhalten, Kameraden!", "Stand fast, comrades!"], ["Mit Gott für Kaiser und Reich!", "With God for Kaiser and Realm!"], ["Hurra!", "Hurrah!"]])
  };

  const speech = window.speechSynthesis;
  const tongue = code => code.replace("_", "-").toLowerCase();

  function say(line) {
    if (!speech) return;
    const voices = speech.getVoices(), wanted = tongue(line.lang);
    const voice = voices.find(v => tongue(v.lang) === wanted) || voices.find(v => tongue(v.lang).startsWith(wanted.slice(0, 2)));
    // A device without that language reads the translation instead of mangling the cry.
    const foreign = !voice && voices.length && !wanted.startsWith("en") && line.meaning;
    const words = new SpeechSynthesisUtterance(foreign ? line.meaning : line.cry);
    words.lang = foreign ? "en-GB" : line.lang;
    if (voice) words.voice = voice;
    words.pitch = .8; words.rate = 1.1;
    speech.cancel(); speech.speak(words);
  }
  const hush = () => speech?.cancel();

  // An iPhone only lets a page speak once it has spoken during a tap.
  if (speech) {
    speech.getVoices();
    const unlock = () => {
      const silent = new SpeechSynthesisUtterance(" "); silent.volume = 0; speech.speak(silent);
      for (const type of ["touchend", "click", "keydown"]) window.removeEventListener(type, unlock, true);
    };
    for (const type of ["touchend", "click", "keydown"]) window.addEventListener(type, unlock, true);
    document.addEventListener("visibilitychange", () => { if (document.hidden) hush(); });
  }

  return {get:id => companies[id] || companies.hometree, say, hush};
})();
