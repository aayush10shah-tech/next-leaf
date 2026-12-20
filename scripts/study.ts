/** Prints what the model says for each plant: the best angle, the golden angle, and how hard the goal is. */
import { ANGLES, CURVE_CELL, GOLDEN, lightFor } from '../src/light';
import { PLANTS } from '../src/plants';

for (const plant of PLANTS) {
  const t = performance.now();
  const curve = ANGLES.map((a) => lightFor(plant.shape, a, CURVE_CELL).share);
  const best = Math.max(...curve);
  const at = ANGLES[curve.indexOf(best)];
  const gold = lightFor(plant.shape, GOLDEN, CURVE_CELL).share;
  const hit = (f: number) => curve.filter((s) => s >= best * f).length / curve.length;
  console.log(plant.id, { best: +best.toFixed(3), at, golden: +gold.toFixed(3), ofBest: +(gold / best).toFixed(3), worst: +Math.min(...curve).toFixed(3), win97: +hit(0.97).toFixed(2), win98: +hit(0.98).toFixed(2), win99: +hit(0.99).toFixed(2), ms: Math.round(performance.now() - t) });
}
