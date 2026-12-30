// Where the battle stands in the 1800 × 700 world. Most of it goes to the fighting, on phones nearly all.
window.HometreeGround = (() => {
  "use strict";

  // Decided once from the device, so turning the phone never moves a battle in progress.
  const handset = matchMedia("(pointer:coarse)").matches && Math.min(screen.width, screen.height) <= 500;
  return handset
    // rise: how far the landscape is lifted. step: depth between files. jitter: spread of attackers about a lane.
    // slotTop, slotStep: the places from which attackers strike the wall.
    ? {handset, lanes:[270, 443, 610], rise:270, wallTop:235, step:11, jitter:52, slotTop:258, slotStep:42, figure:1.85, gun:1.5}
    : {handset, lanes:[325, 468, 612], rise:200, wallTop:290, step:12, jitter:40, slotTop:308, slotStep:36, figure:1.3, gun:1.2};
})();
