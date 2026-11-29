/* Shared basics: the canvas, world size and the fixed 60 fps step. */
'use strict';
const $ = id => document.getElementById(id);
const cv = $('c');
let ctx = cv.getContext('2d'); // drawOn() points it at another canvas for a moment
/** Runs draw() with the game's drawing code (ctx, rr, circle, fig...) drawing onto another canvas context, g. The
    shop draws its preview of Red Eye this way, so it's the same Red Eye as in the game. */
function drawOn(g, draw) {
  const main = ctx;
  ctx = g;
  try {
    draw();
  } finally {
    ctx = main;
  }
}
const WH = 580,
  GY = 460,
  STEP = 1000 / 60,
  ARENA = 960;
