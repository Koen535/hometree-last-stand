// Where the battle stands in the 1800 × 700 world. Phones give nearly all of it to the fighting.
window.HometreeGround = (() => {
  "use strict";

  // Decided once from the device, so turning the phone never moves a battle in progress.
  const handset = matchMedia("(pointer:coarse)").matches && Math.min(screen.width, screen.height) <= 500;
  // The gun positions of a fort. A phone stands them in two tall columns; the order, and so each gun's number, is kept.
  function spots(list) {
    if (!handset) return list;
    const order = list.map((_, i) => i).sort((a, b) => list[b][0] - list[a][0]), front = Math.ceil(list.length / 2);
    const placed = [];
    [[order.slice(0, front), 245], [order.slice(front), 82]].forEach(([column, x]) => {
      column.sort((a, b) => list[b][1] - list[a][1]).forEach((index, row) => {
        placed[index] = [x, Math.round(625 - row * 445 / Math.max(1, column.length - 1)), list[index][2], 120];
      });
    });
    return placed;
  }

  return handset
    // rise: how far the landscape is lifted. step: depth between files. jitter: spread of attackers about a lane.
    // slotTop, slotStep: the places from which attackers strike the wall.
    // shift: how far the wall and the men behind it move left. squeeze: the width of the fort against its full size.
    ? {handset, spots, lanes:[270, 443, 610], rise:270, wallTop:235, step:11, jitter:52, slotTop:258, slotStep:42, figure:1.85, gun:2, shift:120, squeeze:.74}
    : {handset, spots, lanes:[385, 500, 615], rise:110, wallTop:360, step:7, jitter:30, slotTop:374, slotStep:30, figure:1, gun:1, shift:0, squeeze:1};
})();
