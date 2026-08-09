import type { FlightPhase, FlightRules, Difficulty, LearningMode } from './atc';

export interface Airport {
  icaoCode: string;
  iataCode?: string;
  name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  elevationFt?: number;
  type: string;
  runways?: Runway[];
  frequencies?: Frequency[];
}

export interface Runway {
  id: string;
  airportIcao: string;
  leIdent: string;
  heIdent: string;
  lengthFt: number;
  widthFt: number;
  surface: string;
  lighted: boolean;
  closed: boolean;
}

export interface Frequency {
  id: string;
  airportIcao: string;
  type: string;
  description: string;
  frequencyMhz: number;
}

export interface AircraftType {
  icaoCode: string;
  name: string;
  manufacturer: string;
  category: string;
  wakeCategory: string;
  typicalCallsign: string;
  maxRangeNm?: number;
  maxFuelGal?: number;
  mtowLbs?: number;
  emptyWeightLbs?: number;
}

export interface WeatherData {
  temperature: number;
  windDirection: number;
  windSpeed: number;
  windGusts?: number;
  visibility: number;
  cloudCeiling?: number;
  pressure: number;
  conditions: string;
  raw?: string;
}

export interface FlightSession {
  id: string;
  userId: string;
  aircraftType: string;
  callsign: string;
  departureIcao: string;
  arrivalIcao: string;
  flightRules: FlightRules;
  difficulty: Difficulty;
  learningMode: LearningMode;
  currentPhase: FlightPhase;
  status: 'active' | 'paused' | 'completed' | 'abandoned';
  score: number;
  xpEarned: number;
  messagesCount: number;
  accuracyAvg: number;
  startedAt: Date;
  completedAt?: Date;
}

export interface ScenarioConfig {
  aircraftType: string;
  callsign: string;
  departureIcao: string;
  arrivalIcao: string;
  flightRules: FlightRules;
  difficulty: Difficulty;
  weatherPreset?: string;
}
