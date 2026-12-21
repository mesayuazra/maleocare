import { describe, expect, it } from 'vitest';
import { networkKpis } from './network';
import { sites } from './cases';

describe('MaleoCare seeded records', () => {
  it('derives network summaries from verified sample entities', () => {
    expect(networkKpis).toEqual({ hatched: 187, review: 6, cameras: 24, protected: 8 });
  });

  it('validates four unique normalized primary camera sites', () => {
    expect(sites).toHaveLength(4);
    expect(new Set(sites.map((site) => site.id)).size).toBe(4);
    expect(sites.every((site) => site.x >= 0 && site.x <= 100 && site.y >= 0 && site.y <= 100)).toBe(true);
  });
});
