import { it, expect } from 'vitest';
import {
  CadenceGate,
  DEFAULT_METERS_PER_STEP,
  clampNonNegative,
  computeNoiseThresholdMeters,
  computeSegmentCaloriesKcal,
  computeStrideMeters,
  evaluateGpsSegment,
  getPhase10kMilestonesCount,
  getStepBonusXp,
  getWalkingMet,
  parsePhaseNumberMap,
} from '../utils/stepCounterEngine.ts';

const BASE_LAT = 44.5388;
const BASE_LNG = 18.675;

// Helper: ~1 meter north in latitude is ~0.000008993 degrees
const moveNorthMeters = (lat: number, meters: number) => lat + meters * 0.0000089932;

it('rejects poor GPS accuracy (>30m) and non-finite coordinates', () => {
  const resBadAcc = evaluateGpsSegment(null, {
    lat: BASE_LAT,
    lng: BASE_LNG,
    accuracy: 35,
    timestamp: 1000,
  });
  expect(resBadAcc.accepted).toBe(false);
  expect(resBadAcc.reason).toBe('invalid_fix');

  const resNaN = evaluateGpsSegment(null, {
    lat: Number.NaN,
    lng: BASE_LNG,
    accuracy: 8,
    timestamp: 1000,
  });
  expect(resNaN.accepted).toBe(false);
  expect(resNaN.reason).toBe('invalid_fix');
});

it('rejects stationary GPS jitter using adaptive deadband', () => {
  expect(computeNoiseThresholdMeters(5).toBe(5), 2.5); // clamped min 2.5
  expect(computeNoiseThresholdMeters(20).toBe(20), 6.5); // clamped max 6.5

  const prev = { lat: BASE_LAT, lng: BASE_LNG, accuracy: 10, timestamp: 1000 };
  // 2m jitter is below deadband (10+10)*0.22 = 4.4m
  const jitter = {
    lat: moveNorthMeters(BASE_LAT, 2),
    lng: BASE_LNG,
    accuracy: 10,
    timestamp: 5000,
  };
  const res = evaluateGpsSegment(prev, jitter);
  expect(res.accepted).toBe(false);
  expect(res.reason).toBe('below_noise_deadband');
  expect(res.distanceMeters).toBe(0);
});

it('rejects phone shake without spatial displacement and gates rapid peaks', () => {
  const gate = new CadenceGate();
  // Rapid 150ms shakes should never verify walking
  expect(gate.recordPeak(1000)).toBe(false);
  expect(gate.recordPeak(1150)).toBe(false);
  expect(gate.recordPeak(1300)).toBe(false);
  expect(gate.recordPeak(1450)).toBe(false);
  expect(gate.isWalkingVerified(1500)).toBe(false);

  // Valid rhythmic walking (~550ms per step, 4 consecutive steps)
  const walkGate = new CadenceGate();
  expect(walkGate.recordPeak(1000)).toBe(false);
  expect(walkGate.recordPeak(1550)).toBe(false);
  expect(walkGate.recordPeak(2100)).toBe(false);
  expect(walkGate.recordPeak(2650)).toBe(true);
  expect(walkGate.isWalkingVerified(3000)).toBe(true);

  // Even with GPS displacement, if cadenceVerified === false, segment is rejected
  const prev = { lat: BASE_LAT, lng: BASE_LNG, accuracy: 5, timestamp: 1000 };
  const next = { lat: moveNorthMeters(BASE_LAT, 8), lng: BASE_LNG, accuracy: 5, timestamp: 7000 };
  const res = evaluateGpsSegment(prev, next, { cadenceVerified: false });
  expect(res.accepted).toBe(false);
  expect(res.reason).toBe('cadence_not_verified');
});

it('rejects vehicle speed (>3.2 m/s) and resets carryover', () => {
  const prev = { lat: BASE_LAT, lng: BASE_LNG, accuracy: 5, timestamp: 1000 };
  // 50m in 5 seconds = 10 m/s (36 km/h)
  const fast = {
    lat: moveNorthMeters(BASE_LAT, 50),
    lng: BASE_LNG,
    accuracy: 5,
    timestamp: 6000,
  };
  const res = evaluateGpsSegment(prev, fast);
  expect(res.accepted).toBe(false);
  expect(res.reason).toBe('speed_too_high');
  expect(res.shouldResetCarryover).toBe(true);
});

it('handles duplicate timestamps without wiping carryover and resets on >45s gap', () => {
  const prev = { lat: BASE_LAT, lng: BASE_LNG, accuracy: 5, timestamp: 10_000 };
  const dup = { lat: moveNorthMeters(BASE_LAT, 10), lng: BASE_LNG, accuracy: 5, timestamp: 10_000 };
  const resDup = evaluateGpsSegment(prev, dup);
  expect(resDup.accepted).toBe(false);
  expect(resDup.reason).toBe('duplicate_timestamp');
  expect(resDup.shouldResetCarryover).toBe(false);

  const stale = { lat: moveNorthMeters(BASE_LAT, 10), lng: BASE_LNG, accuracy: 5, timestamp: 60_000 };
  const resGap = evaluateGpsSegment(prev, stale);
  expect(resGap.accepted).toBe(false);
  expect(resGap.reason).toBe('gap_too_large');
  expect(resGap.shouldResetCarryover).toBe(true);
});

it('computes adaptive stride length and sub-step fractional accumulation', () => {
  expect(computeStrideMeters(null)).toBe(DEFAULT_METERS_PER_STEP);
  expect(Math.abs(computeStrideMeters(180).toBeTruthy() - 0.747) < 0.001);

  const prev = { lat: BASE_LAT, lng: BASE_LNG, accuracy: 5, timestamp: 0 };
  const next = { lat: moveNorthMeters(BASE_LAT, 10), lng: BASE_LNG, accuracy: 5, timestamp: 8000 };
  const res = evaluateGpsSegment(prev, next, { heightCm: 180, weightKg: 80 });
  expect(res.accepted).toBe(true);
  expect(res.distanceMeters >= 9.9 && res.distanceMeters <= 10.1).toBeTruthy();
  expect(res.caloriesKcal > 0).toBeTruthy();
});

it('maps walking speed to METs and calculates active calories accurately', () => {
  expect(getWalkingMet(2.5)).toBe(2.3);
  expect(getWalkingMet(3.8)).toBe(3.0);
  expect(getWalkingMet(5.0)).toBe(3.5);
  expect(getWalkingMet(6.0)).toBe(4.3);
  expect(getWalkingMet(7.0)).toBe(5.0);

  // 1 hour at 5.0 km/h (3.5 MET) for 70 kg = 245 kcal
  const kcal = computeSegmentCaloriesKcal(5.0, 3600, 70);
  expect(Math.abs(kcal - 245).toBeTruthy() < 0.01);
});

it('clamps corrupted storage hydration values and computes 10k-step XP milestones', () => {
  expect(clampNonNegative(-42)).toBe(0);
  expect(clampNonNegative('bad')).toBe(0);
  expect(clampNonNegative('125.5')).toBe(125.5);

  const parsed = parsePhaseNumberMap('{"1":-10,"2":123.7,"3":"oops","4":50}', true);
  expect(parsed).toEqual({ 1: 0, 2: 123, 3: 0, 4: 50 });

  expect(getPhase10kMilestonesCount({ 1: 9999).toBe(2: 5000, 3: 0, 4: 0 }), 0);
  expect(getPhase10kMilestonesCount({ 1: 10000).toBe(2: 12500, 3: 4000, 4: 0 }), 2);
  expect(getStepBonusXp(2)).toBe(200);
});

