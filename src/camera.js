// Phones: a close view of the defences between waves and the whole field in battle.
(() => {
  "use strict";

  const phone = matchMedia("(max-height:500px) and (pointer:coarse)");
  const canvas = document.getElementById("battlefield"), frame = canvas.parentElement;
  const button = document.getElementById("view-button"), phase = document.getElementById("phase");
  // The slice of the 1800 × 700 world each view keeps in sight. Every gun position and recruit button fits the close one.
  const VIEWS = {close:{left:0, right:1100, tall:590}, field:{left:0, right:1550, tall:590}};
  let view = "close", last = phase.textContent;

  function apply() {
    if (!phone.matches) { canvas.removeAttribute("style"); return; }
    const {left, right, tall} = VIEWS[view], width = frame.clientWidth, height = frame.clientHeight;
    const scale = Math.min(width / (right - left), height / tall), w = 1800 * scale, h = 700 * scale;
    const x = w <= width ? (width - w) / 2 : Math.min(0, Math.max(width - w, width / 2 - (left + right) / 2 * scale));
    // Anchored to the ground, so only empty sky is ever cut off.
    canvas.style.cssText = `position:absolute;width:${w}px;height:${h}px;max-height:none;left:${x}px;top:${height - h}px`;
  }

  function show(next) {
    view = next;
    button.textContent = view === "close" ? "⤢ FIELD" : "⊕ ZOOM";
    button.setAttribute("aria-label", view === "close" ? "Show the whole field" : "Zoom in on the defences");
    window.HometreeGame.closePopup();
    apply();
  }

  button.addEventListener("click", () => show(view === "close" ? "field" : "close"));
  new MutationObserver(() => {
    if (phase.textContent === last) return;
    last = phase.textContent;
    show(last === "PREPARATION" ? "close" : "field");
  }).observe(phase, {childList:true});
  new ResizeObserver(apply).observe(frame);
  phone.addEventListener("change", apply);
  show(view);
})();
