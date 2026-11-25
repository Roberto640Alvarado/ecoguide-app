import type { PanInfo } from "framer-motion";

export interface Point {
  x: number;
  y: number;
}

/** `info.point` de Framer Motion viene en coordenadas de página; los rects, de viewport. */
export function toViewportPoint(info: PanInfo): Point {
  return { x: info.point.x - window.scrollX, y: info.point.y - window.scrollY };
}

export function isPointInside(element: HTMLElement | null, point: Point): boolean {
  if (!element) return false;
  const rect = element.getBoundingClientRect();

  return (
    point.x >= rect.left &&
    point.x <= rect.right &&
    point.y >= rect.top &&
    point.y <= rect.bottom
  );
}
