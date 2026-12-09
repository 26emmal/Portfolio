/* ============================================================
   script.js — the machinery. Your text + file paths are in content.js
   ============================================================ */
/* ============================================================
   Everything below is the machinery — no need to edit.
   ============================================================ */

const $ = (s, el = document) => el.querySelector(s);
const ART_W = 1440, ART_H = 900;
const NUM_ITEMS = VIDEOS.length + 1;               // videos + "Other work"
const OTHER_INDEX = VIDEOS.length;

/* ---------- Placeholder-aware image box ---------- */
function mediaBox(src, label) {
  const box = document.createElement("div");
  box.className = "ph";
  if (label) box.dataset.label = label;
  const img = new Image();
  img.alt = "";
  img.decoding = "async";
  img.onerror = () => box.classList.add("missing");
  img.src = src;
  box.appendChild(img);
  return box;
}
const parseAspect = (a) => { const [w, h] = String(a).split("/").map(Number); return h ? w / h : w || 2 / 3; };
const chevronSVG = '<svg class="menu-chev" viewBox="0 0 10 16"><polyline points="2,2 8,8 2,14"/></svg>';

/* ---------- State ---------- */
const state = { menu: 0, cover: Math.min(COVER_START, ARTWORK.length - 1), spot: false };

/* ---------- Build the menu ---------- */
const menuEl = $("#menu");
const menuItems = [...VIDEOS.map(v => ({ label: v.menuLabel, thumb: v.thumb })),
                   { label: OTHER_WORK.menuLabel, thumb: OTHER_WORK.thumb }];
const rows = menuItems.map((item, i) => {
  const li = document.createElement("li");
  li.className = "menu-row";
  li.setAttribute("role", "option");
  const thumb = mediaBox(item.thumb);              // tiny: gray box only, no label
  thumb.classList.add("menu-thumb");
  const label = document.createElement("span");
  label.className = "menu-label";
  label.textContent = item.label;
  li.append(thumb, label);
  li.insertAdjacentHTML("beforeend", chevronSVG);
  li.addEventListener("click", () => { state.menu = i; state.spot = false; render(); });
  menuEl.appendChild(li);
  return li;
});

/* ---------- Video player ---------- */
const video = $("#video"), frame = $("#video-frame"), videoPh = $("#video-ph"), videoErr = $("#video-error");
const bar = $("#progress"), fill = $("#progress-fill"), tCur = $("#t-cur"), tDur = $("#t-dur");
let loadedVideo = -1, scrubbing = false;

// both times use the same 00:00 format
const fmt = (s) => {
  if (!isFinite(s) || s < 0) s = 0;
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0");
};
const setProgress = (ratio) => { fill.style.width = Math.max(0, Math.min(1, ratio)) * 100 + "%"; };

function loadVideo(i) {
  if (loadedVideo === i) return;
  loadedVideo = i;
  const v = VIDEOS[i];
  video.pause();
  frame.classList.remove("playing", "error");
  videoPh.classList.remove("hidden");
  videoPh.classList.add("missing");
  videoPh.dataset.label = `Add your video:\n${v.video}\n\nand its poster frame:\n${v.poster}`;
  $("#video-title").textContent = v.title;
  $("#video-tools").textContent = v.tools || "";        // optional line under the title
  $("#video-tools").hidden = !v.tools;
  $("#video-blurb").textContent = v.blurb;
  setProgress(0);
  tCur.textContent = fmt(0);
  tDur.textContent = fmt(0);

  // The poster stays on screen until you press play.
  video.poster = v.poster;
  const p = new Image();
  p.onload = () => { if (loadedVideo === i) videoPh.classList.add("hidden"); };
  p.src = v.poster;

  video.src = blobUrls[i] || v.video;            // reuse the in-memory copy if we already made one
  video.load();
}

video.addEventListener("loadedmetadata", () => { tDur.textContent = fmt(video.duration); });
video.addEventListener("loadeddata", () => videoPh.classList.add("hidden"));
video.addEventListener("durationchange", () => { if (isFinite(video.duration)) tDur.textContent = fmt(video.duration); });
video.addEventListener("timeupdate", () => {
  if (scrubbing) return;
  tCur.textContent = fmt(video.currentTime);
  setProgress(video.duration ? video.currentTime / video.duration : 0);
});
video.addEventListener("play",  () => frame.classList.add("playing"));
video.addEventListener("pause", () => frame.classList.remove("playing"));
video.addEventListener("ended", () => frame.classList.remove("playing"));

// If a video can't load directly (some preview servers can't stream video in
// chunks), download the whole file once, keep it in memory, and play from that.
// The downloaded copy is remembered, so coming back to a video always works.
const blobUrls = {};        // video index -> in-memory copy (blob: URL)
const blobFetches = {};     // video index -> download in progress
const ERR_TEXT = {
  1: "loading was interrupted",
  2: "a network/server error stopped the download",
  3: "the browser couldn't decode it (codec problem)",
  4: "the file wasn't found, or the server sent it in a way the browser can't use",
};
function fetchVideoBlob(i) {
  if (!blobFetches[i]) {
    const url = VIDEOS[i].video;
    blobFetches[i] = fetch(url)
      .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.blob(); })
      .then(blob => (blobUrls[i] = URL.createObjectURL(blob.type ? blob : new Blob([blob], { type: "video/mp4" }))))
      .catch(err => { delete blobFetches[i]; throw err; });   // allow a retry next time
  }
  return blobFetches[i];
}
function showVideoError() {
  const i = loadedVideo, v = VIDEOS[i];
  if (!v) return;
  const code = video.error ? video.error.code : 0;
  const alreadyFromMemory = video.currentSrc.startsWith("blob:");
  if (alreadyFromMemory) { reportVideoError(v, code, video.error && video.error.message); return; }

  videoErr.textContent = "Loading video…";
  frame.classList.add("error");
  fetchVideoBlob(i)
    .then(blobUrl => {
      if (loadedVideo !== i) return;              // you switched away; it's cached for next time
      frame.classList.remove("error");
      video.src = blobUrl;
      video.load();
    })
    .catch(err => { if (loadedVideo === i) reportVideoError(v, code, String(err)); });
}
function reportVideoError(v, code, detail) {
  frame.classList.add("error");
  videoErr.textContent =
    `This video couldn't load:\n${v.video}\n\n` +
    `Reason: ${ERR_TEXT[code] || "unknown"}${detail ? " (" + detail + ")" : ""}\n\n` +
    `If the file plays when dragged into Chrome, try opening the site a different way ` +
    `(your published GitHub Pages link, or a different local preview) — some preview servers can't serve large videos.`;
  console.warn("Video failed to load:", v.video, "code", code, detail, video.error);
}
video.addEventListener("error", showVideoError);

function togglePlay() {
  if (state.menu >= VIDEOS.length) return;
  if (video.paused) video.play().catch(() => { if (video.error) showVideoError(); });
  else video.pause();
}
$("#play-overlay").addEventListener("click", togglePlay);
video.addEventListener("click", togglePlay);

// Scrubbing: click OR drag anywhere on the bar
function scrubTo(clientX) {
  const r = bar.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
  setProgress(ratio);
  if (video.duration) {
    video.currentTime = ratio * video.duration;
    tCur.textContent = fmt(ratio * video.duration);
  }
}
bar.addEventListener("pointerdown", (e) => {
  if (!video.duration) return;
  scrubbing = true;
  bar.classList.add("scrubbing");
  bar.setPointerCapture(e.pointerId);
  scrubTo(e.clientX);
});
bar.addEventListener("pointermove", (e) => { if (scrubbing) scrubTo(e.clientX); });
const endScrub = () => { scrubbing = false; bar.classList.remove("scrubbing"); };
bar.addEventListener("pointerup", endScrub);
bar.addEventListener("pointercancel", endScrub);

/* ---------- Cover Flow ---------- */
const CARD_H = 420;                                 // height of every card (px on the artboard)
const BASE_W = CARD_H * (2 / 3);
const coverflow = $("#coverflow"), caption = $("#cover-caption");

const cards = ARTWORK.map((art, i) => {
  const w = CARD_H * parseAspect(art.aspect);
  const card = document.createElement("div");
  card.className = "cf-card";
  card.style.width = w + "px";
  card.style.height = CARD_H + "px";
  card.style.marginLeft = -w / 2 + "px";
  card.appendChild(mediaBox(art.image, `Add your artwork:\n${art.image}`));
  const refl = document.createElement("div");
  refl.className = "cf-reflect";
  refl.appendChild(mediaBox(art.image));
  card.appendChild(refl);
  card.addEventListener("click", () => {
    if (i === state.cover) openSpot();
    else { state.cover = i; render(); }
  });
  coverflow.appendChild(card);
  return card;
});

let lastCaption = -1;
function layoutCovers() {
  cards.forEach((card, i) => {
    const d = i - state.cover, a = Math.abs(d), s = Math.sign(d);
    let t;
    if (d === 0) t = "translateX(0) translateZ(0) rotateY(0deg)";
    else t = `translateX(${s * (BASE_W * 0.78 + (a - 1) * BASE_W * 0.3)}px) translateZ(-230px) rotateY(${-s * 62}deg)`;
    card.style.transform = t;
    card.style.zIndex = 100 - a;
    card.style.opacity = a > 3 ? 0 : 1;
    card.classList.toggle("is-center", d === 0);
  });
  if (lastCaption !== state.cover) {
    const art = ARTWORK[state.cover];
    const swap = () => {
      $("#cap-assignment").textContent = art.assignment;
      $("#cap-title").textContent = art.title;
      caption.classList.remove("fade");
    };
    if (lastCaption === -1) swap();
    else { caption.classList.add("fade"); setTimeout(swap, 180); }
    lastCaption = state.cover;
  }
}

/* ---------- Spotlight ---------- */
function fillSpot() {
  const art = ARTWORK[state.cover];
  const holder = $("#spot-art");
  holder.innerHTML = "";
  holder.style.aspectRatio = String(parseAspect(art.aspect));
  holder.appendChild(mediaBox(art.image, `Add your artwork:\n${art.image}`));
  $("#spot-type").textContent = art.assignment || "";
  $("#spot-type").hidden = !art.assignment;
  $("#spot-title").textContent = art.title;
  $("#spot-desc").textContent = art.description;

  // DATE / TOOLS rows — only rows that have something in them
  const meta = $("#spot-meta");
  meta.innerHTML = "";
  [["Date", art.date], ["Tools", art.tools]].forEach(([label, value]) => {
    if (!value) return;
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = label; dd.textContent = value;
    meta.append(dt, dd);
  });
}
function openSpot()  { state.spot = true;  render(); }
function closeSpot() { state.spot = false; render(); }
$("#back").addEventListener("click", closeSpot);

/* ---------- Render ---------- */
const views = { video: $("#view-video"), cover: $("#view-cover"), spot: $("#view-spot") };
function render(updateUrl = true) {
  rows.forEach((r, i) => { r.classList.toggle("is-active", i === state.menu); r.setAttribute("aria-selected", i === state.menu); });
  const isVideo = state.menu < VIDEOS.length;
  views.video.classList.toggle("is-on", isVideo);
  views.cover.classList.toggle("is-on", !isVideo && !state.spot);
  views.spot.classList.toggle("is-on", !isVideo && state.spot);
  if (isVideo) loadVideo(state.menu);
  else { video.pause(); }
  layoutCovers();
  if (state.spot) fillSpot();
  if (updateUrl) {
    const h = isVideo ? `#video-${state.menu + 1}` : state.spot ? `#other-work/${state.cover + 1}` : "#other-work";
    history.replaceState(null, "", h);
  }
}

/* ---------- Click wheel + keyboard ---------- */
function act(action) {
  const inOther = state.menu === OTHER_INDEX;
  switch (action) {
    case "prev":
    case "next": {
      const dir = action === "next" ? 1 : -1;
      const wrap = (n, len) => (n + len) % len;        // loops around at the ends
      if (inOther) state.cover = wrap(state.cover + dir, ARTWORK.length);
      else state.menu = wrap(state.menu + dir, NUM_ITEMS);
      break;
    }
    case "up":   state.menu = (state.menu - 1 + NUM_ITEMS) % NUM_ITEMS; state.spot = false; break;
    case "down": state.menu = (state.menu + 1) % NUM_ITEMS; state.spot = false; break;
    case "select":
      if (inOther) { if (!state.spot) state.spot = true; } else togglePlay();
      break;
    case "menu":
      if (state.spot) state.spot = false;
      break;
    case "playpause": togglePlay(); return;
  }
  render();
}
document.querySelectorAll("[data-action]").forEach(btn => {
  btn.addEventListener("click", () => act(btn.dataset.action));
});
const flash = (sel) => { const el = $(sel); if (!el) return; el.classList.add("press"); setTimeout(() => el.classList.remove("press"), 140); };
document.addEventListener("keydown", (e) => {
  const map = {
    ArrowLeft: ["prev", ".wheel-prev"], ArrowRight: ["next", ".wheel-next"],
    ArrowUp: ["up", ".wheel-menu"], ArrowDown: ["down", ".wheel-play"],
    Enter: ["select", ".wheel-center"], Escape: ["menu", ".wheel-menu"], Backspace: ["menu", ".wheel-menu"],
    " ": ["playpause", ".wheel-play"],
  };
  const m = map[e.key];
  if (!m) return;
  e.preventDefault();
  flash(m[1]);
  act(m[0]);
});

/* ---------- Deep links (#video-1, #video-2, #other-work, #other-work/2) ---------- */
function readHash() {
  const h = location.hash.replace("#", "");
  let m;
  if ((m = h.match(/^video-(\d+)$/))) { state.menu = Math.min(VIDEOS.length - 1, Math.max(0, +m[1] - 1)); state.spot = false; }
  else if ((m = h.match(/^other-work(?:\/(\d+))?$/))) {
    state.menu = OTHER_INDEX;
    state.spot = !!m[1];
    if (m[1]) state.cover = Math.min(ARTWORK.length - 1, Math.max(0, +m[1] - 1));
  }
}
window.addEventListener("hashchange", () => { readHash(); render(false); });

/* ============================================================
   Dot-matrix flourishes
   The vines are drawn as smooth shapes onto a tiny hidden canvas,
   then every pixel of it becomes one LED dot: thick stems = big
   bright dots, thin tips = small dots, edges = dim "half-lit" dots.
   ============================================================ */
const DOT_GAP = 4.5;                 // distance between dots (bigger = chunkier LEDs)
const DOT_COLOR = "255, 74, 176";  // pink (r, g, b)

function seeded(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function leaf(c, x, y, h, L) {
  c.save(); c.translate(x, y); c.rotate(h);
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(L * 0.25, -L * 0.42, L * 0.75, -L * 0.3, L, 0);
  c.bezierCurveTo(L * 0.7, L * 0.22, L * 0.3, L * 0.3, 0, 0);
  c.fill(); c.restore();
}

/* grows a vine step by step; its curve tightens until it curls into a spiral */
function vine(c, o, depth, R) {
  let { x, y, h } = o, k = o.k0;
  const pts = [];
  for (let i = 0; i < o.steps; i++) {
    pts.push({ x, y, h });
    // a gentle S-sway on top of the base curve keeps stems from looking stiff
    const sway = o.wave ? o.wave * Math.sin((2 * Math.PI * i) / o.period + (o.phase || 0)) : 0;
    h += k + sway;
    if (o.run && i < o.run) { if (i === o.run - 1) k = o.kc; }   // gentle stretch, then start the curl
    else k *= o.g;                                                 // curve tightens → spiral
    if (Math.abs(o.step / (k || 1e-6)) < o.minR) break;
    x += Math.cos(h) * o.step; y += Math.sin(h) * o.step;
  }
  pts.forEach((p, i) => { p.w = o.w0 + (o.w1 - o.w0) * (i / Math.max(1, pts.length - 1)); });  // taper
  c.lineCap = "round";
  for (let i = 1; i < pts.length; i++) {
    c.lineWidth = pts[i].w;
    c.beginPath(); c.moveTo(pts[i - 1].x, pts[i - 1].y); c.lineTo(pts[i].x, pts[i].y); c.stroke();
  }
  const tip = pts[pts.length - 1];
  c.beginPath(); c.arc(tip.x, tip.y, Math.max(2.5, tip.w * 1.6), 0, Math.PI * 2); c.fill();

  // pink sparkle particles drifting off the vine
  if (o.particles) {
    for (let n = 0; n < o.particles; n++) {
      const p = pts[Math.floor(pts.length * (0.35 + R() * 0.6))];
      const off = 14 + R() * 70, dir = p.h + (o.pSide || 1) * Math.PI / 2 + (R() - 0.5) * 0.9;
      c.beginPath(); c.arc(p.x + Math.cos(dir) * off, p.y + Math.sin(dir) * off, 1.6 + R() * 2.6, 0, Math.PI * 2); c.fill();
    }
  }

  if (depth <= 0) return;
  let side = o.side || 1;
  for (let i = o.bStart; i < pts.length * 0.82; i += o.bEvery + Math.floor(R() * o.bJit)) {
    const p = pts[i], sg = side; side = -side;
    if (R() < o.leafChance) {
      leaf(c, p.x, p.y, p.h + sg * (0.6 + R() * 0.5), o.leaf * (0.75 + R() * 0.5));
    } else {
      vine(c, {                                       // a side tendril that curls up
        x: p.x, y: p.y, h: p.h + sg * (0.35 + R() * 0.35),
        k0: -sg * 0.006, run: 8 + Math.floor(R() * 10), kc: sg * (0.02 + R() * 0.014), g: 1.045 + R() * 0.02,
        step: 4, steps: 200, w0: Math.min(p.w * 0.7, 6), w1: 2.6, minR: 7,
        bStart: 9, bEvery: 16, bJit: 6, leafChance: 1, leaf: o.leaf * 0.8, side: -sg,
      }, depth - 1, R);
    }
  }
}

function dotArc(c, cx, cy, r, a0, a1, n, d0, d1) {      // a curved trail of shrinking dots
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), ang = (a0 + (a1 - a0) * t) * Math.PI / 180;
    c.beginPath(); c.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, d0 + (d1 - d0) * t, 0, Math.PI * 2); c.fill();
  }
}

/* The vines. Each one is pinned to a window edge so it always starts
   OFF-screen, however wide or tall the browser is:
     ax: "left" | "right"  → x is measured from that edge
     ay: "top"  | "bottom" → y is measured from that edge
   h = starting direction (radians), k0/g = how the curve tightens into a curl. */
const VINES = [
  // LEFT (the heavy side, like the reference) — swaying stem up the left edge that scrolls over at the top
  { ax: "left", x: 40, ay: "bottom", y: 40, h: -1.78, k0: 0, wave: 0.02, period: 120, phase: 0.6,
    run: 150, kc: 0.016, g: 1.045, steps: 320, step: 5,
    w0: 11, w1: 3.0, minR: 14, bStart: 12, bEvery: 15, bJit: 6, leafChance: 0.45, leaf: 39, side: 1 },
  // LEFT — S-curved arm over the top-left corner, ending in a big scroll beside the title
  { ax: "left", x: -20, ay: "top", y: 150, h: -0.36, k0: 0, wave: 0.01, period: 110, phase: 1.57,
    run: 62, kc: 0.022, g: 1.045, steps: 300, step: 5,
    w0: 9, w1: 3.0, minR: 12, bStart: 8, bEvery: 14, bJit: 5, leafChance: 0.4, leaf: 36, side: -1, particles: 10, pSide: -1 },
  // LEFT — tendril hanging from the top edge
  { ax: "left", x: 180, ay: "top", y: -20, h: 1.8, k0: 0, wave: 0.03, period: 70, phase: 0,
    run: 18, kc: -0.02, g: 1.05, steps: 160, step: 4,
    w0: 6, w1: 2.5, minR: 9, bStart: 8, bEvery: 22, bJit: 6, leafChance: 1, leaf: 27, side: 1 },
  // LEFT — low swirl from the bottom corner
  { ax: "left", x: -10, ay: "bottom", y: -10, h: -0.45, k0: 0, wave: 0.02, period: 90, phase: 0,
    run: 40, kc: -0.02, g: 1.045, steps: 220, step: 5,
    w0: 9, w1: 3.0, minR: 12, bStart: 8, bEvery: 16, bJit: 6, leafChance: 0.5, leaf: 32, side: -1 },

  // RIGHT (lighter) — long stem sweeping down-left from the top corner, scrolling up at its tip, sparkles trailing below
  { ax: "right", x: 20, ay: "top", y: 70, h: Math.PI - 0.32, k0: 0, wave: 0.014, period: 120, phase: 0,
    run: 74, kc: 0.02, g: 1.045, steps: 300, step: 5,
    w0: 9, w1: 3.0, minR: 12, bStart: 8, bEvery: 14, bJit: 5, leafChance: 0.55, leaf: 34, side: 1, particles: 26, pSide: -1 },
  // RIGHT — second stem curling up from the right edge
  { ax: "right", x: 20, ay: "top", y: 330, h: Math.PI + 1.15, k0: 0, wave: 0.02, period: 100, phase: 2,
    run: 40, kc: -0.018, g: 1.045, steps: 260, step: 5,
    w0: 7, w1: 2.5, minR: 11, bStart: 10, bEvery: 16, bJit: 5, leafChance: 0.6, leaf: 29, side: -1 },
];

let flourishScale = 1;
function drawFlourish() {
  const cv = $("#flourish");
  const W = window.innerWidth, H = window.innerHeight, dpr = window.devicePixelRatio || 1;
  const s = flourishScale;
  const ox = (W - ART_W * s) / 2, oy = (H - ART_H * s) / 2;      // where the artboard sits
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cv.style.width = W + "px"; cv.style.height = H + "px";

  // the visible window, in artboard units
  const vl = -ox / s, vt = -oy / s, vr = vl + W / s, vb = vt + H / s;
  const edge = { left: vl, right: vr, top: vt, bottom: vb };

  // 1) draw smooth vines on a tiny canvas (1 pixel = 1 dot)
  const cols = Math.ceil((vr - vl) / DOT_GAP), rowsN = Math.ceil((vb - vt) / DOT_GAP);
  const off = document.createElement("canvas");
  off.width = cols; off.height = rowsN;
  const o = off.getContext("2d");
  o.setTransform(1 / DOT_GAP, 0, 0, 1 / DOT_GAP, -vl / DOT_GAP, -vt / DOT_GAP);
  o.fillStyle = o.strokeStyle = "#fff";
  VINES.forEach((v, i) => vine(o, { ...v, x: edge[v.ax] + (v.ax === "right" ? -v.x : v.x),
                                     y: edge[v.ay] + v.y }, 2, seeded(101 + i * 17)));   // each vine has its own randomness
  dotArc(o, vl + 70, vt + 330, 58, 110, 250, 11, 6, 2.5);          // dotted trail, left edge

  // 2) turn each pixel into a dot
  const data = o.getImageData(0, 0, cols, rowsN).data;
  const bright = new Path2D(), dim = new Path2D(), unlit = new Path2D();
  for (let r = 0; r < rowsN; r++) {
    for (let c = 0; c < cols; c++) {
      const a = data[(r * cols + c) * 4 + 3] / 255;
      const x = vl + c * DOT_GAP + DOT_GAP / 2, y = vt + r * DOT_GAP + DOT_GAP / 2;
      if (a > 0.22) { const rad = DOT_GAP * (0.2 + 0.22 * a); bright.moveTo(x + rad, y); bright.arc(x, y, rad, 0, Math.PI * 2); }
      else if (a > 0.04) { const rad = DOT_GAP * 0.18; dim.moveTo(x + rad, y); dim.arc(x, y, rad, 0, Math.PI * 2); }
      else if (SHOW_LED_GRID) { const rad = DOT_GAP * 0.14; unlit.moveTo(x + rad, y); unlit.arc(x, y, rad, 0, Math.PI * 2); }
    }
  }
  const g = cv.getContext("2d");
  g.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr);
  g.fillStyle = "rgba(255,255,255,0.03)"; g.fill(unlit);
  g.fillStyle = `rgba(${DOT_COLOR}, 0.38)`; g.fill(dim);
  g.fillStyle = `rgb(${DOT_COLOR})`; g.fill(bright);
}

/* ---------- Scale the artboard to the window ---------- */
let resizeTimer;
function fit() {
  const s = Math.min(window.innerWidth / ART_W, window.innerHeight / ART_H);
  flourishScale = s;
  $("#stage").style.transform = `translate(-50%, -50%) scale(${s})`;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(drawFlourish, 60);
}
window.addEventListener("resize", fit);

/* ---------- Go ---------- */
readHash();
render(false);
fit();