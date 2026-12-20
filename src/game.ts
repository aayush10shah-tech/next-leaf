import { ANGLES, CURVE_CELL, lightFor, type Shape } from './light';

export const TRIES = 5;
/** You win by catching at least this much of what the best angle catches. */
export const NEAR = 0.97;

export type Study = { curve: number[]; best: number; bestAngle: number; goal: number };

export function studyOf(shape: Shape): Study {
  const curve = ANGLES.map((a) => lightFor(shape, a, CURVE_CELL).share);
  const best = Math.max(...curve);
  // Rounded up to a tenth of a percent, so a try can never read the same as the goal and still miss it.
  return { curve, best, bestAngle: ANGLES[curve.indexOf(best)]!, goal: Math.ceil(best * NEAR * 1000) / 1000 };
}

export type Try = { angle: number; share: number };

export const won = (tries: Try[], study: Study) => tries.some((t) => t.share >= study.goal);
export const over = (tries: Try[], study: Study) => won(tries, study) || tries.length >= TRIES;
/** Rounded down, to match the goal. */
export const percent = (share: number) => `${(Math.floor(share * 1000 + 1e-6) / 10).toFixed(1)}%`;
