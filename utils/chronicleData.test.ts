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

  it('completes each chronicle phase only from its canonical quest targets', () => {
    const phase1 = generateChronicleData('en', ['trg_slobode', 'stara_cesma', 'kapija', 'mesa_selimovic']);
    expect(phase1[0].isCompleted).toBe(true);
    expect(phase1[1].isCompleted).toBe(false);

    const phase2 = generateChronicleData('en', [
      'trg_slobode', 'stara_cesma', 'kapija', 'mesa_selimovic',
      'tvrtko_park', 'palacinkara', 'salt_square',
    ]);
    expect(phase2[1].isCompleted).toBe(true);
    expect(phase2[2].isCompleted).toBe(false);

    const phase3BeforeBingo = generateChronicleData('en', [
      'trg_slobode', 'stara_cesma', 'kapija', 'mesa_selimovic',
      'tvrtko_park', 'palacinkara', 'salt_square',
      'panonika', 'slapovi', 'slana_banja', 'atelje_ismet',
    ]);
    expect(phase3BeforeBingo[2].isCompleted).toBe(true);
  });
});
