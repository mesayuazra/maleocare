import { describe, expect, it } from 'vitest';
import { digger, walker } from './maleoMotion';

describe('coastal Maleo motion', () => {
  it('keeps one foot down and avoids route jumps across repeated loops', () => {
    for (const sample of [digger, walker]) {
      let previous = sample(0);
      let maxStep = 0;
      let maxLift = 0;
      let maxOffset = 0;
      for (let tick = 1; tick <= 7200; tick++) {
        const pose = sample(tick / 100);
        maxStep = Math.max(maxStep, Math.abs(pose.x - previous.x));
        maxLift = Math.max(maxLift, Math.min(...pose.feet.map(foot => foot.lift)));
        maxOffset = Math.max(maxOffset, ...pose.feet.map(foot => Math.abs(foot.x - pose.x)));
        previous = pose;
      }
      expect(maxStep).toBeLessThan(0.01);
      expect(maxLift).toBeLessThan(0.001);
      expect(maxOffset).toBeLessThan(0.4);
    }
  });

  it('keeps the digger anchored and its feet still outside scratches', () => {
    const anchor = digger(0);
    let previous = anchor;
    for (let tick = 1; tick <= 7200; tick++) {
      const pose = digger(tick / 100);
      expect([pose.x, pose.z, pose.direction]).toEqual([anchor.x, anchor.z, anchor.direction]);
      if (pose.lean < 0.8) expect(pose.feet).toEqual(anchor.feet);
      expect(Math.abs(pose.lean - previous.lean)).toBeLessThan(0.025);
      expect(Math.abs(pose.nod - previous.nod)).toBeLessThan(0.025);
      previous = pose;
    }
  });

  it('alternates scratching feet and raises the head between varied bouts', () => {
    const strokes: number[] = [];
    let lifting = false;
    let count = 0;
    for (let tick = 0; tick < 3600; tick++) {
      const pose = digger(tick / 100);
      const raised = pose.feet.some(foot => foot.lift > 0.08);
      if (pose.lean > 0.8 && raised && !lifting) {
        expect(pose.feet[count % 2].lift).toBeGreaterThan(0.08);
        count++;
      }
      if (count && pose.lean < 0.1) {
        strokes.push(count);
        count = 0;
      }
      lifting = raised;
    }
    expect(strokes.slice(0, 3)).toEqual([3, 2, 4]);
  });

  it('pauses at both ends before reversing and stays behind the digger', () => {
    for (const t of [11.1, 23, 34.1, 46]) {
      const before = walker(t - 0.5);
      const after = walker(t);
      expect(after.direction).toBe(-before.direction);
      expect(after.x).toBeCloseTo(before.x);
      expect(after.z).toBeLessThan(digger(t).z);
    }
  });
});
