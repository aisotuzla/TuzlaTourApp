import { describe, it, expect } from 'vitest';
import { generateChronicleData } from './chronicleData';

describe('generateChronicleData', () => {
  it('returns 3 phases and marks all phases locked when no rewards are unlocked', () => {
    const phases = generateChronicleData('en', []);

    expect(phases).toHaveLength(3);
    expect(phases[0].id).toBe(1);
    expect(phases[1].id).toBe(2);
    expect(phases[2].id).toBe(3);
    expect(phases.every((p) => p.isCompleted === false)).toBe(true);
  });
});
