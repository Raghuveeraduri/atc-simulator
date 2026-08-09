/**
 * Unit tests for static data integrity.
 *
 * Tests:
 *  - src/data/ranks.ts     → RANKS array
 *  - src/data/airports.ts  → AIRPORTS array
 *  - src/data/aircraft.ts  → AIRCRAFT_TYPES array
 *
 * Verifies structural correctness, required fields, uniqueness constraints,
 * ascending XP ordering for ranks, and valid ranges for numeric data.
 */

import { RANKS } from '../data/ranks';
import { AIRPORTS } from '../data/airports';
import { AIRCRAFT_TYPES } from '../data/aircraft';

// ---------------------------------------------------------------------------
// RANKS
// ---------------------------------------------------------------------------
describe('RANKS data', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(RANKS)).toBe(true);
    expect(RANKS.length).toBeGreaterThan(0);
  });

  it('has exactly 10 ranks', () => {
    expect(RANKS).toHaveLength(10);
  });

  it('each rank has all required fields', () => {
    for (const rank of RANKS) {
      expect(rank).toHaveProperty('level');
      expect(rank).toHaveProperty('title');
      expect(rank).toHaveProperty('xpRequired');
      expect(rank).toHaveProperty('badge');
      expect(rank).toHaveProperty('description');

      expect(typeof rank.level).toBe('number');
      expect(typeof rank.title).toBe('string');
      expect(typeof rank.xpRequired).toBe('number');
      expect(typeof rank.badge).toBe('string');
      expect(typeof rank.description).toBe('string');
    }
  });

  it('levels are sequential starting from 1', () => {
    for (let i = 0; i < RANKS.length; i++) {
      expect(RANKS[i].level).toBe(i + 1);
    }
  });

  it('xpRequired is strictly ascending', () => {
    for (let i = 1; i < RANKS.length; i++) {
      expect(RANKS[i].xpRequired).toBeGreaterThan(RANKS[i - 1].xpRequired);
    }
  });

  it('first rank starts at 0 XP', () => {
    expect(RANKS[0].xpRequired).toBe(0);
  });

  it('all xpRequired values are non-negative integers', () => {
    for (const rank of RANKS) {
      expect(rank.xpRequired).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(rank.xpRequired)).toBe(true);
    }
  });

  it('titles are unique', () => {
    const titles = RANKS.map(r => r.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('badges are non-empty strings', () => {
    for (const rank of RANKS) {
      expect(rank.badge.length).toBeGreaterThan(0);
    }
  });

  it('descriptions are non-empty strings', () => {
    for (const rank of RANKS) {
      expect(rank.description.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// AIRPORTS
// ---------------------------------------------------------------------------
describe('AIRPORTS data', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(AIRPORTS)).toBe(true);
    expect(AIRPORTS.length).toBeGreaterThan(0);
  });

  it('has at least 5 airports', () => {
    expect(AIRPORTS.length).toBeGreaterThanOrEqual(5);
  });

  it('each airport has all required fields', () => {
    for (const airport of AIRPORTS) {
      expect(airport).toHaveProperty('icaoCode');
      expect(airport).toHaveProperty('name');
      expect(airport).toHaveProperty('city');
      expect(airport).toHaveProperty('country');
      expect(airport).toHaveProperty('latitude');
      expect(airport).toHaveProperty('longitude');
      expect(airport).toHaveProperty('type');

      expect(typeof airport.icaoCode).toBe('string');
      expect(typeof airport.name).toBe('string');
      expect(typeof airport.city).toBe('string');
      expect(typeof airport.country).toBe('string');
      expect(typeof airport.latitude).toBe('number');
      expect(typeof airport.longitude).toBe('number');
    }
  });

  it('ICAO codes are exactly 4 uppercase characters', () => {
    for (const airport of AIRPORTS) {
      expect(airport.icaoCode).toMatch(/^[A-Z]{4}$/);
    }
  });

  it('ICAO codes are unique', () => {
    const codes = AIRPORTS.map(a => a.icaoCode);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('IATA codes, when present, are exactly 3 uppercase characters', () => {
    for (const airport of AIRPORTS) {
      if (airport.iataCode) {
        expect(airport.iataCode).toMatch(/^[A-Z]{3}$/);
      }
    }
  });

  it('latitude is within valid range (-90 to 90)', () => {
    for (const airport of AIRPORTS) {
      expect(airport.latitude).toBeGreaterThanOrEqual(-90);
      expect(airport.latitude).toBeLessThanOrEqual(90);
    }
  });

  it('longitude is within valid range (-180 to 180)', () => {
    for (const airport of AIRPORTS) {
      expect(airport.longitude).toBeGreaterThanOrEqual(-180);
      expect(airport.longitude).toBeLessThanOrEqual(180);
    }
  });

  it('elevationFt is a non-negative number when present', () => {
    for (const airport of AIRPORTS) {
      if (airport.elevationFt !== undefined) {
        expect(typeof airport.elevationFt).toBe('number');
        expect(airport.elevationFt).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('every airport has at least one runway', () => {
    for (const airport of AIRPORTS) {
      expect(airport.runways).toBeDefined();
      expect(airport.runways!.length).toBeGreaterThan(0);
    }
  });

  it('every airport has at least one frequency', () => {
    for (const airport of AIRPORTS) {
      expect(airport.frequencies).toBeDefined();
      expect(airport.frequencies!.length).toBeGreaterThan(0);
    }
  });

  it('runway data has valid structure', () => {
    for (const airport of AIRPORTS) {
      for (const rwy of airport.runways || []) {
        expect(rwy).toHaveProperty('id');
        expect(rwy).toHaveProperty('airportIcao');
        expect(rwy).toHaveProperty('leIdent');
        expect(rwy).toHaveProperty('heIdent');
        expect(rwy).toHaveProperty('lengthFt');
        expect(rwy).toHaveProperty('widthFt');
        expect(rwy).toHaveProperty('surface');

        expect(rwy.airportIcao).toBe(airport.icaoCode);
        expect(rwy.lengthFt).toBeGreaterThan(0);
        expect(rwy.widthFt).toBeGreaterThan(0);
        expect(typeof rwy.lighted).toBe('boolean');
        expect(typeof rwy.closed).toBe('boolean');
      }
    }
  });

  it('runway IDs are unique across all airports', () => {
    const allIds = AIRPORTS.flatMap(a => (a.runways || []).map(r => r.id));
    expect(new Set(allIds).size).toBe(allIds.length);
  });

  it('frequency data has valid structure', () => {
    for (const airport of AIRPORTS) {
      for (const freq of airport.frequencies || []) {
        expect(freq).toHaveProperty('id');
        expect(freq).toHaveProperty('airportIcao');
        expect(freq).toHaveProperty('type');
        expect(freq).toHaveProperty('description');
        expect(freq).toHaveProperty('frequencyMhz');

        expect(freq.airportIcao).toBe(airport.icaoCode);
        expect(typeof freq.frequencyMhz).toBe('number');
        // VHF aviation frequencies range: 108.0 - 136.975 MHz (approx)
        expect(freq.frequencyMhz).toBeGreaterThanOrEqual(108);
        expect(freq.frequencyMhz).toBeLessThanOrEqual(137);
      }
    }
  });

  it('frequency IDs are unique across all airports', () => {
    const allIds = AIRPORTS.flatMap(a => (a.frequencies || []).map(f => f.id));
    expect(new Set(allIds).size).toBe(allIds.length);
  });

  it('each airport has an ATIS frequency', () => {
    for (const airport of AIRPORTS) {
      const hasAtis = airport.frequencies!.some(f => f.type === 'ATIS');
      expect(hasAtis).toBe(true);
    }
  });

  it('each airport has a TWR (Tower) frequency', () => {
    for (const airport of AIRPORTS) {
      const hasTower = airport.frequencies!.some(f => f.type === 'TWR');
      expect(hasTower).toBe(true);
    }
  });

  it('includes expected major airports', () => {
    const icaos = AIRPORTS.map(a => a.icaoCode);
    expect(icaos).toContain('KJFK');
    expect(icaos).toContain('KLAX');
    expect(icaos).toContain('EGLL');
  });
});

// ---------------------------------------------------------------------------
// AIRCRAFT_TYPES
// ---------------------------------------------------------------------------
describe('AIRCRAFT_TYPES data', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(AIRCRAFT_TYPES)).toBe(true);
    expect(AIRCRAFT_TYPES.length).toBeGreaterThan(0);
  });

  it('has at least 3 aircraft types', () => {
    expect(AIRCRAFT_TYPES.length).toBeGreaterThanOrEqual(3);
  });

  it('each aircraft has all required fields', () => {
    for (const ac of AIRCRAFT_TYPES) {
      expect(ac).toHaveProperty('icaoCode');
      expect(ac).toHaveProperty('name');
      expect(ac).toHaveProperty('manufacturer');
      expect(ac).toHaveProperty('category');
      expect(ac).toHaveProperty('wakeCategory');
      expect(ac).toHaveProperty('typicalCallsign');

      expect(typeof ac.icaoCode).toBe('string');
      expect(typeof ac.name).toBe('string');
      expect(typeof ac.manufacturer).toBe('string');
      expect(typeof ac.category).toBe('string');
      expect(typeof ac.wakeCategory).toBe('string');
      expect(typeof ac.typicalCallsign).toBe('string');
    }
  });

  it('ICAO type codes are non-empty uppercase alphanumeric strings', () => {
    for (const ac of AIRCRAFT_TYPES) {
      expect(ac.icaoCode).toMatch(/^[A-Z0-9]{2,4}$/);
    }
  });

  it('ICAO codes are unique', () => {
    const codes = AIRCRAFT_TYPES.map(ac => ac.icaoCode);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('wake categories are valid ICAO wake turbulence categories', () => {
    const validWake = new Set(['L', 'M', 'H', 'J']); // Light, Medium, Heavy, Super
    for (const ac of AIRCRAFT_TYPES) {
      expect(validWake.has(ac.wakeCategory)).toBe(true);
    }
  });

  it('categories are valid', () => {
    const validCategories = new Set(['SEP', 'MEP', 'SET', 'MET', 'JET']); // common categories
    for (const ac of AIRCRAFT_TYPES) {
      expect(validCategories.has(ac.category)).toBe(true);
    }
  });

  it('includes both GA and commercial aircraft', () => {
    const categories = new Set(AIRCRAFT_TYPES.map(ac => ac.category));
    expect(categories.has('SEP')).toBe(true); // General aviation
    expect(categories.has('JET')).toBe(true); // Commercial
  });

  it('names are non-empty and unique', () => {
    const names = AIRCRAFT_TYPES.map(ac => ac.name);
    for (const name of names) {
      expect(name.length).toBeGreaterThan(0);
    }
    expect(new Set(names).size).toBe(names.length);
  });

  it('manufacturers are non-empty', () => {
    for (const ac of AIRCRAFT_TYPES) {
      expect(ac.manufacturer.length).toBeGreaterThan(0);
    }
  });
});
