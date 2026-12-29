// Phones: the whole field, as large as the screen allows.
(() => {
  "use strict";

  const phone = matchMedia("(max-height:500px) and (pointer:coarse)");
  const canvas = document.getElementById("battlefield"), frame = canvas.parentElement;
  // How far the field may be drawn taller than true, to reach the top of a narrow screen.
  const STRETCH = 1.2;

  function apply() {
    if (!phone.matches) { canvas.removeAttribute("style"); return; }
    const width = frame.clientWidth, height = frame.clientHeight;
    const w = Math.min(width, height * 1800 / 700), h = Math.min(height, w * 700 / 1800 * STRETCH);
    canvas.style.cssText = `position:absolute;width:${w}px;height:${h}px;max-height:none;left:${(width - w) / 2}px;top:${height - h}px`;
  }

  new ResizeObserver(apply).observe(frame);
  phone.addEventListener("change", apply);
  apply();
})();
