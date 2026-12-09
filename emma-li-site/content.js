/* ============================================================
   ★★★  content.js — YOUR CONTENT LIVES HERE  ★★★
   (script.js is the machinery; future updates to it won't touch this file.)
   ------------------------------------------------------------
   Every file path below points inside the "assets" folder.
   Drop your files in with EXACTLY these names (or change the
   names here to match yours). Until a file exists, the site
   shows a gray box with the path it's looking for.
   ============================================================ */

/* ---------- Video 1 + Video 2 (both use the same player screen) ---------- */
const VIDEOS = [
  {
    menuLabel: "Audiovisual Poem",                                  // text in the iPod menu
    title:     "Audiovisual Poem",                                  // big title under the player
    blurb:     "short blurb about the project · tools · runtime",
    video:     "assets/videos/audiovispoem.mp4",          // ← YOUR VIDEO (.mp4, H.264 works everywhere)
    poster:    "assets/posters/video1-poster.jpg",  // ← still frame shown before play (16:9, ~1920×1080)
    thumb:     "assets/thumbs/video1-thumb.jpg",    // ← tiny menu thumbnail (crop tight! ~330×200)
  },
  {
    menuLabel: "Title Sequence",
    title:     "Title Sequence",
    blurb:     "short blurb about the project · tools · runtime",
    video:     "assets/videos/titleseq.mp4",          // ← YOUR VIDEO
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
    image:       "assets/artwork/gatsby.png",   // ← YOUR BOOK COVER
    aspect:      "2/3",
    assignment:  "Book Cover Redesign",
    title:       "The Great Gatsby",
    date:        "month 2026",
    description: "description blah blah description description blah blah description description blah blah description description blah blah description.",
  },
  {
    image:       "assets/artwork/severance.jpg", // ← YOUR MOVIE POSTER
    aspect:      "2/3",
    assignment:  "Movie Poster Redesign",
    title:       "Severance",
    date:        "month 2026",
    description: "description blah blah description description blah blah description description blah blah description description blah blah description.",
  },
  {
    image:       "assets/artwork/tshirt.jpg",       // ← YOUR T-SHIRT DESIGN / MOCKUP
    aspect:      "4/5",
    assignment:  "T-Shirt Design",
    title:       "Patchwork of Stars",
    date:        "month 2026",
    description: "description blah blah description description blah blah description description blah blah description description blah blah description.",
  },
];

/* Which artwork sits in the middle when Other work opens (0 = first) */
const COVER_START = 1;

/* Faint "unlit LED" grid over the black background. true / false */
const SHOW_LED_GRID = true;