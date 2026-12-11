/* Angel Fire cursors (by AJaxx, rw-designer.com/cursor-set/angel-fire), animated.
   Browsers can't play .ani cursors, so the real cursor is hidden and a drawn one follows the mouse:
   the "normal" strip everywhere, the "link" strip wherever the page's own cursor would be a pointer. */
(function () {
  if (!matchMedia("(pointer: fine)").matches) return;   // phones and tablets keep their own
  const base = document.currentScript.src.replace(/[^/]*$/, "");
  const SIZE = 32;                                       // shown size, px
  const KINDS = {
    normal: { file: "normal.png", frames: 58, ms: 83, hx: 1, hy: 2 },
    link:   { file: "link.png",   frames: 39, ms: 83, hx: 1, hy: 2 },
  };

  const css = document.createElement("style");
  css.textContent = `
    html.fxcur, html.fxcur * { cursor: none !important; }
    #fxcur { position: fixed; left: 0; top: 0; width: ${SIZE}px; height: ${SIZE}px; z-index: 2147483647;
      pointer-events: none; background-repeat: no-repeat; opacity: 0; will-change: transform; }
    #fxcur.on { opacity: 1; }
    ${Object.entries(KINDS).map(([k, c]) => `
    #fxcur.${k} { background-image: url("${base}${c.file}"); background-size: ${c.frames * SIZE}px ${SIZE}px;
      animation: fxcur-${k} ${c.frames * c.ms}ms steps(${c.frames}) infinite; }
    @keyframes fxcur-${k} { to { background-position: -${c.frames * SIZE}px 0; } }`).join("")}
  `;
  document.head.appendChild(css);

  // still versions as real cursors until the mouse first moves
  const still = document.createElement("style");
  still.textContent = `html { cursor: url("${base}normal-still.png") 1 2, auto; }`;
  document.head.appendChild(still);

  const el = document.createElement("div");
  el.id = "fxcur";
  el.className = "normal";
  const root = document.documentElement;
  let kind = "normal";

  // what cursor the page itself wants here (read with ours switched off for a moment)
  function wanted(target) {
    root.classList.remove("fxcur");
    const c = target instanceof Element ? getComputedStyle(target).cursor : "auto";
    root.classList.add("fxcur");
    return c === "pointer" ? "link" : "normal";
  }

  function place(e) {
    const c = KINDS[kind];
    el.style.transform = `translate(${e.clientX - c.hx}px, ${e.clientY - c.hy}px)`;
  }

  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    if (!el.isConnected) { document.body.appendChild(el); root.classList.add("fxcur"); still.remove(); }
    el.classList.add("on");
    place(e);
  }, { passive: true });

  addEventListener("pointerover", e => {
    if (e.pointerType !== "mouse") return;
    const k = wanted(e.target);
    if (k !== kind) { el.classList.replace(kind, k); kind = k; place(e); }
  }, { passive: true });

  // the page changes under a still mouse (a click opens something): look again
  addEventListener("click", e => setTimeout(() => {
    const t = document.elementFromPoint(e.clientX, e.clientY);
    const k = wanted(t);
    if (k !== kind) { el.classList.replace(kind, k); kind = k; }
  }, 50));

  document.addEventListener("mouseleave", () => el.classList.remove("on"));
  addEventListener("blur", () => el.classList.remove("on"));
})();
