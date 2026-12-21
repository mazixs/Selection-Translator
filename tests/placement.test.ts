import assert from "node:assert/strict";
import test from "node:test";
import { clampPosition, placeOverlay, viewportBounds } from "../src/placement.js";

const view = viewportBounds({ width: 800, height: 600 });
const box = { width: 240, height: 40 };

test("the toolbar follows the active end below or flips above", () => {
  assert.deepEqual(
    placeOverlay({ left: 310, right: 310, top: 50, bottom: 70 }, box, view, false),
    { left: 190, top: 78 },
  );
  assert.deepEqual(
    placeOverlay({ left: 790, right: 790, top: 570, bottom: 590 }, box, view, false),
    { left: 552, top: 522 },
  );
});

test("a panel opens beside the text or centers without geometry", () => {
  const panel = { width: 344, height: 200 };
  assert.deepEqual(
    placeOverlay({ left: 12, right: 14, top: 12, bottom: 32 }, panel, view, true),
    { left: 22, top: 12 },
  );
  assert.deepEqual(
    placeOverlay({ left: 760, right: 780, top: 12, bottom: 32 }, panel, view, true),
    { left: 408, top: 12 },
  );
  assert.deepEqual(placeOverlay(null, panel, view, true), { left: 228, top: 200 });
});

test("a growing panel moves only as far as required", () => {
  const point = { left: 90, top: 390 };
  assert.deepEqual(clampPosition(point, box, view), point);
  assert.deepEqual(clampPosition(point, { width: 344, height: 380 }, view), {
    left: 90,
    top: 212,
  });
});

test("dragging stays in a zoomed and panned visual viewport", () => {
  const zoom = viewportBounds(
    { width: 800, height: 600 },
    { left: 200, top: 110, width: 400, height: 300 },
  );
  assert.deepEqual(clampPosition({ left: -50, top: -10 }, box, zoom), {
    left: 208,
    top: 118,
  });
  assert.deepEqual(clampPosition({ left: 950, top: 800 }, box, zoom), {
    left: 352,
    top: 362,
  });
});

test("the available area excludes scrollbars and fits narrow windows", () => {
  const small = viewportBounds(
    { width: 285, height: 200 },
    { left: 0, top: 0, width: 300, height: 200 },
  );
  assert.deepEqual(small, { left: 8, top: 8, width: 269, height: 184 });
  assert.deepEqual(clampPosition({ left: 700, top: 500 }, small, small), {
    left: 8,
    top: 8,
  });
});
