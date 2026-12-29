// Where the battle stands in the 1800 × 700 world. Phones give nearly all of it to the fighting.
window.HometreeGround = (() => {
  "use strict";

  // Decided once from the device, so turning the phone never moves a battle in progress.
  const handset = matchMedia("(pointer:coarse)").matches && Math.min(screen.width, screen.height) <= 500;
  return handset
    // rise: how far the landscape is lifted. step: depth between files. jitter: spread of attackers about a lane.
    // slotTop, slotStep: the places from which attackers strike the wall.
    ? {handset, lanes:[270, 443, 610], rise:270, wallTop:235, step:11, jitter:52, slotTop:258, slotStep:42, figure:1.85, gun:1.5}
    : {handset, lanes:[385, 500, 615], rise:110, wallTop:360, step:7, jitter:30, slotTop:374, slotStep:30, figure:1, gun:1};
})();
