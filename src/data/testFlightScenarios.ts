import type { FlightPhase, FlightRules, Difficulty, Airport, AircraftType, TerminologyItem } from '@/types';

/**
 * Standard Telemetry Record structure for the HUD cockpit display
 */
export interface TelemetryRecord {
  vibrationLimitG: number;       // Peak allowable structural vibration limit in Gs
  vibrationLevelG: number;       // Current real-time structural vibration in Gs
  hydraulicPressurePsi: number;  // Hydraulic pressure (normal is ~3000 PSI)
  hydraulicStatus: 'normal' | 'caution' | 'warning';
  electricalBusVoltage: number;  // DC bus voltage (normal is ~28V)
  electricalBusCurrent: number;  // Current draw in Amperes
  electricalStatus: 'normal' | 'caution' | 'warning';
  engineTempC: number;           // Cylinder Head Temp (CHT) or Exhaust Gas Temp (EGT)
  engineRpm: number;             // Engine revolutions per minute / Fan speed
  fuelFlowGph: number;           // Fuel flow rate in Gallons Per Hour
  machNumber: number;            // Current speed relative to speed of sound
  gLoad: number;                 // Gravitational loading factor
  systemStatusText: string;      // Status notification for the primary flight display
}

/**
 * Structure defining an experimental test flight scenario
 */
export interface TestScenario {
  id: string;
  name: string;
  description: string;
  aircraftType: string;
  difficulty: Difficulty;
  flightRules: FlightRules;
  departureIcao: string;
  arrivalIcao: string;
  objectives: string[];
}

/**
 * Aviation Simulator Script Step structure
 */
export interface ScriptStep {
  phase: FlightPhase;
  atcCall: string;
  meaning: string;
  action: string;
  expectedReadback: string;
  terminology: TerminologyItem[];
  nextPhase: FlightPhase;
  expectedKeywords: string[];
  expectedSquawk?: string;
}

/**
 * Configuration structure for generating customized flight scripts
 */
export interface TestFlightScriptConfig {
  dep: Airport;
  arr: Airport;
  aircraft: AircraftType;
  callsign: string;
  rules: FlightRules;
  windDir: number;
  windSpeed: number;
  altimeter: number;
  squawkCode: string;
}

/**
 * Array of experimental flight scenarios loaded into the aerospace testbed grounds
 */
export const TEST_SCENARIOS: TestScenario[] = [
  {
    id: 'miracle-hudson',
    name: 'US Airways 1549 (Miracle on the Hudson)',
    description: 'Dual engine compressor stall due to bird strike at low altitude after departure. Focuses on manual glide speed, emergency landing declarations, and ditches in the water.',
    aircraftType: 'A320',
    difficulty: 'expert',
    flightRules: 'vfr',
    departureIcao: 'KLGA',
    arrivalIcao: 'KTEB',
    objectives: [
      'Maintain glide speed (~150 knots) after dual engine compressor stall at 3,000 feet',
      'Declare emergency with NY Departure and squawk 7700',
      'Configure ditching buttons and prepare cockpit for emergency river landing'
    ]
  },
  {
    id: 'gimli-glider',
    name: 'Gimli Glider (Air Canada 143)',
    description: 'Ferry flight running completely out of fuel enroute. Establish engine-out glide, calculate descent rate, and perform a forward-slip landing.',
    aircraftType: 'B767',
    difficulty: 'hard',
    flightRules: 'ifr',
    departureIcao: 'CYUL',
    arrivalIcao: 'CYWG',
    objectives: [
      'Monitor fuel flow values dropping to zero and confirm dual engine flameout',
      'Establish optimal engine-out glide speed (~220 knots) on battery backup telemetry',
      'Execute a forward-slip maneuver to lose altitude without increasing airspeed'
    ]
  },
  {
    id: 'volcanic-ash',
    name: 'British Airways 9 (Jakarta Ash)',
    description: 'Flight encounters volcanic ash cloud, leading to multi-engine flameout. Decelerate, exit ash cloud, and restart engines.',
    aircraftType: 'B747',
    difficulty: 'expert',
    flightRules: 'ifr',
    departureIcao: 'WIII',
    arrivalIcao: 'PER',
    objectives: [
      'Identify sandblasting windshield glow and sulfur odor alerts',
      'Declare emergency and execute emergency descent out of volcanic cloud',
      'Follow checklist to vent combustion chambers and restart engines'
    ]
  },
  {
    id: 'engine-burst',
    name: 'Qantas 32 (Singapore Engine Burst)',
    description: 'Uncontained engine failure causes massive hydraulic degradation. Manage secondary warnings and land overweight.',
    aircraftType: 'A380',
    difficulty: 'expert',
    flightRules: 'ifr',
    departureIcao: 'WSSS',
    arrivalIcao: 'WSSS',
    objectives: [
      'Confirm uncontained turbine disk explosion on Engine 2',
      'Assess hydraulic fluid loss alerts and degraded controls feedback',
      'Execute maximum-weight landing calculations for immediate return to Changi'
    ]
  },
  {
    id: 'pitot-block',
    name: 'Air France 447 (High-Altitude Stall)',
    description: 'Pitot tubes freeze at cruise altitude. Autopilot disengages in turbulence. Hold pitch attitude and thrust manual settings.',
    aircraftType: 'A330',
    difficulty: 'hard',
    flightRules: 'ifr',
    departureIcao: 'SBGL',
    arrivalIcao: 'LFPG',
    objectives: [
      'Identify pitot icing and unreliable airspeed indicators',
      'Manage manual pitch (3° nose up) and thrust settings after autopilot cutout',
      'Avert pitch-up stall warnings in high-altitude turbulence'
    ]
  },
  {
    id: 'hydraulic-loss',
    name: 'United 232 (Total Hydraulic Loss)',
    description: 'Catastrophic engine failure destroys all hydraulic lines. steer the aircraft back using differential engine throttle controls.',
    aircraftType: 'DC10',
    difficulty: 'expert',
    flightRules: 'ifr',
    departureIcao: 'KDEN',
    arrivalIcao: 'KSUX',
    objectives: [
      'Acknowledge zero hydraulic pressure warnings (0 PSI lines)',
      'Acknowledge complete loss of elevators, rudder, and ailerons',
      'Steer and control descent rate solely using asymmetrical differential throttle inputs'
    ]
  },
  {
    id: 'hail-flameout',
    name: 'TACA 110 (Double Engine Flameout)',
    description: 'Storm water and hail ingestion flame out both engines. Glide without power and perform landing on a grass levee.',
    aircraftType: 'B737',
    difficulty: 'hard',
    flightRules: 'ifr',
    departureIcao: 'MSLP',
    arrivalIcao: 'KMSY',
    objectives: [
      'Identify dual engine flameout from storm cell water ingestion',
      'Execute APU engine relight procedures under descent profile',
      'Guide aircraft to a deadstick landing on a narrow grass canal levee'
    ]
  },
  {
    id: 'flight-deck-mutiny',
    name: 'FedEx 705 (Flight Deck Mutiny)',
    description: 'Crew defends flight deck while performing extreme aerodynamic maneuvers to disorient hijack threat.',
    aircraftType: 'DC10',
    difficulty: 'hard',
    flightRules: 'ifr',
    departureIcao: 'KMEM',
    arrivalIcao: 'KMEM',
    objectives: [
      'Declare emergency with Center while under manual flight strain',
      'Conduct extreme roll and pitch maneuvers to deflect cockpit intrusion',
      'Monitor maximum structural G-load limits and return to Memphis'
    ]
  },
  {
    id: 'everglades-descent',
    name: 'Eastern 401 (Everglades Descent)',
    description: 'Nose gear bulb diagnostic distracts crew while autopilot unintentionally disengages. Monitor altimeters.',
    aircraftType: 'L1011',
    difficulty: 'medium',
    flightRules: 'ifr',
    departureIcao: 'KJFK',
    arrivalIcao: 'KMIA',
    objectives: [
      'Diagnose landing gear light bulb status during holding pattern',
      'Monitor altimeter and rate of climb telemetry displays',
      'Identify auto-pilot disengagement before aircraft hits low altitude'
    ]
  },
  {
    id: 'hail-strike',
    name: 'Southern 242 (Storm Screen Damage)',
    description: 'Hail breaks windshield and flames out engines. Establish immediate communications for emergency landing on highway.',
    aircraftType: 'DC9',
    difficulty: 'expert',
    flightRules: 'ifr',
    departureIcao: 'KHSV',
    arrivalIcao: 'KATL',
    objectives: [
      'Assess severe windshield micro-cracks from hail impact',
      'Configure battery backup systems after dual engine flameouts',
      'Coordinate emergency landing vectors with Center for forced landing'
    ]
  },
  {
    id: 'fuselage-decompression',
    name: 'Aloha 243 (Explosive Decompression)',
    description: 'Upper fuselage structure tears open in flight. Decelerate below structural speed limits and perform visual landing.',
    aircraftType: 'B737',
    difficulty: 'expert',
    flightRules: 'vfr',
    departureIcao: 'PHTO',
    arrivalIcao: 'PHOG',
    objectives: [
      'Identify explosive decompression and engine 1 throttle bind status',
      'Maintain airspeed below 170 knots to prevent structural collapse',
      'Perform visual landing setup at Maui under high cabin sound levels'
    ]
  },
  {
    id: 'rome-birds',
    name: 'Ryanair 4102 (Rome Bird Strike)',
    description: 'Severe starling flock bird strike on short final approach. Manage dual engine vibration and execute landing.',
    aircraftType: 'B737',
    difficulty: 'medium',
    flightRules: 'vfr',
    departureIcao: 'LIRF',
    arrivalIcao: 'LIRF',
    objectives: [
      'Maintain approach path after starling flock strike at 100 feet',
      'Manage engine compressor surge and high vibration telemetry warnings',
      'Keep nose high and guide aircraft down to Ciampino Runway 15'
    ]
  },
  {
    id: 'nose-gear-jam',
    name: 'JetBlue 292 (Nose Gear Jammed)',
    description: 'Nose wheel jammed 90 degrees sideways. Enter hold to reduce fuel weight, land keeping nose high.',
    aircraftType: 'A320',
    difficulty: 'medium',
    flightRules: 'ifr',
    departureIcao: 'KBUR',
    arrivalIcao: 'KLAX',
    objectives: [
      'Confirm nose wheel is jammed sideways via tower visual inspection flyby',
      'Enter holding pattern to burn down fuel weight metrics',
      'Land keeping nose wheel off the ground as long as possible during roll'
    ]
  },
  {
    id: 'holding-starvation',
    name: 'Avianca 52 (Holding Starvation)',
    description: 'Windshear and fog lead to multiple missed approaches and holds. Declare low-fuel emergency.',
    aircraftType: 'B707',
    difficulty: 'hard',
    flightRules: 'ifr',
    departureIcao: 'SKBO',
    arrivalIcao: 'KJFK',
    objectives: [
      'Perform holds under heavy windshear and zero-visibility fog',
      'Communicate critical fuel warning to ATC using standard brevity rules',
      'Manage engine-out glide checklist after fuel exhaustion flameout'
    ]
  },
  {
    id: 'bulkhead-failure',
    name: 'JAL 123 (Bulkhead Failure)',
    description: 'Rear pressure bulkhead failure blows off tail fin and all hydraulic controls. Stabilize using engine thrust.',
    aircraftType: 'B747',
    difficulty: 'expert',
    flightRules: 'ifr',
    departureIcao: 'RJTT',
    arrivalIcao: 'RJOO',
    objectives: [
      'Acknowledge explosive bulkhead decompression and loss of rudder',
      'Confirm all hydraulic fluid pressure has dropped to 0 PSI',
      'Dampen phugoid oscillations using differential throttle variations'
    ]
  },
  {
    id: 'microburst-shear',
    name: 'Hefei 1903 (Microburst Windshear)',
    description: 'Sudden microburst causes severe headwind-to-tailwind shear on short final. Recover go-around pitch.',
    aircraftType: 'PC12',
    difficulty: 'hard',
    flightRules: 'vfr',
    departureIcao: 'ZSOF',
    arrivalIcao: 'ZSOF',
    objectives: [
      'Identify 25-knot loss of airspeed due to microburst windshear',
      'Apply immediate maximum go-around engine takeoff power',
      'Maintain pitch attitude to prevent sink-rate ground contact'
    ]
  },
  {
    id: 'lost-clouds',
    name: 'C172 VFR Into IMC (Lost in Clouds)',
    description: 'Student pilot accidentally wanders into dense low clouds. Perform scan, level wings, and request vectors.',
    aircraftType: 'C172',
    difficulty: 'medium',
    flightRules: 'vfr',
    departureIcao: 'KSMO',
    arrivalIcao: 'KSMO',
    objectives: [
      'Request emergency radar vectors after losing all visual references',
      'Maintain level flight utilizing instrument cockpit scan',
      'Follow vectors to clear the cloud layer safely'
    ]
  },
  {
    id: 'tenerife-fog',
    name: 'Tenerife Runway Incursion (Dense Fog)',
    description: 'Low-visibility taxi in dense fog. Verify runway clearances and hold short commands to avoid collision.',
    aircraftType: 'B747',
    difficulty: 'hard',
    flightRules: 'ifr',
    departureIcao: 'GCXO',
    arrivalIcao: 'GCXO',
    objectives: [
      'Taxi in dense fog (visibility under 300 meters) checking taxiways',
      'Acknowledge hold-short runway instructions with absolute clarity',
      'Confirm runway is clear via radio communications before crossing'
    ]
  },
  {
    id: 'altitude-dive',
    name: 'China Airlines 006 (Altitude Dive Recovery)',
    description: 'Engine flameout at high cruise altitude leads to severe roll and dive. Recover control, perform restart.',
    aircraftType: 'B747',
    difficulty: 'expert',
    flightRules: 'ifr',
    departureIcao: 'RCTP',
    arrivalIcao: 'KSFO',
    objectives: [
      'Identify Engine 4 flameout at high altitude cruise (41,000 feet)',
      'Recover aircraft control after steep spiral dive exceeding structural limit Gs',
      'Conduct engine restart checks and divert for emergency landing'
    ]
  },
  {
    id: 'apollo-glide',
    name: 'Edwards Dry Lakebed (Space Shuttle Entry)',
    description: 'Unpowered atmospheric re-entry glide. Monitor G-loads, control deceleration, and land on lakebed.',
    aircraftType: 'SPACE',
    difficulty: 'expert',
    flightRules: 'vfr',
    departureIcao: 'KEDW',
    arrivalIcao: 'KEDW',
    objectives: [
      'Monitor deceleration G-force levels during high energy entry glide',
      'Maintain optimal angle of attack profile to bleed energy',
      'Perform visual unpowered deadstick landing on Rogers Dry Lakebed Runway 22'
    ]
  }
];

/**
 * Detailed mock telemetry data records mapped by Scenario ID and Flight Phase.
 * These records represent high-fidelity flight dynamics (vibration limits, hydraulic pressures, electrical bus states) for the HUD.
 */
export const MOCK_TELEMETRY_RECORDS: Record<string, Record<FlightPhase, TelemetryRecord>> = {
  'maiden-flight': {
    preflight: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.01,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 24.2, electricalBusCurrent: 12.0, electricalStatus: 'normal',
      engineTempC: 15, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'SYSTEM STANDBY - READY TO RUN METERS'
    },
    atis: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.02,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 24.1, electricalBusCurrent: 12.5, electricalStatus: 'normal',
      engineTempC: 18, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'ATIS WEATHER COPIED - TELEMETRY LINK STABLE'
    },
    clearance: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.05,
      hydraulicPressurePsi: 2900, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 42.0, electricalStatus: 'normal',
      engineTempC: 85, engineRpm: 850, fuelFlowGph: 1.2, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'ENGINE STARTED - HYDRAULIC PRESSURE OK'
    },
    pushback: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.12,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 44.5, electricalStatus: 'normal',
      engineTempC: 110, engineRpm: 900, fuelFlowGph: 1.5, machNumber: 0.01, gLoad: 1.0,
      systemStatusText: 'PUSHBACK ACTIVE - STEERING CONTROLS NORMAL'
    },
    taxi_out: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.22,
      hydraulicPressurePsi: 3050, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 45.0, electricalStatus: 'normal',
      engineTempC: 145, engineRpm: 1200, fuelFlowGph: 2.5, machNumber: 0.03, gLoad: 1.0,
      systemStatusText: 'TAXIING VIA BRAVO - GYROS CALIBRATING'
    },
    holding_short: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.08,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.2, electricalBusCurrent: 38.0, electricalStatus: 'normal',
      engineTempC: 165, engineRpm: 800, fuelFlowGph: 1.1, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'HOLDING SHORT - STRUCTURAL SENSORS ARMED'
    },
    takeoff: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.88,
      hydraulicPressurePsi: 3020, hydraulicStatus: 'normal',
      electricalBusVoltage: 27.9, electricalBusCurrent: 58.0, electricalStatus: 'normal',
      engineTempC: 195, engineRpm: 2450, fuelFlowGph: 12.8, machNumber: 0.11, gLoad: 1.25,
      systemStatusText: 'TAKEOFF ROLL ACTIVE - ENGINE POWER MAX'
    },
    departure: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.42,
      hydraulicPressurePsi: 2950, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 52.0, electricalStatus: 'normal',
      engineTempC: 210, engineRpm: 2400, fuelFlowGph: 11.5, machNumber: 0.15, gLoad: 1.35,
      systemStatusText: 'CLIMBING TO 5000 FT - AIRFRAME STEADY'
    },
    enroute: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.28,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 46.0, electricalStatus: 'normal',
      engineTempC: 185, engineRpm: 2200, fuelFlowGph: 8.5, machNumber: 0.18, gLoad: 1.0,
      systemStatusText: 'CRUISING SECTOR ALPHA - TELEMETRY SYNCED'
    },
    approach: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.18,
      hydraulicPressurePsi: 2920, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 48.0, electricalStatus: 'normal',
      engineTempC: 160, engineRpm: 1800, fuelFlowGph: 6.2, machNumber: 0.14, gLoad: 1.05,
      systemStatusText: 'ESTABLISHED ON APPROACH - CHECKING RUNWAY DATA'
    },
    final: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.21,
      hydraulicPressurePsi: 2890, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 55.0, electricalStatus: 'normal',
      engineTempC: 155, engineRpm: 1500, fuelFlowGph: 4.8, machNumber: 0.12, gLoad: 1.02,
      systemStatusText: 'FINAL COURSE LOCALIZER LOCKED - FLAPS FULL'
    },
    landing: {
      vibrationLimitG: 2.5, vibrationLevelG: 1.35,
      hydraulicPressurePsi: 3100, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 50.0, electricalStatus: 'normal',
      engineTempC: 150, engineRpm: 1000, fuelFlowGph: 2.0, machNumber: 0.08, gLoad: 1.15,
      systemStatusText: 'TOUCHDOWN COMPLETE - HYDRAULIC BRAKING ACTIVE'
    },
    taxi_in: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.16,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 44.0, electricalStatus: 'normal',
      engineTempC: 142, engineRpm: 1100, fuelFlowGph: 2.2, machNumber: 0.02, gLoad: 1.0,
      systemStatusText: 'TAXIED CLEAR OF ACTIVE RUNWAY'
    },
    parking: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.05,
      hydraulicPressurePsi: 2800, hydraulicStatus: 'normal',
      electricalBusVoltage: 24.5, electricalBusCurrent: 14.0, electricalStatus: 'normal',
      engineTempC: 110, engineRpm: 600, fuelFlowGph: 0.5, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'PARKED - ENGINES DEACTIVATING'
    },
    completed: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.0,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 0.0, electricalBusCurrent: 0.0, electricalStatus: 'warning',
      engineTempC: 45, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'MAIDEN MISSION LOGGED - EXCELLENT PERFORMANCE'
    }
  },
  'chase-plane': {
    preflight: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.01,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 24.3, electricalBusCurrent: 11.5, electricalStatus: 'normal',
      engineTempC: 14, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'STANDBY - WAITING FOR CHASE COORDINATION'
    },
    atis: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.01,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 24.2, electricalBusCurrent: 11.8, electricalStatus: 'normal',
      engineTempC: 17, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'WEATHER ACCUMULATED - FORMATION BRIEF ACTIVE'
    },
    clearance: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.04,
      hydraulicPressurePsi: 2950, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 40.0, electricalStatus: 'normal',
      engineTempC: 80, engineRpm: 800, fuelFlowGph: 1.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'FORMATION FLIGHT ROUTING GRANTED'
    },
    pushback: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.10,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 42.0, electricalStatus: 'normal',
      engineTempC: 105, engineRpm: 900, fuelFlowGph: 1.4, machNumber: 0.01, gLoad: 1.0,
      systemStatusText: 'PUSHING BACK WITH ESCORT PLANE IN VIEW'
    },
    taxi_out: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.20,
      hydraulicPressurePsi: 3020, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 44.0, electricalStatus: 'normal',
      engineTempC: 140, engineRpm: 1200, fuelFlowGph: 2.4, machNumber: 0.03, gLoad: 1.0,
      systemStatusText: 'TAXIED VIA BRAVO - CHASE PLANE IN TRAIL'
    },
    holding_short: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.07,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.2, electricalBusCurrent: 36.0, electricalStatus: 'normal',
      engineTempC: 160, engineRpm: 800, fuelFlowGph: 1.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'HOLDING SHORT - VISUAL WITH ESCORT ESTABLISHED'
    },
    takeoff: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.90,
      hydraulicPressurePsi: 3010, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 56.0, electricalStatus: 'normal',
      engineTempC: 190, engineRpm: 2400, fuelFlowGph: 12.0, machNumber: 0.11, gLoad: 1.20,
      systemStatusText: 'FORMATION TAKEOFF - ESCORT SECURED ON RIGHT'
    },
    departure: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.55,
      hydraulicPressurePsi: 2980, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 50.0, electricalStatus: 'normal',
      engineTempC: 205, engineRpm: 2350, fuelFlowGph: 11.0, machNumber: 0.14, gLoad: 1.30,
      systemStatusText: 'CLIMB OUT - WAKE TURBULENCE CAUTION'
    },
    enroute: {
      vibrationLimitG: 2.5, vibrationLevelG: 1.38,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 48.0, electricalStatus: 'normal',
      engineTempC: 180, engineRpm: 2150, fuelFlowGph: 8.0, machNumber: 0.17, gLoad: 1.45,
      systemStatusText: 'CLOSE RANGE CHASE INSPECTION ACTIVE - VIBRATION UP'
    },
    approach: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.62,
      hydraulicPressurePsi: 2950, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 49.0, electricalStatus: 'normal',
      engineTempC: 162, engineRpm: 1750, fuelFlowGph: 6.0, machNumber: 0.13, gLoad: 1.10,
      systemStatusText: 'APPROACH PROFILE WITH CHASE ESCORT STAGE'
    },
    final: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.35,
      hydraulicPressurePsi: 2900, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 52.0, electricalStatus: 'normal',
      engineTempC: 154, engineRpm: 1450, fuelFlowGph: 4.5, machNumber: 0.11, gLoad: 1.05,
      systemStatusText: 'ESCORT DEVIATED - CLEAR TO RUNWAY'
    },
    landing: {
      vibrationLimitG: 2.5, vibrationLevelG: 1.20,
      hydraulicPressurePsi: 3080, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 48.0, electricalStatus: 'normal',
      engineTempC: 148, engineRpm: 950, fuelFlowGph: 1.8, machNumber: 0.08, gLoad: 1.12,
      systemStatusText: 'LANDED SAFELY - CHASE HAS EXECUTED GO-AROUND'
    },
    taxi_in: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.14,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 42.0, electricalStatus: 'normal',
      engineTempC: 138, engineRpm: 1050, fuelFlowGph: 2.0, machNumber: 0.02, gLoad: 1.0,
      systemStatusText: 'TAXIED - CHASE CONFIRMED ON RADAR VACATING'
    },
    parking: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.04,
      hydraulicPressurePsi: 2850, hydraulicStatus: 'normal',
      electricalBusVoltage: 24.6, electricalBusCurrent: 13.5, electricalStatus: 'normal',
      engineTempC: 108, engineRpm: 550, fuelFlowGph: 0.4, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'FORMATION TAXI AND PARK APPROVED - END DEBRIEF'
    },
    completed: {
      vibrationLimitG: 2.5, vibrationLevelG: 0.0,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 0.0, electricalBusCurrent: 0.0, electricalStatus: 'warning',
      engineTempC: 40, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'CHASE PLANE VISUALS COMPLETED AND SHUTDOWN'
    }
  },
  'envelope-flutter': {
    preflight: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.01,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 24.0, electricalBusCurrent: 15.0, electricalStatus: 'normal',
      engineTempC: 22, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'STRUCTURAL SENSORS ONLINE - READY FOR CALIBRATION'
    },
    atis: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.02,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 23.9, electricalBusCurrent: 15.2, electricalStatus: 'normal',
      engineTempC: 25, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'WEATHER REPORT READ - FLUTTER SECTOR CLEARED'
    },
    clearance: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.08,
      hydraulicPressurePsi: 2980, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 65.0, electricalStatus: 'normal',
      engineTempC: 410, engineRpm: 12000, fuelFlowGph: 45.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'ENGINES FIRED - TELEMETRY STREAM ESTABLISHED'
    },
    pushback: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.15,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 68.0, electricalStatus: 'normal',
      engineTempC: 450, engineRpm: 12200, fuelFlowGph: 48.0, machNumber: 0.02, gLoad: 1.0,
      systemStatusText: 'PUSHBACK IN PROGRESS - INSTRUMENTS LOADED'
    },
    taxi_out: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.28,
      hydraulicPressurePsi: 3020, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 70.0, electricalStatus: 'normal',
      engineTempC: 520, engineRpm: 13000, fuelFlowGph: 52.0, machNumber: 0.04, gLoad: 1.0,
      systemStatusText: 'TAXIING VIA BRAVO - DAMPENERS ON'
    },
    holding_short: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.10,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.2, electricalBusCurrent: 60.0, electricalStatus: 'normal',
      engineTempC: 540, engineRpm: 11000, fuelFlowGph: 39.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'HOLDING SHORT - STRUCTURAL SHUNT ENGAGED'
    },
    takeoff: {
      vibrationLimitG: 3.5, vibrationLevelG: 1.15,
      hydraulicPressurePsi: 3050, hydraulicStatus: 'normal',
      electricalBusVoltage: 27.8, electricalBusCurrent: 88.0, electricalStatus: 'normal',
      engineTempC: 680, engineRpm: 23500, fuelFlowGph: 155.0, machNumber: 0.28, gLoad: 1.40,
      systemStatusText: 'TAKEOFF ROLL ACTIVE - ENGAGING FLUTTER CALIBRATION'
    },
    departure: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.65,
      hydraulicPressurePsi: 2950, hydraulicStatus: 'normal',
      electricalBusVoltage: 27.9, electricalBusCurrent: 82.0, electricalStatus: 'normal',
      engineTempC: 690, engineRpm: 22800, fuelFlowGph: 148.0, machNumber: 0.45, gLoad: 1.55,
      systemStatusText: 'CLIMBING TO FLUTTER Corridor - ENVELOPE SAFE'
    },
    enroute: {
      vibrationLimitG: 3.5, vibrationLevelG: 3.22,
      hydraulicPressurePsi: 2710, hydraulicStatus: 'caution',
      electricalBusVoltage: 28.0, electricalBusCurrent: 92.0, electricalStatus: 'normal',
      engineTempC: 730, engineRpm: 25000, fuelFlowGph: 172.0, machNumber: 0.82, gLoad: 2.15,
      systemStatusText: 'FLUTTER RUN ACTIVE - CRITICAL STRUCTURAL FREQUENCY CAUTION'
    },
    approach: {
      vibrationLimitG: 3.5, vibrationLevelG: 1.45,
      hydraulicPressurePsi: 2900, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 78.0, electricalStatus: 'normal',
      engineTempC: 620, engineRpm: 18000, fuelFlowGph: 92.0, machNumber: 0.48, gLoad: 1.20,
      systemStatusText: 'FLUTTER TERMINATED - RETURNING NORMAL ENVELOPE'
    },
    final: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.42,
      hydraulicPressurePsi: 2920, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 74.0, electricalStatus: 'normal',
      engineTempC: 580, engineRpm: 15500, fuelFlowGph: 68.0, machNumber: 0.32, gLoad: 1.08,
      systemStatusText: 'FINAL STAGE - HYDRAULIC FLAPS CONFIRMED SECURE'
    },
    landing: {
      vibrationLimitG: 3.5, vibrationLevelG: 1.82,
      hydraulicPressurePsi: 2980, hydraulicStatus: 'normal',
      electricalBusVoltage: 27.9, electricalBusCurrent: 80.0, electricalStatus: 'normal',
      engineTempC: 520, engineRpm: 13000, fuelFlowGph: 24.0, machNumber: 0.18, gLoad: 1.45,
      systemStatusText: 'HARD LANDING DETECTED - AIRFRAME VIBRATION STABILIZING'
    },
    taxi_in: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.30,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 66.0, electricalStatus: 'normal',
      engineTempC: 480, engineRpm: 12200, fuelFlowGph: 15.0, machNumber: 0.05, gLoad: 1.0,
      systemStatusText: 'TAXIED CLEAR - MAINTENANCE SENSORS DOWN'
    },
    parking: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.08,
      hydraulicPressurePsi: 2800, hydraulicStatus: 'normal',
      electricalBusVoltage: 24.3, electricalBusCurrent: 20.0, electricalStatus: 'normal',
      engineTempC: 380, engineRpm: 8000, fuelFlowGph: 1.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'PARKED AT STRUCTURAL LAB - ENGAGING COOL DOWN'
    },
    completed: {
      vibrationLimitG: 3.5, vibrationLevelG: 0.0,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 0.0, electricalBusCurrent: 0.0, electricalStatus: 'warning',
      engineTempC: 95, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'FLUTTER RUN COMPLETED - LOGS SYNCED'
    }
  },
  'delivery-flyaway': {
    preflight: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.01,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 24.4, electricalBusCurrent: 10.0, electricalStatus: 'normal',
      engineTempC: 20, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'FERRY LOADING COMPLETE - AUX POWER ACTIVE'
    },
    atis: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.01,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 24.3, electricalBusCurrent: 10.2, electricalStatus: 'normal',
      engineTempC: 22, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'WEATHER TRANSIT COPIED - FLIGHT PLAN FILED'
    },
    clearance: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.05,
      hydraulicPressurePsi: 3010, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 52.0, electricalStatus: 'normal',
      engineTempC: 380, engineRpm: 10800, fuelFlowGph: 35.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'ENGINES SECURED - LONG RANGE TRANSPONDER ON'
    },
    pushback: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.08,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 54.0, electricalStatus: 'normal',
      engineTempC: 410, engineRpm: 11000, fuelFlowGph: 37.0, machNumber: 0.02, gLoad: 1.0,
      systemStatusText: 'PUSHBACK COMPLETED - FERRY CHECKLIST GREEN'
    },
    taxi_out: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.15,
      hydraulicPressurePsi: 3020, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.2, electricalBusCurrent: 56.0, electricalStatus: 'normal',
      engineTempC: 470, engineRpm: 11800, fuelFlowGph: 41.0, machNumber: 0.04, gLoad: 1.0,
      systemStatusText: 'TAXIING VIA BRAVO - MAXIMUM RANGE LOAD VERIFIED'
    },
    holding_short: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.05,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.2, electricalBusCurrent: 48.0, electricalStatus: 'normal',
      engineTempC: 490, engineRpm: 10200, fuelFlowGph: 31.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'HOLDING SHORT - FUEL SECTORS CHECKED'
    },
    takeoff: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.72,
      hydraulicPressurePsi: 3040, hydraulicStatus: 'normal',
      electricalBusVoltage: 27.9, electricalBusCurrent: 75.0, electricalStatus: 'normal',
      engineTempC: 610, engineRpm: 21500, fuelFlowGph: 125.0, machNumber: 0.25, gLoad: 1.30,
      systemStatusText: 'TAKEOFF IN PROGRESS - ASCENDING ENVELOPE'
    },
    departure: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.35,
      hydraulicPressurePsi: 2990, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 68.0, electricalStatus: 'normal',
      engineTempC: 630, engineRpm: 21000, fuelFlowGph: 118.0, machNumber: 0.40, gLoad: 1.35,
      systemStatusText: 'CLIMBING TRANSIT ROUTE - CONFIGURING CRUISE'
    },
    enroute: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.12,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 58.0, electricalStatus: 'normal',
      engineTempC: 590, engineRpm: 18500, fuelFlowGph: 72.0, machNumber: 0.78, gLoad: 1.0,
      systemStatusText: 'STABILIZED CRUISE - OPTIMAL FUEL FLOW ECONOMY'
    },
    approach: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.18,
      hydraulicPressurePsi: 2950, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 62.0, electricalStatus: 'normal',
      engineTempC: 540, engineRpm: 15000, fuelFlowGph: 48.0, machNumber: 0.42, gLoad: 1.10,
      systemStatusText: 'DESCENT TRANSITIONAL COOPERATIVE INTERRUPT'
    },
    final: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.15,
      hydraulicPressurePsi: 2900, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 65.0, electricalStatus: 'normal',
      engineTempC: 510, engineRpm: 13200, fuelFlowGph: 39.0, machNumber: 0.28, gLoad: 1.02,
      systemStatusText: 'FINAL CONFIGURATION ACTIVE - DELIVERY SAFE'
    },
    landing: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.95,
      hydraulicPressurePsi: 3020, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.0, electricalBusCurrent: 60.0, electricalStatus: 'normal',
      engineTempC: 480, engineRpm: 11000, fuelFlowGph: 18.0, machNumber: 0.15, gLoad: 1.25,
      systemStatusText: 'TOUCHDOWN COMPLETE - FERRY TRANSIT TERMINATED'
    },
    taxi_in: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.10,
      hydraulicPressurePsi: 3000, hydraulicStatus: 'normal',
      electricalBusVoltage: 28.1, electricalBusCurrent: 50.0, electricalStatus: 'normal',
      engineTempC: 450, engineRpm: 10500, fuelFlowGph: 12.0, machNumber: 0.02, gLoad: 1.0,
      systemStatusText: 'TAXIED CLEAR - WELCOME TO OWNER BASIN'
    },
    parking: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.03,
      hydraulicPressurePsi: 2820, hydraulicStatus: 'normal',
      electricalBusVoltage: 24.4, electricalBusCurrent: 15.0, electricalStatus: 'normal',
      engineTempC: 320, engineRpm: 7500, fuelFlowGph: 0.5, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'SHUTDOWN APPROVED - SIGNING TITLE TRANSFER'
    },
    completed: {
      vibrationLimitG: 3.0, vibrationLevelG: 0.0,
      hydraulicPressurePsi: 0, hydraulicStatus: 'warning',
      electricalBusVoltage: 0.0, electricalBusCurrent: 0.0, electricalStatus: 'warning',
      engineTempC: 65, engineRpm: 0, fuelFlowGph: 0.0, machNumber: 0.0, gLoad: 1.0,
      systemStatusText: 'AIRCRAFT DELIVERED SECURELY - LOGS ENDED'
    }
  }
};

/**
 * Builds standard pre-flight and basic stages dynamically for any scenario
 */
function buildBaseStep(
  phase: FlightPhase,
  nextPhase: FlightPhase,
  config: TestFlightScriptConfig
): ScriptStep {
  const callsign = config.callsign.toUpperCase();
  const callsignShort = callsign.length > 5 ? callsign.slice(-3) : callsign;
  const depAtis = config.dep.frequencies?.find(f => f.type === 'ATIS')?.frequencyMhz || 128.4;
  const depGnd = config.dep.frequencies?.find(f => f.type === 'GND')?.frequencyMhz || 121.9;
  const depTwr = config.dep.frequencies?.find(f => f.type === 'TWR')?.frequencyMhz || 118.6;
  const arrTwr = config.arr.frequencies?.find(f => f.type === 'TWR')?.frequencyMhz || 119.5;
  const arrGnd = config.arr.frequencies?.find(f => f.type === 'GND')?.frequencyMhz || 121.7;
  const rwyDep = config.dep.runways?.[0]?.leIdent || '27R';
  const rwyArr = config.arr.runways?.[0]?.leIdent || '28L';

  const terminologyMap = {
    atis: { term: 'ATIS', explanation: 'Automatic Terminal Information Service. Continuous weather broadcasts.', importance: 'important' as const },
    squawk: { term: 'Squawk Code', explanation: '4-digit transponder beacon tracking identifier.', importance: 'critical' as const },
    holdShort: { term: 'Hold Short', explanation: 'Mandatory command to stop before crossing runway lines.', importance: 'critical' as const },
    takeoff: { term: 'Cleared for Takeoff', explanation: 'ATC approval to execute takeoff roll and lift off.', importance: 'critical' as const },
    land: { term: 'Cleared to Land', explanation: 'ATC permission to touch down on active runway.', importance: 'critical' as const }
  };

  switch (phase) {
    case 'preflight':
      return {
        phase: 'preflight',
        atcCall: `This is ${config.dep.name} Terminal Information Information Alpha. Wind ${config.windDir} at ${config.windSpeed} knots. Visibility ten miles. Altimeter ${config.altimeter.toFixed(2)}.`,
        meaning: `Listen to ATIS frequency ${depAtis.toFixed(2)} MHz to copy weather details.`,
        action: `Tune radio to ${depAtis.toFixed(2)} MHz and request clearance stating Information Alpha.`,
        expectedReadback: `${callsignShort} has Information Alpha.`,
        expectedKeywords: ['information alpha', 'alpha', callsignShort.toLowerCase()],
        terminology: [terminologyMap.atis],
        nextPhase
      };
    case 'atis':
      return {
        phase: 'atis',
        atcCall: `${config.dep.city} Ground, Information Alpha is current. Wind ${config.windDir} at ${config.windSpeed} knots.`,
        meaning: "ATIS weather copied. Get ready to request clearance.",
        action: "Call ground control to request IFR clearance to destination.",
        expectedReadback: `Ground, ${callsign} requesting clearance with Information Alpha.`,
        expectedKeywords: ['ground', 'clearance', 'alpha'],
        terminology: [terminologyMap.atis],
        nextPhase
      };
    case 'clearance':
      return {
        phase: 'clearance',
        atcCall: `${callsign}, Ground, cleared to destination airport. Climb and maintain five thousand. Departure frequency is ${depTwr.toFixed(2)} MHz, squawk ${config.squawkCode}.`,
        meaning: `Clearance received. Set transponder squawk to ${config.squawkCode}.`,
        action: "Read back departure clearance and transponder squawk.",
        expectedReadback: `Cleared to destination, climb five thousand, squawk ${config.squawkCode}, ${callsign}.`,
        expectedKeywords: ['cleared', 'five thousand', 'squawk', config.squawkCode],
        expectedSquawk: config.squawkCode,
        terminology: [terminologyMap.squawk],
        nextPhase
      };
    case 'pushback':
      return {
        phase: 'pushback',
        atcCall: `${callsign}, Ground, pushback approved, face South.`,
        meaning: "Ground approved pushback, face South.",
        action: "Acknowledge pushback approval.",
        expectedReadback: `Pushback approved face South, ${callsign}.`,
        expectedKeywords: ['pushback', 'approved', 'south'],
        terminology: [],
        nextPhase
      };
    case 'taxi_out':
      return {
        phase: 'taxi_out',
        atcCall: `${callsign}, Ground, taxi to Runway ${rwyDep} via taxiway Bravo, hold short of Runway 22 Left.`,
        meaning: `Taxi to Runway ${rwyDep} via Bravo. Stop before crossing Runway 22L.`,
        action: "Acknowledge taxi route and hold short boundary.",
        expectedReadback: `Taxi to Runway ${rwyDep} via Bravo, hold short Runway 22 Left, ${callsign}.`,
        expectedKeywords: ['taxi', rwyDep, 'bravo', 'hold short', '22'],
        terminology: [terminologyMap.holdShort],
        nextPhase
      };
    case 'holding_short':
      return {
        phase: 'holding_short',
        atcCall: `${callsignShort}, cross Runway 22 Left, continue taxi to Runway ${rwyDep}.`,
        meaning: "Cross inactive runway and continue.",
        action: "Acknowledge crossing instruction.",
        expectedReadback: `Cross Runway 22 Left, taxi to Runway ${rwyDep}, ${callsignShort}.`,
        expectedKeywords: ['cross', '22', 'taxi', rwyDep],
        terminology: [],
        nextPhase
      };
    case 'takeoff':
      return {
        phase: 'takeoff',
        atcCall: `${callsignShort}, contact Tower on ${depTwr.toFixed(2)} MHz. Ready for departure.`,
        meaning: "Ground transfers control to Tower.",
        action: "Switch to Tower frequency and report holding short.",
        expectedReadback: `Contact Tower on ${depTwr.toFixed(2)}, ${callsignShort}.`,
        expectedKeywords: ['tower', depTwr.toFixed(2).replace('.', '')],
        terminology: [],
        nextPhase
      };
    case 'departure':
      return {
        phase: 'departure',
        atcCall: `${callsign}, Tower, Runway ${rwyDep}, cleared for takeoff.`,
        meaning: "Tower clears takeoff.",
        action: "Read back takeoff clearance verbatim.",
        expectedReadback: `Cleared for takeoff Runway ${rwyDep}, ${callsign}.`,
        expectedKeywords: ['cleared', 'takeoff', rwyDep],
        terminology: [terminologyMap.takeoff],
        nextPhase
      };
    case 'enroute':
      return {
        phase: 'enroute',
        atcCall: `${callsignShort}, radar contact. Climb and maintain five thousand feet. Turn left heading two seven zero.`,
        meaning: "Radar tracking contact. Climb and turn to heading 270.",
        action: "Read back climb and vector.",
        expectedReadback: `Climb and maintain five thousand, heading two seven zero, ${callsignShort}.`,
        expectedKeywords: ['climb', 'five thousand', 'heading', '270'],
        terminology: [],
        nextPhase
      };
    case 'approach':
      return {
        phase: 'approach',
        atcCall: `${callsignShort}, contact Center on 132.8 MHz.`,
        meaning: "Transfer to Center frequency.",
        action: "Tune Center frequency and report altitude.",
        expectedReadback: `Center on one three two point eight, ${callsignShort}.`,
        expectedKeywords: ['center', '1328', 'one three two'],
        terminology: [],
        nextPhase
      };
    case 'final':
      return {
        phase: 'final',
        atcCall: `${callsignShort}, Center, descend and maintain four thousand feet, fly heading zero niner zero to join final localizer.`,
        meaning: "Descend to 4,000 feet and fly heading 090 to join localizer.",
        action: "Read back descent and heading vector.",
        expectedReadback: `Descend and maintain four thousand, heading zero niner zero, ${callsignShort}.`,
        expectedKeywords: ['descend', 'four thousand', 'heading', '090'],
        terminology: [],
        nextPhase
      };
    case 'landing':
      return {
        phase: 'landing',
        atcCall: `${callsign}, Tower, Runway ${rwyArr}, cleared to land.`,
        meaning: "Tower clears landing.",
        action: "Read back landing clearance verbatim.",
        expectedReadback: `Cleared to land Runway ${rwyArr}, ${callsign}.`,
        expectedKeywords: ['cleared', 'land', rwyArr],
        terminology: [terminologyMap.land],
        nextPhase
      };
    case 'taxi_in':
      return {
        phase: 'taxi_in',
        atcCall: `${callsignShort}, vacate runway via taxiway Delta, contact Ground on ${arrGnd.toFixed(2)} MHz.`,
        meaning: "Vacate runway and switch to ground frequency.",
        action: "Read back vacate and ground transfer.",
        expectedReadback: `Vacate via Delta, contact Ground on ${arrGnd.toFixed(2)}, ${callsignShort}.`,
        expectedKeywords: ['delta', 'ground', arrGnd.toFixed(2).replace('.', '')],
        terminology: [],
        nextPhase
      };
    case 'parking':
      return {
        phase: 'parking',
        atcCall: `${callsign}, Ground, taxi to parking gate via Delta, Sierra. Engine shutdown approved.`,
        meaning: "Taxi to gate and shut down engines.",
        action: "Acknowledge gate taxi path.",
        expectedReadback: `Taxi to gate via Delta, Sierra, shutdown approved, ${callsign}.`,
        expectedKeywords: ['gate', 'delta', 'sierra'],
        terminology: [],
        nextPhase
      };
    case 'completed':
      return {
        phase: 'completed',
        atcCall: "Flight completed successfully! Have a good day.",
        meaning: "The flight is ended.",
        action: "Acknowledge completed run.",
        expectedReadback: "",
        expectedKeywords: [],
        terminology: [],
        nextPhase: 'completed'
      };
  }
}

/**
 * Builds customized real-world historical scripts for the 20 historical emergencies
 */
function getHistoricalScenarioScript(
  scenarioId: string,
  config: TestFlightScriptConfig
): Record<FlightPhase, ScriptStep> | null {
  const callsign = config.callsign.toUpperCase();
  const callsignShort = callsign.length > 5 ? callsign.slice(-3) : callsign;
  const depTwr = config.dep.frequencies?.find(f => f.type === 'TWR')?.frequencyMhz || 118.6;
  const rwyDep = config.dep.runways?.[0]?.leIdent || '27R';
  const rwyArr = config.arr.runways?.[0]?.leIdent || '28L';

  const phases: FlightPhase[] = [
    'preflight', 'atis', 'clearance', 'pushback', 'taxi_out',
    'holding_short', 'takeoff', 'departure', 'enroute',
    'approach', 'final', 'landing', 'taxi_in', 'parking', 'completed'
  ];

  // Define emergency-specific override blocks
  const overrides: Record<string, Partial<Record<FlightPhase, Partial<ScriptStep>>>> = {
    'miracle-hudson': {
      takeoff: {
        atcCall: `Cactus 1549, Tower, wind 300 at 8 knots, Runway 4, cleared for takeoff. Large flock of starlings reported in the area.`,
        expectedReadback: `Cleared for takeoff Runway 4, Cactus 1549.`,
        expectedKeywords: ['cleared', 'takeoff', 'runway', '4', 'cactus']
      },
      departure: {
        atcCall: `Cactus 1549, contact New York Departure. Climb and maintain three thousand feet.`,
        expectedReadback: `Contact Departure, climb three thousand, Cactus 1549.`,
        expectedKeywords: ['departure', 'climb', 'three thousand', 'cactus']
      },
      enroute: {
        atcCall: `Cactus 1549, Departure, turn left heading 360, climb to five thousand feet.`,
        expectedReadback: `Cactus 1549, we hit birds, lost thrust in both engines, turning back towards LaGuardia.`,
        expectedKeywords: ['birds', 'lost thrust', 'both engines', 'laguardia']
      },
      approach: {
        atcCall: `Cactus 1549, copy that. Do you want to try to return to LaGuardia? Runway 13 is open.`,
        expectedReadback: `Unable, we may end up in the Hudson.`,
        expectedKeywords: ['unable', 'hudson']
      },
      final: {
        atcCall: `Cactus 1549, radar service terminated, emergency services notified. Fly heading two two zero, Teterboro is also available.`,
        expectedReadback: `Unable Teterboro, going to be in the Hudson, Cactus 1549.`,
        expectedKeywords: ['unable', 'hudson', 'cactus']
      },
      landing: {
        atcCall: `Cactus 1549, water landing is imminent. Prepare ditching checklist. Brace for impact.`,
        expectedReadback: `Ditching checklist complete, brace for impact, Cactus 1549.`,
        expectedKeywords: ['brace', 'impact', 'cactus']
      },
      completed: {
        atcCall: "Miracle on the Hudson simulation complete! Excellent work piloting Cactus 1549. All 155 passengers evacuated safely."
      }
    },
    'gimli-glider': {
      enroute: {
        atcCall: `Air Canada 143, Winnipeg Center, radar contact. Confirm fuel status.`,
        expectedReadback: `Winnipeg, Air Canada 143, we have lost both engines due to fuel starvation. Requesting emergency landing vectors.`,
        expectedKeywords: ['lost both engines', 'fuel starvation', 'emergency', 'air canada']
      },
      approach: {
        atcCall: `Air Canada 143, Winnipeg Center, nearest airport is Gimli. Be advised, Gimli is an inactive military runway with racing events today.`,
        expectedReadback: `Winnipeg, lining up Gimli runway, executing unpowered glide, Air Canada 143.`,
        expectedKeywords: ['lining up', 'gimli', 'glide', 'air canada']
      },
      final: {
        atcCall: `Air Canada 143, glide path looks high. Slip maneuver is recommended to lose altitude.`,
        expectedReadback: `Slipping to lose altitude, deploying ram air turbine, Air Canada 143.`,
        expectedKeywords: ['slipping', 'ram air', 'air canada']
      },
      landing: {
        atcCall: `Air Canada 143, wind 240 at twelve knots. Cleared to glide land Gimli. Watch nose landing gear lock.`,
        expectedReadback: `Touchdown Gimli, nose gear collapsed, emergency braking, Air Canada 143.`,
        expectedKeywords: ['touchdown', 'nose gear', 'braking', 'air canada']
      },
      completed: {
        atcCall: "Gimli Glider simulation complete! Unbelievable slip landing and safe evacuation. Well done!"
      }
    },
    'volcanic-ash': {
      enroute: {
        atcCall: `Speedbird 9, Jakarta Center. Report volcanic sandblasting status.`,
        expectedReadback: `Jakarta, Speedbird 9, windshield is glowing and we smell sulfur in the cabin.`,
        expectedKeywords: ['windshield', 'glowing', 'sulfur', 'speedbird']
      },
      approach: {
        atcCall: `Speedbird 9, Jakarta, radar indicates you are descending through 25,000. Engine status?`,
        expectedReadback: `Jakarta, Speedbird 9, we have lost all four engines. Conducting volcanic restart checklists.`,
        expectedKeywords: ['lost all four', 'restart', 'speedbird']
      },
      landing: {
        atcCall: `Speedbird 9, Jakarta, engine four and three restarted. Cleared for emergency ILS approach WIII Runway 25.`,
        expectedReadback: `Cleared emergency ILS Runway 25, visual windshield degraded, Speedbird 9.`,
        expectedKeywords: ['cleared', 'ils', '25', 'speedbird']
      },
      completed: {
        atcCall: "Jakarta sandblast recovery complete! Speedbird 9 landed safely on four engines."
      }
    },
    'engine-burst': {
      enroute: {
        atcCall: `Qantas 32, Singapore Center. Telemetry shows critical engine two vibration.`,
        expectedReadback: `Singapore, Qantas 32, we have had an uncontained engine failure. Multiple hydraulic systems lost.`,
        expectedKeywords: ['uncontained', 'engine failure', 'hydraulic', 'qantas']
      },
      approach: {
        atcCall: `Qantas 32, copy. Singapore approach will guide you. Note: Fuel dumping is inoperative due to damage.`,
        expectedReadback: `Singapore, configuring overweight landing, returning to Changi, Qantas 32.`,
        expectedKeywords: ['overweight', 'returning', 'changi', 'qantas']
      },
      landing: {
        atcCall: `Qantas 32, Runway 20C cleared to land. Reverse thrust limited to engine one only.`,
        expectedReadback: `Cleared to land Runway 20C, reverse thrust limited, Qantas 32.`,
        expectedKeywords: ['cleared', 'land', '20', 'qantas']
      },
      completed: {
        atcCall: "Qantas 32 simulation complete! Overweight landing executed successfully in Singapore."
      }
    },
    'pitot-block': {
      enroute: {
        atcCall: `Air France 447, Recife Center. Severe turbulence reports. Verify airspeed.`,
        expectedReadback: `Recife, Air France 447, pitot tubes blocked by ice, autopilot disconnected. Handflying.`,
        expectedKeywords: ['pitot', 'blocked', 'autopilot', 'handflying', 'france']
      },
      approach: {
        atcCall: `Air France 447, radar displays altitude deviances. Pitch status?`,
        expectedReadback: `Air France 447, holding three degrees nose up, standard climb thrust, ignoring stall alarm.`,
        expectedKeywords: ['three degrees', 'climb thrust', 'stall', 'france']
      },
      landing: {
        atcCall: `Air France 447, cleared to descend out of icing layer. Visibility improving.`,
        expectedReadback: `Descending, pitot tubes clearing, speeds returning to normal, Air France 447.`,
        expectedKeywords: ['descending', 'pitot', 'normal', 'france']
      },
      completed: {
        atcCall: "AF447 manual stall prevention simulation complete! Visual flight variables successfully restored."
      }
    },
    'hydraulic-loss': {
      enroute: {
        atcCall: `United 232, Chicago Center. Telemetry registers engine 2 tail fan separation.`,
        expectedReadback: `Chicago, United 232, lost all hydraulic pressure. Controlling with differential thrust only.`,
        expectedKeywords: ['lost all hydraulic', 'differential thrust', 'united']
      },
      approach: {
        atcCall: `United 232, Sioux City Tower, Runway 31 is cleared for emergency landing.`,
        expectedReadback: `Unable Sioux City Runway 31, aligning with Runway 22 using throttles, United 232.`,
        expectedKeywords: ['unable', 'runway 22', 'throttles', 'united']
      },
      landing: {
        atcCall: `United 232, cleared to land Runway 22. Emergency vehicles are in position.`,
        expectedReadback: `Touchdown Runway 22, maintaining wings level with thrust, United 232.`,
        expectedKeywords: ['touchdown', 'thrust', 'united']
      },
      completed: {
        atcCall: "United 232 differential steering complete! Incredible piloting landing a DC-10 without hydraulics."
      }
    },
    'hail-flameout': {
      enroute: {
        atcCall: `TACA 110, New Orleans Center. Descend and maintain 10,000. Heavy precipitation ahead.`,
        expectedReadback: `New Orleans, TACA 110, lost both engines in the rain and hail. APU start active.`,
        expectedKeywords: ['lost both engines', 'hail', 'apu', 'taca']
      },
      approach: {
        atcCall: `TACA 110, New Orleans airport is 15 miles out. Can you glide there?`,
        expectedReadback: `TACA 110, unable New Orleans. Gliding to grass levee canal area.`,
        expectedKeywords: ['unable', 'gliding', 'levee', 'taca']
      },
      landing: {
        atcCall: `TACA 110, cleared to land on the grass levee. Keep wings level.`,
        expectedReadback: `Touchdown on the levee grass canal, TACA 110.`,
        expectedKeywords: ['touchdown', 'levee', 'taca']
      },
      completed: {
        atcCall: "TACA 110 simulation complete! Successful emergency landing on New Orleans levee."
      }
    },
    'flight-deck-mutiny': {
      enroute: {
        atcCall: `FedEx 705, Memphis Center, climb and maintain 16,000 feet.`,
        expectedReadback: `Memphis, FedEx 705, cockpit emergency threat. Requesting immediate landing Memphis.`,
        expectedKeywords: ['emergency', 'threat', 'memphis', 'fedex']
      },
      approach: {
        atcCall: `FedEx 705, radar indicates extreme roll and bank maneuvers. State control.`,
        expectedReadback: `FedEx 705, conducting defensive maneuvers. Requesting straight-in approach Runway 9.`,
        expectedKeywords: ['defensive', 'maneuvers', 'runway 9', 'fedex']
      },
      landing: {
        atcCall: `FedEx 705, cleared to land Runway 9 Memphis. Emergency forces ready.`,
        expectedReadback: `Cleared straight-in Runway 9, heavy weight landing, FedEx 705.`,
        expectedKeywords: ['cleared', 'runway 9', 'fedex']
      },
      completed: {
        atcCall: "FedEx 705 flight deck defense complete! Threat neutral and safe landing Memphis."
      }
    },
    'everglades-descent': {
      approach: {
        atcCall: `Eastern 401, Miami Center, descend and maintain two thousand. Hold West.`,
        expectedReadback: `Miami, Eastern 401, checking nose gear light bulb. Altitude hold active.`,
        expectedKeywords: ['nose gear', 'altitude hold', 'eastern']
      },
      final: {
        atcCall: `Eastern 401, radar reports altitude deviance. You are descending through 400 feet!`,
        expectedReadback: `Eastern 401, autopilot disengaged, pulling up immediately!`,
        expectedKeywords: ['autopilot', 'pulling up', 'eastern']
      },
      completed: {
        atcCall: "Eastern 401 altitude awareness complete! Autopilot disconnect recovered successfully."
      }
    },
    'hail-strike': {
      enroute: {
        atcCall: `Southern 242, Atlanta Center. Storm cells are active ahead.`,
        expectedReadback: `Atlanta, Southern 242, windshield shattered, both engines flamed out in hail.`,
        expectedKeywords: ['windshield', 'flamed out', 'hail', 'southern']
      },
      approach: {
        atcCall: `Southern 242, clear weather is south. Highway 92 is right below you.`,
        expectedReadback: `Southern 242, gliding to line up on Highway 92.`,
        expectedKeywords: ['gliding', 'highway', 'southern']
      },
      landing: {
        atcCall: `Southern 242, cleared to land Highway 92. Watch for power lines.`,
        expectedReadback: `Touchdown Highway 92, avoiding signs and power poles, Southern 242.`,
        expectedKeywords: ['touchdown', 'highway', 'southern']
      },
      completed: {
        atcCall: "Southern 242 highway landing complete! Safe gliding landing under emergency limits."
      }
    },
    'fuselage-decompression': {
      enroute: {
        atcCall: `Aloha 243, Maui Center. Maintain 24,000 feet.`,
        expectedReadback: `Maui, Aloha 243, decompression, fuselage top missing. Emergency descent!`,
        expectedKeywords: ['decompression', 'emergency descent', 'aloha']
      },
      approach: {
        atcCall: `Aloha 243, descend to 3,000 feet, heading 090. Airspeed limit 170.`,
        expectedReadback: `Heading zero niner zero, speed checked, Aloha 243.`,
        expectedKeywords: ['heading', 'speed', 'aloha']
      },
      landing: {
        atcCall: `Aloha 243, Runway 2 cleared to land. Wind 080 at 12 knots.`,
        expectedReadback: `Cleared to land Runway 2, Aloha 243.`,
        expectedKeywords: ['cleared', 'land', '2', 'aloha']
      },
      completed: {
        atcCall: "Aloha 243 decompression landing complete! Safe landing Maui on degraded frame."
      }
    },
    'rome-birds': {
      approach: {
        atcCall: `Ryanair 4102, continue approach Runway 15. Starlings reported on short final.`,
        expectedReadback: `Ciampino Tower, Ryanair 4102, bird strike, dual engine vibration spiking.`,
        expectedKeywords: ['bird strike', 'vibration', 'ryanair']
      },
      landing: {
        atcCall: `Ryanair 4102, cleared to land Runway 15. Keep nose high.`,
        expectedReadback: `Cleared to land Runway 15, Ryanair 4102.`,
        expectedKeywords: ['cleared', 'land', '15', 'ryanair']
      },
      completed: {
        atcCall: "Ryanair 4102 starlings landing complete! Successful final flare control."
      }
    },
    'nose-gear-jam': {
      approach: {
        atcCall: `JetBlue 292, nose gear is jammed ninety degrees sideways. Hold West.`,
        expectedReadback: `SoCal, JetBlue 292, entering holding pattern to burn fuel.`,
        expectedKeywords: ['holding', 'burn fuel', 'jetblue']
      },
      landing: {
        atcCall: `JetBlue 292, cleared to land Runway 25L. Keep nose wheel off as long as possible.`,
        expectedReadback: `Cleared to land Runway 25L, holding nose wheel high, JetBlue 292.`,
        expectedKeywords: ['cleared', 'land', '25', 'nose wheel', 'jetblue']
      },
      completed: {
        atcCall: "JetBlue 292 landing complete! Jammed nose gear flare executed perfectly."
      }
    },
    'holding-starvation': {
      approach: {
        atcCall: `Avianca 52, windshear alert, go-around. Enter holding pattern.`,
        expectedReadback: `NY Approach, Avianca 52, unable to hold, emergency low fuel state.`,
        expectedKeywords: ['unable to hold', 'low fuel', 'avianca']
      },
      landing: {
        atcCall: `Avianca 52, you are cleared for immediate landing Runway 22L.`,
        expectedReadback: `Cleared to land Runway 22L, Avianca 52.`,
        expectedKeywords: ['cleared', 'land', '22', 'avianca']
      },
      completed: {
        atcCall: "Avianca 52 fuel starvation complete! Emergency priority vector landing successful."
      }
    },
    'bulkhead-failure': {
      enroute: {
        atcCall: `Japan Air 123, Tokyo Center. Confirm squawk emergency.`,
        expectedReadback: `Tokyo, Japan Air 123, bulkhead ruptured, lost rudder and hydraulics. Steering with engines.`,
        expectedKeywords: ['bulkhead', 'lost rudder', 'hydraulics', 'japan air']
      },
      approach: {
        atcCall: `Japan Air 123, Tokyo. Yokota base is available. Heading zero niner zero.`,
        expectedReadback: `Tokyo, managing engines, holding heading zero niner zero, Japan Air 123.`,
        expectedKeywords: ['engines', 'heading', 'japan air']
      },
      landing: {
        atcCall: `Japan Air 123, terrain alert. Pull up, pull up!`,
        expectedReadback: `Pulling up, applying full engine thrust, Japan Air 123.`,
        expectedKeywords: ['pulling up', 'thrust', 'japan air']
      },
      completed: {
        atcCall: "JAL 123 phugoid steering complete! Outstanding engine-thrust flight handling."
      }
    },
    'microburst-shear': {
      approach: {
        atcCall: `Hefei 1903, wind 120 at 5 knots. Cleared for approach.`,
        expectedReadback: `Hefei Tower, Hefei 1903, sudden windshear headwind loss, go-around.`,
        expectedKeywords: ['windshear', 'go-around', 'hefei']
      },
      landing: {
        atcCall: `Hefei 1903, climb and maintain 3,000 feet. Runway clear.`,
        expectedReadback: `Climbing three thousand, Hefei 1903.`,
        expectedKeywords: ['climbing', 'three thousand', 'hefei']
      },
      completed: {
        atcCall: "Hefei 1903 windshear go-around recovery complete! Climb airspeed restored."
      }
    },
    'lost-clouds': {
      enroute: {
        atcCall: `Cessna 172, radar shows altitude deviances. Confirm VFR.`,
        expectedReadback: `SoCal, Cessna 172, lost in clouds, IMC conditions. Requesting spatial vectors.`,
        expectedKeywords: ['lost in clouds', 'imc', 'cessna']
      },
      approach: {
        atcCall: `Cessna 172, wings level, focus on attitude. Turn heading 180.`,
        expectedReadback: `Wings level, heading one eight zero, Cessna 172.`,
        expectedKeywords: ['wings level', 'heading', '180', 'cessna']
      },
      completed: {
        atcCall: "C172 spatial IMC cloud escape complete! Visual landmarks restored."
      }
    },
    'tenerife-fog': {
      pushback: {
        atcCall: `KLM 4805, taxi to holding position. Report when on taxiway.`,
        expectedReadback: `Taxiing in dense fog, KLM 4805.`,
        expectedKeywords: ['taxiing', 'fog', 'klm']
      },
      takeoff: {
        atcCall: `KLM 4805, hold short of runway. Pan Am is still crossing.`,
        expectedReadback: `Holding short, runway occupied, KLM 4805.`,
        expectedKeywords: ['holding short', 'occupied', 'klm']
      },
      completed: {
        atcCall: "Tenerife runway crossing low-visibility safety check complete!"
      }
    },
    'altitude-dive': {
      enroute: {
        atcCall: `Dynasty 006, radar displays extreme rate of descent.`,
        expectedReadback: `Center, Dynasty 006, engine 4 flameout, spiral dive recovery in progress.`,
        expectedKeywords: ['flameout', 'spiral', 'dive', 'dynasty']
      },
      approach: {
        atcCall: `Dynasty 006, level at ten thousand feet. Confirm controls.`,
        expectedReadback: `Controls restored, level ten thousand, Dynasty 006.`,
        expectedKeywords: ['controls', 'level', 'ten thousand', 'dynasty']
      },
      completed: {
        atcCall: "Dynasty 006 spiral dive recovery complete! Dynamic control fully restored."
      }
    },
    'apollo-glide': {
      enroute: {
        atcCall: `Edwards Center, Apollo Shuttle, entry interface active.`,
        expectedReadback: `Edwards Center, copy entry interface, Apollo.`,
        expectedKeywords: ['entry', 'interface', 'apollo']
      },
      landing: {
        atcCall: `Apollo, cleared to land Rogers Lakebed Runway 22.`,
        expectedReadback: `Rogers Lakebed Runway 22 visual, deadstick landing, Apollo.`,
        expectedKeywords: ['lakebed', 'runway 22', 'deadstick', 'apollo']
      },
      completed: {
        atcCall: "Space Shuttle entry glide deadstick landing simulation complete!"
      }
    }
  };

  // If scenarioId is not in overrides, return null (fallback to standard switches)
  if (!overrides[scenarioId]) {
    return null;
  }

  const script: Record<FlightPhase, ScriptStep> = {} as any;
  for (let i = 0; i < phases.length; i++) {
    const phase = phases[i];
    const nextPhase = phases[i + 1] || 'completed';
    const base = buildBaseStep(phase, nextPhase, config);
    const scenarioOverride = overrides[scenarioId]?.[phase];
    script[phase] = {
      ...base,
      ...scenarioOverride,
      phase
    } as ScriptStep;
  }

  return script;
}

/**
 * Builds the customized flight script for all 15 flight phases based on the scenario ID and config settings.
 */
export function getTestFlightScript(
  scenarioId: string,
  config: TestFlightScriptConfig
): Record<FlightPhase, ScriptStep> {
  const depCode = config.dep.icaoCode;
  const arrCode = config.arr.icaoCode;
  const callsign = config.callsign.toUpperCase();
  const callsignShort = callsign.length > 5 ? callsign.slice(-3) : callsign;

  const depAtis = config.dep.frequencies?.find(f => f.type === 'ATIS')?.frequencyMhz || 128.4;
  const depGnd = config.dep.frequencies?.find(f => f.type === 'GND')?.frequencyMhz || 121.9;
  const depTwr = config.dep.frequencies?.find(f => f.type === 'TWR')?.frequencyMhz || 118.6;
  const arrTwr = config.arr.frequencies?.find(f => f.type === 'TWR')?.frequencyMhz || 119.5;
  const arrGnd = config.arr.frequencies?.find(f => f.type === 'GND')?.frequencyMhz || 121.7;

  const rwyDep = config.dep.runways?.[0]?.leIdent || '27R';
  const rwyArr = config.arr.runways?.[0]?.leIdent || '28L';

  // Format wind digits phonetically
  const windDirText = config.windDir.toString().padStart(3, '0').split('').map(d => d === '9' ? 'niner' : d).join(' ');
  const windSpeedText = config.windSpeed.toString().split('').map(d => d === '9' ? 'niner' : d).join(' ');
  const altimeterText = config.altimeter.toFixed(2).replace('.', '').split('').map(d => d === '9' ? 'niner' : d).join(' ');

  // Generate squawk text
  const squawkDigits = config.squawkCode.split('').map(d => {
    if (d === '3') return 'tree';
    if (d === '5') return 'fife';
    if (d === '9') return 'niner';
    return d;
  }).join(' ');

  // Standard terms for ATC explanations
  const terminologyMap = {
    atis: { term: 'ATIS', explanation: 'Automatic Terminal Information Service. A continuous broadcast of recorded local weather and airport data.', importance: 'important' as const },
    squawk: { term: 'Squawk Code', explanation: 'A 4-digit transponder code allowing ATC radar screens to track and identify individual aircraft profiles.', importance: 'critical' as const },
    holdShort: { term: 'Hold Short', explanation: 'An instruction commanding the pilot to stop completely before crossing a runway marker. This is a mandatory safety boundary readback.', importance: 'critical' as const },
    takeoff: { term: 'Cleared for Takeoff', explanation: 'Official runway clearance to throttle up and lift off. Never speak the word "takeoff" on frequency unless reading back this exact clearance.', importance: 'critical' as const },
    land: { term: 'Cleared to Land', explanation: 'ATC clearance granting official authority to touch down on the designated active runway.', importance: 'critical' as const }
  };

  // Check for custom historical scenario scripts
  const historicalScript = getHistoricalScenarioScript(scenarioId, config);
  if (historicalScript) {
    return historicalScript;
  }

  // If scenarioId is unknown, default to 'maiden-flight'
  const activeId = MOCK_TELEMETRY_RECORDS[scenarioId] ? scenarioId : 'maiden-flight';

  // Generate script based on activeId
  if (activeId === 'chase-plane') {
    return {
      preflight: {
        phase: 'preflight',
        atcCall: `Welcome to Chase Plane Visuals. Confirm formation flight frequency is active on 123.45 MHz and tune ATIS frequency ${formatFrequency(depAtis)} MHz.`,
        meaning: "Before contacting controllers, you must copy the local weather and verify secondary radio contact with your chase plane.",
        action: "Set standby frequency to ATIS, confirm chase plane link, and report status.",
        expectedReadback: `Tuning ATIS ${formatFrequency(depAtis)}, formation frequency set, ${callsign}.`,
        expectedKeywords: ['atis', 'formation', formatFrequency(depAtis).replace('.', '')],
        terminology: [terminologyMap.atis],
        nextPhase: 'atis'
      },
      atis: {
        phase: 'atis',
        atcCall: `${config.dep.city} Ground, Information Sierra. Wind ${windDirText} at ${windSpeedText} knots, altimeter two niner niner two. Active Runway ${rwyDep}. Note: Formation flight operations in progress. Advise Ground on initial contact.`,
        meaning: "ATIS Sierra details weather conditions. It contains a notice that you are coordinating a formation flight with your escort.",
        action: "Switch frequency to Ground Control standby, request flight test formation clearance, noting Information Sierra.",
        expectedReadback: `Ground, ${config.aircraft.manufacturer} ${callsign}, requesting formation flight clearance with Sierra.`,
        expectedKeywords: ['ground', 'sierra', 'formation', 'clearance'],
        terminology: [terminologyMap.atis],
        nextPhase: 'clearance'
      },
      clearance: {
        phase: 'clearance',
        atcCall: `${callsign}, Ground, cleared for formation flight departure via flight plan. Climb and maintain five thousand feet. Departure frequency is ${formatFrequency(depTwr)} MHz, squawk ${squawkDigits}.`,
        meaning: "Ground gives routing clearance, assigns climb altitude (5,000ft), and specifies your transponder Squawk code.",
        action: "Read back the formation clearance, altitude, and transponder squawk code. Set your transponder Squawk to match.",
        expectedReadback: `Cleared for formation flight, climb five thousand, squawk ${config.squawkCode}, ${callsign}.`,
        expectedKeywords: ['cleared', 'formation', 'five thousand', 'squawk', config.squawkCode],
        expectedSquawk: config.squawkCode,
        terminology: [terminologyMap.squawk],
        nextPhase: 'pushback'
      },
      pushback: {
        phase: 'pushback',
        atcCall: `${callsign}, Ground, formation pushback approved, face South. Chase escort in sight.`,
        meaning: "Ground permits pushback for the formation. Confirm you have visual contact with your escort.",
        action: "Read back pushback clearance and visual confirmation.",
        expectedReadback: `Formation pushback approved, face South, chase in sight, ${callsign}.`,
        expectedKeywords: ['pushback', 'approved', 'south', 'chase'],
        terminology: [],
        nextPhase: 'taxi_out'
      },
      taxi_out: {
        phase: 'taxi_out',
        atcCall: `${callsign}, Ground, taxi to Runway ${rwyDep} via taxiway Bravo, hold short of Runway 22 Left. Chase escort in trail.`,
        meaning: "Taxi to your runway via Bravo, but stop before Runway 22L. Your chase escort is taxiing behind you.",
        action: "Read back the taxi route and the hold short instruction. Do not cross the hold line.",
        expectedReadback: `Taxi to Runway ${rwyDep} via Bravo, hold short Runway 22 Left, chase in trail, ${callsign}.`,
        expectedKeywords: ['taxi', rwyDep, 'bravo', 'hold short', '22', 'chase'],
        terminology: [terminologyMap.holdShort],
        nextPhase: 'holding_short'
      },
      holding_short: {
        phase: 'holding_short',
        atcCall: `${callsignShort}, cross Runway 22 Left, continue taxi to Runway ${rwyDep}. Report escort visual contact.`,
        meaning: "Cross the inactive runway and continue. Confirm you still see the escort plane.",
        action: "Acknowledge runway crossing and confirm visual contact.",
        expectedReadback: `Cross Runway 22 Left, taxi to Runway ${rwyDep}, visual with escort, ${callsignShort}.`,
        expectedKeywords: ['cross', '22', 'taxi', rwyDep, 'visual'],
        terminology: [],
        nextPhase: 'takeoff'
      },
      takeoff: {
        phase: 'takeoff',
        atcCall: `${callsignShort}, contact Tower on ${formatFrequency(depTwr)} MHz. Maintain formation spacing.`,
        meaning: "Ground hands you off to Tower. State you are holding short and ready for departure.",
        action: "Switch frequency, call Tower and confirm ready.",
        expectedReadback: `Contact Tower on ${formatFrequency(depTwr)}, ${callsignShort}.`,
        expectedKeywords: ['tower', formatFrequency(depTwr).replace('.', '')],
        terminology: [],
        nextPhase: 'departure'
      },
      departure: {
        phase: 'departure',
        atcCall: `${callsign}, Tower, wind ${windDirText} at ${windSpeedText}, Runway ${rwyDep}, cleared for takeoff. Chase escort cleared in trail.`,
        meaning: "Tower clears you for takeoff. Your chase plane is cleared to takeoff immediately after you.",
        action: "Read back takeoff clearance verbatim. The word 'takeoff' must only be spoken in this readback.",
        expectedReadback: `Cleared for takeoff Runway ${rwyDep}, ${callsign}.`,
        expectedKeywords: ['cleared', 'takeoff', rwyDep],
        terminology: [terminologyMap.takeoff],
        nextPhase: 'enroute'
      },
      enroute: {
        phase: 'enroute',
        atcCall: `${callsignShort}, radar contact. Climb and maintain five thousand feet. Turn left heading two seven zero. Chase plane in close visual escort.`,
        meaning: "Departure radar tracks you. Climb to 5,000 feet, turn left to heading 270, and monitor the chase plane on your wing.",
        action: "Read back altitude, heading, and confirm escort visual.",
        expectedReadback: `Climb five thousand, heading two seven zero, chase plane in sight, ${callsignShort}.`,
        expectedKeywords: ['climb', 'five thousand', 'heading', '270', 'chase'],
        terminology: [],
        nextPhase: 'approach'
      },
      approach: {
        phase: 'approach',
        atcCall: `${callsignShort}, contact Center on 132.8 MHz. Escort will maintain formation cruise.`,
        meaning: "Handoff to Center. Your escort plane will stay aligned in cruise formation.",
        action: "Acknowledge frequency switch and tune radio.",
        expectedReadback: `Center on one three two point eight, ${callsign}.`,
        expectedKeywords: ['center', '1328', 'one three two'],
        terminology: [],
        nextPhase: 'final'
      },
      final: {
        phase: 'final',
        atcCall: `${callsignShort}, Center, descend and maintain four thousand feet, heading zero niner zero. Chase escort breaking formation at the marker.`,
        meaning: "Descend to 4,000 feet on heading 090. The chase plane will leave the formation at the upcoming approach marker.",
        action: "Read back descent, heading, and breakaway note.",
        expectedReadback: `Descend and maintain four thousand, heading zero niner zero, chase breaking, ${callsignShort}.`,
        expectedKeywords: ['descend', 'four thousand', 'heading', '090', 'chase', 'breaking'],
        terminology: [],
        nextPhase: 'landing'
      },
      landing: {
        phase: 'landing',
        atcCall: `${callsign}, Tower, wind two four zero at eight knots, Runway ${rwyArr}, cleared to land. Chase escort performing go-around.`,
        meaning: "Tower clears you to land. The chase plane will fly over and go around to land separately.",
        action: "Read back landing clearance with runway identifier.",
        expectedReadback: `Cleared to land Runway ${rwyArr}, ${callsign}.`,
        expectedKeywords: ['cleared', 'land', rwyArr],
        terminology: [terminologyMap.land],
        nextPhase: 'taxi_in'
      },
      taxi_in: {
        phase: 'taxi_in',
        atcCall: `${callsignShort}, vacate runway via taxiway Delta, contact Ground on ${formatFrequency(arrGnd)} MHz.`,
        meaning: "Turn off active runway onto Delta, and contact Ground control.",
        action: "Read back vacate taxiway and frequency transfer.",
        expectedReadback: `Vacate via Delta, contact Ground on ${formatFrequency(arrGnd)}, ${callsignShort}.`,
        expectedKeywords: ['delta', 'ground', formatFrequency(arrGnd).replace('.', '')],
        terminology: [],
        nextPhase: 'parking'
      },
      parking: {
        phase: 'parking',
        atcCall: `${callsign}, taxi to general parking via Delta, Sierra. Engine shutdown approved. Escort has parked.`,
        meaning: "Drive along taxiways D and S to parking. Engines shutdown is cleared.",
        action: "Read back taxi to parking and report shutdown.",
        expectedReadback: `Taxi to parking via Delta, Sierra, ${callsign}.`,
        expectedKeywords: ['parking', 'delta', 'sierra'],
        terminology: [],
        nextPhase: 'completed'
      },
      completed: {
        phase: 'completed',
        atcCall: "Chase Plane Visuals complete! Formation flight visual analysis logged successfully.",
        meaning: "All phases of formation communication are complete.",
        action: "Review performance metrics and complete session.",
        expectedReadback: "",
        expectedKeywords: [],
        terminology: [],
        nextPhase: 'completed'
      }
    };
  } else if (activeId === 'envelope-flutter') {
    return {
      preflight: {
        phase: 'preflight',
        atcCall: `Welcome to Envelope Flutter testing. Verify vibration sensors are active and tune ATIS frequency ${formatFrequency(depAtis)} MHz.`,
        meaning: "Verify that structural accelerometers and vibration sensors are functioning before tuning ATIS.",
        action: "Verify sensors, tune standby to ATIS, and check weather details.",
        expectedReadback: `Tuning ATIS ${formatFrequency(depAtis)}, vibration sensors active, ${callsign}.`,
        expectedKeywords: ['atis', 'vibration', 'sensors', formatFrequency(depAtis).replace('.', '')],
        terminology: [terminologyMap.atis],
        nextPhase: 'atis'
      },
      atis: {
        phase: 'atis',
        atcCall: `${config.dep.city} Ground, Information Sierra. Wind ${windDirText} at ${windSpeedText} knots, altimeter two niner niner two. Active Runway ${rwyDep}. High-speed testing in progress in Northern corridors.`,
        meaning: "ATIS Sierra details wind and active runway. Warns of active supersonic/high-speed testing in Northern corridors.",
        action: "Switch to Ground Control, request flutter block routing, noting Information Sierra.",
        expectedReadback: `Ground, ${config.aircraft.manufacturer} ${callsign}, requesting high-speed clearance with Sierra.`,
        expectedKeywords: ['ground', 'sierra', 'high-speed', 'clearance'],
        terminology: [terminologyMap.atis],
        nextPhase: 'clearance'
      },
      clearance: {
        phase: 'clearance',
        atcCall: `${callsign}, Ground, cleared for flutter boundary test via departure route. Climb and maintain five thousand feet. Departure frequency is ${formatFrequency(depTwr)} MHz, squawk ${squawkDigits}.`,
        meaning: "Ground clears you for the test flight, climb to 5,000ft, and assigns your transponder Squawk code.",
        action: "Read back routing, climb altitude, and squawk code. Dial transponder code.",
        expectedReadback: `Cleared for flutter test, climb five thousand, squawk ${config.squawkCode}, ${callsign}.`,
        expectedKeywords: ['cleared', 'flutter', 'five thousand', 'squawk', config.squawkCode],
        expectedSquawk: config.squawkCode,
        terminology: [terminologyMap.squawk],
        nextPhase: 'pushback'
      },
      pushback: {
        phase: 'pushback',
        atcCall: `${callsign}, Ground, pushback approved, face South. Monitor vibration calibration.`,
        meaning: "Ground permits pushback. Calibrate structural accelerometers at zero velocity.",
        action: "Read back pushback clearance and confirm calibration monitoring.",
        expectedReadback: `Pushback approved, face South, monitoring calibration, ${callsign}.`,
        expectedKeywords: ['pushback', 'approved', 'south', 'calibration'],
        terminology: [],
        nextPhase: 'taxi_out'
      },
      taxi_out: {
        phase: 'taxi_out',
        atcCall: `${callsign}, Ground, taxi to Runway ${rwyDep} via taxiway Bravo, hold short of Runway 22 Left. Confirm flutter dampener is operative.`,
        meaning: "Taxi to runway via Bravo, stop before Runway 22L. Test the active aeroelastic flutter dampener system.",
        action: "Read back taxi path and hold short line. Verify flutter dampener status.",
        expectedReadback: `Taxi to Runway ${rwyDep} via Bravo, hold short Runway 22 Left, dampener operative, ${callsign}.`,
        expectedKeywords: ['taxi', rwyDep, 'bravo', 'hold short', '22', 'dampener'],
        terminology: [terminologyMap.holdShort],
        nextPhase: 'holding_short'
      },
      holding_short: {
        phase: 'holding_short',
        atcCall: `${callsignShort}, cross Runway 22 Left, continue taxi to Runway ${rwyDep}. Ready for structural stress sweep.`,
        meaning: "Cross the runway and proceed. Telemetry team is ready to record structural swept frequencies.",
        action: "Acknowledge crossing and report ready for test sweep.",
        expectedReadback: `Cross Runway 22 Left, taxi to Runway ${rwyDep}, ready for sweep, ${callsignShort}.`,
        expectedKeywords: ['cross', '22', 'taxi', rwyDep, 'sweep'],
        terminology: [],
        nextPhase: 'takeoff'
      },
      takeoff: {
        phase: 'takeoff',
        atcCall: `${callsignShort}, contact Tower on ${formatFrequency(depTwr)} MHz. Prepare for rapid acceleration climb.`,
        meaning: "Switch to Tower. Advise them of high-speed performance climb profile.",
        action: "Switch frequency to Tower, report ready.",
        expectedReadback: `Contact Tower on ${formatFrequency(depTwr)}, ${callsignShort}.`,
        expectedKeywords: ['tower', formatFrequency(depTwr).replace('.', '')],
        terminology: [],
        nextPhase: 'departure'
      },
      departure: {
        phase: 'departure',
        atcCall: `${callsign}, Tower, wind ${windDirText} at ${windSpeedText}, Runway ${rwyDep}, cleared for takeoff. Report vibration level airborne.`,
        meaning: "Tower clears you for takeoff. Prepare to track and report initial vibration levels.",
        action: "Read back takeoff clearance verbatim. Keep takeoff transmission exact.",
        expectedReadback: `Cleared for takeoff Runway ${rwyDep}, ${callsign}.`,
        expectedKeywords: ['cleared', 'takeoff', rwyDep],
        terminology: [terminologyMap.takeoff],
        nextPhase: 'enroute'
      },
      enroute: {
        phase: 'enroute',
        atcCall: `${callsignShort}, radar contact. Climb and maintain five thousand feet. Turn left heading two seven zero. Cleared for flutter run. Accelerate past Mach point eight zero. Caution for structural vibration limits.`,
        meaning: "Climb to 5,000ft on heading 270. You are cleared for the high-speed run. Push throttle to exceed Mach 0.80 and watch vibration limits.",
        action: "Read back climb, heading, acceleration speed, and vibration caution.",
        expectedReadback: `Climb five thousand, heading two seven zero, accelerating past point eight zero, ${callsignShort}.`,
        expectedKeywords: ['climb', 'five thousand', 'heading', '270', 'accelerating', 'vibration'],
        terminology: [],
        nextPhase: 'approach'
      },
      approach: {
        phase: 'approach',
        atcCall: `${callsignShort}, contact Center on 132.8 MHz. Decelerate to normal cruise, flutter run complete. Report airframe structural integrity.`,
        meaning: "Handoff to Center. Decelerate to normal speeds, check for frame structural anomalies.",
        action: "Switch frequency, confirm structural integrity and normal cruise.",
        expectedReadback: `Center on one three two point eight, airframe intact, ${callsign}.`,
        expectedKeywords: ['center', '1328', 'airframe', 'intact'],
        terminology: [],
        nextPhase: 'final'
      },
      final: {
        phase: 'final',
        atcCall: `${callsignShort}, Center, descend and maintain four thousand feet, heading zero niner zero. Flaps and gear extension limits normal.`,
        meaning: "Descend to 4,000ft on heading 090. Flaps and gear systems are normal after structural stress checks.",
        action: "Read back descent and vector instructions.",
        expectedReadback: `Descend and maintain four thousand, heading zero niner zero, ${callsignShort}.`,
        expectedKeywords: ['descend', 'four thousand', 'heading', '090'],
        terminology: [],
        nextPhase: 'landing'
      },
      landing: {
        phase: 'landing',
        atcCall: `${callsign}, Tower, wind two four zero at eight knots, Runway ${rwyArr}, cleared to land. Warning for potential control surface stiffness.`,
        meaning: "Tower clears landing. Be alert to possible stick/yoke stiffness due to flutter stress.",
        action: "Read back landing clearance and note stiffness warning.",
        expectedReadback: `Cleared to land Runway ${rwyArr}, control stiffness noted, ${callsign}.`,
        expectedKeywords: ['cleared', 'land', rwyArr, 'control'],
        terminology: [terminologyMap.land],
        nextPhase: 'taxi_in'
      },
      taxi_in: {
        phase: 'taxi_in',
        atcCall: `${callsignShort}, vacate runway via taxiway Delta, contact Ground on ${formatFrequency(arrGnd)} MHz.`,
        meaning: "Turn off onto Delta, contact Ground.",
        action: "Read back vacate path and ground frequency transfer.",
        expectedReadback: `Vacate via Delta, contact Ground on ${formatFrequency(arrGnd)}, ${callsignShort}.`,
        expectedKeywords: ['delta', 'ground', formatFrequency(arrGnd).replace('.', '')],
        terminology: [],
        nextPhase: 'parking'
      },
      parking: {
        phase: 'parking',
        atcCall: `${callsign}, taxi to maintenance hangar via Delta, Sierra. Engine shutdown approved. Ground structural teams meeting you.`,
        meaning: "Taxi to maintenance hangar for structural sweep inspect. Shutdown engine.",
        action: "Read back maintenance taxi and shutdown.",
        expectedReadback: `Taxi to maintenance hangar via Delta, Sierra, ${callsign}.`,
        expectedKeywords: ['hangar', 'delta', 'sierra'],
        terminology: [],
        nextPhase: 'completed'
      },
      completed: {
        phase: 'completed',
        atcCall: "Envelope Flutter testing complete! Structural resonance thresholds recorded.",
        meaning: "Flutter scenario complete. System records structural boundary logs.",
        action: "Complete session and export logs.",
        expectedReadback: "",
        expectedKeywords: [],
        terminology: [],
        nextPhase: 'completed'
      }
    };
  } else if (activeId === 'delivery-flyaway') {
    return {
      preflight: {
        phase: 'preflight',
        atcCall: `Welcome to Delivery Flyaway. Verify long-range fuel reserves are loaded and tune ATIS frequency ${formatFrequency(depAtis)} MHz.`,
        meaning: "Prior to flight, verify that ferry fuel loads are loaded, then tune ATIS.",
        action: "Confirm long-range fuel reserves and tune ATIS standby.",
        expectedReadback: `Tuning ATIS ${formatFrequency(depAtis)}, long-range fuel verified, ${callsign}.`,
        expectedKeywords: ['atis', 'fuel', 'verified', formatFrequency(depAtis).replace('.', '')],
        terminology: [terminologyMap.atis],
        nextPhase: 'atis'
      },
      atis: {
        phase: 'atis',
        atcCall: `${config.dep.city} Ground, Information Sierra. Wind ${windDirText} at ${windSpeedText} knots, altimeter two niner niner two. Active Runway ${rwyDep}. Long range ferry departures active.`,
        meaning: "ATIS weather updates. Active runway is ${rwyDep}. Ferry departures are prioritized.",
        action: "Switch to Ground Control, request delivery flight clearance, noting Information Sierra.",
        expectedReadback: `Ground, ${config.aircraft.manufacturer} ${callsign}, requesting delivery ferry clearance with Sierra.`,
        expectedKeywords: ['ground', 'sierra', 'delivery', 'clearance'],
        terminology: [terminologyMap.atis],
        nextPhase: 'clearance'
      },
      clearance: {
        phase: 'clearance',
        atcCall: `${callsign}, Ground, cleared to destination airport via departure route. Climb and maintain five thousand feet. Departure frequency is ${formatFrequency(depTwr)} MHz, squawk ${squawkDigits}.`,
        meaning: "Cleared to fly to your destination, climb 5000ft, and set transponder squawk.",
        action: "Read back destination clearance, altitude, and transponder squawk.",
        expectedReadback: `Cleared to destination, climb five thousand, squawk ${config.squawkCode}, ${callsign}.`,
        expectedKeywords: ['cleared', 'destination', 'five thousand', 'squawk', config.squawkCode],
        expectedSquawk: config.squawkCode,
        terminology: [terminologyMap.squawk],
        nextPhase: 'pushback'
      },
      pushback: {
        phase: 'pushback',
        atcCall: `${callsign}, Ground, pushback approved, face South. Have a safe delivery flight.`,
        meaning: "Ground permits pushback from delivery hangar. Nose pointing South.",
        action: "Acknowledge pushback and heading direction.",
        expectedReadback: `Pushback approved, face South, ${callsign}.`,
        expectedKeywords: ['pushback', 'approved', 'south'],
        terminology: [],
        nextPhase: 'taxi_out'
      },
      taxi_out: {
        phase: 'taxi_out',
        atcCall: `${callsign}, Ground, taxi to Runway ${rwyDep} via taxiway Bravo, hold short of Runway 22 Left. Verify fuel flow settings.`,
        meaning: "Taxi to runway via Bravo, stop before Runway 22L. Set engines for fuel efficiency.",
        action: "Read back taxi instructions and hold short command. Verify fuel parameters.",
        expectedReadback: `Taxi to Runway ${rwyDep} via Bravo, hold short Runway 22 Left, fuel flow verified, ${callsign}.`,
        expectedKeywords: ['taxi', rwyDep, 'bravo', 'hold short', '22', 'fuel'],
        terminology: [terminologyMap.holdShort],
        nextPhase: 'holding_short'
      },
      holding_short: {
        phase: 'holding_short',
        atcCall: `${callsignShort}, cross Runway 22 Left, continue taxi to Runway ${rwyDep}.`,
        meaning: "Cross the runway and continue to departure threshold.",
        action: "Read back the runway crossing.",
        expectedReadback: `Cross Runway 22 Left, taxi to Runway ${rwyDep}, ${callsignShort}.`,
        expectedKeywords: ['cross', '22', 'taxi', rwyDep],
        terminology: [],
        nextPhase: 'takeoff'
      },
      takeoff: {
        phase: 'takeoff',
        atcCall: `${callsignShort}, contact Tower on ${formatFrequency(depTwr)} MHz. Have a good flight.`,
        meaning: "Switch to Tower and report ready for departure.",
        action: "Acknowledge frequency change and contact Tower.",
        expectedReadback: `Contact Tower on ${formatFrequency(depTwr)}, ${callsignShort}.`,
        expectedKeywords: ['tower', formatFrequency(depTwr).replace('.', '')],
        terminology: [],
        nextPhase: 'departure'
      },
      departure: {
        phase: 'departure',
        atcCall: `${callsign}, Tower, wind ${windDirText} at ${windSpeedText}, Runway ${rwyDep}, cleared for takeoff. Enjoy the delivery flight.`,
        meaning: "Cleared for takeoff. Have a pleasant ferry voyage.",
        action: "Read back takeoff clearance verbatim with runway designator.",
        expectedReadback: `Cleared for takeoff Runway ${rwyDep}, ${callsign}.`,
        expectedKeywords: ['cleared', 'takeoff', rwyDep],
        terminology: [terminologyMap.takeoff],
        nextPhase: 'enroute'
      },
      enroute: {
        phase: 'enroute',
        atcCall: `${callsignShort}, radar contact. Climb and maintain five thousand feet. Turn left heading two seven zero. Configure cruise power for range efficiency.`,
        meaning: "Climb to 5,000ft on heading 270. Select the range power setting for delivery fuel conservation.",
        action: "Read back climb, heading, and range power configurations.",
        expectedReadback: `Climb five thousand, heading two seven zero, cruise power set, ${callsignShort}.`,
        expectedKeywords: ['climb', 'five thousand', 'heading', '270', 'cruise', 'power'],
        terminology: [],
        nextPhase: 'approach'
      },
      approach: {
        phase: 'approach',
        atcCall: `${callsignShort}, contact Center on 132.8 MHz. Descend and maintain four thousand feet. Ferry transit logging complete.`,
        meaning: "Handoff to Center. Descend to 4,000ft. Cruise data logged.",
        action: "Acknowledge Center frequency, read back descent.",
        expectedReadback: `Center on one three two point eight, descending four thousand, ${callsign}.`,
        expectedKeywords: ['center', '1328', 'descending'],
        terminology: [],
        nextPhase: 'final'
      },
      final: {
        phase: 'final',
        atcCall: `${callsignShort}, Center, descend and maintain four thousand feet, heading zero niner zero. Prepare for delivery handover.`,
        meaning: "Steer 090 and maintain 4,000ft. Prepare to sign delivery files.",
        action: "Read back descent and heading vectors.",
        expectedReadback: `Descend and maintain four thousand, heading zero niner zero, ${callsignShort}.`,
        expectedKeywords: ['descend', 'four thousand', 'heading', '090'],
        terminology: [],
        nextPhase: 'landing'
      },
      landing: {
        phase: 'landing',
        atcCall: `${callsign}, Tower, wind two four zero at eight knots, Runway ${rwyArr}, cleared to land. Welcome to the owner's airfield.`,
        meaning: "Tower clears landing. Welcome to the new home airfield.",
        action: "Read back landing clearance verbatim.",
        expectedReadback: `Cleared to land Runway ${rwyArr}, ${callsign}.`,
        expectedKeywords: ['cleared', 'land', rwyArr],
        terminology: [terminologyMap.land],
        nextPhase: 'taxi_in'
      },
      taxi_in: {
        phase: 'taxi_in',
        atcCall: `${callsignShort}, vacate runway via taxiway Delta, contact Ground on ${formatFrequency(arrGnd)} MHz.`,
        meaning: "Vacate via Delta, switch to Ground.",
        action: "Read back taxi path and ground frequency.",
        expectedReadback: `Vacate via Delta, contact Ground on ${formatFrequency(arrGnd)}, ${callsignShort}.`,
        expectedKeywords: ['delta', 'ground', formatFrequency(arrGnd).replace('.', '')],
        terminology: [],
        nextPhase: 'parking'
      },
      parking: {
        phase: 'parking',
        atcCall: `${callsign}, taxi to delivery ramp via Delta, Sierra. Shutdown approved. Congratulations on the safe delivery.`,
        meaning: "Taxi to delivery ramp, shut down engine. Transfer documents are ready.",
        action: "Read back delivery taxi and shutdown confirmation.",
        expectedReadback: `Taxi to delivery ramp via Delta, Sierra, shutdown approved, ${callsign}.`,
        expectedKeywords: ['ramp', 'delta', 'sierra', 'shutdown'],
        terminology: [],
        nextPhase: 'completed'
      },
      completed: {
        phase: 'completed',
        atcCall: "Delivery Flyaway complete! Ownership transfer documentation updated.",
        meaning: "Delivery complete. Flight data finalized.",
        action: "Finalize flight session.",
        expectedReadback: "",
        expectedKeywords: [],
        terminology: [],
        nextPhase: 'completed'
      }
    };
  } else {
    // default/maiden-flight
    return {
      preflight: {
        phase: 'preflight',
        atcCall: `Welcome to the Maiden Flight of prototype ${config.aircraft.name} (${callsign}). Confirm telemetry link is online and tune ATIS frequency ${formatFrequency(depAtis)} MHz.`,
        meaning: "Before moving the prototype, establish the telemetry connection to the ground station, then listen to the automated weather loop.",
        action: "Tune standby to ATIS, check telemetry link, and report status.",
        expectedReadback: `Tuning ATIS ${formatFrequency(depAtis)}, telemetry online, ${callsign}.`,
        expectedKeywords: ['atis', 'telemetry', formatFrequency(depAtis).replace('.', '')],
        terminology: [terminologyMap.atis],
        nextPhase: 'atis'
      },
      atis: {
        phase: 'atis',
        atcCall: `${config.dep.city} Ground, Information Sierra. Wind ${windDirText} at ${windSpeedText} knots, altimeter two niner niner two. Note: Experimental flight test operations in progress. Active Runway ${rwyDep}.`,
        meaning: "ATIS Sierra details wind and active runway. Advises that prototype flight testing is active.",
        action: "Switch to Ground Control standby, request flight test clearance, noting Information Sierra.",
        expectedReadback: `Ground, prototype ${config.aircraft.manufacturer} ${callsign}, requesting flight test clearance with Sierra.`,
        expectedKeywords: ['ground', 'sierra', 'prototype', 'clearance'],
        terminology: [terminologyMap.atis],
        nextPhase: 'clearance'
      },
      clearance: {
        phase: 'clearance',
        atcCall: `${callsign}, Ground, cleared to flight test block Alpha as filed. Climb and maintain five thousand feet. Departure frequency is ${formatFrequency(depTwr)} MHz, squawk ${squawkDigits}.`,
        meaning: "Ground gives routing clearance to test block Alpha, climb altitude (5,000ft), and transponder Squawk code.",
        action: "Read back routing, climb altitude, and squawk. Dial the assigned squawk code.",
        expectedReadback: `Cleared to flight test block Alpha, climb five thousand, squawk ${config.squawkCode}, ${callsign}.`,
        expectedKeywords: ['cleared', 'alpha', 'five thousand', 'squawk', config.squawkCode],
        expectedSquawk: config.squawkCode,
        terminology: [terminologyMap.squawk],
        nextPhase: 'pushback'
      },
      pushback: {
        phase: 'pushback',
        atcCall: `${callsign}, Ground, pushback approved from experimental hangar, face South. Report telemetry link status.`,
        meaning: "Ground permits pushback from flight test hangar. Nose pointing South. Confirm telemetry connection.",
        action: "Read back pushback direction and report telemetry status.",
        expectedReadback: `Pushback approved face South, telemetry link steady, ${callsign}.`,
        expectedKeywords: ['pushback', 'approved', 'south', 'telemetry'],
        terminology: [],
        nextPhase: 'taxi_out'
      },
      taxi_out: {
        phase: 'taxi_out',
        atcCall: `${callsign}, Ground, taxi to Runway ${rwyDep} via taxiway Bravo, hold short of Runway 22 Left. Confirm hydraulic pressures are stabilized.`,
        meaning: "Taxi via Bravo to the runway. Hold short of runway 22L. Verify your hydraulic pressures.",
        action: "Read back taxi instructions and the hold short boundary. Confirm hydraulic systems are green.",
        expectedReadback: `Taxi to Runway ${rwyDep} via Bravo, hold short Runway 22 Left, hydraulics green, ${callsign}.`,
        expectedKeywords: ['taxi', rwyDep, 'bravo', 'hold short', '22', 'hydraulics'],
        terminology: [terminologyMap.holdShort],
        nextPhase: 'holding_short'
      },
      holding_short: {
        phase: 'holding_short',
        atcCall: `${callsignShort}, cross Runway 22 Left, continue taxi to Runway ${rwyDep}. Telemetry indicates minor vibration, verify structural dampener.`,
        meaning: "Cross the runway. Telemetry notes minor vibration levels; ensure the structural dampener is active.",
        action: "Acknowledge runway crossing and confirm dampener status.",
        expectedReadback: `Cross Runway 22 Left, taxi to Runway ${rwyDep}, dampener active, ${callsignShort}.`,
        expectedKeywords: ['cross', '22', 'taxi', rwyDep, 'dampener'],
        terminology: [],
        nextPhase: 'takeoff'
      },
      takeoff: {
        phase: 'takeoff',
        atcCall: `${callsignShort}, contact Tower on ${formatFrequency(depTwr)} MHz. Good luck on the maiden flight.`,
        meaning: "Ground hands you off to Tower. Tune radio and report ready.",
        action: "Switch frequency, contact Tower, and report ready.",
        expectedReadback: `Contact Tower on ${formatFrequency(depTwr)}, ${callsignShort}.`,
        expectedKeywords: ['tower', formatFrequency(depTwr).replace('.', '')],
        terminology: [],
        nextPhase: 'departure'
      },
      departure: {
        phase: 'departure',
        atcCall: `${callsign}, Tower, wind ${windDirText} at ${windSpeedText}, Runway ${rwyDep}, cleared for takeoff. Structural telemetry is logging.`,
        meaning: "Tower clears you for takeoff on Runway ${rwyDep}. Real-time structure stress logs are active.",
        action: "Read back takeoff clearance verbatim with runway designator.",
        expectedReadback: `Cleared for takeoff Runway ${rwyDep}, ${callsign}.`,
        expectedKeywords: ['cleared', 'takeoff', rwyDep],
        terminology: [terminologyMap.takeoff],
        nextPhase: 'enroute'
      },
      enroute: {
        phase: 'enroute',
        atcCall: `${callsignShort}, radar contact. Climb and maintain five thousand feet. Turn left heading two seven zero. Confirm vibration levels are within limits.`,
        meaning: "Radar contact active. Climb to 5,000ft, heading 270, and confirm vibration levels.",
        action: "Read back altitude and heading vectors, verify vibration parameters.",
        expectedReadback: `Climb and maintain five thousand, heading two seven zero, vibration normal, ${callsignShort}.`,
        expectedKeywords: ['climb', 'five thousand', 'heading', '270', 'vibration'],
        terminology: [],
        nextPhase: 'approach'
      },
      approach: {
        phase: 'approach',
        atcCall: `${callsignShort}, contact Center on 132.8 MHz. Flight test coordinator is online.`,
        meaning: "Departure transfers you to Center. The test coordinator will monitor cruise parameters.",
        action: "Acknowledge Center frequency transfer.",
        expectedReadback: `Center on one three two point eight, ${callsign}.`,
        expectedKeywords: ['center', '1328', 'one three two'],
        terminology: [],
        nextPhase: 'final'
      },
      final: {
        phase: 'final',
        atcCall: `${callsignShort}, Center, descend and maintain four thousand feet, fly heading zero niner zero to join final localizer. Telemetry link is strong.`,
        meaning: "Descend to 4,000ft and fly heading 090 to align with the ILS localizer.",
        action: "Read back altitude descent and heading vector.",
        expectedReadback: `Descend and maintain four thousand, heading zero niner zero, ${callsignShort}.`,
        expectedKeywords: ['descend', 'four thousand', 'heading', '090'],
        terminology: [],
        nextPhase: 'landing'
      },
      landing: {
        phase: 'landing',
        atcCall: `${callsign}, Tower, wind two four zero at eight knots, Runway ${rwyArr}, cleared to land. Ground inspection team is standing by.`,
        meaning: "Tower clears landing. Ground crews are watching visual touchdown dynamics.",
        action: "Read back landing clearance verbatim.",
        expectedReadback: `Cleared to land Runway ${rwyArr}, ${callsign}.`,
        expectedKeywords: ['cleared', 'land', rwyArr],
        terminology: [terminologyMap.land],
        nextPhase: 'taxi_in'
      },
      taxi_in: {
        phase: 'taxi_in',
        atcCall: `${callsignShort}, vacate runway via taxiway Delta, contact Ground on ${formatFrequency(arrGnd)} MHz. Escort vehicle will meet you on Delta.`,
        meaning: "Turn off runway onto Delta, switch to Ground. Follow the ground inspection truck.",
        action: "Read back taxi vacate and Ground frequency transfer.",
        expectedReadback: `Vacate via Delta, contact Ground on ${formatFrequency(arrGnd)}, ${callsignShort}.`,
        expectedKeywords: ['delta', 'ground', formatFrequency(arrGnd).replace('.', '')],
        terminology: [],
        nextPhase: 'parking'
      },
      parking: {
        phase: 'parking',
        atcCall: `${callsign}, Ground, taxi to experimental hangar via Delta, Sierra. Engine shutdown and immediate structural inspection approved.`,
        meaning: "Taxi to the flight test hangar, shut down. Inspection crews will examine the frame immediately.",
        action: "Read back taxi path and shutdown approval.",
        expectedReadback: `Taxi to experimental hangar via Delta, Sierra, ${callsign}.`,
        expectedKeywords: ['hangar', 'delta', 'sierra'],
        terminology: [],
        nextPhase: 'completed'
      },
      completed: {
        phase: 'completed',
        atcCall: "Maiden Flight test complete! All telemetry logs saved to the testbed registry. Excellent pilot performance.",
        meaning: "Maiden test completed. Logs successfully submitted.",
        action: "Finish flight session.",
        expectedReadback: "",
        expectedKeywords: [],
        terminology: [],
        nextPhase: 'completed'
      }
    };
  }
}

/**
 * Helper function to format frequencies for readback string matching
 */
function formatFrequency(freq: number): string {
  return freq.toFixed(2);
}
