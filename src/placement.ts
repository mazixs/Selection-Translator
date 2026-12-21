export type Point = { left: number; top: number };
export type Size = { width: number; height: number };
export type Bounds = Point & Size;
export type Anchor = Point & { bottom: number; right: number };

export function viewportBounds(client: Size, visual?: Bounds): Bounds {
  const left = visual?.left ?? 0;
  const top = visual?.top ?? 0;
  const width = Math.min(client.width - left, visual?.width ?? client.width);
  const height = Math.min(client.height - top, visual?.height ?? client.height);
  const pad = Math.max(0, Math.min(8, width / 4, height / 4));
  return {
    left: left + pad,
    top: top + pad,
    width: Math.max(0, width - 2 * pad),
    height: Math.max(0, height - 2 * pad),
  };
}

export function clampPosition(point: Point, box: Size, view: Bounds): Point {
  return {
    left: Math.max(view.left, Math.min(point.left, view.left + view.width - box.width)),
    top: Math.max(view.top, Math.min(point.top, view.top + view.height - box.height)),
  };
}

export function placeOverlay(
  anchor: Anchor | null,
  box: Size,
  view: Bounds,
  panel: boolean,
): Point {
  if (!anchor)
    return {
      left: view.left + (view.width - box.width) / 2,
      top: view.top + (view.height - box.height) / 2,
    };
  const gap = 8;
  const bottom = view.top + view.height;
  const below = anchor.bottom + gap;
  const above = anchor.top - gap - box.height;
  let top =
    below + box.height <= bottom || bottom - below >= anchor.top - gap - view.top
      ? below
      : above;
  let left = (anchor.left + anchor.right - box.width) / 2;
  if (panel) {
    if (anchor.right + gap + box.width <= view.left + view.width) {
      left = anchor.right + gap;
      top = anchor.top;
    } else if (anchor.left - gap - box.width >= view.left) {
      left = anchor.left - gap - box.width;
      top = anchor.top;
    }
  }
  return clampPosition({ left, top }, box, view);
}
