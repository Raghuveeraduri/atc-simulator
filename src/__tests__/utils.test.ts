/**
 * Unit tests for src/lib/utils.ts
 *
 * Tests all exported utility functions:
 *  - cn (tailwind class merging)
 *  - formatFrequency
 *  - getRankForXP / getNextRank
 *  - generateSquawk
 *  - getPhaseLabel / getPhaseIcon
 */

import { cn, formatFrequency, getRankForXP, getNextRank, generateSquawk, getPhaseLabel, getPhaseIcon, getStripesForLevel } from '../lib/utils';
import { RANKS } from '../data/ranks';
import type { FlightPhase } from '../types';

// ---------------------------------------------------------------------------
// cn — Tailwind class merging
// ---------------------------------------------------------------------------
describe('cn', () => {
  it('merges simple class strings', () => {
    const result = cn('px-4', 'py-2');
    expect(result).toContain('px-4');
    expect(result).toContain('py-2');
  });

  it('handles conditional classes (falsy values ignored)', () => {
    const result = cn('base', false && 'hidden', undefined, null, 'extra');
    expect(result).toContain('base');
    expect(result).toContain('extra');
    expect(result).not.toContain('hidden');
  });

  it('returns empty string for no inputs', () => {
    expect(cn()).toBe('');
  });
});

// ---------------------------------------------------------------------------
// formatFrequency
// ---------------------------------------------------------------------------
describe('formatFrequency', () => {
  it('formats whole numbers with 1 decimal place', () => {
    expect(formatFrequency(128)).toBe('128.0');
  });

  it('formats frequencies with 2 decimal places when appropriate', () => {
    // 121.9 → (121.9 * 1000) % 10 = 9900 % 10 = 0 → should use 2 decimals
    expect(formatFrequency(121.9)).toBe('121.90');
  });

  it('formats frequencies with 3 decimal places when needed', () => {
    // 128.725 → not whole, (128.725 * 1000) % 10 = 128725 % 10 = 5 ≠ 0 → 3 decimals
    expect(formatFrequency(128.725)).toBe('128.725');
  });

  it('formats typical ATC frequencies correctly', () => {
    expect(formatFrequency(118.1)).toBe('118.10');
    expect(formatFrequency(121.975)).toBe('121.975');
    expect(formatFrequency(135.05)).toBe('135.050');
  });
});

// ---------------------------------------------------------------------------
// getRankForXP
// ---------------------------------------------------------------------------
describe('getRankForXP', () => {
  it('returns first rank (Ground School Student) for 0 XP', () => {
    const rank = getRankForXP(0);
    expect(rank.level).toBe(1);
    expect(rank.title).toBe('Ground School Student');
  });

  it('returns first rank for negative XP', () => {
    // Edge case: function iterates RANKS and first has xpRequired=0
    const rank = getRankForXP(-100);
    expect(rank.level).toBe(1);
  });

  it('returns correct rank at exact XP thresholds', () => {
    for (const expectedRank of RANKS) {
      const rank = getRankForXP(expectedRank.xpRequired);
      expect(rank.level).toBe(expectedRank.level);
      expect(rank.title).toBe(expectedRank.title);
    }
  });

  it('returns correct rank for XP between thresholds', () => {
    // 501 XP should still be Solo Student (level 2, requires 500)
    const rank = getRankForXP(501);
    expect(rank.level).toBe(2);
    expect(rank.title).toBe('Solo Student');
  });

  it('returns highest rank for very high XP', () => {
    const rank = getRankForXP(999_999);
    const maxRank = RANKS[RANKS.length - 1];
    expect(rank.level).toBe(maxRank.level);
    expect(rank.title).toBe(maxRank.title);
  });

  it('returns correct rank for 1 XP below a threshold', () => {
    // 499 XP → still Ground School Student (level 1)
    const rank = getRankForXP(499);
    expect(rank.level).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// getNextRank
// ---------------------------------------------------------------------------
describe('getNextRank', () => {
  it('returns the second rank as next for 0 XP', () => {
    const result = getNextRank(0);
    expect(result.rank).not.toBeNull();
    expect(result.rank!.level).toBe(2);
    expect(result.xpNeeded).toBe(500);
    expect(result.progress).toBe(0);
  });

  it('calculates progress correctly mid-rank', () => {
    // At XP 250, half way from rank 1 (0) to rank 2 (500)
    const result = getNextRank(250);
    expect(result.rank!.level).toBe(2);
    expect(result.progress).toBe(50);
    expect(result.xpNeeded).toBe(250);
  });

  it('returns null rank and 100% progress for max rank', () => {
    const result = getNextRank(100_000);
    expect(result.rank).toBeNull();
    expect(result.xpNeeded).toBe(0);
    expect(result.progress).toBe(100);
  });

  it('returns null rank for XP far exceeding max', () => {
    const result = getNextRank(999_999);
    expect(result.rank).toBeNull();
    expect(result.progress).toBe(100);
  });

  it('calculates xpNeeded correctly at exact boundary', () => {
    // At exactly 500 XP (rank 2 boundary), next rank is 3 at 1500
    const result = getNextRank(500);
    expect(result.rank!.level).toBe(3);
    expect(result.xpNeeded).toBe(1000); // 1500 - 500
    expect(result.progress).toBe(0); // (0 / 1000) * 100
  });

  it('progress never exceeds 100', () => {
    for (let xp = 0; xp <= 120_000; xp += 7777) {
      const result = getNextRank(xp);
      expect(result.progress).toBeLessThanOrEqual(100);
      expect(result.progress).toBeGreaterThanOrEqual(0);
    }
  });
});

// ---------------------------------------------------------------------------
// generateSquawk
// ---------------------------------------------------------------------------
describe('generateSquawk', () => {
  it('returns a 4-character string', () => {
    const squawk = generateSquawk();
    expect(squawk).toHaveLength(4);
  });

  it('contains only octal digits (0-7)', () => {
    // Run multiple times to increase confidence
    for (let i = 0; i < 50; i++) {
      const squawk = generateSquawk();
      for (const digit of squawk) {
        const d = parseInt(digit, 10);
        expect(d).toBeGreaterThanOrEqual(0);
        expect(d).toBeLessThanOrEqual(7);
      }
    }
  });

  it('never returns reserved emergency squawk codes', () => {
    const reserved = new Set(['7500', '7600', '7700']);
    for (let i = 0; i < 200; i++) {
      const squawk = generateSquawk();
      expect(reserved.has(squawk)).toBe(false);
    }
  });

  it('returns a string, not a number', () => {
    expect(typeof generateSquawk()).toBe('string');
  });
});

// ---------------------------------------------------------------------------
// getPhaseLabel
// ---------------------------------------------------------------------------
describe('getPhaseLabel', () => {
  const allPhases: FlightPhase[] = [
    'preflight', 'atis', 'clearance', 'pushback', 'taxi_out',
    'holding_short', 'takeoff', 'departure', 'enroute',
    'approach', 'final', 'landing', 'taxi_in', 'parking', 'completed',
  ];

  it('returns a non-empty string for every valid phase', () => {
    for (const phase of allPhases) {
      const label = getPhaseLabel(phase);
      expect(typeof label).toBe('string');
      expect(label.length).toBeGreaterThan(0);
    }
  });

  it('returns human-readable labels (no underscores)', () => {
    expect(getPhaseLabel('taxi_out')).toBe('Taxi Out');
    expect(getPhaseLabel('holding_short')).toBe('Holding Short');
    expect(getPhaseLabel('taxi_in')).toBe('Taxi In');
  });

  it('returns correct specific labels', () => {
    expect(getPhaseLabel('preflight')).toBe('Pre-Flight');
    expect(getPhaseLabel('atis')).toBe('ATIS');
    expect(getPhaseLabel('enroute')).toBe('Enroute');
    expect(getPhaseLabel('completed')).toBe('Completed');
  });

  it('returns the phase key itself for unknown phases', () => {
    // Cast to bypass type check — tests runtime resilience
    expect(getPhaseLabel('unknown_phase' as FlightPhase)).toBe('unknown_phase');
  });
});

// ---------------------------------------------------------------------------
// getPhaseIcon
// ---------------------------------------------------------------------------
describe('getPhaseIcon', () => {
  const allPhases: FlightPhase[] = [
    'preflight', 'atis', 'clearance', 'pushback', 'taxi_out',
    'holding_short', 'takeoff', 'departure', 'enroute',
    'approach', 'final', 'landing', 'taxi_in', 'parking', 'completed',
  ];

  it('returns a non-empty string (emoji) for every valid phase', () => {
    for (const phase of allPhases) {
      const icon = getPhaseIcon(phase);
      expect(typeof icon).toBe('string');
      expect(icon.length).toBeGreaterThan(0);
    }
  });

  it('returns specific expected icons', () => {
    expect(getPhaseIcon('takeoff')).toBe('🛫');
    expect(getPhaseIcon('landing')).toBe('🛬');
    expect(getPhaseIcon('completed')).toBe('✅');
    expect(getPhaseIcon('enroute')).toBe('✈️');
  });

  it('returns fallback icon for unknown phases', () => {
    expect(getPhaseIcon('nonexistent' as FlightPhase)).toBe('❓');
  });
});

// ---------------------------------------------------------------------------
// getStripesForLevel
// ---------------------------------------------------------------------------
describe('getStripesForLevel', () => {
  it('returns 1 stripe for levels less than 4', () => {
    expect(getStripesForLevel(1)).toBe(1);
    expect(getStripesForLevel(2)).toBe(1);
    expect(getStripesForLevel(3)).toBe(1);
  });

  it('returns 2 stripes for levels 4 and 5', () => {
    expect(getStripesForLevel(4)).toBe(2);
    expect(getStripesForLevel(5)).toBe(2);
  });

  it('returns 3 stripes for levels 6 and 7', () => {
    expect(getStripesForLevel(6)).toBe(3);
    expect(getStripesForLevel(7)).toBe(3);
  });

  it('returns 4 stripes for levels 8 and above', () => {
    expect(getStripesForLevel(8)).toBe(4);
    expect(getStripesForLevel(9)).toBe(4);
    expect(getStripesForLevel(12)).toBe(4);
  });
});

