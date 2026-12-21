import {
  type Anchor,
  clampPosition,
  type Point,
  placeOverlay,
  viewportBounds,
} from "./placement.js";

function viewport() {
  const { clientWidth, clientHeight } =
    document.compatMode === "BackCompat" ? document.body : document.documentElement;
  const v = window.visualViewport;
  return viewportBounds(
    { width: clientWidth, height: clientHeight },
    (v && { left: v.offsetLeft, top: v.offsetTop, width: v.width, height: v.height }) ||
      undefined,
  );
}

export function selectionAnchor(selection: Selection): Anchor | null {
  // Native form controls expose a selection string but no caret rectangle.
  const field = document.activeElement;
  if (field instanceof HTMLTextAreaElement || field instanceof HTMLInputElement) {
    if (field instanceof HTMLInputElement && field.type === "password") return null;
    if (field.selectionStart !== field.selectionEnd) {
      const box = field.getBoundingClientRect();
      if (
        box.width &&
        box.height &&
        box.bottom > 0 &&
        box.top < innerHeight &&
        box.right > 0 &&
        box.left < innerWidth
      )
        return box;
    }
  }
  if (!selection.rangeCount || selection.isCollapsed || !selection.focusNode) return null;
  const range = selection.getRangeAt(0);
  const caret = range.cloneRange();
  caret.setStart(selection.focusNode, selection.focusOffset);
  caret.collapse(true);
  let rect = caret.getBoundingClientRect();
  if (!rect.height) {
    const backward =
      range.startContainer === selection.focusNode &&
      range.startOffset === selection.focusOffset;
    const fragments = Array.from(range.getClientRects()).filter(
      (r) => r.width && r.height,
    );
    const fragment = fragments.at(backward ? 0 : -1);
    if (!fragment) return null;
    rect = fragment;
  }
  const v = window.visualViewport;
  const x = v?.offsetLeft ?? 0;
  const y = v?.offsetTop ?? 0;
  if (
    rect.bottom <= y ||
    rect.top >= y + (v?.height ?? innerHeight) ||
    rect.right < x ||
    rect.left > x + (v?.width ?? innerWidth)
  )
    return null;
  return rect;
}

export function createOverlay(element: HTMLElement, handle?: HTMLElement) {
  let position: Point | null = null;
  let anchor: Anchor | null = null;
  let drag: { id: number; dx: number; dy: number } | null = null;

  // Pointer movement only writes coordinates. Measurements change on resize.
  let view = viewport();
  let box = { width: 0, height: 0 };
  function move(point: Point) {
    position = clampPosition(point, box, view);
    element.style.left = `${position.left}px`;
    element.style.top = `${position.top}px`;
  }

  function layout() {
    view = viewport();
    element.style.setProperty("--stx-width", `${view.width}px`);
    element.style.setProperty("--stx-height", `${view.height}px`);
    box = element.getBoundingClientRect();
    move(handle && position ? position : placeOverlay(anchor, box, view, !!handle));
  }
  function refresh() {
    if (position) layout();
  }
  const observer = new ResizeObserver(refresh);
  observer.observe(element);
  if (handle) {
    window.addEventListener("resize", refresh);
    window.visualViewport?.addEventListener("resize", refresh);
    window.visualViewport?.addEventListener("scroll", refresh);
    handle.addEventListener("pointerdown", (event) => {
      if (!event.isTrusted || event.button !== 0 || !event.isPrimary || !position || drag)
        return;
      if (
        event.target instanceof Element &&
        event.target.closest("button, select, label")
      )
        return;
      handle.focus({ preventScroll: true });
      handle.setPointerCapture(event.pointerId);
      drag = {
        id: event.pointerId,
        dx: event.clientX - position.left,
        dy: event.clientY - position.top,
      };
      handle.classList.add("stx-dragging");
    });
    handle.addEventListener("pointermove", (event) => {
      if (!drag || drag.id !== event.pointerId || !event.isTrusted) return;
      move({ left: event.clientX - drag.dx, top: event.clientY - drag.dy });
    });
    handle.addEventListener("lostpointercapture", () => {
      drag = null;
      handle.classList.remove("stx-dragging");
    });
    handle.addEventListener("keydown", (event) => {
      if (event.target !== handle || !event.isTrusted || !position) return;
      const step = event.shiftKey ? 1 : 16;
      const dx =
        event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
      const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
      if (!dx && !dy) return;
      event.preventDefault();
      event.stopPropagation();
      move({ left: position.left + dx, top: position.top + dy });
    });
  }
  return {
    show(target: Anchor | null) {
      anchor = target;
      position = null;
      element.classList.remove("stx-hidden");
      layout();
    },
    hide() {
      if (drag && handle?.hasPointerCapture(drag.id))
        handle.releasePointerCapture(drag.id);
      position = null;
      anchor = null;
      element.classList.add("stx-hidden");
    },
  };
}
