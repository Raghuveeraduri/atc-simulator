const fs = require('fs');
const path = require('path');
const https = require('https');

const airportsJsonPath = path.join(__dirname, '..', 'public', 'data', 'airports.json');
const aircraftJsonPath = path.join(__dirname, '..', 'public', 'data', 'aircraft.json');

// Ensure parent directory exists
fs.mkdirSync(path.dirname(airportsJsonPath), { recursive: true });

// 1. Comprehensive list of aircraft types (Flying vehicles database with accurate weights, fuel, and ranges)
const AIRCRAFT_TYPES_DB = [
  // Commercial & General Aviation Airplanes
  { icaoCode: 'C172', name: 'Cessna 172 Skyhawk', manufacturer: 'Cessna', category: 'SEP', wakeCategory: 'L', typicalCallsign: 'Skyhawk', maxRangeNm: 640, maxFuelGal: 56, mtowLbs: 2550, emptyWeightLbs: 1665 },
  { icaoCode: 'PA28', name: 'Piper PA-28 Cherokee', manufacturer: 'Piper', category: 'SEP', wakeCategory: 'L', typicalCallsign: 'Cherokee', maxRangeNm: 600, maxFuelGal: 50, mtowLbs: 2440, emptyWeightLbs: 1500 },
  { icaoCode: 'BE58', name: 'Beechcraft Baron 58', manufacturer: 'Beechcraft', category: 'MEP', wakeCategory: 'L', typicalCallsign: 'Baron', maxRangeNm: 1480, maxFuelGal: 136, mtowLbs: 5500, emptyWeightLbs: 3950 },
  { icaoCode: 'SR22', name: 'Cirrus SR22T', manufacturer: 'Cirrus', category: 'SEP', wakeCategory: 'L', typicalCallsign: 'Cirrus', maxRangeNm: 1040, maxFuelGal: 92, mtowLbs: 3600, emptyWeightLbs: 2268 },
  { icaoCode: 'C208', name: 'Cessna 208 Caravan', manufacturer: 'Cessna', category: 'TURBOPROP', wakeCategory: 'L', typicalCallsign: 'Caravan', maxRangeNm: 1070, maxFuelGal: 332, mtowLbs: 8000, emptyWeightLbs: 4570 },
  { icaoCode: 'PC12', name: 'Pilatus PC-12 NGX', manufacturer: 'Pilatus', category: 'TURBOPROP', wakeCategory: 'L', typicalCallsign: 'Pilatus', maxRangeNm: 1800, maxFuelGal: 402, mtowLbs: 10450, emptyWeightLbs: 6400 },
  { icaoCode: 'B738', name: 'Boeing 737-800', manufacturer: 'Boeing', category: 'JET', wakeCategory: 'M', typicalCallsign: 'Boeing 737', maxRangeNm: 2935, maxFuelGal: 6875, mtowLbs: 174200, emptyWeightLbs: 91300 },
  { icaoCode: 'A320', name: 'Airbus A320neo', manufacturer: 'Airbus', category: 'JET', wakeCategory: 'M', typicalCallsign: 'Airbus 320', maxRangeNm: 3500, maxFuelGal: 7060, mtowLbs: 174000, emptyWeightLbs: 97700 },
  { icaoCode: 'B77W', name: 'Boeing 777-300ER', manufacturer: 'Boeing', category: 'JET', wakeCategory: 'H', typicalCallsign: 'Triple Seven', maxRangeNm: 7370, maxFuelGal: 47890, mtowLbs: 775000, emptyWeightLbs: 370000 },
  { icaoCode: 'A388', name: 'Airbus A380-800', manufacturer: 'Airbus', category: 'JET', wakeCategory: 'H', typicalCallsign: 'Super Jumbo', maxRangeNm: 8000, maxFuelGal: 84600, mtowLbs: 1268000, emptyWeightLbs: 610000 },
  { icaoCode: 'B748', name: 'Boeing 747-8 Intercontinental', manufacturer: 'Boeing', category: 'JET', wakeCategory: 'H', typicalCallsign: 'Queen of the Skies', maxRangeNm: 7730, maxFuelGal: 63000, mtowLbs: 987000, emptyWeightLbs: 485000 },
  { icaoCode: 'CONC', name: 'Aérospatiale/BAC Concorde SST', manufacturer: 'Concorde', category: 'JET', wakeCategory: 'H', typicalCallsign: 'Concorde', maxRangeNm: 3900, maxFuelGal: 26200, mtowLbs: 408000, emptyWeightLbs: 173500 },
  { icaoCode: 'CRJ9', name: 'Bombardier CRJ-900', manufacturer: 'Bombardier', category: 'JET', wakeCategory: 'M', typicalCallsign: 'Regional Jet', maxRangeNm: 1550, maxFuelGal: 2900, mtowLbs: 84500, emptyWeightLbs: 48100 },
  { icaoCode: 'E190', name: 'Embraer E190-E2', manufacturer: 'Embraer', category: 'JET', wakeCategory: 'M', typicalCallsign: 'Embraer', maxRangeNm: 2450, maxFuelGal: 4200, mtowLbs: 114000, emptyWeightLbs: 61500 },
  { icaoCode: 'MD80', name: 'McDonnell Douglas MD-82', manufacturer: 'McDonnell Douglas', category: 'JET', wakeCategory: 'M', typicalCallsign: 'Mad Dog', maxRangeNm: 2050, maxFuelGal: 5850, mtowLbs: 149500, emptyWeightLbs: 78400 },
  
  // Helicopters
  { icaoCode: 'B206', name: 'Bell 206 JetRanger', manufacturer: 'Bell', category: 'HELI', wakeCategory: 'L', typicalCallsign: 'Ranger Heli', maxRangeNm: 374, maxFuelGal: 91, mtowLbs: 3200, emptyWeightLbs: 1730 },
  { icaoCode: 'R44', name: 'Robinson R44 Clipper', manufacturer: 'Robinson', category: 'HELI', wakeCategory: 'L', typicalCallsign: 'Robinson', maxRangeNm: 300, maxFuelGal: 47, mtowLbs: 2500, emptyWeightLbs: 1450 },
  { icaoCode: 'H60', name: 'Sikorsky UH-60 Black Hawk', manufacturer: 'Sikorsky', category: 'HELI', wakeCategory: 'M', typicalCallsign: 'Blackhawk', maxRangeNm: 300, maxFuelGal: 360, mtowLbs: 22000, emptyWeightLbs: 10624 },
  { icaoCode: 'AS35', name: 'Eurocopter AS350 Écureuil', manufacturer: 'Eurocopter', category: 'HELI', wakeCategory: 'L', typicalCallsign: 'Astar', maxRangeNm: 356, maxFuelGal: 143, mtowLbs: 4960, emptyWeightLbs: 2588 },
  
  // Military Jets
  { icaoCode: 'F22', name: 'Lockheed Martin F-22 Raptor', manufacturer: 'Lockheed Martin', category: 'MILITARY', wakeCategory: 'M', typicalCallsign: 'Raptor', maxRangeNm: 1600, maxFuelGal: 3000, mtowLbs: 83500, emptyWeightLbs: 43300 },
  { icaoCode: 'F16', name: 'General Dynamics F-16 Fighting Falcon', manufacturer: 'General Dynamics', category: 'MILITARY', wakeCategory: 'M', typicalCallsign: 'Falcon', maxRangeNm: 2280, maxFuelGal: 1000, mtowLbs: 42300, emptyWeightLbs: 18900 },
  { icaoCode: 'F18', name: 'Boeing F/A-18E Super Hornet', manufacturer: 'Boeing', category: 'MILITARY', wakeCategory: 'M', typicalCallsign: 'Hornet', maxRangeNm: 1275, maxFuelGal: 1900, mtowLbs: 66000, emptyWeightLbs: 32000 },
  { icaoCode: 'A10', name: 'Fairchild Republic A-10 Thunderbolt II', manufacturer: 'Fairchild', category: 'MILITARY', wakeCategory: 'M', typicalCallsign: 'Warthog', maxRangeNm: 2240, maxFuelGal: 1600, mtowLbs: 51000, emptyWeightLbs: 25000 },
  
  // Rockets / Spaceplanes
  { icaoCode: 'STRP', name: 'SpaceX Starship Prototype', manufacturer: 'SpaceX', category: 'SPACE', wakeCategory: 'H', typicalCallsign: 'Starship', maxRangeNm: 25000, maxFuelGal: 300000, mtowLbs: 11000000, emptyWeightLbs: 180000 },
  { icaoCode: 'SST', name: 'NASA Space Shuttle Orbiter', manufacturer: 'NASA', category: 'SPACE', wakeCategory: 'H', typicalCallsign: 'Discovery', maxRangeNm: 12000, maxFuelGal: 250000, mtowLbs: 4500000, emptyWeightLbs: 172000 },
  { icaoCode: 'F9', name: 'SpaceX Falcon 9 Booster', manufacturer: 'SpaceX', category: 'SPACE', wakeCategory: 'H', typicalCallsign: 'Falcon Nine', maxRangeNm: 8000, maxFuelGal: 130000, mtowLbs: 1200000, emptyWeightLbs: 56000 }
];

console.log('Writing aircraft database...');
fs.writeFileSync(aircraftJsonPath, JSON.stringify(AIRCRAFT_TYPES_DB, null, 2));
console.log('Aircraft database written successfully!');

// 2. Fetch global airports database from mwgg/Airports
console.log('Downloading global airports database from mwgg/Airports...');
const airportsUrl = 'https://raw.githubusercontent.com/mwgg/Airports/master/airports.json';

https.get(airportsUrl, (res) => {
  if (res.statusCode !== 200) {
    console.error(`Failed to download airports: ${res.statusCode}`);
    process.exit(1);
  }

  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    try {
      const db = JSON.parse(body);
      const airports = [];

      for (const [icao, ap] of Object.entries(db)) {
        if (!ap.name || !ap.lat || !ap.lon) continue;

        // Skip non-ICAO or minor helipads/private points if they don't have standard cities or codes
        if (icao.length !== 4 || !ap.city || !ap.country) continue;

        const elevation = ap.elevation !== undefined ? parseInt(ap.elevation) : 0;

        airports.push({
          icaoCode: icao,
          iataCode: ap.iata || undefined,
          name: ap.name,
          city: ap.city,
          country: ap.country,
          latitude: ap.lat,
          longitude: ap.lon,
          elevationFt: elevation,
          type: elevation > 2000 ? 'medium_airport' : 'large_airport'
        });
      }

      console.log(`Successfully parsed ${airports.length} global airports. Writing database...`);
      fs.writeFileSync(airportsJsonPath, JSON.stringify(airports, null, 2));
      console.log('Airports database written successfully!');
      process.exit(0);
    } catch (e) {
      console.error('Failed to parse airports JSON:', e);
      process.exit(1);
    }
  });
}).on('error', (err) => {
  console.error('HTTP download error:', err);
  process.exit(1);
});
