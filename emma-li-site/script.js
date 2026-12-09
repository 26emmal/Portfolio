/* ============================================================
   ★★★  YOUR CONTENT — EDIT THIS SECTION  ★★★
   ------------------------------------------------------------
   Every file path below points inside the "assets" folder.
   Drop your files in with EXACTLY these names (or change the
   names here to match yours). Until a file exists, the site
   shows a gray box with the path it's looking for.
   ============================================================ */

/* ---------- Video 1 + Video 2 (both use the same player screen) ---------- */
const VIDEOS = [
  {
    menuLabel: "Video 1 title",                                  // text in the iPod menu
    title:     "Video 1 title",                                  // big title under the player
    blurb:     "short blurb about the project · tools · runtime",
    video:     "assets/videos/video1.mp4",          // ← YOUR VIDEO (.mp4, H.264 works everywhere)
    poster:    "assets/posters/video1-poster.jpg",  // ← still frame shown before play (16:9, ~1920×1080)
    thumb:     "assets/thumbs/video1-thumb.jpg",    // ← tiny menu thumbnail (crop tight! ~330×200)
  },
  {
    menuLabel: "Video 2 title",
    title:     "Video 2 title",
    blurb:     "short blurb about the project · tools · runtime",
    video:     "assets/videos/video2.mp4",          // ← YOUR VIDEO
    poster:    "assets/posters/video2-poster.jpg",  // ← still frame
    thumb:     "assets/thumbs/video2-thumb.jpg",    // ← tiny menu thumbnail
  },
];

/* ---------- "Other work" menu row ---------- */
const OTHER_WORK = {
  menuLabel: "Other work",
  thumb:     "assets/thumbs/other-work-thumb.jpg",  // ← tiny menu thumbnail
};

/* ---------- Other work: the Cover Flow pieces ----------
   aspect = width / height of your image, written as "w/h".
   Book cover + movie poster ≈ 2/3 (same as the Severance poster).
   Change the T-shirt aspect to match your file (e.g. "1/1" for square).
   Add more objects to this list and Cover Flow grows automatically. */
const ARTWORK = [
  {
    image:       "assets/artwork/book-cover.jpg",   // ← YOUR BOOK COVER
    aspect:      "2/3",
    assignment:  "Assignment",
    title:       "Artwork title",
    date:        "month 2026",
    description: "description blah blah description description blah blah description description blah blah description description blah blah description.",
  },
  {
    image:       "assets/artwork/movie-poster.jpg", // ← YOUR MOVIE POSTER
    aspect:      "2/3",
    assignment:  "Assignment",
    title:       "Artwork title",
    date:        "month 2026",
    description: "description blah blah description description blah blah description description blah blah description description blah blah description.",
  },
  {
    image:       "assets/artwork/tshirt.jpg",       // ← YOUR T-SHIRT DESIGN / MOCKUP
    aspect:      "4/5",
    assignment:  "Assignment",
    title:       "Artwork title",
    date:        "month 2026",
    description: "description blah blah description description blah blah description description blah blah description description blah blah description.",
  },
];

/* Which artwork sits in the middle when Other work opens (0 = first) */
const COVER_START = 1;

/* Faint "unlit LED" grid over the black background. true / false */
const SHOW_LED_GRID = true;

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
const video = $("#video"), frame = $("#video-frame"), videoPh = $("#video-ph");
const fill = $("#progress-fill"), tCur = $("#t-cur"), tDur = $("#t-dur");
let loadedVideo = -1;

const fmt = (s, pad) => {
  if (!isFinite(s)) s = 0;
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return (pad ? String(m).padStart(2, "0") : m) + ":" + String(sec).padStart(2, "0");
};

function loadVideo(i) {
  if (loadedVideo === i) return;
  loadedVideo = i;
  const v = VIDEOS[i];
  video.pause();
  frame.classList.remove("playing");
  video.removeAttribute("poster");
  videoPh.classList.remove("hidden", "missing");
  videoPh.classList.add("missing");
  videoPh.dataset.label = `Add your video:\n${v.video}\n\nand its poster frame:\n${v.poster}`;
  $("#video-title").textContent = v.title;
  $("#video-blurb").textContent = v.blurb;
  fill.style.width = "0%";
  tCur.textContent = fmt(0, true);
  tDur.textContent = fmt(0);

  const p = new Image();                            // show poster as soon as it exists
  p.onload = () => { if (loadedVideo === i) { video.poster = v.poster; videoPh.classList.add("hidden"); } };
  p.src = v.poster;

  video.src = v.video + "#t=0.1";                   // #t=0.1 = show first frame if no poster
  video.load();
}
video.addEventListener("loadeddata", () => videoPh.classList.add("hidden"));
video.addEventListener("loadedmetadata", () => { tDur.textContent = fmt(video.duration); });
video.addEventListener("timeupdate", () => {
  tCur.textContent = fmt(video.currentTime, true);
  fill.style.width = (video.duration ? (video.currentTime / video.duration) * 100 : 0) + "%";
});
video.addEventListener("play",  () => frame.classList.add("playing"));
video.addEventListener("pause", () => frame.classList.remove("playing"));
video.addEventListener("ended", () => frame.classList.remove("playing"));

function togglePlay() {
  if (state.menu >= VIDEOS.length) return;
  if (video.paused) video.play().catch(() => {}); else video.pause();
}
$("#play-overlay").addEventListener("click", togglePlay);
video.addEventListener("click", togglePlay);
$("#progress").addEventListener("click", (e) => {
  if (!video.duration) return;
  const r = e.currentTarget.getBoundingClientRect();
  video.currentTime = ((e.clientX - r.left) / r.width) * video.duration;
});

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
  $("#spot-assignment").textContent = art.assignment;
  $("#spot-title").textContent = art.title;
  $("#spot-date").textContent = art.date;
  $("#spot-desc").textContent = art.description;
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
      if (inOther) state.cover = Math.max(0, Math.min(ARTWORK.length - 1, state.cover + dir));
      else state.menu = Math.max(0, Math.min(NUM_ITEMS - 1, state.menu + dir));
      break;
    }
    case "up":   state.menu = Math.max(0, state.menu - 1); state.spot = false; break;
    case "down": state.menu = Math.min(NUM_ITEMS - 1, state.menu + 1); state.spot = false; break;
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
const DOT_GAP = 6;                 // distance between dots (bigger = chunkier LEDs)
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
    h += k; k *= o.g;                                 // curve tightens → spiral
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

  if (depth <= 0) return;
  let side = o.side || 1;
  for (let i = o.bStart; i < pts.length * 0.82; i += o.bEvery + Math.floor(R() * o.bJit)) {
    const p = pts[i], sg = side; side = -side;
    if (R() < o.leafChance) {
      leaf(c, p.x, p.y, p.h + sg * (0.6 + R() * 0.5), o.leaf * (0.75 + R() * 0.5));
    } else {
      vine(c, {                                       // a side tendril that curls up
        x: p.x, y: p.y, h: p.h + sg * (0.45 + R() * 0.35),
        k0: sg * (0.012 + R() * 0.008), g: 1.05 + R() * 0.025,
        step: 4, steps: 160, w0: Math.min(p.w * 0.62, 8), w1: 3.6, minR: 8,
        bStart: 9, bEvery: 16, bJit: 6, leafChance: 1, leaf: o.leaf * 0.8, side: -sg,
      }, depth - 1, R);
    }
  }
}

function dotTrail(c, x0, y0, x1, y1, n, r0, r1) {
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    c.beginPath(); c.arc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t, 0, Math.PI * 2); c.fill();
  }
}

/* main vines — positions are on the 1440×900 artboard */
const VINES = [
  // top-left: big sweep up from the left edge, curling in beside the title
  { x: -30, y: 232, h: -0.82, k0: 0.0034, g: 1.036, steps: 200, step: 5, w0: 17, w1: 7, minR: 16,
    bStart: 10, bEvery: 17, bJit: 6, leafChance: 0.45, leaf: 44, side: -1 },
  // top-left, second smaller stem along the very top
  { x: 120, y: -30, h: 0.35, k0: -0.004, g: 1.05, steps: 200, step: 5, w0: 10, w1: 5, minR: 12,
    bStart: 8, bEvery: 15, bJit: 5, leafChance: 0.5, leaf: 34, side: 1 },
  // top-right: mirror sweep from the right edge
  { x: 1470, y: 232, h: Math.PI + 0.82, k0: -0.0034, g: 1.036, steps: 200, step: 5, w0: 17, w1: 7, minR: 16,
    bStart: 10, bEvery: 17, bJit: 6, leafChance: 0.45, leaf: 44, side: 1 },
  // top-right, second stem along the very top
  { x: 1320, y: -30, h: Math.PI - 0.35, k0: 0.004, g: 1.05, steps: 200, step: 5, w0: 10, w1: 5, minR: 12,
    bStart: 8, bEvery: 15, bJit: 5, leafChance: 0.5, leaf: 34, side: -1 },
  // left edge: climbs up beside the iPod
  { x: -6, y: 930, h: -1.52, k0: 0.0015, g: 1.012, steps: 150, step: 5, w0: 13, w1: 6, minR: 14,
    bStart: 8, bEvery: 16, bJit: 5, leafChance: 0.35, leaf: 36, side: -1 },
  // right edge: climbs up the right side
  { x: 1446, y: 930, h: -1.62, k0: -0.0015, g: 1.012, steps: 150, step: 5, w0: 13, w1: 6, minR: 14,
    bStart: 8, bEvery: 16, bJit: 5, leafChance: 0.35, leaf: 36, side: 1 },
  // bottom-left: low curl peeking under the iPod
  { x: -20, y: 905, h: -0.12, k0: -0.002, g: 1.04, steps: 160, step: 5, w0: 12, w1: 5, minR: 12,
    bStart: 8, bEvery: 14, bJit: 5, leafChance: 0.5, leaf: 30, side: 1 },
];

function drawFlourish(scale) {
  const cv = $("#flourish");
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(ART_W * scale * dpr);
  cv.height = Math.round(ART_H * scale * dpr);
  const g = cv.getContext("2d");
  g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);

  // 1) draw smooth vines on a tiny canvas (1 pixel = 1 dot)
  const cols = Math.ceil(ART_W / DOT_GAP), rowsN = Math.ceil(ART_H / DOT_GAP);
  const off = document.createElement("canvas");
  off.width = cols; off.height = rowsN;
  const o = off.getContext("2d");
  o.scale(1 / DOT_GAP, 1 / DOT_GAP);
  o.fillStyle = o.strokeStyle = "#fff";
  const R = seeded(11);
  VINES.forEach(v => vine(o, v, 2, R));
  // (debug) uncomment to see the smooth vines: document.body.appendChild(off);
  dotTrail(o, 24, 420, 26, 600, 8, 6, 3.5);       // dotted trail, left edge

  // 2) turn each pixel into a dot
  const data = o.getImageData(0, 0, cols, rowsN).data;
  const bright = new Path2D(), dim = new Path2D(), off_ = new Path2D();
  for (let r = 0; r < rowsN; r++) {
    for (let c = 0; c < cols; c++) {
      const a = data[(r * cols + c) * 4 + 3] / 255;
      const x = c * DOT_GAP + DOT_GAP / 2, y = r * DOT_GAP + DOT_GAP / 2;
      if (a > 0.22) { const rad = DOT_GAP * (0.2 + 0.22 * a); bright.moveTo(x + rad, y); bright.arc(x, y, rad, 0, Math.PI * 2); }
      else if (a > 0.04) { dim.moveTo(x + DOT_GAP * 0.18, y); dim.arc(x, y, DOT_GAP * 0.18, 0, Math.PI * 2); }
      else if (SHOW_LED_GRID) { off_.moveTo(x + 0.9, y); off_.arc(x, y, 0.9, 0, Math.PI * 2); }
    }
  }
  g.fillStyle = "rgba(255,255,255,0.035)"; g.fill(off_);
  g.fillStyle = `rgba(${DOT_COLOR}, 0.38)`; g.fill(dim);
  g.fillStyle = `rgb(${DOT_COLOR})`; g.fill(bright);

  // 3) a few white twinkles
  const S = seeded(5);
  g.fillStyle = "rgba(255,255,255,0.85)";
  [[1180, 60, 220, 110], [40, 120, 220, 160], [1340, 250, 90, 300]].forEach(([x0, y0, w, h]) => {
    for (let i = 0; i < 10; i++) {
      const x = x0 + S() * w, y = y0 + S() * h, rr = 0.6 + S() * 1.1;
      g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
    }
  });
}

/* ---------- Scale the artboard to the window ---------- */
let resizeTimer;
function fit() {
  const s = Math.min(window.innerWidth / ART_W, window.innerHeight / ART_H);
  $("#stage").style.transform = `translate(-50%, -50%) scale(${s})`;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => drawFlourish(s), 60);
}
window.addEventListener("resize", fit);

/* ---------- Go ---------- */
readHash();
render(false);
fit();
