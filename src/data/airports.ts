import type { Airport } from '@/types';

export const AIRPORTS: Airport[] = [
  {
    icaoCode: 'KJFK', iataCode: 'JFK', name: 'John F. Kennedy International Airport',
    city: 'New York', country: 'US', latitude: 40.6413, longitude: -73.7781,
    elevationFt: 13, type: 'large_airport',
    runways: [
      { id: 'jfk-r1', airportIcao: 'KJFK', leIdent: '04L', heIdent: '22R', lengthFt: 11351, widthFt: 150, surface: 'ASP', lighted: true, closed: false },
      { id: 'jfk-r2', airportIcao: 'KJFK', leIdent: '04R', heIdent: '22L', lengthFt: 8400, widthFt: 200, surface: 'ASP', lighted: true, closed: false },
      { id: 'jfk-r3', airportIcao: 'KJFK', leIdent: '13L', heIdent: '31R', lengthFt: 10000, widthFt: 200, surface: 'ASP', lighted: true, closed: false },
      { id: 'jfk-r4', airportIcao: 'KJFK', leIdent: '13R', heIdent: '31L', lengthFt: 14511, widthFt: 200, surface: 'CON', lighted: true, closed: false },
    ],
    frequencies: [
      { id: 'jfk-f1', airportIcao: 'KJFK', type: 'ATIS', description: 'ATIS', frequencyMhz: 128.725 },
      { id: 'jfk-f2', airportIcao: 'KJFK', type: 'CLR', description: 'Clearance Delivery', frequencyMhz: 135.05 },
      { id: 'jfk-f3', airportIcao: 'KJFK', type: 'GND', description: 'Ground', frequencyMhz: 121.9 },
      { id: 'jfk-f4', airportIcao: 'KJFK', type: 'TWR', description: 'Tower', frequencyMhz: 119.1 },
      { id: 'jfk-f5', airportIcao: 'KJFK', type: 'APP', description: 'New York Approach', frequencyMhz: 132.4 },
    ],
  },
  {
    icaoCode: 'KLAX', iataCode: 'LAX', name: 'Los Angeles International Airport',
    city: 'Los Angeles', country: 'US', latitude: 33.9425, longitude: -118.4081,
    elevationFt: 125, type: 'large_airport',
    runways: [
      { id: 'lax-r1', airportIcao: 'KLAX', leIdent: '06L', heIdent: '24R', lengthFt: 8925, widthFt: 150, surface: 'ASP', lighted: true, closed: false },
      { id: 'lax-r2', airportIcao: 'KLAX', leIdent: '06R', heIdent: '24L', lengthFt: 10285, widthFt: 150, surface: 'ASP', lighted: true, closed: false },
      { id: 'lax-r3', airportIcao: 'KLAX', leIdent: '07L', heIdent: '25R', lengthFt: 11095, widthFt: 150, surface: 'CON', lighted: true, closed: false },
      { id: 'lax-r4', airportIcao: 'KLAX', leIdent: '07R', heIdent: '25L', lengthFt: 12091, widthFt: 200, surface: 'CON', lighted: true, closed: false },
    ],
    frequencies: [
      { id: 'lax-f1', airportIcao: 'KLAX', type: 'ATIS', description: 'ATIS', frequencyMhz: 133.8 },
      { id: 'lax-f2', airportIcao: 'KLAX', type: 'CLR', description: 'Clearance Delivery', frequencyMhz: 133.65 },
      { id: 'lax-f3', airportIcao: 'KLAX', type: 'GND', description: 'Ground South', frequencyMhz: 121.65 },
      { id: 'lax-f4', airportIcao: 'KLAX', type: 'TWR', description: 'Tower South', frequencyMhz: 120.95 },
      { id: 'lax-f5', airportIcao: 'KLAX', type: 'APP', description: 'SoCal Approach', frequencyMhz: 124.5 },
    ],
  },
  {
    icaoCode: 'KORD', iataCode: 'ORD', name: "O'Hare International Airport",
    city: 'Chicago', country: 'US', latitude: 41.9742, longitude: -87.9073,
    elevationFt: 672, type: 'large_airport',
    runways: [
      { id: 'ord-r1', airportIcao: 'KORD', leIdent: '09L', heIdent: '27R', lengthFt: 7500, widthFt: 150, surface: 'CON', lighted: true, closed: false },
      { id: 'ord-r2', airportIcao: 'KORD', leIdent: '09R', heIdent: '27L', lengthFt: 7967, widthFt: 150, surface: 'CON', lighted: true, closed: false },
      { id: 'ord-r3', airportIcao: 'KORD', leIdent: '10L', heIdent: '28R', lengthFt: 13000, widthFt: 200, surface: 'CON', lighted: true, closed: false },
      { id: 'ord-r4', airportIcao: 'KORD', leIdent: '10C', heIdent: '28C', lengthFt: 10801, widthFt: 200, surface: 'CON', lighted: true, closed: false },
    ],
    frequencies: [
      { id: 'ord-f1', airportIcao: 'KORD', type: 'ATIS', description: 'ATIS', frequencyMhz: 135.4 },
      { id: 'ord-f2', airportIcao: 'KORD', type: 'CLR', description: 'Clearance Delivery', frequencyMhz: 125.0 },
      { id: 'ord-f3', airportIcao: 'KORD', type: 'GND', description: 'Ground', frequencyMhz: 121.75 },
      { id: 'ord-f4', airportIcao: 'KORD', type: 'TWR', description: 'Tower', frequencyMhz: 120.75 },
      { id: 'ord-f5', airportIcao: 'KORD', type: 'APP', description: 'Chicago Approach', frequencyMhz: 124.35 },
    ],
  },
  {
    icaoCode: 'KSFO', iataCode: 'SFO', name: 'San Francisco International Airport',
    city: 'San Francisco', country: 'US', latitude: 37.6213, longitude: -122.3790,
    elevationFt: 13, type: 'large_airport',
    runways: [
      { id: 'sfo-r1', airportIcao: 'KSFO', leIdent: '01L', heIdent: '19R', lengthFt: 7650, widthFt: 200, surface: 'ASP', lighted: true, closed: false },
      { id: 'sfo-r2', airportIcao: 'KSFO', leIdent: '01R', heIdent: '19L', lengthFt: 8648, widthFt: 200, surface: 'ASP', lighted: true, closed: false },
      { id: 'sfo-r3', airportIcao: 'KSFO', leIdent: '10L', heIdent: '28R', lengthFt: 10602, widthFt: 200, surface: 'ASP', lighted: true, closed: false },
      { id: 'sfo-r4', airportIcao: 'KSFO', leIdent: '10R', heIdent: '28L', lengthFt: 11870, widthFt: 200, surface: 'ASP', lighted: true, closed: false },
    ],
    frequencies: [
      { id: 'sfo-f1', airportIcao: 'KSFO', type: 'ATIS', description: 'ATIS', frequencyMhz: 118.85 },
      { id: 'sfo-f2', airportIcao: 'KSFO', type: 'CLR', description: 'Clearance Delivery', frequencyMhz: 118.2 },
      { id: 'sfo-f3', airportIcao: 'KSFO', type: 'GND', description: 'Ground', frequencyMhz: 121.8 },
      { id: 'sfo-f4', airportIcao: 'KSFO', type: 'TWR', description: 'Tower', frequencyMhz: 120.5 },
      { id: 'sfo-f5', airportIcao: 'KSFO', type: 'APP', description: 'NorCal Approach', frequencyMhz: 135.65 },
    ],
  },
  {
    icaoCode: 'KATL', iataCode: 'ATL', name: 'Hartsfield-Jackson Atlanta International Airport',
    city: 'Atlanta', country: 'US', latitude: 33.6367, longitude: -84.4281,
    elevationFt: 1026, type: 'large_airport',
    runways: [
      { id: 'atl-r1', airportIcao: 'KATL', leIdent: '08L', heIdent: '26R', lengthFt: 9000, widthFt: 150, surface: 'CON', lighted: true, closed: false },
      { id: 'atl-r2', airportIcao: 'KATL', leIdent: '08R', heIdent: '26L', lengthFt: 9000, widthFt: 150, surface: 'CON', lighted: true, closed: false },
      { id: 'atl-r3', airportIcao: 'KATL', leIdent: '09L', heIdent: '27R', lengthFt: 9000, widthFt: 150, surface: 'CON', lighted: true, closed: false },
      { id: 'atl-r4', airportIcao: 'KATL', leIdent: '10', heIdent: '28', lengthFt: 9000, widthFt: 150, surface: 'CON', lighted: true, closed: false },
    ],
    frequencies: [
      { id: 'atl-f1', airportIcao: 'KATL', type: 'ATIS', description: 'ATIS', frequencyMhz: 125.55 },
      { id: 'atl-f2', airportIcao: 'KATL', type: 'CLR', description: 'Clearance Delivery', frequencyMhz: 121.0 },
      { id: 'atl-f3', airportIcao: 'KATL', type: 'GND', description: 'Ground', frequencyMhz: 121.9 },
      { id: 'atl-f4', airportIcao: 'KATL', type: 'TWR', description: 'Tower', frequencyMhz: 119.5 },
      { id: 'atl-f5', airportIcao: 'KATL', type: 'APP', description: 'Atlanta Approach', frequencyMhz: 127.9 },
    ],
  },
  {
    icaoCode: 'EGLL', iataCode: 'LHR', name: 'Heathrow Airport',
    city: 'London', country: 'GB', latitude: 51.4700, longitude: -0.4543,
    elevationFt: 83, type: 'large_airport',
    runways: [
      { id: 'lhr-r1', airportIcao: 'EGLL', leIdent: '09L', heIdent: '27R', lengthFt: 12799, widthFt: 164, surface: 'ASP', lighted: true, closed: false },
      { id: 'lhr-r2', airportIcao: 'EGLL', leIdent: '09R', heIdent: '27L', lengthFt: 12008, widthFt: 164, surface: 'ASP', lighted: true, closed: false },
    ],
    frequencies: [
      { id: 'lhr-f1', airportIcao: 'EGLL', type: 'ATIS', description: 'ATIS', frequencyMhz: 113.75 },
      { id: 'lhr-f2', airportIcao: 'EGLL', type: 'CLR', description: 'Delivery', frequencyMhz: 121.975 },
      { id: 'lhr-f3', airportIcao: 'EGLL', type: 'GND', description: 'Ground', frequencyMhz: 121.7 },
      { id: 'lhr-f4', airportIcao: 'EGLL', type: 'TWR', description: 'Tower', frequencyMhz: 118.5 },
      { id: 'lhr-f5', airportIcao: 'EGLL', type: 'APP', description: 'Heathrow Director', frequencyMhz: 120.4 },
    ],
  },
  {
    icaoCode: 'EDDF', iataCode: 'FRA', name: 'Frankfurt Airport',
    city: 'Frankfurt', country: 'DE', latitude: 50.0379, longitude: 8.5622,
    elevationFt: 364, type: 'large_airport',
    runways: [
      { id: 'fra-r1', airportIcao: 'EDDF', leIdent: '07L', heIdent: '25R', lengthFt: 13123, widthFt: 148, surface: 'CON', lighted: true, closed: false },
      { id: 'fra-r2', airportIcao: 'EDDF', leIdent: '07R', heIdent: '25L', lengthFt: 13123, widthFt: 148, surface: 'CON', lighted: true, closed: false },
      { id: 'fra-r3', airportIcao: 'EDDF', leIdent: '07C', heIdent: '25C', lengthFt: 13123, widthFt: 148, surface: 'CON', lighted: true, closed: false },
    ],
    frequencies: [
      { id: 'fra-f1', airportIcao: 'EDDF', type: 'ATIS', description: 'ATIS Arrival', frequencyMhz: 118.025 },
      { id: 'fra-f2', airportIcao: 'EDDF', type: 'CLR', description: 'Delivery', frequencyMhz: 121.785 },
      { id: 'fra-f3', airportIcao: 'EDDF', type: 'GND', description: 'Apron', frequencyMhz: 121.85 },
      { id: 'fra-f4', airportIcao: 'EDDF', type: 'TWR', description: 'Tower', frequencyMhz: 119.9 },
      { id: 'fra-f5', airportIcao: 'EDDF', type: 'APP', description: 'Frankfurt Director', frequencyMhz: 120.15 },
    ],
  },
  {
    icaoCode: 'RJTT', iataCode: 'HND', name: 'Tokyo Haneda Airport',
    city: 'Tokyo', country: 'JP', latitude: 35.5533, longitude: 139.7811,
    elevationFt: 35, type: 'large_airport',
    runways: [
      { id: 'hnd-r1', airportIcao: 'RJTT', leIdent: '04', heIdent: '22', lengthFt: 9843, widthFt: 197, surface: 'ASP', lighted: true, closed: false },
      { id: 'hnd-r2', airportIcao: 'RJTT', leIdent: '16L', heIdent: '34R', lengthFt: 9843, widthFt: 197, surface: 'ASP', lighted: true, closed: false },
      { id: 'hnd-r3', airportIcao: 'RJTT', leIdent: '16R', heIdent: '34L', lengthFt: 8202, widthFt: 197, surface: 'ASP', lighted: true, closed: false },
      { id: 'hnd-r4', airportIcao: 'RJTT', leIdent: '05', heIdent: '23', lengthFt: 8202, widthFt: 197, surface: 'ASP', lighted: true, closed: false },
    ],
    frequencies: [
      { id: 'hnd-f1', airportIcao: 'RJTT', type: 'ATIS', description: 'ATIS', frequencyMhz: 128.8 },
      { id: 'hnd-f2', airportIcao: 'RJTT', type: 'CLR', description: 'Delivery', frequencyMhz: 121.825 },
      { id: 'hnd-f3', airportIcao: 'RJTT', type: 'GND', description: 'Ground', frequencyMhz: 118.225 },
      { id: 'hnd-f4', airportIcao: 'RJTT', type: 'TWR', description: 'Tower', frequencyMhz: 118.1 },
      { id: 'hnd-f5', airportIcao: 'RJTT', type: 'APP', description: 'Tokyo Approach', frequencyMhz: 119.1 },
    ],
  },
  {
    icaoCode: 'VHHH', iataCode: 'HKG', name: 'Hong Kong International Airport',
    city: 'Hong Kong', country: 'CN', latitude: 22.3089, longitude: 113.9185,
    elevationFt: 28, type: 'large_airport',
    runways: [
      { id: 'hkg-r1', airportIcao: 'VHHH', leIdent: '07L', heIdent: '25R', lengthFt: 12467, widthFt: 197, surface: 'ASP', lighted: true, closed: false },
      { id: 'hkg-r2', airportIcao: 'VHHH', leIdent: '07R', heIdent: '25L', lengthFt: 12467, widthFt: 197, surface: 'ASP', lighted: true, closed: false },
    ],
    frequencies: [
      { id: 'hkg-f1', airportIcao: 'VHHH', type: 'ATIS', description: 'ATIS', frequencyMhz: 127.6 },
      { id: 'hkg-f2', airportIcao: 'VHHH', type: 'CLR', description: 'Delivery', frequencyMhz: 129.9 },
      { id: 'hkg-f3', airportIcao: 'VHHH', type: 'GND', description: 'Ground', frequencyMhz: 121.6 },
      { id: 'hkg-f4', airportIcao: 'VHHH', type: 'TWR', description: 'Tower', frequencyMhz: 118.4 },
      { id: 'hkg-f5', airportIcao: 'VHHH', type: 'APP', description: 'Hong Kong Approach', frequencyMhz: 119.35 },
    ],
  },
  {
    icaoCode: 'WSSS', iataCode: 'SIN', name: 'Singapore Changi Airport',
    city: 'Singapore', country: 'SG', latitude: 1.3502, longitude: 103.9944,
    elevationFt: 22, type: 'large_airport',
    runways: [
      { id: 'sin-r1', airportIcao: 'WSSS', leIdent: '02L', heIdent: '20R', lengthFt: 13123, widthFt: 197, surface: 'ASP', lighted: true, closed: false },
      { id: 'sin-r2', airportIcao: 'WSSS', leIdent: '02C', heIdent: '20C', lengthFt: 13123, widthFt: 197, surface: 'ASP', lighted: true, closed: false },
    ],
    frequencies: [
      { id: 'sin-f1', airportIcao: 'WSSS', type: 'ATIS', description: 'ATIS', frequencyMhz: 128.4 },
      { id: 'sin-f2', airportIcao: 'WSSS', type: 'CLR', description: 'Delivery', frequencyMhz: 121.65 },
      { id: 'sin-f3', airportIcao: 'WSSS', type: 'GND', description: 'Ground', frequencyMhz: 121.8 },
      { id: 'sin-f4', airportIcao: 'WSSS', type: 'TWR', description: 'Tower', frequencyMhz: 118.6 },
      { id: 'sin-f5', airportIcao: 'WSSS', type: 'APP', description: 'Singapore Approach', frequencyMhz: 119.8 },
    ],
  },
  {
    icaoCode: 'SCEL', iataCode: 'SCL', name: 'Arturo Merino Benítez International Airport',
    city: 'Santiago', country: 'CL', latitude: -33.3930, longitude: -70.7850,
    elevationFt: 1555, type: 'large_airport',
    runways: [
      { id: 'scel-r1', airportIcao: 'SCEL', leIdent: '17L', heIdent: '35R', lengthFt: 12303, widthFt: 148, surface: 'ASP', lighted: true, closed: false },
      { id: 'scel-r2', airportIcao: 'SCEL', leIdent: '17R', heIdent: '35L', lengthFt: 12303, widthFt: 148, surface: 'ASP', lighted: true, closed: false }
    ],
    frequencies: [
      { id: 'scel-f1', airportIcao: 'SCEL', type: 'ATIS', description: 'ATIS', frequencyMhz: 124.35 },
      { id: 'scel-f2', airportIcao: 'SCEL', type: 'CLR', description: 'Clearance Delivery', frequencyMhz: 121.1 },
      { id: 'scel-f3', airportIcao: 'SCEL', type: 'GND', description: 'Ground', frequencyMhz: 121.9 },
      { id: 'scel-f4', airportIcao: 'SCEL', type: 'TWR', description: 'Tower', frequencyMhz: 118.1 },
      { id: 'scel-f5', airportIcao: 'SCEL', type: 'APP', description: 'Santiago Approach', frequencyMhz: 120.9 }
    ]
  }
];
