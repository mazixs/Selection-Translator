# Selection toolbar and translation panel placement

Accepted 2026-12-21

## Context

The last range fragment follows document order. It may be far from the release
point for a backward selection. A bounding box spanning multiple lines also
loses the active end. The old center fallback offered actions over unrelated
content. A single measurement of a loading panel cannot predict its final size.

## Decision

Use layout viewport CSS pixels throughout. Intersect the visual viewport with
the document client area and reserve an 8 px inset. CSS limits the size before
measurement. A pure geometry module places and clamps both surfaces. A DOM
controller owns observation, pointer capture and keyboard movement. Translation
requests and localization stay in the content script.

- Resolve the focus caret first. Fall back to the range fragment at that end
  for element boundaries. Never project an offscreen anchor onto the screen.
  A toolbar without usable geometry stays hidden. An explicit context command
  may still open a centered panel. Prefer below, flip above near the bottom.
- Dismiss the transient toolbar on page or nested scrolling and on viewport
  changes. Ignore events from the extension itself. Hide it on translation.
- Open the panel beside the anchor when space permits. After opening, keep
  its viewport position independent of page scrolling and selection changes.
  ResizeObserver corrects overflow after loading, errors, or localization.
  Viewport changes and dragging use the same clamp. Keep long text scrollable.
- Drag any free part of the header or focus it and use arrow keys. Native
  controls and text selection keep their usual behavior. Preserve placement on language changes.
  A new translation starts at its own selection. Never persist page coordinates.
- Keep the panel's source separate from the toolbar's pending selection.
  Manual movement must neither start another request nor discard a result.

CSS anchor positioning alone cannot express the focus end of a DOM Range or
a user-chosen position. Avoid continuous polling and global drag listeners.

## Verification

Test geometry independently. In Chromium exercise reverse selection, edges,
long replies, nested scroll, dragging, keyboard movement, language changes,
small windows and zoom. Check the actual bounding rectangles after each step.
