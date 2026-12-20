/**
 * The whole model. A plant is a stem with flat, level leaves. Leaf i sits `angle * i` degrees around the
 * stem and `gap * i` up it (i = 0 is the oldest, lowest leaf). Sunlight arrives as parallel rays, so
 * every leaf can be slid along the rays onto the ground, and going from the top leaf down, a leaf is lit
 * wherever no higher leaf has already claimed that spot.
 */
export type Shape = { leaves: number; length: number; width: number; stalk: number; gap: number };

/** How far a shadow slides, east and north, per unit of height. */
export type Sun = { x: number; y: number };

/** Morning, noon and afternoon for a sun that passes south of the plant. An illustration, not a real latitude. */
export const SUNS: Sun[] = [{ x: -0.7, y: 0.35 }, { x: 0, y: 0.35 }, { x: 0.7, y: 0.35 }];

export type Leaf = { cx: number; cy: number; turn: number; z: number };

export function leavesOf(shape: Shape, angle: number): Leaf[] {
  const reach = shape.stalk + shape.length / 2;
  return Array.from({ length: shape.leaves }, (_, i) => {
    const turn = (((angle * i) % 360) + 360) % 360;
    const rad = (turn * Math.PI) / 180;
    return { cx: reach * Math.cos(rad), cy: reach * Math.sin(rad), turn, z: shape.gap * i };
  });
}

export type Light = { share: number; perLeaf: number[] };

export function lightFor(shape: Shape, angle: number, cell = 0.02, suns: Sun[] = SUNS): Light {
  const leaves = leavesOf(shape, angle);
  const a = shape.length / 2;
  const b = shape.width / 2;
  const reach = shape.stalk + shape.length;
  const top = shape.gap * (shape.leaves - 1);
  const slide = Math.max(0, ...suns.map((s) => Math.max(Math.abs(s.x), Math.abs(s.y)))) * top;
  const half = Math.ceil((reach + slide + shape.width) / cell);
  const size = half * 2;
  const taken = new Uint8Array(size * size);
  const lit = new Array<number>(leaves.length).fill(0);
  const all = new Array<number>(leaves.length).fill(0);
  for (const sun of suns) {
    taken.fill(0);
    for (let i = leaves.length - 1; i >= 0; i -= 1) {
      const leaf = leaves[i]!;
      const x = leaf.cx + sun.x * leaf.z;
      const y = leaf.cy + sun.y * leaf.z;
      const rad = (leaf.turn * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const wide = Math.hypot(a * cos, b * sin);
      const tall = Math.hypot(a * sin, b * cos);
      const x0 = Math.max(0, Math.floor((x - wide) / cell) + half);
      const x1 = Math.min(size - 1, Math.ceil((x + wide) / cell) + half);
      const y0 = Math.max(0, Math.floor((y - tall) / cell) + half);
      const y1 = Math.min(size - 1, Math.ceil((y + tall) / cell) + half);
      for (let row = y0; row <= y1; row += 1) {
        const dy = (row - half + 0.5) * cell - y;
        for (let col = x0; col <= x1; col += 1) {
          const dx = (col - half + 0.5) * cell - x;
          const along = (dx * cos + dy * sin) / a;
          const across = (dy * cos - dx * sin) / b;
          if (along * along + across * across > 1) continue;
          all[i]! += 1;
          const k = row * size + col;
          if (!taken[k]) {
            taken[k] = 1;
            lit[i]! += 1;
          }
        }
      }
    }
  }
  const sum = (v: number[]) => v.reduce((s, n) => s + n, 0);
  return { share: sum(lit) / sum(all), perLeaf: lit.map((n, i) => n / all[i]!) };
}

/** Angles from 0 to 180 degrees. Turning the other way gives a mirror image, which the sun treats alike. */
export const ANGLES = Array.from({ length: 361 }, (_, i) => i / 2);
export const GOLDEN = 360 * (1 - 2 / (1 + Math.sqrt(5)));

/** The curve is measured on a coarser grid than a single plant, so it arrives quickly. */
export const CURVE_CELL = 0.03;
