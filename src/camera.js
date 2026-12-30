// The field fills the whole screen, standing on its bottom edge; any room left above it is open sky.
(() => {
  "use strict";

  const phone = matchMedia("(max-height:500px) and (pointer:coarse)");
  const canvas = document.getElementById("battlefield"), frame = canvas.parentElement;
  // How far the field may be drawn taller than true, and how wide a screen may trim its sky.
  const STRETCH = 1.15, PHONE_STRETCH = 1.2, WIDEST = 3;

  function apply() {
    const width = frame.clientWidth, height = frame.clientHeight;
    const w = Math.min(width, height * WIDEST), flat = w * 700 / 1800;
    const h = Math.max(flat, Math.min(height, flat * (phone.matches ? PHONE_STRETCH : STRETCH)));
    Object.assign(canvas.style, {width:`${w}px`, height:`${h}px`, left:`${(width - w) / 2}px`, top:`${height - h}px`});
  }

  new ResizeObserver(apply).observe(frame);
  phone.addEventListener("change", apply);
  apply();
})();
