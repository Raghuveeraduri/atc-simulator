import type { AircraftType } from '@/types';

export const AIRCRAFT_TYPES: AircraftType[] = [
  { icaoCode: 'C172', name: 'Cessna 172 Skyhawk', manufacturer: 'Cessna', category: 'SEP', wakeCategory: 'L', typicalCallsign: 'Cessna' },
  { icaoCode: 'PA28', name: 'Piper PA-28 Cherokee', manufacturer: 'Piper', category: 'SEP', wakeCategory: 'L', typicalCallsign: 'Cherokee' },
  { icaoCode: 'B738', name: 'Boeing 737-800', manufacturer: 'Boeing', category: 'JET', wakeCategory: 'M', typicalCallsign: 'Boeing 737' },
  { icaoCode: 'A320', name: 'Airbus A320neo', manufacturer: 'Airbus', category: 'JET', wakeCategory: 'M', typicalCallsign: 'Airbus 320' },
  { icaoCode: 'B77W', name: 'Boeing 777-300ER', manufacturer: 'Boeing', category: 'JET', wakeCategory: 'H', typicalCallsign: 'Triple Seven' },
];
