import type { Shape } from './light';

export type Plant = { id: string; name: string; note: string; shape: Shape };

/** Invented shapes, not measured species. */
export const PLANTS: Plant[] = [
  { id: 'rosette', name: 'The rosette', note: 'Eight broad leaves, hugging the ground.', shape: { leaves: 8, length: 1, width: 0.62, stalk: 0.15, gap: 0.08 } },
  { id: 'blades', name: 'The blades', note: 'Twelve narrow leaves up a short stem.', shape: { leaves: 12, length: 1.2, width: 0.24, stalk: 0.05, gap: 0.16 } },
  { id: 'climber', name: 'The tall one', note: 'Ten leaves on long stalks, well spaced.', shape: { leaves: 10, length: 0.85, width: 0.55, stalk: 0.4, gap: 0.4 } },
  { id: 'crowd', name: 'The crowd', note: 'Twenty-one leaves fighting for one patch of sun.', shape: { leaves: 21, length: 1, width: 0.34, stalk: 0.2, gap: 0.12 } },
];
