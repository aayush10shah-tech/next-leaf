import { describe, expect, it } from 'vitest';
import { over, studyOf, TRIES, won } from '../src/game';
import { GOLDEN, leavesOf, lightFor, type Shape } from '../src/light';
import { PLANTS } from '../src/plants';

const two: Shape = { leaves: 2, length: 1, width: 0.5, stalk: 0.2, gap: 0 };
const noon = [{ x: 0, y: 0 }];

describe('light', () => {
  it('lights all of a single leaf', () => {
    expect(lightFor({ ...two, leaves: 1 }, 90).share).toBe(1);
  });
  it('hides the lower of two leaves stacked exactly', () => {
    const light = lightFor(two, 0, 0.02, noon);
    expect(light.share).toBe(0.5);
    expect(light.perLeaf).toEqual([0, 1]);
  });
  it('lights both of two leaves pointing opposite ways', () => {
    expect(lightFor(two, 180, 0.02, noon).share).toBeCloseTo(1, 2);
  });
  it('lets a low sun reach under a high leaf', () => {
    const spaced = { ...two, gap: 2 };
    expect(lightFor(spaced, 0, 0.02, [{ x: 0, y: 1 }]).share).toBe(1);
  });
  it('treats an angle and its mirror image alike with the sun overhead', () => {
    const shape = PLANTS[1]!.shape;
    expect(lightFor(shape, 100, 0.02, noon).share).toBeCloseTo(lightFor(shape, 260, 0.02, noon).share, 2);
  });
  it('places leaves round the stem', () => {
    expect(leavesOf({ ...two, leaves: 3 }, 200).map((l) => l.turn)).toEqual([0, 200, 40]);
    expect(GOLDEN).toBeCloseTo(137.508, 2);
  });
});

describe('every puzzle', () => {
  for (const plant of PLANTS) {
    it(`${plant.name} can be won, but not by most angles`, () => {
      const study = studyOf(plant.shape);
      const share = study.curve.filter((s) => s >= study.goal).length / study.curve.length;
      expect(share).toBeGreaterThan(0.01);
      expect(share).toBeLessThan(0.25);
      expect(won([{ angle: study.bestAngle, share: study.best }], study)).toBe(true);
    });
  }
  it('ends after five misses', () => {
    const study = studyOf(PLANTS[0]!.shape);
    const miss = Array.from({ length: TRIES }, () => ({ angle: 0, share: 0 }));
    expect(over(miss, study)).toBe(true);
    expect(won(miss, study)).toBe(false);
  });
});
