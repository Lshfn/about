/* Animated cursors from rw-designer.com. Browsers can't play .ani cursors, so the real cursor is hidden
   and a drawn one follows the mouse: the "normal" strip everywhere, the "link" strip wherever the page's
   own cursor would be a pointer, and an element marked data-cursor="name" (while it is clickable) gets that strip.
   Which set: <script src=".../cursor.js" data-set="alien"> ; without data-set it is Angel Fire.
     angel:  Angel Fire by AJaxx            (rw-designer.com/cursor-set/angel-fire)
     alien:  Alien Purple "Normal 2" + "Busy" (rw-designer.com/cursor-set/alien-purple)
     fidget: Rainbow fidget                 (rw-designer.com/cursor-set/spinning-fidgets, public domain)
     glow:   Glow by NuLL                   (rw-designer.com/cursor-detail/148769, public domain): the teal ball and the days page
     butterfly: Fractal Butterfly normal select by adrenochromedream (rw-designer.com/cursor-detail/103958, public domain): the blue ball and the music
     eating: Im Eating by Wintermoron (rw-designer.com/cursor-detail/90237, public domain): the pink ball and the flower of videos
     kawaii: Tumblr_m98zxj9YihiZ1qid2nw540 by Kawaii Cursors (rw-designer.com/cursor-detail/182417, CC BY-NC): the yellow ball and the gif tiles
   file: strip of frames, frames: how many, ms: per frame, hx/hy: the hotspot at the shown size (32 px) */
(function () {
  if (!matchMedia("(pointer: fine)").matches) return;   // phones and tablets keep their own
  const me = document.currentScript;
  const base = me.src.replace(/[^/]*$/, "");
  const SIZE = 32;
  const SETS = {
    angel: {
      still: ["normal-still.png", 1, 2],
      normal: { file: "normal.png", frames: 58, ms: 83, hx: 1, hy: 2 },
      link:   { file: "link.png",   frames: 39, ms: 83, hx: 1, hy: 2 },
    },
    alien: {
      still: ["alien-normal-still.png", 5, 3],
      normal: { file: "alien-normal.png", frames: 5,  ms: 167, hx: 5, hy: 3 },
      link:   { file: "alien-click.png",  frames: 12, ms: 67,  hx: 3, hy: 3 },
      fidget: { file: "fidget.png",       frames: 18, ms: 20,  hx: 0, hy: 0 },
      circle: { file: "pinkwait.png",     frames: 15, ms: 117, hx: 0, hy: 0 },
      glow:   { file: "glow.png",         frames: 7,  ms: 117, hx: 2, hy: 2 },
      butterfly: { file: "butterfly.png", frames: 148, ms: 33, hx: 0, hy: 0 },
      eating: { file: "eating.png",       frames: 2,   ms: 833, hx: 0, hy: 0 },
      kawaii: { file: "kawaii.png",       frames: 2,   ms: 67,  hx: 0, hy: 0 },
    },
  };
  // while the page is in one of these states, one cursor everywhere (the round videos: PinkWait,
  // rw-designer.com/cursor-set/pink-flowers, public domain)
  // the days page: Glow everywhere on it; the music: the butterfly everywhere in it; the flower: the caterpillar on the leaf; the gif tiles: the pink heart
  const WHOLE = { alien: [["body.circles", "circle"], ["body.days", "glow"], ["body.music", "butterfly"], ["body.flower", "eating"], ["body.tiles", "kawaii"]] }[me.dataset.set] || [];
  const set = SETS[me.dataset.set] || SETS.angel;
  const KINDS = Object.fromEntries(Object.entries(set).filter(([k]) => k !== "still"));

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

  // the still first frame as the real cursor until the mouse first moves
  const still = document.createElement("style");
  still.textContent = `html { cursor: url("${base}${set.still[0]}") ${set.still[1]} ${set.still[2]}, auto; }`;
  document.head.appendChild(still);

  const el = document.createElement("div");
  el.id = "fxcur";
  el.className = "normal";
  const root = document.documentElement;
  let kind = "normal", lastX = -100, lastY = -100;

  // what the page itself wants here (read with ours switched off for a moment)
  function wanted(target) {
    const whole = WHOLE.find(([sel]) => document.querySelector(sel));
    if (whole) return whole[1];
    if (!(target instanceof Element)) return "normal";
    const on = root.classList.contains("fxcur");
    root.classList.remove("fxcur");
    const c = getComputedStyle(target).cursor;
    if (on) root.classList.add("fxcur");
    if (c !== "pointer") return "normal";
    const special = target.closest("[data-cursor]");
    return special && KINDS[special.dataset.cursor] ? special.dataset.cursor : "link";
  }
  function setKind(k) {
    if (k === kind) return;
    el.classList.replace(kind, k); kind = k; place();
  }
  function place() {
    const c = KINDS[kind];
    el.style.transform = `translate(${lastX - c.hx}px, ${lastY - c.hy}px)`;
  }

  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    lastX = e.clientX; lastY = e.clientY;
    if (!el.isConnected) { document.body.appendChild(el); root.classList.add("fxcur"); still.remove(); setKind(wanted(e.target)); }
    el.classList.add("on");
    place();
  }, { passive: true });

  addEventListener("pointerover", e => { if (e.pointerType === "mouse") setKind(wanted(e.target)); }, { passive: true });

  // the page changes under a still mouse (a click opens something): look again
  addEventListener("click", e => setTimeout(() => setKind(wanted(document.elementFromPoint(e.clientX, e.clientY))), 60));
  addEventListener("keydown", () => setTimeout(() => setKind(wanted(document.elementFromPoint(lastX, lastY))), 60));

  document.addEventListener("mouseleave", () => el.classList.remove("on"));
  addEventListener("blur", () => el.classList.remove("on"));
})();
