// Phones: a close view of the fighting, with a button to look over the whole field.
(() => {
  "use strict";

  const phone = matchMedia("(max-height:500px) and (pointer:coarse)");
  const canvas = document.getElementById("battlefield"), frame = canvas.parentElement;
  const button = document.getElementById("view-button"), phase = document.getElementById("phase");
  // The least of the 1800 × 700 world each view keeps in sight. Every gun position and recruit button fits the close one.
  const VIEWS = {close:{right:1200, tall:530}, field:{right:1800, tall:700}};
  let view = "close", last = phase.textContent;

  function apply() {
    if (!phone.matches) { canvas.removeAttribute("style"); return; }
    const width = frame.clientWidth, height = frame.clientHeight;
    const fit = ({right, tall}) => Math.min(width / right, height / tall);
    const scale = fit(VIEWS[view]), w = 1800 * scale, h = 700 * scale;
    const x = Math.max(0, (width - w) / 2);
    // The game treats the right edge of the close view as the near end of the enemy's approach.
    canvas.dataset.edge = Math.min(1800, Math.round(width / fit(VIEWS.close)));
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
    show("close");
  }).observe(phase, {childList:true});
  new ResizeObserver(apply).observe(frame);
  phone.addEventListener("change", apply);
  show(view);
})();
