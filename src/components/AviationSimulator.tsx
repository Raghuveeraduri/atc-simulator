'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Radio, Play, Square, Mic, MicOff, Send, HelpCircle, 
  MapPin, Wind, Compass, ShieldAlert, Award, ChevronRight, 
  Volume2, VolumeX, RefreshCw, AlertCircle, CheckCircle2, ChevronDown, Check, Star, BookOpen, Volume1, Laptop, Eye
} from 'lucide-react';
import { AIRPORTS } from '@/data/airports';
import { AIRCRAFT_TYPES } from '@/data/aircraft';
import { formatFrequency, getPhaseLabel, getPhaseIcon } from '@/lib/utils';
import type { 
  FlightSession, ConversationMessage, FlightPhase, FlightRules, 
  Difficulty, LearningMode, Airport, AircraftType, TerminologyItem,
  UserProfile
} from '@/types';
import InteractiveRadarMap, { SEED_AIRPORTS } from './InteractiveRadarMap';
import { TEST_SCENARIOS, MOCK_TELEMETRY_RECORDS, getTestFlightScript } from '@/data/testFlightScenarios';
import { LESSONS } from '@/data/lessons';
import { checkLocalAIHealth, evaluateReadbackWithLocalAI, RECOMMENDED_MODELS, type FTDConfig } from '@/lib/localAiConnector';
import SpaceBackground from './SpaceBackground';

// Phraseology script generator for local simulation flow
interface ScriptStep {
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

// Generates dynamic script with METAR weather integrated
function getFlightScript(config: {
  dep: Airport;
  arr: Airport;
  aircraft: AircraftType;
  callsign: string;
  rules: FlightRules;
  windDir: number;
  windSpeed: number;
  altimeter: number;
  squawkCode: string;
}): Record<FlightPhase, ScriptStep> {
  const depCode = config.dep.icaoCode;
  const arrCode = config.arr.icaoCode;
  const callsign = config.callsign;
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

  // Look up or dynamically generate taxi nodes
  const taxiRoutesDict: Record<string, any[]> = {
    KLAX: [
      { name: 'Gate B12' },
      { name: 'Ramp Exit' },
      { name: 'Taxiway Bravo' },
      { name: 'Hold Short 22L' },
      { name: 'Runway 24R Entry' }
    ],
    KSFO: [
      { name: 'Gate 84' },
      { name: 'Ramp Inner' },
      { name: 'Taxiway Alpha' },
      { name: 'Hold Short 01L' },
      { name: 'Runway 28R Entry' }
    ],
    KJFK: [
      { name: 'Gate T4' },
      { name: 'Ramp Exit' },
      { name: 'Taxiway Alpha' },
      { name: 'Hold Short 13R' },
      { name: 'Runway 13R Entry' }
    ],
    KORD: [
      { name: 'Gate T5' },
      { name: 'Ramp Area' },
      { name: 'Taxiway M' },
      { name: 'Hold Short 09R' },
      { name: 'Runway 10L Entry' }
    ],
    SCEL: [
      { name: 'Gate 15' },
      { name: 'Ramp Exit' },
      { name: 'Taxiway Alpha' },
      { name: 'Hold Short 17R' },
      { name: 'Runway 17R Entry' }
    ]
  };

  const taxiNodes = taxiRoutesDict[depCode] || [
    { name: 'Gate T1' },
    { name: 'Ramp Area' },
    { name: 'Taxiway Alpha' },
    { name: `Hold Short Runway ${rwyDep}` },
    { name: `Runway ${rwyDep} Entry` }
  ];

  const gateName = taxiNodes[0].name;
  const taxiwayName = taxiNodes[2].name;
  const holdShortName = taxiNodes[3].name;
  const crossName = holdShortName.replace('Hold Short ', '').replace('of ', '');
  const crossNameClean = crossName.replace(/[^0-9LRC]/g, '');

  return {
    preflight: {
      phase: 'preflight',
      atcCall: `Welcome aboard your flight from ${config.dep.name} (${depCode}) to ${config.arr.name} (${arrCode}). Tune your radio to ATIS frequency ${formatFrequency(depAtis)} MHz to copy current airport conditions.`,
      meaning: "Before contacting controllers, pilots must listen to a recorded weather loop (ATIS) to know active runways and settings.",
      action: "Tune your radio standby frequency to ATIS and listen to Information Sierra.",
      expectedReadback: `Tuning ATIS ${formatFrequency(depAtis)}, ${callsign}.`,
      expectedKeywords: ['atis', formatFrequency(depAtis).replace('.', '')],
      terminology: [
        { term: "ATIS", explanation: "Automatic Terminal Information Service. A looping recorded broadcast of current weather and airport notifications.", importance: "important" }
      ],
      nextPhase: 'atis'
    },
    atis: {
      phase: 'atis',
      atcCall: `${config.dep.city} Airport, Information Sierra, weather clear, wind ${windDirText} at ${windSpeedText} knots, altimeter two niner niner two. Landing and departing Runway ${rwyDep}. Advise Ground on initial contact you have Information Sierra.`,
      meaning: `The automated weather loop reports: Wind is from ${config.windDir}° at ${config.windSpeed} knots. Altimeter pressure is ${config.altimeter} inHg. Active Runway is ${rwyDep}.`,
      action: "Switch frequency to Ground Control, set your standby to Ground and request IFR/VFR clearance. Stating you have ATIS Sierra.",
      expectedReadback: `Ground, ${config.aircraft.manufacturer} ${callsign}, ${gateName.toLowerCase()}, request clearance with Information Sierra.`,
      expectedKeywords: ['ground', 'sierra', 'clearance'],
      terminology: [
        { term: "Information Sierra", explanation: "The identification letter of the current ATIS weather report. Updates alphabetically.", importance: "informational" }
      ],
      nextPhase: 'clearance'
    },
    clearance: {
      phase: 'clearance',
      atcCall: `${callsign}, Ground, cleared to ${config.arr.city} airport as filed. Climb and maintain five thousand feet. Departure frequency is ${formatFrequency(depTwr)} MHz, squawk ${squawkDigits}.`,
      meaning: `Ground gives you your routing clearance, climb altitude (5,000ft), and assigns your transponder Squawk code: ${config.squawkCode}.`,
      action: `Read back the routing, climb altitude, and squawk code. Then set your transponder Squawk dial to ${config.squawkCode} to proceed.`,
      expectedReadback: `Cleared to ${config.arr.city} as filed, climb five thousand, squawk ${config.squawkCode}, ${callsign}.`,
      expectedKeywords: ['cleared', 'five thousand', 'squawk', config.squawkCode],
      expectedSquawk: config.squawkCode,
      terminology: [
        { term: "Squawk Code", explanation: "A 4-digit transponder code that allows ATC radars to identify your aircraft profile and altitude.", importance: "critical" }
      ],
      nextPhase: 'pushback'
    },
    pushback: {
      phase: 'pushback',
      atcCall: `${callsign}, Ground, pushback confirmed, facing North East. Contact Ground when ready.`,
      meaning: "Ground Control confirms your pushback facing North East, and directs you to notify them when you are ready to begin pushback.",
      action: "Acknowledge the confirmation and report that you are ready for pushback.",
      expectedReadback: `Ground, ${callsign}, ready for pushback.`,
      expectedKeywords: ['ground', 'ready', 'pushback'],
      terminology: [
        { term: "Pushback", explanation: "Moving the aircraft backward away from a gate or parking position using a tug vehicle.", importance: "important" }
      ],
      nextPhase: 'taxi_out'
    },
    taxi_out: {
      phase: 'taxi_out',
      atcCall: `${callsign}, Ground, starting push and engine start approved. Taxi to Runway ${rwyDep} via ${taxiwayName.toLowerCase()}, ${holdShortName.toLowerCase()}.`,
      meaning: `Ground approves starting your pushback and engine starts, then instructs you to taxi to Runway ${rwyDep} via ${taxiwayName} holding short of ${crossName}.`,
      action: "Read back starting push and engine start instructions, taxi route, and hold short restriction.",
      expectedReadback: `Starting push and engines, taxi to Runway ${rwyDep} via ${taxiwayName.replace('Taxiway ', '')}, ${holdShortName}, ${callsign}.`,
      expectedKeywords: ['push', 'engines', 'taxi', rwyDep, taxiwayName.replace('Taxiway ', '').toLowerCase(), 'hold short'],
      terminology: [
        { term: "Hold Short", explanation: "An instruction telling the pilot to stop completely before reaching a runway line. Do not cross without explicit permission.", importance: "critical" }
      ],
      nextPhase: 'holding_short'
    },
    holding_short: {
      phase: 'holding_short',
      atcCall: `${callsignShort}, cross ${crossName}, continue taxi to Runway ${rwyDep}.`,
      meaning: "You now have permission to drive across the runway you were holding short of, and continue your path to the departure runway.",
      action: "Acknowledge the runway crossing and read it back.",
      expectedReadback: `Cross ${crossName}, taxi to Runway ${rwyDep}, ${callsignShort}.`,
      expectedKeywords: ['cross', crossNameClean.toLowerCase(), 'taxi', rwyDep],
      terminology: [],
      nextPhase: 'takeoff'
    },
    takeoff: {
      phase: 'takeoff',
      atcCall: `${callsignShort}, contact Tower on ${formatFrequency(depTwr)} MHz. Good day.`,
      meaning: "Ground Control is handing you off to the Tower Controller who manages active runway takeoffs/landings.",
      action: "Acknowledge the frequency switch, tune radio to Tower, and report ready for departure.",
      expectedReadback: `Contact Tower on ${formatFrequency(depTwr)}, ${callsignShort}.`,
      expectedKeywords: ['tower', formatFrequency(depTwr).replace('.', '')],
      terminology: [],
      nextPhase: 'departure'
    },
    departure: {
      phase: 'departure',
      atcCall: `${callsign}, Tower, wind ${windDirText} at ${windSpeedText}, Runway ${rwyDep}, cleared for takeoff.`,
      meaning: "The Tower Controller gives you official clearance to align with the runway, throttle up, and take off.",
      action: "Read back the runway takeoff clearance verbatim. The word 'takeoff' must only be spoken in this exact readback.",
      expectedReadback: `Cleared for takeoff Runway ${rwyDep}, ${callsign}.`,
      expectedKeywords: ['cleared', 'takeoff', rwyDep],
      terminology: [
        { term: "Cleared for Takeoff", explanation: "Official permission to execute takeoff roll. Do NOT say 'takeoff' unless reading back this exact clearance.", importance: "critical" }
      ],
      nextPhase: 'enroute'
    },
    enroute: {
      phase: 'enroute',
      atcCall: `${callsignShort}, radar contact. Climb and maintain five thousand feet. Turn left heading two seven zero.`,
      meaning: "Departure radar sees you. Climb to 5,000 feet and fly a magnetic compass heading of 270 degrees.",
      action: "Read back the altitude and heading instruction.",
      expectedReadback: `Climb and maintain five thousand, turn left heading two seven zero, ${callsignShort}.`,
      expectedKeywords: ['climb', '5000', 'five thousand', 'heading', '270', 'two seven zero'],
      terminology: [],
      nextPhase: 'approach'
    },
    approach: {
      phase: 'approach',
      atcCall: `${callsignShort}, contact Center on 132.8 MHz. Have a safe flight.`,
      meaning: "Departure is handing you over to the Area Control Center (ARTCC) for enroute cruise tracking.",
      action: "Acknowledge the switch to Center frequency.",
      expectedReadback: `Center on one three two point eight, ${callsign}.`,
      expectedKeywords: ['center', '1328', 'one three two'],
      terminology: [],
      nextPhase: 'final'
    },
    final: {
      phase: 'final',
      atcCall: `${callsignShort}, Center, descend and maintain four thousand feet, fly heading zero niner zero to join the final localizer.`,
      meaning: "Prepare for arrival. Descend to 4,000 feet and steer heading 090 degrees to align with the ILS landing signal.",
      action: "Read back the descent altitude and vector heading.",
      expectedReadback: `Descend and maintain four thousand, heading zero niner zero, ${callsignShort}.`,
      expectedKeywords: ['descend', '4000', 'four thousand', 'heading', '090', 'zero niner zero'],
      terminology: [],
      nextPhase: 'landing'
    },
    landing: {
      phase: 'landing',
      atcCall: `${callsign}, Tower, wind two four zero at eight knots, Runway ${rwyArr}, cleared to land.`,
      meaning: "The arrival tower grants you final permission to land on Runway 28L.",
      action: "Read back the landing clearance along with the runway identifier.",
      expectedReadback: `Cleared to land Runway ${rwyArr}, ${callsign}.`,
      expectedKeywords: ['cleared', 'land', rwyArr],
      terminology: [
        { term: "Cleared to Land", explanation: "Permission to touch down on the assigned runway.", importance: "critical" }
      ],
      nextPhase: 'taxi_in'
    },
    taxi_in: {
      phase: 'taxi_in',
      atcCall: `${callsignShort}, vacate runway via taxiway Delta, contact Ground on ${formatFrequency(arrGnd)} MHz.`,
      meaning: "Turn off the runway onto taxiway D (Delta) and switch to Ground Control for parking taxi.",
      action: "Read back the runway exit taxiway and ground frequency transfer.",
      expectedReadback: `Vacate via Delta, contact Ground on ${formatFrequency(arrGnd)}, ${callsignShort}.`,
      expectedKeywords: ['delta', 'ground', formatFrequency(arrGnd).replace('.', '')],
      terminology: [],
      nextPhase: 'parking'
    },
    parking: {
      phase: 'parking',
      atcCall: `${callsign}, taxi to general parking via Delta, Sierra. Engine shutdown approved. Welcome to your destination!`,
      meaning: "Drive along taxiways D and S to the parking ramp. You can shut down your engines. Congratulations!",
      action: "Read back taxi to parking and bid goodbye.",
      expectedReadback: `Taxi to parking via Delta, Sierra, ${callsign}. Good day.`,
      expectedKeywords: ['parking', 'delta', 'sierra'],
      terminology: [],
      nextPhase: 'completed'
    },
    completed: {
      phase: 'completed',
      atcCall: "Flight session complete! Excellent work on the radio. You are ready to log this flight.",
      meaning: "All phases of communication are complete.",
      action: "Review your performance metrics and complete the session to log your XP.",
      expectedReadback: "",
      expectedKeywords: [],
      terminology: [],
      nextPhase: 'completed'
    }
  };
}

interface AutocompleteProps {
  label: string;
  selectedAirport: Airport;
  onSelect: (ap: Airport) => void;
  allAirports: Airport[];
}

function AirportAutocomplete({ label, selectedAirport, onSelect, allAirports }: AutocompleteProps) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync state initially
  useEffect(() => {
    setQuery(`${selectedAirport.icaoCode} - ${selectedAirport.city}`);
  }, [selectedAirport]);

  // Filter airports list based on query
  const filtered = query.trim() === ''
    ? allAirports.slice(0, 15) // show seeds initially
    : allAirports.filter(ap => 
        ap.icaoCode.toLowerCase().includes(query.toLowerCase()) || 
        (ap.name && ap.name.toLowerCase().includes(query.toLowerCase())) ||
        (ap.city && ap.city.toLowerCase().includes(query.toLowerCase())) ||
        (ap.country && ap.country.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, 8); // show max 8 matches

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setFocused(false);
        setQuery(`${selectedAirport.icaoCode} - ${selectedAirport.city}`);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectedAirport]);

  return (
    <div className="space-y-2 relative font-sans" ref={dropdownRef}>
      <label className="text-xs uppercase font-semibold text-text-secondary tracking-wider">{label}</label>
      <input 
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => {
          setFocused(true);
          setQuery(''); // clear on focus to make typing easy
        }}
        className="w-full bg-bg-secondary border border-white/10 rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-blue-500 font-sans"
        placeholder="Search airport (e.g. JFK or London)..."
      />
      {focused && filtered.length > 0 && (
        <div className="absolute z-[100] w-full bg-bg-secondary border border-white/15 rounded-lg shadow-xl mt-1 max-h-56 overflow-y-auto divide-y divide-white/5">
          {filtered.map(ap => (
            <button
              key={ap.icaoCode}
              type="button"
              onMouseDown={() => {
                onSelect(ap);
                setFocused(false);
              }}
              className="w-full text-left px-3 py-2 hover:bg-blue-600/10 text-xs flex justify-between items-center transition-all"
            >
              <div className="truncate">
                <span className="font-bold text-blue-400 font-mono mr-2">{ap.icaoCode}</span>
                <span className="text-text-primary font-medium">{ap.city}</span>
                <span className="text-[10px] text-text-muted block truncate">{ap.name}</span>
              </div>
              <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 bg-bg-tertiary rounded text-text-secondary border border-white/5">{ap.country}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface AircraftAutocompleteProps {
  label: string;
  selectedAircraft: AircraftType;
  onSelect: (ac: AircraftType) => void;
  allAircraft: AircraftType[];
}

function AircraftAutocomplete({ label, selectedAircraft, onSelect, allAircraft }: AircraftAutocompleteProps) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync state initially
  useEffect(() => {
    setQuery(`${selectedAircraft.icaoCode} - ${selectedAircraft.name}`);
  }, [selectedAircraft]);

  // Filter aircraft list based on query
  const filtered = query.trim() === ''
    ? allAircraft.slice(0, 15) // show seeds initially
    : allAircraft.filter(ac => 
        ac.icaoCode.toLowerCase().includes(query.toLowerCase()) || 
        ac.name.toLowerCase().includes(query.toLowerCase()) ||
        ac.manufacturer.toLowerCase().includes(query.toLowerCase()) ||
        (ac.category && ac.category.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, 10); // show max 10 matches

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setFocused(false);
        setQuery(`${selectedAircraft.icaoCode} - ${selectedAircraft.name}`);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectedAircraft]);

  return (
    <div className="space-y-2 relative font-sans" ref={dropdownRef}>
      <label className="text-[10px] uppercase font-bold tracking-[1.5px] text-[#8a8a8f] block">{label}</label>
      <input 
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => {
          setFocused(true);
          setQuery(''); // clear on focus to make typing easy
        }}
        className="w-full bg-black border border-[#2a2a2f] px-3 py-2 text-white text-sm focus:outline-none focus:border-white font-sans rounded-none"
        placeholder="Search vehicle (e.g. C172, Starship)..."
      />
      {focused && filtered.length > 0 && (
        <div className="absolute z-[100] w-full bg-black border border-[#2a2a2f] shadow-xl mt-1 max-h-56 overflow-y-auto divide-y divide-[#2a2a2f]">
          {filtered.map(ac => (
            <button
              key={ac.icaoCode}
              type="button"
              onMouseDown={() => {
                onSelect(ac);
                setFocused(false);
              }}
              className="w-full text-left px-3 py-2 hover:bg-white/10 text-xs flex justify-between items-center transition-all"
            >
              <div className="truncate">
                <span className="font-bold text-[#06b6d4] font-mono mr-2">{ac.icaoCode}</span>
                <span className="text-white font-medium">{ac.name}</span>
                <span className="text-[10px] text-[#8a8a8f] block truncate">{ac.manufacturer}</span>
              </div>
              <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 bg-black/40 rounded text-[#8a8a8f] border border-[#2a2a2f]">{ac.category}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface AviationSimulatorProps {
  onSessionComplete: (xp: number, accuracy: number) => void;
  onBackToDashboard: () => void;
  onSimulationStateChange?: (active: boolean) => void;
  onUpdateProfile?: (updated: Partial<UserProfile>) => void;
}

const calculateDistanceNm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 3440.065; // Earth radius in Nautical Miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
};

const MIN_COM_FREQUENCY = 118.00;
const MAX_COM_FREQUENCY = 136.975;
const COM_FREQUENCY_TOLERANCE = 0.0125;

const normalizeComFrequency = (frequency: number): number => {
  const clamped = Math.min(MAX_COM_FREQUENCY, Math.max(MIN_COM_FREQUENCY, frequency));
  return Math.round(clamped * 1000) / 1000;
};

const parseComFrequency = (value: string): number | null => {
  const parsed = Number(value.trim());
  if (!Number.isFinite(parsed)) {
    return null;
  }
  return normalizeComFrequency(parsed);
};

const getAirportFrequency = (airport: Airport, type: string, fallback: number): number => {
  return airport.frequencies?.find((frequency) => frequency.type === type)?.frequencyMhz || fallback;
};

const extractMentionedFrequency = (text: string): number | null => {
  const match = text.match(/\b(1[12]\d|13[0-6])(?:\.(\d{1,3}))?\s*MHz\b/i);
  if (!match) {
    return null;
  }

  return normalizeComFrequency(Number(`${match[1]}${match[2] ? `.${match[2]}` : ''}`));
};

export default function AviationSimulator({ onSessionComplete, onBackToDashboard, onSimulationStateChange }: AviationSimulatorProps) {
  // Scenario Config States
  const [inSetup, setInSetup] = useState(true);
  const [hudSpeed, setHudSpeed] = useState(0);
  const [hudAltitude, setHudAltitude] = useState(0);
  const [hudHeading, setHudHeading] = useState(270);
  const [kneeboardOpen, setKneeboardOpen] = useState(false);
  const [isAborting, setIsAborting] = useState(false);
  const [selectedDep, setSelectedDep] = useState<Airport>(AIRPORTS[1]); // KLAX
  const [selectedArr, setSelectedArr] = useState<Airport>(AIRPORTS[3]); // KSFO
  const [selectedAircraft, setSelectedAircraft] = useState<AircraftType>(AIRCRAFT_TYPES[0]); // C172
  const [callsign, setCallsign] = useState('N172AB');
  const [rules, setRules] = useState<FlightRules>('vfr');
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [learningMode, setLearningMode] = useState<LearningMode>('student');
  const [accentPreference, setAccentPreference] = useState<'us' | 'uk' | 'generic'>('us');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('');
  const [isScenarioDropdownOpen, setIsScenarioDropdownOpen] = useState(false);
  const [activeScenarioId, setActiveScenarioId] = useState<string>('');
  const [liveTelemetry, setLiveTelemetry] = useState({
    egt: 0,
    rpm: 0,
    hyd: 0,
    cabin: 14.7,
    mach: 0,
    vibration: 0,
    gLoad: 1.0
  });

  // Voice engine selection: 'browser' (native free), 'local' (local open-source server), 'openai' (paid cloud)
  const [serviceMode, setServiceMode] = useState<'browser' | 'local' | 'openai'>('browser');
  const [openAiApiKey, setOpenAiApiKey] = useState('');
  const [openAipApiKey, setOpenAipApiKey] = useState('');
  const [openAipDepData, setOpenAipDepData] = useState<any>(null);
  const [localApiBase, setLocalApiBase] = useState('http://localhost:8000/v1');
  const [selectedVoicePreset, setSelectedVoicePreset] = useState('vibevoice');
  const [localAiOnline, setLocalAiOnline] = useState(false);
  const [localAiModels, setLocalAiModels] = useState<string[]>([]);
  const [selectedLocalModel, setSelectedLocalModel] = useState('llama3:8b-instruct');
  const [localAiServerType, setLocalAiServerType] = useState('unknown');
  const [isEvaluating, setIsEvaluating] = useState(false);
  
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Dynamic Weather States (METAR)
  const [metarString, setMetarString] = useState('KLAX 091530Z 24010KT 10SM CLR 18/12 A2992');
  const [windDir, setWindDir] = useState(240);
  const [windSpeed, setWindSpeed] = useState(10);
  const [altimeter, setAltimeter] = useState(29.92);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [weatherMode, setWeatherMode] = useState<'realtime' | 'custom'>('realtime');

  // Cockpit Transponder and Heading Indicator States
  const [targetSquawk, setTargetSquawk] = useState('1200'); // squawk assigned by clearance
  const [pilotSquawk, setPilotSquawk] = useState('1200'); // squawk dialed in by pilot
  const [headingVal, setHeadingVal] = useState(240); // heading visual degrees
  const [leftPanelTab, setLeftPanelTab] = useState<'runway' | 'radar' | 'briefings'>('runway');
  const [sidetoneEnabled, setSidetoneEnabled] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const sidetoneAudioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const sidetoneNodesRef = useRef<any[]>([]);
  const sidetoneStreamRef = useRef<MediaStream | null>(null);
  const [airportsList, setAirportsList] = useState<Airport[]>(SEED_AIRPORTS);
  const [aircraftList, setAircraftList] = useState<AircraftType[]>(AIRCRAFT_TYPES);

  // Simulation Active States
  const [activeSession, setActiveSession] = useState<FlightSession | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [currentPhase, setCurrentPhase] = useState<FlightPhase>('preflight');
  const [textInput, setTextInput] = useState('');
  
  // Audio / Speech Recognition
  const [isRecording, setIsRecording] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [staticEffectsEnabled, setStaticEffectsEnabled] = useState(true);
  const [cheatPanelOpen, setCheatPanelOpen] = useState(false);

  // Web Audio Context Cache
  const audioContextRef = useRef<AudioContext | null>(null);
  const engineGainNodeRef = useRef<GainNode | null>(null);
  const hissNoiseSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const hissNoiseGainRef = useRef<GainNode | null>(null);

  // COM1 Radio States
  const [com1Active, setCom1Active] = useState(121.90);
  const [com1Standby, setCom1Standby] = useState(125.60);
  const [manualCom1Input, setManualCom1Input] = useState('125.600');

  // Draggable Tuning Knob States
  const knobRef = useRef<HTMLDivElement>(null);
  const [knobRotation, setKnobRotation] = useState(0);
  const [isDraggingKnob, setIsDraggingKnob] = useState(false);
  const prevAngleRef = useRef<number | null>(null);
  const accumRotationRef = useRef<number>(0);

  // VAD and Audio Analysis Refs
  const vadAudioCtxRef = useRef<AudioContext | null>(null);
  const vadAnalyserRef = useRef<AnalyserNode | null>(null);
  const vadAnimRef = useRef<number | null>(null);
  const isRecordingRef = useRef<boolean>(false);
  const isSpacePttActiveRef = useRef<boolean>(false);

  // SVG Waveform animation states
  const [waveformBars, setWaveformBars] = useState<number[]>([10, 10, 10, 10, 10, 10, 10, 10, 10, 10]);

  // Recorded chunks array
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // Feedback popup
  const [lastEvaluation, setLastEvaluation] = useState<any | null>(null);
  const [script, setScript] = useState<Record<FlightPhase, ScriptStep> | null>(null);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    onSimulationStateChange?.(!inSetup && activeSession !== null);
  }, [activeSession, inSetup, onSimulationStateChange]);

  useEffect(() => {
    return () => onSimulationStateChange?.(false);
  }, [onSimulationStateChange]);

  useEffect(() => {
    setManualCom1Input(com1Standby.toFixed(3));
  }, [com1Standby]);

  // DSP Helper: distortion curves for analog VHF transmitter simulation
  const makeDistortionCurve = (amount: number) => {
    const k = typeof amount === 'number' ? amount : 50;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  };

  // DSP Helper: white noise buffer generator for continuous VHF static hiss
  const createNoiseBuffer = (ctx: AudioContext, seconds: number) => {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  };

  // Start continuous low-level white-noise atmospheric radio static hiss
  const startStaticHiss = () => {
    if (typeof window === 'undefined') return;
    if (!audioContextRef.current) {
      initWebAudio();
    }
    const ctx = audioContextRef.current;
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch((err: unknown) => console.warn("Failed to resume AudioContext:", err));
    }

    if (hissNoiseSourceRef.current && hissNoiseGainRef.current) {
      const gainNode = hissNoiseGainRef.current;
      gainNode.gain.setValueAtTime(gainNode.gain.value, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.015, ctx.currentTime + 0.2);
      return;
    }

    try {
      const buffer = createNoiseBuffer(ctx, 5);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1500, ctx.currentTime);
      filter.Q.setValueAtTime(1.0, ctx.currentTime);

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.015, ctx.currentTime + 0.2);

      source.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      source.start(0);

      hissNoiseSourceRef.current = source;
      hissNoiseGainRef.current = gainNode;
    } catch (err) {
      console.warn("Failed to start static hiss:", err);
    }
  };

  // Stop/fade out continuous low-level white-noise static hiss
  const stopStaticHiss = () => {
    const ctx = audioContextRef.current;
    if (!ctx || !hissNoiseSourceRef.current || !hissNoiseGainRef.current) return;

    const source = hissNoiseSourceRef.current;
    const gainNode = hissNoiseGainRef.current;

    try {
      gainNode.gain.setValueAtTime(gainNode.gain.value, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.3);

      setTimeout(() => {
        try {
          source.stop();
        } catch (e) {}
        if (hissNoiseSourceRef.current === source) {
          hissNoiseSourceRef.current = null;
          hissNoiseGainRef.current = null;
        }
      }, 350);
    } catch (err) {
      console.warn("Failed to stop static hiss:", err);
    }
  };

  // Adjust COM1 standby frequency
  const adjustStandby = (amount: number) => {
    setCom1Standby(prev => {
      return normalizeComFrequency(prev + amount);
    });
  };

  const applyManualCom1Input = () => {
    const parsedFrequency = parseComFrequency(manualCom1Input);
    if (parsedFrequency === null) {
      setManualCom1Input(com1Standby.toFixed(3));
      return;
    }

    setCom1Standby(parsedFrequency);
  };

  // Swap active and standby frequencies
  const swapFrequencies = () => {
    const active = com1Active;
    const standby = com1Standby;
    setCom1Active(normalizeComFrequency(standby));
    setCom1Standby(normalizeComFrequency(active));
  };

  // Draggable Knob Handlers
  const handleKnobMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    startKnobDrag(e.clientX, e.clientY);
  };

  const handleKnobTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      startKnobDrag(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const startKnobDrag = (clientX: number, clientY: number) => {
    setIsDraggingKnob(true);
    if (knobRef.current) {
      const rect = knobRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const angle = Math.atan2(clientY - centerY, clientX - centerX);
      prevAngleRef.current = angle;
    }
  };

  useEffect(() => {
    if (!isDraggingKnob) return;

    const handleDragMove = (clientX: number, clientY: number) => {
      if (!knobRef.current || prevAngleRef.current === null) return;
      const rect = knobRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const angle = Math.atan2(clientY - centerY, clientX - centerX);
      
      let delta = angle - prevAngleRef.current;
      if (delta > Math.PI) delta -= 2 * Math.PI;
      if (delta < -Math.PI) delta += 2 * Math.PI;

      prevAngleRef.current = angle;
      accumRotationRef.current += delta;
      setKnobRotation(prev => prev + (delta * 180 / Math.PI));

      const degreesPerStep = 10; // 10 degrees of turn = 0.025 MHz step
      const steps = Math.floor((accumRotationRef.current * 180 / Math.PI) / degreesPerStep);
      if (steps !== 0) {
        adjustStandby(steps * 0.025);
        accumRotationRef.current -= (steps * degreesPerStep * Math.PI / 180);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      handleDragMove(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onMouseUp = () => {
      setIsDraggingKnob(false);
      prevAngleRef.current = null;
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onMouseUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onMouseUp);
    };
  }, [isDraggingKnob]);

  // Start real-time VHF sidetone loopback (radio-to-radio direct feedback)
  const startSidetone = async () => {
    if (typeof window === 'undefined') return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      sidetoneStreamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      
      const source = ctx.createMediaStreamSource(stream);
      sidetoneAudioSourceRef.current = source;

      // 1. VHF Bandpass filters
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 350; // roll off low bass rumblings

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 2800; // limit telephone/VHF bandwidth

      // 2. Waveshaper for analog distortion/clipping
      const waveshaper = ctx.createWaveShaper();
      waveshaper.curve = makeDistortionCurve(18);
      waveshaper.oversample = '4x';

      // 3. Constant low-volume VHF background static hiss loop
      const noiseBuffer = createNoiseBuffer(ctx, 3);
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = 1000;
      noiseFilter.Q.value = 1.0;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.012; // low volume hiss

      // 4. Master volume control sidetone gain
      const sidetoneGain = ctx.createGain();
      sidetoneGain.gain.value = 0.95;

      // Connect DSP voice path
      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(waveshaper);
      waveshaper.connect(sidetoneGain);
      sidetoneGain.connect(ctx.destination);

      // Connect DSP background hiss path
      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSource.start();

      sidetoneNodesRef.current = [ctx, source, highpass, lowpass, waveshaper, noiseSource, noiseFilter, noiseGain, sidetoneGain];
      setSidetoneEnabled(true);
    } catch (err) {
      console.warn("Failed to start VHF sidetone loopback:", err);
      setSidetoneEnabled(false);
    }
  };

  // Stop VHF sidetone loopback
  const stopSidetone = () => {
    if (sidetoneStreamRef.current) {
      sidetoneStreamRef.current.getTracks().forEach(t => t.stop());
      sidetoneStreamRef.current = null;
    }
    sidetoneNodesRef.current.forEach(node => {
      try {
        if (node.close) {
          node.close();
        } else if (node.stop) {
          node.stop();
        } else {
          node.disconnect();
        }
      } catch(e) {}
    });
    sidetoneNodesRef.current = [];
    sidetoneAudioSourceRef.current = null;
    setSidetoneEnabled(false);
  };

  // Auto-cleanup sidetone microphone loop on unmount
  useEffect(() => {
    return () => {
      if (sidetoneStreamRef.current) {
        sidetoneStreamRef.current.getTracks().forEach(t => t.stop());
      }
      sidetoneNodesRef.current.forEach(node => {
        try {
          if (node.close) node.close();
          else if (node.stop) node.stop();
          else node.disconnect();
        } catch(e) {}
      });
    };
  }, []);

  const handleToggleSidetone = () => {
    if (sidetoneEnabled) {
      stopSidetone();
    } else {
      startSidetone();
    }
  };

  // Auto-scroll messages locally within the container
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  // Reset openAIP synced departure airport details on departure selection change
  useEffect(() => {
    setOpenAipDepData(null);
  }, [selectedDep]);

  // Fetch global airports and aircraft datasets on mount
  useEffect(() => {
    // Fetch global airports database
    fetch('/data/airports.json')
      .then(res => res.json())
      .then(db => {
        setAirportsList(db);
        if (typeof window !== 'undefined') {
          (window as any).globalAirportsDb = db;
        }
      })
      .catch(err => {
        console.warn("Failed to load airports.json:", err);
      });

    // Fetch global aircraft database
    fetch('/data/aircraft.json')
      .then(res => res.json())
      .then(db => {
        setAircraftList(db);
      })
      .catch(err => {
        console.warn("Failed to load aircraft.json:", err);
      });
  }, []);

  // Load API and Service settings from local storage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('atc_service_mode');
      if (savedMode) setServiceMode(savedMode as any);
      
      const savedKey = localStorage.getItem('atc_openai_api_key');
      if (savedKey) setOpenAiApiKey(savedKey);

      const savedOpenAipKey = localStorage.getItem('atc_openaip_api_key');
      if (savedOpenAipKey) setOpenAipApiKey(savedOpenAipKey);
      
      const savedLocalUrl = localStorage.getItem('atc_local_api_base');
      if (savedLocalUrl) {
        setLocalApiBase(savedLocalUrl);
        checkLocalAIHealth(savedLocalUrl).then(health => {
          setLocalAiOnline(health.online);
          setLocalAiModels(health.models);
          setLocalAiServerType(health.serverType);
        });
      } else {
        checkLocalAIHealth(localApiBase).then(health => {
          setLocalAiOnline(health.online);
          setLocalAiModels(health.models);
          setLocalAiServerType(health.serverType);
        });
      }

      const savedVoice = localStorage.getItem('atc_openai_voice_preset');
      if (savedVoice) setSelectedVoicePreset(savedVoice);
    }
  }, []);

  // Fetch real-time weather details on airport selection (Dynamic METAR generator)
  useEffect(() => {
    if (!selectedDep) return;
    if (weatherMode !== 'realtime') return;
    
    const fetchWeather = async () => {
      setLoadingWeather(true);
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${selectedDep.latitude}&longitude=${selectedDep.longitude}&current_weather=true`);
        if (!res.ok) throw new Error('Weather API offline');
        
        const data = await res.json();
        const weather = data.current_weather;
        
        const rawWindDir = Math.round(weather.winddirection || 240);
        const rawWindSpd = Math.round(weather.windspeed || 10);
        
        setWindDir(rawWindDir);
        setWindSpeed(rawWindSpd);
        setAltimeter(29.92);
        
        const timeStr = new Date().toISOString().substring(11,16).replace(':', '') + 'Z';
        const metar = `${selectedDep.icaoCode} ${timeStr} ${rawWindDir.toString().padStart(3, '0')}${rawWindSpd}KT 10SM CLR 15/10 A2992`;
        setMetarString(metar);
      } catch (e) {
        const metar = `${selectedDep.icaoCode} 091530Z 24010KT 10SM CLR 18/12 A2992`;
        setMetarString(metar);
        setWindDir(240);
        setWindSpeed(10);
      } finally {
        setLoadingWeather(false);
      }
    };

    fetchWeather();
  }, [selectedDep, weatherMode]);

  const handleSaveServiceMode = (mode: 'browser' | 'local' | 'openai') => {
    setServiceMode(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('atc_service_mode', mode);
    }
  };

  const handleSaveApiKey = (key: string) => {
    setOpenAiApiKey(key);
    if (typeof window !== 'undefined') {
      localStorage.setItem('atc_openai_api_key', key);
    }
  };

  const handleSaveOpenAipApiKey = (key: string) => {
    setOpenAipApiKey(key);
    if (typeof window !== 'undefined') {
      localStorage.setItem('atc_openaip_api_key', key);
    }
  };

  const handleSaveLocalApiBase = (url: string) => {
    setLocalApiBase(url);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('atc_local_api_base', url);
    }
    // Re-check health when URL changes
    checkLocalAIHealth(url).then(health => {
      setLocalAiOnline(health.online);
      setLocalAiModels(health.models);
      setLocalAiServerType(health.serverType);
      if (health.models.length > 0 && !health.models.includes(selectedLocalModel)) {
        setSelectedLocalModel(health.models[0]);
      }
    });
  };

  const handleSaveVoicePreset = (voice: string) => {
    setSelectedVoicePreset(voice);
    if (typeof window !== 'undefined') {
      localStorage.setItem('atc_openai_voice_preset', voice);
    }
  };

  // Waveform Bar Animation loop
  useEffect(() => {
    let animId: number;
    if (isRecording && serviceMode === 'browser') {
      const updateWave = () => {
        setWaveformBars(prev => prev.map(() => Math.floor(Math.random() * 32) + 6));
        animId = requestAnimationFrame(updateWave);
      };
      animId = requestAnimationFrame(updateWave);
    } else if (!isRecording) {
      setWaveformBars([10, 10, 10, 10, 10, 10, 10, 10, 10, 10]);
    }
    return () => cancelAnimationFrame(animId);
  }, [isRecording, serviceMode]);

  // Dynamic telemetry baseline data generator for standard/custom flights
  const getBaseTelemetryForPhase = (phase: FlightPhase, aircraft: AircraftType) => {
    const isJet = aircraft.category === 'JET';
    
    switch(phase) {
      case 'preflight':
      case 'atis':
        return { engineTempC: 25, engineRpm: 0, hydraulicPressurePsi: 0, machNumber: 0.0, vibrationLevelG: 0.02, gLoad: 1.0 };
      case 'clearance':
      case 'pushback':
        return { engineTempC: 380, engineRpm: 850, hydraulicPressurePsi: 3000, machNumber: 0.01, vibrationLevelG: 0.08, gLoad: 1.0 };
      case 'taxi_out':
      case 'holding_short':
        return { engineTempC: 450, engineRpm: 1200, hydraulicPressurePsi: 3000, machNumber: 0.04, vibrationLevelG: 0.18, gLoad: 1.0 };
      case 'takeoff':
        return { engineTempC: 720, engineRpm: isJet ? 9800 : 2500, hydraulicPressurePsi: 3050, machNumber: 0.15, vibrationLevelG: 0.78, gLoad: 1.25 };
      case 'departure':
        return { engineTempC: 680, engineRpm: isJet ? 9200 : 2400, hydraulicPressurePsi: 3000, machNumber: 0.28, vibrationLevelG: 0.35, gLoad: 1.15 };
      case 'enroute':
        return { engineTempC: 620, engineRpm: isJet ? 8500 : 2200, hydraulicPressurePsi: 3000, machNumber: isJet ? 0.78 : 0.18, vibrationLevelG: 0.12, gLoad: 1.0 };
      case 'approach':
      case 'final':
        return { engineTempC: 520, engineRpm: isJet ? 5500 : 1800, hydraulicPressurePsi: 3000, machNumber: isJet ? 0.35 : 0.12, vibrationLevelG: 0.22, gLoad: 1.05 };
      case 'landing':
        return { engineTempC: 450, engineRpm: isJet ? 3000 : 1000, hydraulicPressurePsi: 3000, machNumber: 0.08, vibrationLevelG: 0.95, gLoad: 1.2 };
      case 'taxi_in':
      case 'parking':
        return { engineTempC: 380, engineRpm: 850, hydraulicPressurePsi: 3000, machNumber: 0.02, vibrationLevelG: 0.12, gLoad: 1.0 };
      case 'completed':
      default:
        return { engineTempC: 45, engineRpm: 0, hydraulicPressurePsi: 0, machNumber: 0.0, vibrationLevelG: 0.0, gLoad: 1.0 };
    }
  };

  // Telemetry Micro-Fluctuations Loop for both Scenario and Standard flight simulations
  useEffect(() => {
    if (!activeSession) return;

    // Get baseline record (either from scenario or calculated from standard flight phase template)
    const baseRecord = (activeScenarioId && MOCK_TELEMETRY_RECORDS[activeScenarioId]?.[currentPhase])
      ? MOCK_TELEMETRY_RECORDS[activeScenarioId]?.[currentPhase]
      : getBaseTelemetryForPhase(currentPhase, selectedAircraft);

    if (!baseRecord) return;

    setLiveTelemetry({
      egt: baseRecord.engineTempC,
      rpm: baseRecord.engineRpm,
      hyd: baseRecord.hydraulicPressurePsi,
      cabin: parseFloat((14.7 - (baseRecord.gLoad * 0.2)).toFixed(2)),
      mach: baseRecord.machNumber,
      vibration: baseRecord.vibrationLevelG,
      gLoad: baseRecord.gLoad
    });

    const interval = setInterval(() => {
      setLiveTelemetry(prev => {
        const currentRecord = (activeScenarioId && MOCK_TELEMETRY_RECORDS[activeScenarioId]?.[currentPhase])
          ? MOCK_TELEMETRY_RECORDS[activeScenarioId]?.[currentPhase]
          : getBaseTelemetryForPhase(currentPhase, selectedAircraft);
        
        const egtOffset = (Math.random() - 0.5) * 3; // +/- 1.5 C
        const rpmOffset = (Math.random() - 0.5) * 20; // +/- 10 RPM
        const hydOffset = (Math.random() - 0.5) * 10; // +/- 5 PSI
        const cabinOffset = (Math.random() - 0.5) * 0.05; // +/- 0.025 PSI
        const machOffset = (Math.random() - 0.5) * 0.002; // +/- 0.001 Mach
        const vibOffset = (Math.random() - 0.5) * 0.02; // +/- 0.01 G
        const gOffset = (Math.random() - 0.5) * 0.03; // +/- 0.015 G

        return {
          egt: Math.max(0, Math.round(currentRecord.engineTempC + egtOffset)),
          rpm: Math.max(0, Math.round(currentRecord.engineRpm + rpmOffset)),
          hyd: Math.max(0, Math.round(currentRecord.hydraulicPressurePsi + hydOffset)),
          cabin: parseFloat(Math.max(8.0, Math.min(15.0, (14.7 - (currentRecord.gLoad * 0.2) + cabinOffset))).toFixed(2)),
          mach: parseFloat(Math.max(0, currentRecord.machNumber + machOffset).toFixed(3)),
          vibration: parseFloat(Math.max(0, currentRecord.vibrationLevelG + vibOffset).toFixed(2)),
          gLoad: parseFloat(Math.max(0.5, Math.min(6.0, currentRecord.gLoad + gOffset)).toFixed(2))
        };
      });
    }, 250);

    return () => clearInterval(interval);
  }, [activeSession, activeScenarioId, currentPhase, selectedAircraft]);

  // Smooth HUD telemetry simulation updates
  useEffect(() => {
    if (!activeSession) return;
    const interval = setInterval(() => {
      let targetSpeed = 0;
      let targetAltitude = selectedDep?.elevationFt || 100;
      let targetHeading = 270;

      switch (currentPhase) {
        case 'takeoff':
          targetSpeed = 130;
          targetAltitude = selectedDep?.elevationFt || 100;
          targetHeading = 270;
          break;
        case 'departure':
          targetSpeed = 250;
          targetAltitude = 5000;
          targetHeading = 270;
          break;
        case 'enroute':
          targetSpeed = 320;
          targetAltitude = 18000;
          targetHeading = 270;
          break;
        case 'approach':
        case 'final':
          targetSpeed = 160;
          targetAltitude = 2000;
          targetHeading = 90;
          break;
        case 'landing':
        case 'taxi_in':
        case 'parking':
        case 'completed':
          targetSpeed = 0;
          targetAltitude = selectedArr?.elevationFt || 100;
          targetHeading = 90;
          break;
        default:
          // preflight, atis, clearance, pushback, taxi_out, holding_short
          targetSpeed = 0;
          targetAltitude = selectedDep?.elevationFt || 100;
          targetHeading = 270;
          break;
      }

      setHudSpeed(prev => {
        if (prev < targetSpeed) return Math.min(targetSpeed, prev + 1.2 + Math.random() * 1.5);
        if (prev > targetSpeed) return Math.max(targetSpeed, prev - (1.2 + Math.random() * 1.5));
        return prev;
      });

      setHudAltitude(prev => {
        const diff = Math.abs(targetAltitude - prev);
        const step = diff > 2000 ? 90 : (diff > 500 ? 40 : 15);
        if (prev < targetAltitude) return Math.min(targetAltitude, prev + step);
        if (prev > targetAltitude) return Math.max(targetAltitude, prev - step);
        return prev;
      });

      setHudHeading(prev => {
        let diff = (targetHeading - prev + 360) % 360;
        if (diff === 0) return prev;
        if (diff > 180) {
          return (prev - 1.5 + 360) % 360;
        } else {
          return (prev + 1.5) % 360;
        }
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeSession, currentPhase, selectedDep, selectedArr]);

  const handleScenarioChange = (scenarioId: string) => {
    setSelectedScenarioId(scenarioId);
    if (scenarioId) {
      const scenario = TEST_SCENARIOS.find(s => s.id === scenarioId);
      if (scenario) {
        // Find matching aircraft
        const aircraft = aircraftList.find(a => a.icaoCode === scenario.aircraftType);
        if (aircraft) {
          setSelectedAircraft(aircraft);
          // Set callsign to reflect standard testing
          if (aircraft.icaoCode === 'C172') setCallsign('N172AB');
          else if (aircraft.icaoCode === 'PA28') setCallsign('N28CHER');
          else if (aircraft.icaoCode === 'B738') setCallsign('BOE737');
          else if (aircraft.icaoCode === 'A320') setCallsign('AIR320');
        }
        
        // Find matching airports
        const dep = AIRPORTS.find(a => a.icaoCode === scenario.departureIcao) || airportsList.find(a => a.icaoCode === scenario.departureIcao);
        const arr = AIRPORTS.find(a => a.icaoCode === scenario.arrivalIcao) || airportsList.find(a => a.icaoCode === scenario.arrivalIcao);
        if (dep) setSelectedDep(dep);
        if (arr) setSelectedArr(arr);
        
        setRules(scenario.flightRules);
        setDifficulty(scenario.difficulty);
      }
    }
  };

  // Web Audio Synthesizer Engine for Cockpit Hum & Radio Static
  const initWebAudio = () => {
    if (typeof window === 'undefined' || audioContextRef.current) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const lowpass = ctx.createBiquadFilter();
      const humGain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc1.frequency.value = 55.0; // 55Hz low pitch hum

      osc2.type = 'triangle';
      osc2.frequency.value = 110.0; // Harmonic tone

      lowpass.type = 'lowpass';
      lowpass.frequency.value = 80;

      humGain.gain.value = 0.06;

      osc1.connect(lowpass);
      osc2.connect(lowpass);
      lowpass.connect(humGain);
      humGain.connect(ctx.destination);

      osc1.start();
      osc2.start();

      engineGainNodeRef.current = humGain;
    } catch (e) {
      console.warn("Failed to initialize Web Audio:", e);
    }
  };

  const playRadioStaticBurst = () => {
    if (!staticEffectsEnabled || typeof window === 'undefined' || !audioContextRef.current) return;
    const ctx = audioContextRef.current;
    
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1000;
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

    noiseNode.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noiseNode.start();
  };

  // Cleanup audio nodes on unmount
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Browser Speech Recognition fallback setup
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';

        const SpeechGrammarList = (window as any).SpeechGrammarList || (window as any).webkitSpeechGrammarList;
        if (SpeechGrammarList) {
          const grammar = '#JSGF V1.0; grammar aviation; public <term> = alpha | bravo | charlie | delta | echo | foxtrot | golf | hotel | india | juliett | kilo | lima | mike | november | oscar | papa | quebec | romeo | sierra | tango | uniform | victor | whiskey | xray | yankee | zulu | squawk | altimeter | heading | runway | hold short | clearance | cessna | boeing | tree | fife | niner ;';
          const speechRecognitionList = new SpeechGrammarList();
          speechRecognitionList.addFromString(grammar, 1);
          rec.grammars = speechRecognitionList;
        }
        
        rec.onstart = () => {
          setIsRecording(true);
          isRecordingRef.current = true;
          setSpeechError(null);
          playRadioStaticBurst();
          startStaticHiss();
        };
        
        rec.onresult = (event: any) => {
          let interimTranscript = '';
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          const text = finalTranscript || interimTranscript;
          if (text) {
            setTextInput(text);
          }
        };
        
        rec.onerror = (event: any) => {
          console.warn('Speech recognition error:', event.error);
          setSpeechError(event.error === 'no-speech' ? 'No speech detected. Try again.' : `Speech error: ${event.error}`);
          setIsRecording(false);
          isRecordingRef.current = false;
          stopStaticHiss();
        };
        
        rec.onend = () => {
          setIsRecording(false);
          isRecordingRef.current = false;
          playRadioStaticBurst();
          stopStaticHiss();
        };
        
        recognitionRef.current = rec;
      }
    }
  }, [staticEffectsEnabled]);

  // MediaRecorder Voice capture setup
  const startMediaRecording = async () => {
    try {
      recordedChunksRef.current = [];
      
      // Isolate and improve audio signals natively using browser constraints
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: true, 
          noiseSuppression: true, 
          autoGainControl: true 
        } 
      });
      
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onstart = () => {
        setIsRecording(true);
        isRecordingRef.current = true;
        setSpeechError(null);
        playRadioStaticBurst();
        startStaticHiss();

        // 2. OPEN-SOURCE VOICE ACTIVITY DETECTION (VAD) & NOISE CLEANUP
        try {
          const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioCtxClass) {
            const audioCtx = new AudioCtxClass();
            const source = audioCtx.createMediaStreamSource(stream);
            
            // High-pass filter to clean up low-frequency background rumble (below 100Hz)
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.value = 100;
            
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 256;
            
            source.connect(filter);
            filter.connect(analyser);
            
            vadAudioCtxRef.current = audioCtx;
            vadAnalyserRef.current = analyser;
            
            // Continuous silence tracking loop
            let lastVoiceTime = Date.now();
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            
            const checkVad = () => {
              if (!isRecordingRef.current) return;
              
              analyser.getByteTimeDomainData(dataArray);
              
              // Compute Root Mean Square (RMS) amplitude
              let sum = 0;
              for (let i = 0; i < dataArray.length; i++) {
                const v = (dataArray[i] - 128) / 128;
                sum += v * v;
              }
              const rms = Math.sqrt(sum / dataArray.length);
              
              // Voice threshold (RMS > 0.02 represents speech)
              const voiceThreshold = 0.018;
              const now = Date.now();
              
              if (rms > voiceThreshold) {
                lastVoiceTime = now;
              } else {
                const silenceDuration = now - lastVoiceTime;
                // Auto-stop if pilot stops talking for more than 2.5 seconds
                if (silenceDuration > 2500) {
                  stopMediaRecording();
                  return;
                }
              }
              
              // Drive the UI waveform animation directly using real audio level fluctuations!
              const amplitude = Math.floor(rms * 160);
              const liveBars = Array.from({ length: 10 }, (_, idx) => 
                Math.max(5, Math.min(48, amplitude + Math.floor(Math.sin(idx + now / 100) * 8) + 12))
              );
              setWaveformBars(liveBars);
              
              vadAnimRef.current = requestAnimationFrame(checkVad);
            };
            
            vadAnimRef.current = requestAnimationFrame(checkVad);
          }
        } catch (vadError) {
          console.warn("Could not start Web Audio VAD engine:", vadError);
        }

        // Start a side-channel browser SpeechRecognition instance to show real-time subtitle previews
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          try {
            const previewRec = new SpeechRecognition();
            previewRec.continuous = true;
            previewRec.interimResults = true;
            previewRec.lang = 'en-US';

            const SpeechGrammarList = (window as any).SpeechGrammarList || (window as any).webkitSpeechGrammarList;
            if (SpeechGrammarList) {
              const grammar = '#JSGF V1.0; grammar aviation; public <term> = alpha | bravo | charlie | delta | echo | foxtrot | golf | hotel | india | juliett | kilo | lima | mike | november | oscar | papa | quebec | romeo | sierra | tango | uniform | victor | whiskey | xray | yankee | zulu | squawk | altimeter | heading | runway | hold short | clearance | cessna | boeing | tree | fife | niner ;';
              const speechRecognitionList = new SpeechGrammarList();
              speechRecognitionList.addFromString(grammar, 1);
              previewRec.grammars = speechRecognitionList;
            }
            previewRec.onresult = (event: any) => {
              let interimTranscript = '';
              let finalTranscript = '';
              for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                  finalTranscript += event.results[i][0].transcript;
                } else {
                  interimTranscript += event.results[i][0].transcript;
                }
              }
              const text = finalTranscript || interimTranscript;
              if (text) {
                setTextInput(text);
              }
            };
            previewRec.start();
            (window as any).activePreviewRec = previewRec;
          } catch (err) {
            console.warn("Could not start side-channel speech preview:", err);
          }
        }
      };

      recorder.onstop = async () => {
        setIsRecording(false);
        isRecordingRef.current = false;
        playRadioStaticBurst();
        
        const audioBlob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
        setIsTranscribing(true);
        try {
          const form = new FormData();
          form.append('file', audioBlob);
          if (serviceMode === 'openai') {
            form.append('apiKey', openAiApiKey);
          } else if (serviceMode === 'local') {
            form.append('apiBase', localApiBase);
            form.append('model', 'vibevoice');
          }
          
          const res = await fetch('/api/stt', {
            method: 'POST',
            body: form,
          });
          
          const result = await res.json();
          if (result.error) {
            setSpeechError(result.error);
          } else if (result.text) {
            setTextInput(result.text);
          }
        } catch (e: any) {
          setSpeechError(`STT transcription failed: ${e.message}`);
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
    } catch (e: any) {
      setSpeechError(`Could not access microphone: ${e.message}`);
    }
  };

  const stopMediaRecording = () => {
    isRecordingRef.current = false;
    stopStaticHiss();
    
    // Clean up VAD processing and loops
    if (vadAnimRef.current) {
      cancelAnimationFrame(vadAnimRef.current);
      vadAnimRef.current = null;
    }
    if (vadAudioCtxRef.current && vadAudioCtxRef.current.state !== 'closed') {
      try {
        vadAudioCtxRef.current.close();
      } catch (e) {}
      vadAudioCtxRef.current = null;
    }

    if ((window as any).activePreviewRec) {
      try {
        (window as any).activePreviewRec.stop();
      } catch (e) {}
      delete (window as any).activePreviewRec;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleToggleRecord = () => {
    if (serviceMode === 'local' || serviceMode === 'openai') {
      if (isRecording) {
        stopMediaRecording();
      } else {
        setTextInput('');
        startMediaRecording();
      }
      return;
    }

    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please use Google Chrome or Safari.");
      return;
    }
    
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setTextInput('');
      recognitionRef.current.start();
    }
  };

  // Spacebar Push-to-Talk (PTT) Keyboard Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Spacebar') return;

      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
         activeEl.tagName === 'TEXTAREA' ||
         activeEl.hasAttribute('contenteditable'))
      ) {
        return;
      }

      e.preventDefault();

      if (isSpacePttActiveRef.current) return;
      isSpacePttActiveRef.current = true;

      if (!isRecordingRef.current) {
        handleToggleRecord();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Spacebar') return;

      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
         activeEl.tagName === 'TEXTAREA' ||
         activeEl.hasAttribute('contenteditable'))
      ) {
        return;
      }

      e.preventDefault();

      if (!isSpacePttActiveRef.current) return;
      isSpacePttActiveRef.current = false;

      if (isRecordingRef.current) {
        handleToggleRecord();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleToggleRecord]);

  // Text to Speech voice generation with Web Audio API Radio Bandpass Filter (DSP Realism)
  const playATCVoice = async (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined') return;

    // Start fading in static hiss
    startStaticHiss();

    // 1. HIGH-FIDELITY NATURAL VOICES WITH RADIO DSP DISTORTION FILTER
    if (serviceMode === 'openai' || serviceMode === 'local') {
      try {
        setIsSpeaking(true);
        playRadioStaticBurst();

        const bodyPayload: Record<string, string> = { text, voice: selectedVoicePreset };
        if (serviceMode === 'openai') {
          bodyPayload['apiKey'] = openAiApiKey;
        } else {
          bodyPayload['apiBase'] = localApiBase;
        }

        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload),
        });

        if (!res.ok) throw new Error('TTS failed');

        const audioBlob = await res.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);

        if (audioContextRef.current) {
          const ctx = audioContextRef.current;
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }

          const source = ctx.createMediaElementSource(audio);
          
          // 1. COMPRESSOR
          const compressor = ctx.createDynamicsCompressor();
          compressor.threshold.setValueAtTime(-24, ctx.currentTime);
          compressor.knee.setValueAtTime(30, ctx.currentTime);
          compressor.ratio.setValueAtTime(12, ctx.currentTime);
          compressor.attack.setValueAtTime(0.003, ctx.currentTime);
          compressor.release.setValueAtTime(0.25, ctx.currentTime);

          // 2. VHF SLIGHT DISTORTION & HARD CLIPPING (at +/- 0.7 amplitude)
          const distortion = ctx.createWaveShaper();
          const makeVhfClippingCurve = () => {
            const n_samples = 44100;
            const curve = new Float32Array(n_samples);
            for (let i = 0; i < n_samples; ++i) {
              const x = (i * 2) / n_samples - 1;
              const absX = Math.abs(x);
              if (absX < 0.7) {
                curve[i] = x * 1.25;
              } else {
                curve[i] = Math.sign(x) * (0.7 + (absX - 0.7) * 0.05);
              }
            }
            return curve;
          };
          distortion.curve = makeVhfClippingCurve();
          distortion.oversample = '4x';

          // 3. BAND-PASS FILTER CHAIN (HPF 300 Hz + LPF 3000 Hz in series)
          const highpass = ctx.createBiquadFilter();
          highpass.type = 'highpass';
          highpass.frequency.setValueAtTime(300, ctx.currentTime);
          highpass.Q.setValueAtTime(1.0, ctx.currentTime);

          const lowpass = ctx.createBiquadFilter();
          lowpass.type = 'lowpass';
          lowpass.frequency.setValueAtTime(3000, ctx.currentTime);
          lowpass.Q.setValueAtTime(1.0, ctx.currentTime);

          // 4. MAIN OUTPUT GAIN NODE
          const radioGain = ctx.createGain();
          radioGain.gain.setValueAtTime(1.15, ctx.currentTime);

          // Connect voice stream
          source.connect(compressor);
          compressor.connect(distortion);
          distortion.connect(highpass);
          highpass.connect(lowpass);
          lowpass.connect(radioGain);
          radioGain.connect(ctx.destination);
        }
        
        audio.onended = () => {
          stopStaticHiss();
          playRadioStaticBurst();
          setIsSpeaking(false);
          URL.revokeObjectURL(audioUrl);
        };

        audio.onerror = () => {
          stopStaticHiss();
          setIsSpeaking(false);
        };

        await audio.play();
        return;
      } catch (error) {
        console.warn('DSP TTS failed, falling back to browser TTS:', error);
        setIsSpeaking(false);
      }
    }

    // 2. FREE STANDARD BROWSER TEXT-TO-SPEECH
    playRadioStaticBurst();
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      const voices = window.speechSynthesis.getVoices();
      let selectedVoice: any = null;

      // Select browser voice matching selectedVoicePreset
      if (selectedVoicePreset === 'microsoft-aria') {
        selectedVoice = voices.find(v => v.name.toLowerCase().includes('aria') || (v.name.toLowerCase().includes('natural') && v.name.toLowerCase().includes('female')));
      } else if (selectedVoicePreset === 'microsoft-guy') {
        selectedVoice = voices.find(v => v.name.toLowerCase().includes('guy') || (v.name.toLowerCase().includes('natural') && v.name.toLowerCase().includes('male')));
      } else if (selectedVoicePreset === 'vibevoice') {
        selectedVoice = voices.find(v => v.name.toLowerCase().includes('vibe') || v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('online'));
      } else if (selectedVoicePreset === 'sesame-csm') {
        selectedVoice = voices.find(v => v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('online'));
      } else {
        const isFemale = ['nova', 'shimmer'].includes(selectedVoicePreset);
        if (isFemale) {
          selectedVoice = voices.find(v => v.name.toLowerCase().includes('aria') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('female'));
        } else {
          selectedVoice = voices.find(v => v.name.toLowerCase().includes('guy') || v.name.toLowerCase().includes('david') || v.name.toLowerCase().includes('male'));
        }
      }

      // Fallbacks if no match
      if (!selectedVoice) {
        selectedVoice = voices.find(v => 
          v.name.toLowerCase().includes('microsoft') && 
          (v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('online'))
        );
      }
      if (!selectedVoice) {
        selectedVoice = voices.find(v => v.name.toLowerCase().includes('microsoft'));
      }
      if (!selectedVoice) {
        selectedVoice = voices.find(v => v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('online'));
      }

      if (!selectedVoice) {
        const depCountry = (selectedDep.country || '').toUpperCase();
        let accentTag = 'en-US';
        if (depCountry === 'GB') accentTag = 'en-GB';
        else if (depCountry === 'DE') accentTag = 'en-DE';
        else if (depCountry === 'JP') accentTag = 'en-IN';
        
        selectedVoice = 
          voices.find(v => v.lang.includes(accentTag)) ||
          voices.find(v => v.lang.includes('en-US')) || 
          voices.find(v => v.lang.includes('en-GB')) || 
          voices.find(v => v.lang.includes('en-')) || 
          voices[0];
      }
      
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      
      utterance.rate = difficulty === 'beginner' ? 0.85 : 1.0;
      utterance.pitch = 0.95;
      
      utterance.onend = () => {
        stopStaticHiss();
        playRadioStaticBurst();
      };

      utterance.onerror = () => {
        stopStaticHiss();
      };
      
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      stopStaticHiss();
      console.warn('Speech synthesis failed:', error);
    }
  };

  const handleStartSession = () => {
    initWebAudio();

    setCom1Active(normalizeComFrequency(getAirportFrequency(selectedDep, 'GND', 121.90)));
    setCom1Standby(normalizeComFrequency(getAirportFrequency(selectedDep, 'ATIS', 125.60)));

    const assignedSquawk = Math.floor(1000 + Math.random() * 8000).toString().replace(/[89]/g, '3');
    setTargetSquawk(assignedSquawk);
    setPilotSquawk('1200');
    setHeadingVal(windDir);
    setActiveScenarioId(selectedScenarioId);
    setHudSpeed(0);
    setHudAltitude(selectedDep?.elevationFt || 100);
    setHudHeading(270);
    setKneeboardOpen(false);

    const config = {
      dep: selectedDep,
      arr: selectedArr,
      aircraft: selectedAircraft,
      callsign: callsign.toUpperCase(),
      rules,
      windDir,
      windSpeed,
      altimeter,
      squawkCode: assignedSquawk
    };

    const sessionScript = selectedScenarioId
      ? getTestFlightScript(selectedScenarioId, config)
      : getFlightScript(config);
    
    setScript(sessionScript);
    setInSetup(false);
    if (onSimulationStateChange) {
      onSimulationStateChange(true);
    }
    
    const initialAtc = sessionScript.preflight;
    
    const sessionObj: FlightSession = {
      id: Math.random().toString(36).substring(7),
      userId: 'pilot-1',
      aircraftType: selectedAircraft.icaoCode,
      callsign: callsign.toUpperCase(),
      departureIcao: selectedDep.icaoCode,
      arrivalIcao: selectedArr.icaoCode,
      flightRules: rules,
      difficulty,
      learningMode,
      currentPhase: 'preflight',
      status: 'active',
      score: 0,
      xpEarned: 0,
      messagesCount: 1,
      accuracyAvg: 100,
      startedAt: new Date()
    };
    
    setActiveSession(sessionObj);
    
    const welcomeMsg: ConversationMessage = {
      id: 'msg-init',
      speaker: 'atc',
      text: initialAtc.atcCall,
      phase: 'preflight',
      instructionType: 'information',
      timestamp: new Date(),
      decoded: {
        meaning: initialAtc.meaning,
        action: initialAtc.action,
        expectedReadback: initialAtc.expectedReadback,
        terminology: initialAtc.terminology,
        readbackRequired: true
      }
    };
    
    setMessages([welcomeMsg]);
    setTimeout(() => playATCVoice(initialAtc.atcCall), 600);
  };

  // Evaluate the pilot's readback locally using string alignment and keywords
  const evaluateReadback = (said: string, expected: string, keywords: string[]): any => {
    const cleanSaid = said.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    const cleanExpected = expected.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    
    if (!cleanSaid) {
      return {
        accuracyScore: 0,
        missingItems: ['Entire instruction readback'],
        incorrectItems: [],
        phraseologyGrade: 'poor',
        feedback: 'No transmission detected. Rehearse the clearance and read it back.',
        mandatoryItemsPresent: false
      };
    }
    
    const missing: string[] = [];
    keywords.forEach(word => {
      if (!cleanSaid.includes(word.toLowerCase())) {
        missing.push(word);
      }
    });

    const expectedCall = callsign.toLowerCase();
    const hasCallsign = cleanSaid.includes(expectedCall) || cleanSaid.includes(expectedCall.slice(-3));
    if (!hasCallsign) {
      missing.push(`Callsign (${callsign})`);
    }

    let score = 100;
    if (missing.length > 0) {
      score -= (missing.length * 15);
    }
    
    const saidWords = cleanSaid.split(/\s+/);
    const expectedWords = cleanExpected.split(/\s+/);
    
    let matches = 0;
    saidWords.forEach(w => {
      if (expectedWords.includes(w)) matches++;
    });
    
    const wordOverlapScore = (matches / Math.max(expectedWords.length, 1)) * 100;
    let accuracyScore = Math.max(0, Math.round((score * 0.6) + (wordOverlapScore * 0.4)));
    if (missing.length === 0 && hasCallsign) {
      accuracyScore = Math.max(85, accuracyScore);
    }

    let grade: 'excellent' | 'good' | 'fair' | 'poor' = 'poor';
    let feedback = '';
    
    if (accuracyScore >= 90) {
      grade = 'excellent';
      feedback = 'Outstanding! Perfect standard phraseology and crisp delivery.';
    } else if (accuracyScore >= 75) {
      grade = 'good';
      feedback = 'Good readback. Standard parameters were met but could be more precise.';
    } else if (accuracyScore >= 50) {
      grade = 'fair';
      feedback = 'Fair attempt, but you missed key parts of the transmission. Review the expected format.';
    } else {
      grade = 'poor';
      feedback = 'Incorrect phraseology. Make sure to read back all runway and hold short clearances verbatim.';
    }

    return {
      accuracyScore,
      missingItems: missing,
      incorrectItems: [],
      phraseologyGrade: grade,
      feedback,
      mandatoryItemsPresent: missing.length === 0
    };
  };

  const getRequiredFrequencyForPhase = (phase: FlightPhase, currentStep?: ScriptStep): number | null => {
    const mentionedFrequency = currentStep && (
      phase === 'preflight' ||
      phase === 'takeoff' ||
      phase === 'approach' ||
      phase === 'taxi_in'
    )
      ? extractMentionedFrequency(currentStep.atcCall)
      : null;

    if (mentionedFrequency !== null) {
      return mentionedFrequency;
    }

    switch (phase) {
      case 'preflight':
        return getAirportFrequency(selectedDep, 'ATIS', 125.60);
      case 'atis':
      case 'clearance':
      case 'pushback':
      case 'taxi_out':
      case 'holding_short':
        return getAirportFrequency(selectedDep, 'GND', 121.90);
      case 'takeoff':
      case 'departure':
        return getAirportFrequency(selectedDep, 'TWR', 118.75);
      case 'landing':
        return getAirportFrequency(selectedArr, 'TWR', 118.75);
      case 'taxi_in':
      case 'parking':
        return getAirportFrequency(selectedArr, 'GND', 121.90);
      case 'enroute':
      case 'approach':
      case 'final':
        return 132.80;
      default:
        return null;
    }
  };

  const handleSendMessage = async () => {
    if (!textInput.trim() || !script || !activeSession || isEvaluating) return;
    
    const currentStep = script[currentPhase];
    const textMsg = textInput;

    // COM1 FREQUENCY VALIDATION
    const reqFreq = getRequiredFrequencyForPhase(currentPhase, currentStep);
    if (reqFreq !== null && Math.abs(com1Active - reqFreq) > COM_FREQUENCY_TOLERANCE) {
      // 1. Show pilot's message in chat and clear input immediately
      const pilotMsg: ConversationMessage = {
        id: `pilot-${Date.now()}`,
        speaker: 'pilot',
        text: textMsg,
        phase: currentPhase,
        timestamp: new Date()
      };

      const staticMsgText = `[STATIC] Transmitting on ${com1Active.toFixed(3)} MHz. No response. Tune assigned frequency ${reqFreq.toFixed(3)} MHz.`;
      const staticMsg: ConversationMessage = {
        id: `static-${Date.now()}`,
        speaker: 'system',
        text: staticMsgText,
        phase: currentPhase,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, pilotMsg, staticMsg]);
      setTextInput('');
      playRadioStaticBurst();
      return;
    }

    // COCKPIT SQUAWK VERIFICATION
    let squawkCleared = currentStep.expectedSquawk ? pilotSquawk === currentStep.expectedSquawk : true;

    // Auto-dial transponder if pilot reads back or types the correct squawk code
    if (!squawkCleared && currentStep.expectedSquawk) {
      const match = textMsg.match(/\b\d{4}\b/);
      if (match && match[0] === currentStep.expectedSquawk) {
        setPilotSquawk(currentStep.expectedSquawk);
        squawkCleared = true;
      }
    }

    if (!squawkCleared && currentPhase !== 'preflight' && currentPhase !== 'atis') {
      // 1. Show pilot's message in chat and clear input immediately so it feels responsive
      const pilotMsg: ConversationMessage = {
        id: `pilot-${Date.now()}`,
        speaker: 'pilot',
        text: textMsg,
        phase: currentPhase,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, pilotMsg]);
      setTextInput('');

      // 2. Reply with ATC verification correction after a short delay
      setTimeout(() => {
        const callsignShort = callsign.length > 5 ? callsign.slice(-3) : callsign;
        const squawkVerifyText = `${callsignShort.toUpperCase()}, verify transponder code. Dial squawk ${targetSquawk.split('').join(' ')} in the transponder panel on the left.`;
        
        const correctionAtcMsg: ConversationMessage = {
          id: `atc-squawk-err-${Date.now()}`,
          speaker: 'atc',
          text: squawkVerifyText,
          phase: currentPhase,
          timestamp: new Date(),
          decoded: {
            meaning: `The controller noticed your transponder Squawk code does not match your assigned clearance.`,
            action: `Set your transponder squawk dial to "${targetSquawk}" in the left instrument panel, or include it in your text message.`,
            expectedReadback: `Squawking ${targetSquawk}, ${callsignShort}.`,
            terminology: [],
            readbackRequired: true
          }
        };
        
        setMessages(prev => [...prev, correctionAtcMsg]);
        playATCVoice(squawkVerifyText);
      }, 1500);
      return;
    }

    // Set evaluation status loader
    setIsEvaluating(true);
    let evaluation: any;

    try {
      if (serviceMode === 'local' && localAiOnline) {
        const ftdEval = await evaluateReadbackWithLocalAI(
          {
            apiBase: localApiBase,
            model: selectedLocalModel,
            scenarioId: activeScenarioId || undefined,
            currentPhase,
            callsign,
            departureIcao: selectedDep?.icaoCode,
            arrivalIcao: selectedArr?.icaoCode
          },
          currentStep.atcCall,
          textMsg
        );

        let grade: 'excellent' | 'good' | 'fair' | 'poor' = 'poor';
        if (ftdEval.score >= 90) grade = 'excellent';
        else if (ftdEval.score >= 75) grade = 'good';
        else if (ftdEval.score >= 50) grade = 'fair';

        evaluation = {
          accuracyScore: ftdEval.score,
          missingItems: ftdEval.accepted ? [] : ['Check FTD telemetry criteria or phraseology parameters.'],
          incorrectItems: [],
          phraseologyGrade: grade,
          feedback: ftdEval.feedback,
          mandatoryItemsPresent: ftdEval.accepted
        };
      } else {
        evaluation = evaluateReadback(textMsg, currentStep.expectedReadback, currentStep.expectedKeywords);
      }
    } catch (e) {
      console.warn("Evaluation failed, using offline regex fallback", e);
      evaluation = evaluateReadback(textMsg, currentStep.expectedReadback, currentStep.expectedKeywords);
    } finally {
      setIsEvaluating(false);
    }
    
    const pilotMsg: ConversationMessage = {
      id: `pilot-${Date.now()}`,
      speaker: 'pilot',
      text: textMsg,
      phase: currentPhase,
      timestamp: new Date(),
      evaluation
    };
    
    setMessages(prev => [...prev, pilotMsg]);
    setLastEvaluation(evaluation);
    setTextInput('');
    
    const hasCallsign = textInput.toLowerCase().includes(callsign.toLowerCase()) || textInput.toLowerCase().includes(callsign.toLowerCase().slice(-3));
    const hasHoldShort = currentStep.expectedKeywords.includes('hold short') ? textInput.toLowerCase().includes('hold short') : true;
    const passed = evaluation.accuracyScore >= 70 && hasCallsign && hasHoldShort;

    const xpReward = Math.round((evaluation.accuracyScore / 100) * 25);
    activeSession.score += evaluation.accuracyScore;
    activeSession.xpEarned += xpReward;
    activeSession.messagesCount += 2;
    activeSession.accuracyAvg = Math.round(activeSession.score / (activeSession.messagesCount / 2));
    
    if (passed) {
      const nextPhase = currentStep.nextPhase;
      const nextStep = script[nextPhase];
      
      if (nextPhase === 'departure') setHeadingVal(90);
      if (nextPhase === 'final') setHeadingVal(280);

      setTimeout(() => {
        setCurrentPhase(nextPhase);
        
        const nextAtcMsg: ConversationMessage = {
          id: `atc-${Date.now()}`,
          speaker: 'atc',
          text: nextStep.atcCall,
          phase: nextPhase,
          timestamp: new Date(),
          decoded: {
            meaning: nextStep.meaning,
            action: nextStep.action,
            expectedReadback: nextStep.expectedReadback,
            terminology: nextStep.terminology,
            readbackRequired: nextPhase !== 'completed'
          }
        };
        
        setMessages(prev => [...prev, nextAtcMsg]);
        playATCVoice(nextStep.atcCall);
        
        if (nextPhase === 'completed') {
          activeSession.xpEarned += 250;
          setTimeout(() => {
            onSessionComplete(activeSession.xpEarned, activeSession.accuracyAvg);
          }, 5000);
        }
      }, 1500);
    } else {
      setTimeout(() => {
        const callsignShort = callsign.length > 5 ? callsign.slice(-3) : callsign;
        let correctionText = '';
        
        if (!hasCallsign) {
          correctionText = `Aircraft transmitting, state your callsign.`;
        } else if (!hasHoldShort) {
          correctionText = `${callsignShort.toUpperCase()}, negative. Read back hold short instructions.`;
        } else {
          correctionText = `${callsignShort.toUpperCase()}, negative, readback incorrect. I say again: ${currentStep.expectedReadback}`;
        }
        
        const correctionAtcMsg: ConversationMessage = {
          id: `atc-correction-${Date.now()}`,
          speaker: 'atc',
          text: correctionText,
          phase: currentPhase,
          timestamp: new Date(),
          decoded: {
            meaning: `The controller detected a readback error and is correcting you. You must read it back correctly with your callsign to proceed.`,
            action: `Repeat the clearance correctly: "${currentStep.expectedReadback}"`,
            expectedReadback: currentStep.expectedReadback,
            terminology: currentStep.terminology,
            readbackRequired: true
          }
        };
        
        setMessages(prev => [...prev, correctionAtcMsg]);
        playATCVoice(correctionText);
      }, 1500);
    }
  };

  const renderAirportMap = (airport: Airport) => {
    let runways = airport.runways && airport.runways.length > 0 ? airport.runways : [
      { id: 'default', airportIcao: airport.icaoCode, leIdent: '09', heIdent: '27', lengthFt: 8000, widthFt: 150, surface: 'ASP', lighted: true, closed: false }
    ];

    let elev = airport.elevationFt;
    let city = airport.city;

    if (openAipDepData) {
      if (openAipDepData.runways && openAipDepData.runways.length > 0) {
        runways = openAipDepData.runways.map((rw: any, idx: number) => {
          const parts = (rw.designator || '09/27').split('/');
          const leIdent = parts[0] || '09';
          const heIdent = parts[1] || '27';
          return {
            id: `openaip-rw-${idx}`,
            airportIcao: airport.icaoCode,
            leIdent,
            heIdent,
            lengthFt: Math.round((rw.dimension?.length || 2500) * 3.28084),
            widthFt: Math.round((rw.dimension?.width || 45) * 3.28084),
            surface: rw.surface?.mainComposite === 1 ? 'CON' : 'ASP',
            lighted: true,
            closed: false
          };
        });
      }
      if (openAipDepData.elevation?.value !== undefined) {
        elev = Math.round(openAipDepData.elevation.value * 3.28084);
      }
      if (openAipDepData.name) {
        city = openAipDepData.name;
      }
    }

    const cx = 180;
    const cy = 105;
    const scaleLength = (len: number) => Math.min(240, Math.max(120, (len / 14000) * 220));

    return (
      <div className="w-full bg-black border border-[#2a2a2f] p-3.5 flex flex-col space-y-2 select-none rounded-none font-sans text-xs">
        <div className="flex justify-between items-center text-[10px] uppercase font-bold text-[#8a8a8f]">
          <span>Runway Diagram</span>
          <span className="text-white font-bold bg-black px-1.5 py-0.5 border border-[#2a2a2f]">{airport.icaoCode}</span>
        </div>
        <svg viewBox="0 0 360 210" className="w-full h-auto bg-black border border-[#2a2a2f] rounded-none overflow-hidden">
          {runways.map((rw, index) => {
            // Extract numeric runway designator to compute compass angle
            const num = parseInt(rw.leIdent.replace(/[^0-9]/g, '')) || 9;
            const heading = num * 10;
            
            // Map compass heading (North = 0) to standard coordinate plane (East = 0)
            const angleRad = (heading - 90) * Math.PI / 180;
            const len = scaleLength(rw.lengthFt || 8000);
            
            // Offset parallel runways (Left vs Right) slightly perpendicular to their path
            let offset = 0;
            if (rw.leIdent.includes('L')) offset = -14;
            if (rw.leIdent.includes('R')) offset = 14;
            if (rw.leIdent.includes('C')) offset = 0;
            
            const shiftAngle = angleRad + Math.PI / 2;
            const shiftX = Math.cos(shiftAngle) * offset;
            const shiftY = Math.sin(shiftAngle) * offset;
            
            const dx = Math.cos(angleRad) * (len / 2);
            const dy = Math.sin(angleRad) * (len / 2);
            
            const x1 = cx - dx + shiftX;
            const y1 = cy - dy + shiftY;
            const x2 = cx + dx + shiftX;
            const y2 = cy + dy + shiftY;
            
            // Outer threshold tags offset
            const label1X = x1 - Math.cos(angleRad) * 16;
            const label1Y = y1 - Math.sin(angleRad) * 16;
            const label2X = x2 + Math.cos(angleRad) * 16;
            const label2Y = y2 + Math.sin(angleRad) * 16;
            
            return (
              <g key={rw.id || index}>
                {/* Dark grey tarmac background */}
                <line 
                  x1={x1} y1={y1} x2={x2} y2={y2} 
                  stroke="#1e293b" 
                  strokeWidth="10" 
                  strokeLinecap="square"
                />
                {/* Main black asphalt runway layer */}
                <line 
                  x1={x1} y1={y1} x2={x2} y2={y2} 
                  stroke="#475569" 
                  strokeWidth="6" 
                  strokeLinecap="square"
                />
                {/* Dashed white runway centerline stripes */}
                <line 
                  x1={x1} y1={y1} x2={x2} y2={y2} 
                  stroke="#e2e8f0" 
                  strokeWidth="1" 
                  strokeDasharray="4, 6"
                />
                {/* Threshold labels */}
                <text 
                  x={label1X} y={label1Y + 3.5} 
                  fill="#94a3b8" 
                  fontSize="8.5" 
                  fontFamily="monospace"
                  textAnchor="middle"
                  className="font-extrabold"
                >
                  {rw.leIdent}
                </text>
                <text 
                  x={label2X} y={label2Y + 3.5} 
                  fill="#94a3b8" 
                  fontSize="8.5" 
                  fontFamily="monospace"
                  textAnchor="middle"
                  className="font-extrabold"
                >
                  {rw.heIdent}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="flex space-x-3 text-[9px] font-mono text-text-secondary justify-center pt-1 border-t border-white/5">
          <span>Elev: {elev || 0} ft</span>
          <span>•</span>
          <span>Runways: {runways.length}</span>
          <span>•</span>
          <span>City: {city}</span>
        </div>
      </div>
    );
  };

  const renderBriefings = () => {
    const selectedLesson = LESSONS.find(l => l.id === activeLessonId);

    if (selectedLesson) {
      return (
        <div className="w-full h-[210px] overflow-y-auto border border-[#2a2a2f] p-3 text-[11px] bg-black/60 font-sans space-y-3">
          <div className="flex justify-between items-center border-b border-white/10 pb-1.5 font-bold uppercase tracking-wider text-[9px]">
            <span className="text-[#06b6d4]">Briefing: {selectedLesson.title}</span>
            <button 
              type="button"
              onClick={() => setActiveLessonId(null)}
              className="text-[#8a8a8f] hover:text-white"
            >
              Back
            </button>
          </div>
          <div className="space-y-3">
            {selectedLesson.content.sections.map((sect, i) => (
              <div key={i} className="space-y-1">
                <span className="font-bold text-white block uppercase tracking-[0.5px]">Part {i+1}: {sect.title}</span>
                <p className="text-[#8a8a8f] leading-relaxed whitespace-pre-line font-normal">{sect.body}</p>
                {sect.example && (
                  <div className="bg-white/5 border border-white/10 p-2 font-mono text-[9px] text-[#f0f0fa] space-y-1.5 rounded mt-1.5">
                    <div><span className="text-[#8a8a8f]">ATC:</span> {sect.example.atcMessage}</div>
                    <div><span className="text-[#8a8a8f]">Pilot (Required Readback):</span> {sect.example.readback}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="w-full h-[210px] overflow-y-auto border border-[#2a2a2f] p-3 text-[11px] bg-black/60 font-sans space-y-2">
        <span className="text-[9px] uppercase font-bold text-[#8a8a8f] tracking-[1px] block border-b border-white/10 pb-1.5">
          Aviation Briefings Manual (Open Book)
        </span>
        <div className="space-y-1.5">
          {LESSONS.map(lesson => (
            <button
              key={lesson.id}
              type="button"
              onClick={() => setActiveLessonId(lesson.id)}
              className="w-full text-left py-1.5 px-2 hover:bg-white/5 border border-transparent hover:border-white/15 transition-all text-white font-semibold flex justify-between items-center text-[10px]"
            >
              <span className="truncate">{lesson.title}</span>
              <span className="text-[8px] uppercase tracking-wider text-[#8a8a8f] shrink-0 border border-white/10 px-1 py-0.2 ml-2 rounded">{lesson.difficulty}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col w-full relative min-h-0">
      
      {/* Slide-over Pilot Kneeboard Drawer */}
      {kneeboardOpen && (
        <div className="absolute top-0 right-0 z-50 w-96 h-full bg-[#0a0a0c]/98 border-l border-[#2a2a2f] p-5 overflow-y-auto flex flex-col justify-between font-sans text-xs shadow-2xl backdrop-blur-md">
          <div className="space-y-5">
            <div className="flex justify-between items-center border-b border-[#2a2a2f] pb-2">
              <span className="text-xs uppercase font-bold text-amber-500 flex items-center space-x-1.5">
                <span>📋</span>
                <span>Pilot Kneeboard Quick-Reference</span>
              </span>
              <button 
                type="button"
                onClick={() => setKneeboardOpen(false)} 
                className="text-xs text-[#8a8a8f] hover:text-white font-bold px-2 py-0.5 bg-black border border-[#2a2a2f] transition-all cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Readback Syntax Formula */}
            <div className="space-y-1.5 bg-[#eab308]/5 border border-[#eab308]/20 p-3">
              <span className="text-[10px] uppercase font-bold text-amber-500 block">Standard Readback Syntax Formula</span>
              <div className="font-mono text-[10px] text-white">
                <span className="text-amber-400">[ATC Command/Instruction]</span> + <span className="text-[#06b6d4]">[Your Callsign]</span>
              </div>
              <p className="text-[9px] text-[#8a8a8f] leading-normal mt-1">
                Example: "Cleared for takeoff Runway 27R, November One Seven Two Alfa Bravo."
              </p>
            </div>

            {/* Emergency Squawk Codes */}
            <div className="space-y-1.5 bg-red-950/10 border border-red-500/20 p-3">
              <span className="text-[10px] uppercase font-bold text-red-400 block">Emergency transponder squawks</span>
              <div className="grid grid-cols-1 gap-1 text-[10px] font-mono">
                <div className="flex justify-between border-b border-white/5 pb-0.5">
                  <span className="text-red-400 font-bold">7700</span>
                  <span className="text-white">General Emergency / Distress</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-0.5">
                  <span className="text-red-400 font-bold">7600</span>
                  <span className="text-white">Radio Failure / Lost Comms</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-red-400 font-bold">7500</span>
                  <span className="text-white">Hijack / Unlawful Interference</span>
                </div>
              </div>
            </div>

            {/* Brevity Glossary */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-[#8a8a8f] block">ATC Brevity Glossary</span>
              <div className="bg-black border border-[#2a2a2f] divide-y divide-[#2a2a2f] text-[10px]">
                {[
                  ['ROGER', 'I have received all of your last transmission.'],
                  ['WILCO', 'I understand your message and will comply (ROGER + WILL COMPLY).'],
                  ['STANDBY', 'Please wait, I am busy.'],
                  ['SAY AGAIN', 'Repeat your last transmission.'],
                  ['AFFIRMATIVE', 'Yes / Correct.'],
                  ['NEGATIVE', 'No / Incorrect / Permission not granted.'],
                ].map(([term, meaning]) => (
                  <div key={term} className="p-2 flex flex-col space-y-0.5">
                    <span className="font-bold text-white font-mono">{term}</span>
                    <span className="text-[#8a8a8f]">{meaning}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Phonetic Alphabet Dictionary Table */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-[#8a8a8f] block">Phonetic Alphabet Dictionary</span>
              <div className="border border-[#2a2a2f] max-h-52 overflow-y-auto select-none bg-black">
                <table className="w-full text-[10px] border-collapse text-left">
                  <thead>
                    <tr className="bg-neutral-900 text-[#8a8a8f] font-bold border-b border-[#2a2a2f]">
                      <th className="p-1 px-2">Letter</th>
                      <th className="p-1">Code Word</th>
                      <th className="p-1">Pronunciation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2a2a2f] font-mono">
                    {[
                      ['A', 'Alfa', 'AL-fah'],
                      ['B', 'Bravo', 'BRAH-voh'],
                      ['C', 'Charlie', 'CHAR-lee'],
                      ['D', 'Delta', 'DELL-tah'],
                      ['E', 'Echo', 'ECK-oh'],
                      ['F', 'Foxtrot', 'FOKS-trot'],
                      ['G', 'Golf', 'GOLF'],
                      ['H', 'Hotel', 'HOH-tell'],
                      ['I', 'India', 'IN-dee-ah'],
                      ['J', 'Juliett', 'JEW-lee-ETT'],
                      ['K', 'Kilo', 'KEY-loh'],
                      ['L', 'Lima', 'LEE-mah'],
                      ['M', 'Mike', 'MIKE'],
                      ['N', 'November', 'NOH-vem-ber'],
                      ['O', 'Oscar', 'OSS-cah'],
                      ['P', 'Papa', 'PAH-pah'],
                      ['Q', 'Quebec', 'keh-BECK'],
                      ['R', 'Romeo', 'ROW-me-oh'],
                      ['S', 'Sierra', 'see-AIR-rah'],
                      ['T', 'Tango', 'TANG-go'],
                      ['U', 'Uniform', 'YOU-nee-form'],
                      ['V', 'Victor', 'VIK-tah'],
                      ['W', 'Whiskey', 'WISS-key'],
                      ['X', 'X-ray', 'ECKS-RAY'],
                      ['Y', 'Yankee', 'YANG-key'],
                      ['Z', 'Zulu', 'ZOO-loo']
                    ].map(([l, word, pron]) => (
                      <tr key={l} className="hover:bg-neutral-900/50">
                        <td className="p-1 px-2 text-[#06b6d4] font-bold">{l}</td>
                        <td className="p-1 text-white font-semibold">{word}</td>
                        <td className="p-1 text-[#8a8a8f]">{pron}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
          <div className="bg-amber-950/10 border border-amber-500/20 p-3 text-[9px] leading-relaxed text-amber-500/80 mt-4 font-sans">
            <strong>Brevity Rule:</strong> Keep transmissions brief and stick strictly to standard formats to keep the frequency clear.
          </div>
        </div>
      )}

      {/* Slide-over NATO Phonetic Cheat Panel */}
      {cheatPanelOpen && (
        <div className="absolute top-0 right-0 z-50 w-72 h-full bg-bg-secondary/95 border-l border-white/10 p-5 overflow-y-auto animate-slide-right flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="text-xs uppercase font-bold text-blue-400 flex items-center space-x-1">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Radio cheat sheet</span>
              </span>
              <button 
                onClick={() => setCheatPanelOpen(false)} 
                className="text-xs text-text-secondary hover:text-text-primary font-bold px-2 py-0.5 bg-bg-tertiary rounded"
              >
                Close
              </button>
            </div>
            
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
              <span className="text-[10px] uppercase font-bold text-text-secondary">NATO Letters & Spelling</span>
              <div className="grid grid-cols-2 gap-1 text-xs">
                {[['A', 'Alfa'], ['B', 'Bravo'], ['C', 'Charlie'], ['D', 'Delta'], ['E', 'Echo'], ['F', 'Foxtrot'], ['G', 'Golf'], ['H', 'Hotel'], ['I', 'India'], ['J', 'Juliett'], ['K', 'Kilo'], ['L', 'Lima'], ['M', 'Mike'], ['N', 'November'], ['O', 'Oscar'], ['P', 'Papa'], ['Q', 'Quebec'], ['R', 'Romeo'], ['S', 'Sierra'], ['T', 'Tango'], ['U', 'Uniform'], ['V', 'Victor'], ['W', 'Whiskey'], ['X', 'X-ray'], ['Y', 'Yankee'], ['Z', 'Zulu']].map(([l, word]) => (
                  <div key={l} className="flex justify-between bg-bg-tertiary/40 px-2 py-1.5 rounded border border-white/5 font-mono">
                    <span className="text-blue-400 font-bold">{l}</span>
                    <span className="text-text-primary">{word}</span>
                  </div>
                ))}
              </div>

              <span className="text-[10px] uppercase font-bold text-text-secondary block mt-4">Standard Numbers</span>
              <div className="grid grid-cols-2 gap-1 text-xs">
                {[['0', 'ZEE-ro'], ['1', 'WUN'], ['2', 'TOO'], ['3', 'TREE'], ['4', 'FOW-er'], ['5', 'FIFE'], ['6', 'SIX'], ['7', 'SEV-en'], ['8', 'AIT'], ['9', 'NIN-er']].map(([num, speak]) => (
                  <div key={num} className="flex justify-between bg-bg-tertiary/40 px-2 py-1.5 rounded border border-white/5 font-mono">
                    <span className="text-amber-400 font-bold">{num}</span>
                    <span className="text-text-primary">{speak}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="bg-blue-900/10 border border-blue-500/20 p-3 rounded-lg text-[10px] leading-relaxed text-blue-400">
            <strong>Pro Tip:</strong> Rehearse spelling out your callsign (e.g. <em>N172AB</em> = "November One Seven Two Alfa Bravo") before keying the mic!
          </div>
        </div>
      )}

      {inSetup ? (
        /* Configuration Setup Panel */
        <div className="flex-grow overflow-y-auto p-4 md:p-8 relative">
          {/* Moving Telemetry Starfield Background (CORS & Offline Proof) */}
          <SpaceBackground />
          {/* Dark scrim for high contrast */}
          <div className="absolute inset-0 bg-black/75 z-0" />
          
          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 z-10 animate-slide-up">
            
            {/* Setup Form (spans 2 columns) */}
            <div className="lg:col-span-2 border border-[#2a2a2f] p-6 md:p-8 space-y-6 bg-black/55 backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-[#2a2a2f] pb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 border border-[#2a2a2f] bg-black/45 text-white">
                    <Radio className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h1 className="text-lg md:text-xl font-bold tracking-[1px] uppercase text-white font-sans">Scenario Operations</h1>
                    <p className="text-xs text-[#8a8a8f] font-mono uppercase">Setup brevity checks, transponders, and flight plans</p>
                  </div>
                </div>

                {/* Dynamic METAR Indicator */}
                <div className="flex flex-col items-end hidden sm:flex">
                  <span className="text-[10px] uppercase font-bold text-white tracking-[1px] flex items-center space-x-1">
                    <Wind className="w-3.5 h-3.5 animate-spin" />
                    <span>METAR Synced</span>
                  </span>
                  <span className="font-mono text-[9px] text-[#8a8a8f] select-none mt-1 truncate max-w-xs">{metarString}</span>
                </div>
              </div>

              {/* Scenario Selector */}
              <div className="space-y-2 font-sans text-xs relative">
                <label className="text-[10px] uppercase font-bold tracking-[1.5px] text-[#8a8a8f] block">Scenario Type</label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsScenarioDropdownOpen(!isScenarioDropdownOpen)}
                    className="w-full flex items-center justify-between bg-black border border-[#2a2a2f] px-3 py-2 text-white text-sm focus:outline-none focus:border-white font-sans rounded-none text-left"
                  >
                    <span className="truncate">
                      {selectedScenarioId 
                        ? `${TEST_SCENARIOS.find(s => s.id === selectedScenarioId)?.name} - (${TEST_SCENARIOS.find(s => s.id === selectedScenarioId)?.aircraftType} / ${TEST_SCENARIOS.find(s => s.id === selectedScenarioId)?.flightRules.toUpperCase()} / ${TEST_SCENARIOS.find(s => s.id === selectedScenarioId)?.difficulty.toUpperCase()})`
                        : "Standard Airliner Run (Manual Parameters)"}
                    </span>
                    <span className="ml-2 text-[#8a8a8f] text-[10px]">▼</span>
                  </button>

                  {isScenarioDropdownOpen && (
                    <div className="absolute z-50 left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-black border border-[#2a2a2f] rounded-none divide-y divide-[#1a1a1f] shadow-2xl">
                      <button
                        type="button"
                        onClick={() => {
                          handleScenarioChange("");
                          setIsScenarioDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-[#8a8a8f] hover:bg-neutral-900 hover:text-white transition"
                      >
                        Standard Airliner Run (Manual Parameters)
                      </button>
                      {TEST_SCENARIOS.map((scenario) => (
                        <button
                          key={scenario.id}
                          type="button"
                          onClick={() => {
                            handleScenarioChange(scenario.id);
                            setIsScenarioDropdownOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-neutral-900 transition flex flex-col space-y-0.5"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-white text-xs">{scenario.name}</span>
                            <span className="text-[9px] text-[#8a8a8f] uppercase tracking-wider">{scenario.aircraftType}</span>
                          </div>
                          <span className="text-[10px] text-[#6a6a6f]">{scenario.flightRules.toUpperCase()} / {scenario.difficulty.toUpperCase()}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {selectedScenarioId && (
                  <div className="text-xs text-[#8a8a8f] bg-black/40 border border-[#2a2a2f] p-4 space-y-3 mt-2">
                    <p className="leading-relaxed">{TEST_SCENARIOS.find(s => s.id === selectedScenarioId)?.description}</p>
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[9px] font-bold uppercase tracking-[1.5px] text-white block">
                        Mission Card Objectives:
                      </span>
                      {TEST_SCENARIOS.find(s => s.id === selectedScenarioId)?.objectives.map((obj, i) => (
                        <div key={i} className="text-[11px] text-[#f0f0fa] flex items-center space-x-1.5 pl-1.5">
                          <span className="text-white font-bold">•</span>
                          <span>{obj}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-sans text-xs">
                {/* Aircraft Select */}
                <AircraftAutocomplete
                  label="Select Vehicle"
                  selectedAircraft={selectedAircraft}
                  onSelect={setSelectedAircraft}
                  allAircraft={aircraftList}
                />

                {/* Callsign Input */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-[1.5px] text-[#8a8a8f] block">Crew Callsign</label>
                  <input 
                    type="text" 
                    className="w-full bg-black border border-[#2a2a2f] px-3 py-2 text-white focus:outline-none focus:border-white font-mono uppercase rounded-none"
                    value={callsign}
                    onChange={(e) => setCallsign(e.target.value.replace(/[^A-Za-z0-9]/g, ''))}
                    placeholder="e.g. STARLINK1"
                  />
                </div>

                {/* Departure Airport Autocomplete */}
                <AirportAutocomplete
                  label="Departure Airport"
                  selectedAirport={selectedDep}
                  onSelect={setSelectedDep}
                  allAirports={airportsList}
                />

                {/* Arrival Airport Autocomplete */}
                <AirportAutocomplete
                  label="Arrival Airport"
                  selectedAirport={selectedArr}
                  onSelect={setSelectedArr}
                  allAirports={airportsList.filter(ap => ap.icaoCode !== selectedDep.icaoCode)}
                />

                {/* Flight Rules */}
                <div className="space-y-2 col-span-1 md:col-span-2">
                  <label className="text-[10px] uppercase font-bold tracking-[1.5px] text-[#8a8a8f] block">Flight Rules</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      type="button"
                      onClick={() => setRules('vfr')}
                      className={`px-4 py-2 border text-xs font-bold tracking-[1px] uppercase transition-all rounded-full ${
                        rules === 'vfr' 
                          ? 'bg-white border-white text-black' 
                          : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:border-white hover:text-white'
                      }`}
                    >
                      VFR (Visual)
                    </button>
                    <button 
                      type="button"
                      onClick={() => setRules('ifr')}
                      className={`px-4 py-2 border text-xs font-bold tracking-[1px] uppercase transition-all rounded-full ${
                        rules === 'ifr' 
                          ? 'bg-white border-white text-black' 
                          : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:border-white hover:text-white'
                      }`}
                    >
                      IFR (Instrument)
                    </button>
                  </div>
                </div>
              </div>

              {/* WEATHER & ENVIRONMENT SETTINGS */}
              <div className="border border-[#2a2a2f] p-5 space-y-4 font-sans text-xs bg-black/35">
                <div className="flex items-center space-x-2 border-b border-[#2a2a2f] pb-2">
                  <Wind className="w-4 h-4 text-white" />
                  <h2 className="text-[10px] uppercase font-bold tracking-[1.5px] text-white">Weather & Environment</h2>
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] uppercase font-bold tracking-[1.5px] text-[#8a8a8f] block">Select Weather Mode</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      type="button"
                      onClick={() => setWeatherMode('realtime')}
                      className={`px-4 py-2 border text-xs font-bold tracking-[1px] uppercase transition-all rounded-full ${
                        weatherMode === 'realtime' 
                          ? 'bg-white border-white text-black' 
                          : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:border-white hover:text-white'
                      }`}
                    >
                      🌐 Real-Time METAR (Sync)
                    </button>
                    <button 
                      type="button"
                      onClick={() => {
                        setWeatherMode('custom');
                        // set default baseline custom weather values
                        setMetarString(`${selectedDep.icaoCode} 091530Z CUSTOM WIND METAR`);
                      }}
                      className={`px-4 py-2 border text-xs font-bold tracking-[1px] uppercase transition-all rounded-full ${
                        weatherMode === 'custom' 
                          ? 'bg-white border-white text-black' 
                          : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:border-white hover:text-white'
                      }`}
                    >
                      ⚙️ Custom Environment
                    </button>
                  </div>
                </div>

                {weatherMode === 'custom' ? (
                  <div className="space-y-4 pt-2 border-t border-white/5 font-mono">
                    {/* Wind Direction Slider */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-[#8a8a8f] uppercase font-bold">
                        <span>Wind Direction (Bearing)</span>
                        <span className="text-white">{windDir.toString().padStart(3, '0')}°</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="359"
                        value={windDir}
                        onChange={(e) => {
                          const dir = parseInt(e.target.value);
                          setWindDir(dir);
                          const timeStr = new Date().toISOString().substring(11,16).replace(':', '') + 'Z';
                          setMetarString(`${selectedDep.icaoCode} ${timeStr} ${dir.toString().padStart(3, '0')}${windSpeed}KT 10SM CLR 15/10 A${Math.round(altimeter*100)}`);
                        }}
                        className="w-full h-1 bg-[#2a2a2f] rounded-lg appearance-none cursor-pointer accent-white"
                      />
                    </div>

                    {/* Wind Speed Slider */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-[#8a8a8f] uppercase font-bold">
                        <span>Wind Velocity (Speed)</span>
                        <span className="text-white">{windSpeed} Knots</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="60"
                        value={windSpeed}
                        onChange={(e) => {
                          const speed = parseInt(e.target.value);
                          setWindSpeed(speed);
                          const timeStr = new Date().toISOString().substring(11,16).replace(':', '') + 'Z';
                          setMetarString(`${selectedDep.icaoCode} ${timeStr} ${windDir.toString().padStart(3, '0')}${speed}KT 10SM CLR 15/10 A${Math.round(altimeter*100)}`);
                        }}
                        className="w-full h-1 bg-[#2a2a2f] rounded-lg appearance-none cursor-pointer accent-white"
                      />
                    </div>

                    {/* Altimeter Slider */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-[#8a8a8f] uppercase font-bold">
                        <span>Altimeter setting (Barometric pressure)</span>
                        <span className="text-white">{altimeter.toFixed(2)} inHg</span>
                      </div>
                      <input 
                        type="range" 
                        min="28.50" 
                        max="31.50"
                        step="0.01"
                        value={altimeter}
                        onChange={(e) => {
                          const alt = parseFloat(e.target.value);
                          setAltimeter(alt);
                          const timeStr = new Date().toISOString().substring(11,16).replace(':', '') + 'Z';
                          setMetarString(`${selectedDep.icaoCode} ${timeStr} ${windDir.toString().padStart(3, '0')}${windSpeed}KT 10SM CLR 15/10 A${Math.round(alt*100)}`);
                        }}
                        className="w-full h-1 bg-[#2a2a2f] rounded-lg appearance-none cursor-pointer accent-white"
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-[#8a8a8f] italic pt-1.5 border-t border-white/5 leading-relaxed font-mono">
                    ✓ Weather dynamically synchronized with real-time airport ground telemetry coordinates using the Open-Meteo API link.
                  </p>
                )}
              </div>

              {/* HIGH-FIDELITY SPEECH ENGINE SELECTOR */}
              <div className="border border-[#2a2a2f] p-5 space-y-4 font-sans text-xs bg-black/35">
                <div className="flex items-center space-x-2 border-b border-[#2a2a2f] pb-2">
                  <Laptop className="w-4 h-4 text-white" />
                  <h2 className="text-[10px] uppercase font-bold tracking-[1.5px] text-white">Radio Communication Channels</h2>
                </div>
                <p className="text-xs text-[#8a8a8f] leading-relaxed">
                  Configure speech synthesis (TTS) and voice transcription (STT) processors.
                </p>

                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSaveServiceMode('browser')}
                    className={`px-2 py-2.5 border text-xs font-bold tracking-[1px] uppercase transition-all rounded-full ${
                      serviceMode === 'browser' 
                        ? 'bg-white border-white text-black' 
                        : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:border-white hover:text-white'
                    }`}
                  >
                    🌐 Browser
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => handleSaveServiceMode('local')}
                    className={`px-2 py-2.5 border text-xs font-bold tracking-[1px] uppercase transition-all rounded-full ${
                      serviceMode === 'local' 
                        ? 'bg-white border-white text-black' 
                        : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:border-white hover:text-white'
                    }`}
                  >
                    🖥️ Local OS
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => handleSaveServiceMode('openai')}
                    className={`px-2 py-2.5 border text-xs font-bold tracking-[1px] uppercase transition-all rounded-full ${
                      serviceMode === 'openai' 
                        ? 'bg-white border-white text-black' 
                        : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:border-white hover:text-white'
                    }`}
                  >
                    ☁️ OpenAI API
                  </button>
                {serviceMode === 'browser' && (
                  <p className="text-[10px] text-green-400 font-mono italic">
                    📢 Tip: Browser mode processes evaluations instantly for real-time ATC talkbacks.
                  </p>
                )}
              </div>

              {serviceMode === 'local' && (
                  <div className="space-y-3 pt-2 font-mono text-xs">
                    <div className="bg-black/45 border border-[#2a2a2f] p-3 text-[#8a8a8f] leading-relaxed">
                      🚀 Ollama / LocalAI compatible endpoint. Active evaluator will route through local LLM parameters.
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-white tracking-[1.5px] block">Local Base URL</label>
                      <input 
                        type="text"
                        value={localApiBase}
                        onChange={(e) => handleSaveLocalApiBase(e.target.value)}
                        placeholder="e.g. http://localhost:11434/v1"
                        className="w-full bg-black border border-[#2a2a2f] px-3 py-2 text-white focus:outline-none focus:border-white rounded-none"
                      />
                    </div>
                    {/* Local AI Health Status */}
                    <div className={`flex items-center space-x-2 text-[10px] font-bold px-2 py-1.5 border ${
                      localAiOnline
                        ? 'bg-green-500/10 border-green-500 text-green-400'
                        : 'bg-red-500/10 border-red-500 text-red-400'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${localAiOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                      <span>{localAiOnline ? `Online (${localAiServerType}) — ${localAiModels.length} models` : 'Offline — verify local server status'}</span>
                    </div>
                    {/* Model Selector */}
                    {localAiOnline && localAiModels.length > 0 && (
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-white tracking-[1.5px] block">AI Model</label>
                        <select
                          value={selectedLocalModel}
                          onChange={(e) => setSelectedLocalModel(e.target.value)}
                          className="w-full bg-black border border-[#2a2a2f] px-3 py-2 text-white focus:outline-none focus:border-white rounded-none"
                        >
                          {localAiModels.map(m => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {/* Generic Voice Preset Selector */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 font-mono text-xs">
                  {serviceMode === 'openai' && (
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-white tracking-[1.5px] block">OpenAI Key</label>
                      <input 
                        type="password"
                        value={openAiApiKey}
                        onChange={(e) => handleSaveApiKey(e.target.value)}
                        placeholder="sk-proj-..."
                        className="w-full bg-black border border-[#2a2a2f] px-3 py-2 text-white focus:outline-none focus:border-white rounded-none"
                      />
                    </div>
                  )}
                  
                  <div className="space-y-1 col-span-1">
                    <label className="text-[9px] uppercase font-bold text-white tracking-[1.5px] block">Voice Preset</label>
                    <select 
                      value={selectedVoicePreset}
                      onChange={(e) => handleSaveVoicePreset(e.target.value)}
                      className="w-full bg-black border border-[#2a2a2f] px-3 py-2 text-white focus:outline-none focus:border-white rounded-none"
                    >
                      <option value="sesame-csm">Sesame CSM (Natural Voice)</option>
                      <option value="vibevoice">Microsoft Vibe (Natural Neural)</option>
                      <option value="microsoft-aria">Microsoft Aria (Natural Female)</option>
                      <option value="microsoft-guy">Microsoft Guy (Natural Male)</option>
                      <option value="onyx">Onyx (OpenAI Deep Male)</option>
                      <option value="alloy">Alloy (OpenAI Neutral)</option>
                      <option value="nova">Nova (OpenAI Female)</option>
                      <option value="echo">Echo (OpenAI Male)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* openAIP AERONAUTICAL CHART INTEGRATION */}
              <div className="border border-[#2a2a2f] p-5 space-y-4 font-sans text-xs bg-black/35">
                <div className="flex items-center space-x-2 border-b border-[#2a2a2f] pb-2">
                  <Eye className="w-4 h-4 text-white" />
                  <h2 className="text-[10px] uppercase font-bold tracking-[1.5px] text-white">openAIP Map Integration</h2>
                </div>
                <p className="text-xs text-[#8a8a8f] leading-relaxed">
                  Enter your free openAIP API key to display real aeronautical chart overlay layers (airspaces, airport indicators, navaids) directly onto the tactical radar map. Get a free key at <a href="https://www.openaip.net" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline font-extrabold">openaip.net</a>.
                </p>
                <div className="space-y-1 font-mono">
                  <label className="text-[9px] uppercase font-bold text-white tracking-[1.5px] block">openAIP Client API Key</label>
                  <input 
                    type="password"
                    value={openAipApiKey}
                    onChange={(e) => handleSaveOpenAipApiKey(e.target.value)}
                    placeholder="Enter openAIP token..."
                    className="w-full bg-black border border-[#2a2a2f] px-3 py-2 text-white focus:outline-none focus:border-white rounded-none"
                  />
                </div>
              </div>

              {/* Aircraft Fuel, Weight & Suitability Check */}
              {(() => {
                const distance = calculateDistanceNm(
                  selectedDep.latitude, selectedDep.longitude,
                  selectedArr.latitude, selectedArr.longitude
                );

                const getAircraftCruiseSpeedKts = (category: string) => {
                  switch (category) {
                    case 'JET': return 450;
                    case 'MILITARY': return 620;
                    case 'TURBOPROP': return 250;
                    case 'SPACE': return 2500;
                    case 'HELI': return 110;
                    case 'SEP':
                    case 'MEP':
                    default:
                      return 130;
                  }
                };

                const calculateBearing = (lat1: number, lon1: number, lat2: number, lon2: number) => {
                  const dLon = (lon2 - lon1) * Math.PI / 180;
                  const lat1Rad = lat1 * Math.PI / 180;
                  const lat2Rad = lat2 * Math.PI / 180;
                  const y = Math.sin(dLon) * Math.cos(lat2Rad);
                  const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) - Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);
                  const brng = Math.atan2(y, x) * 180 / Math.PI;
                  return Math.round((brng + 360) % 360);
                };

                const cruiseSpeed = getAircraftCruiseSpeedKts(selectedAircraft.category);
                const bearing = calculateBearing(
                  selectedDep.latitude, selectedDep.longitude,
                  selectedArr.latitude, selectedArr.longitude
                );

                // Wind angle relative to flight bearing
                const relWindAngle = (windDir - bearing + 180) % 360;
                const relWindAngleRad = relWindAngle * Math.PI / 180;
                const headwindKts = Math.round(windSpeed * Math.cos(relWindAngleRad));
                
                // Ground speed = True Airspeed - Headwind (or + Tailwind)
                const groundSpeed = Math.max(10, cruiseSpeed - headwindKts);
                
                // Duration
                const durationHrs = distance / groundSpeed;
                const hours = Math.floor(durationHrs);
                const minutes = Math.round((durationHrs - hours) * 60);

                const rangeLimit = selectedAircraft.maxRangeNm || 500;
                const maxFuel = selectedAircraft.maxFuelGal || 50;
                const mtow = selectedAircraft.mtowLbs || 2500;
                const emptyWeight = selectedAircraft.emptyWeightLbs || 1500;
                const fuelWeightLbs = Math.round(maxFuel * 6.0); // Aviation fuel is ~6 lbs/gallon
                const maxPayloadLbs = mtow - emptyWeight - fuelWeightLbs;
                
                const isOverLimit = distance > rangeLimit;

                return (
                  <div className="border border-[#2a2a2f] p-5 space-y-4 font-sans text-xs bg-black/35">
                    <div className="flex items-center justify-between border-b border-[#2a2a2f] pb-2">
                      <span className="text-[10px] uppercase font-bold tracking-[1.5px] text-white">
                        Weight, Fuel & Flight Suitability Check
                      </span>
                      <span className="text-[9px] text-[#06b6d4] font-mono font-bold uppercase">
                        Cruise Speed: {cruiseSpeed} KT (TAS)
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                      <div className="border border-[#2a2a2f] bg-black/40 p-2.5">
                        <span className="text-[8px] uppercase font-bold text-[#8a8a8f] block">Flight Distance</span>
                        <span className="text-white font-bold block mt-1">{distance} NM</span>
                      </div>
                      <div className="border border-[#2a2a2f] bg-black/40 p-2.5 bg-cyan-950/15 border-cyan-500/20">
                        <span className="text-[8px] uppercase font-bold text-[#06b6d4] block">Est. Duration</span>
                        <span className="text-white font-bold block mt-1">
                          {hours > 0 ? `${hours}h ` : ''}{minutes}m
                        </span>
                      </div>
                      <div className="border border-[#2a2a2f] bg-black/40 p-2.5">
                        <span className="text-[8px] uppercase font-bold text-[#8a8a8f] block">Est. Ground Speed</span>
                        <span className="text-white font-bold block mt-1">
                          {groundSpeed} KT 
                          <span className="text-[9px] text-[#8a8a8f] font-normal block">
                            ({headwindKts > 0 ? `${headwindKts}kt headwind` : `${Math.abs(headwindKts)}kt tailwind`})
                          </span>
                        </span>
                      </div>
                      <div className="border border-[#2a2a2f] bg-black/40 p-2.5">
                        <span className="text-[8px] uppercase font-bold text-[#8a8a8f] block">Max Takeoff Wt</span>
                        <span className="text-white font-bold block mt-1">{mtow} LBS</span>
                      </div>
                    </div>

                    {isOverLimit ? (
                      <div className="bg-red-950/20 border border-red-500/30 p-4 space-y-2">
                        <span className="text-[10px] font-bold text-red-400 uppercase tracking-[1px] block">
                          ⚠️ RANGE / FUEL LIMIT WARNING
                        </span>
                        <p className="text-[#8a8a8f] leading-relaxed text-[11px]">
                          This flight covers <strong className="text-white">{distance} NM</strong>, but the selected aircraft (<strong className="text-white">{selectedAircraft.name}</strong>) has a maximum range of <strong className="text-white">{rangeLimit} NM</strong>. Flying this route directly will result in fuel starvation. 
                        </p>
                        <p className="text-[10px] text-yellow-400 italic">
                          * Note: You may still initialize the simulation for local ATC phraseology practice, but structural limits prevent a non-stop journey.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-green-950/10 border border-green-500/20 p-4 space-y-1">
                        <span className="text-[10px] font-bold text-green-400 uppercase tracking-[1px] block">
                          ✓ FLIGHT PATH SUITABLE
                        </span>
                        <p className="text-[#8a8a8f] leading-relaxed text-[11px]">
                          The direct flight path is within the aircraft's maximum range of {rangeLimit} NM with a maximum estimated payload allowance of <strong className="text-white">{maxPayloadLbs} lbs</strong> (Ferry reserve fuel margin included).
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Action buttons */}
              <div className="flex space-x-4 mt-6">
                <button 
                  type="button"
                  onClick={onBackToDashboard}
                  className="spacex-btn-ghost flex-1"
                >
                  Exit to Dashboard
                </button>
                <button 
                  type="button"
                  onClick={handleStartSession}
                  className="spacex-btn-filled flex-1 flex items-center justify-center space-x-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Mission</span>
                </button>
              </div>
            </div>

            {/* Live Traffic Map (spans 1 column on right) */}
            <div className="border border-[#2a2a2f] p-5 flex flex-col space-y-4 bg-black/55 backdrop-blur-sm">
              <div className="flex items-center space-x-2 border-b border-[#2a2a2f] pb-2 font-sans text-xs">
                <Eye className="w-4 h-4 text-white animate-pulse" />
                <h3 className="text-xs uppercase font-bold text-white tracking-[1.5px]">Live Telemetry Radar</h3>
              </div>
              <p className="text-[11px] text-[#8a8a8f] leading-relaxed">
                Click airfield nodes on the active grid to configure departure (DEP) and arrival (ARR) vectors.
              </p>
              
              <div className="flex-1 min-h-[350px]">
                <InteractiveRadarMap 
                  departureAirport={selectedDep} 
                  arrivalAirport={selectedArr}
                  onSelectDeparture={setSelectedDep}
                  onSelectArrival={setSelectedArr}
                  interactive={true}
                  activeScenarioId={activeScenarioId}
                  openAipApiKey={openAipApiKey}
                  onSyncOpenAipData={setOpenAipDepData}
                />
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* Active Simulation Panel */
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* LEFT PANEL: Flight Status Panel & Cockpit Instruments */}
          <div className="w-full md:w-80 bg-black border-b md:border-b-0 md:border-r border-[#2a2a2f] p-5 flex flex-col shrink-0 space-y-6 overflow-y-auto font-sans">
            {/* Call Info */}
            <div className="flex items-center justify-between w-full text-xs uppercase font-bold tracking-[1px]">
              <div className="flex items-center space-x-3">
                <div className="p-1.5 border border-[#2a2a2f] bg-black text-white">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[10px] text-[#8a8a8f] block tracking-[1.2px]">Flight Callsign</h3>
                  <span className="font-mono text-xs font-bold text-white block mt-0.5">{callsign}</span>
                </div>
              </div>
              <button
                onClick={() => setCheatPanelOpen(true)}
                className="flex items-center space-x-1 px-3 py-1.5 border border-[#2a2a2f] text-[9px] text-[#8a8a8f] hover:text-white transition-all bg-black"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Spelling Help</span>
              </button>
            </div>

            {/* COCKPIT INSTRUMENTS BLOCK */}
            <div className="hidden md:flex flex-col space-y-4 border-t border-[#2a2a2f] pt-4 font-sans text-xs">
              <h3 className="text-[10px] uppercase font-bold tracking-[1.5px] text-[#8a8a8f]">[ Cockpit Telemetry ]</h3>
              
              <div className="grid grid-cols-2 gap-3">
                {/* Heading Indicator Compass Dial */}
                <div className="border border-[#2a2a2f] bg-black/45 p-3 flex flex-col items-center justify-center space-y-2 relative overflow-hidden">
                  <span className="text-[9px] uppercase font-bold tracking-[1.2px] text-[#8a8a8f]">Heading</span>
                  <div 
                    className="w-16 h-16 rounded-full border border-[#2a2a2f] bg-black flex items-center justify-center relative transition-transform duration-1000"
                    style={{ transform: `rotate(-${headingVal}deg)` }}
                  >
                    <div className="absolute top-0.5 text-[8px] font-bold text-white">N</div>
                    <div className="absolute right-0.5 text-[8px] font-bold text-[#8a8a8f]">E</div>
                    <div className="absolute bottom-0.5 text-[8px] font-bold text-[#8a8a8f]">S</div>
                    <div className="absolute left-0.5 text-[8px] font-bold text-[#8a8a8f]">W</div>
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                  <div className="flex items-center justify-between w-full px-1 pt-0.5 text-[10px] font-bold">
                    <span className="font-mono text-white">{headingVal.toString().padStart(3, '0')}°</span>
                    <span className="font-mono text-white border border-[#2a2a2f] px-1.5 py-0.5 bg-black">
                      M {activeSession ? liveTelemetry.mach.toFixed(2) : '0.00'}
                    </span>
                  </div>
                </div>

                {/* Digital Transponder Squawk Keyer */}
                <div className="border border-[#2a2a2f] bg-black/45 p-3 flex flex-col items-center justify-between space-y-2">
                  <span className="text-[9px] uppercase font-bold tracking-[1.2px] text-[#8a8a8f]">XPDR Code</span>
                  <div className="flex flex-col items-center w-full">
                    <input 
                      type="text" 
                      maxLength={4}
                      value={pilotSquawk}
                      onChange={(e) => setPilotSquawk(e.target.value.replace(/[^0-7]/g, ''))}
                      className={`w-full text-center bg-black border font-mono text-xs tracking-widest font-bold py-1 px-1.5 focus:outline-none focus:border-white ${
                        pilotSquawk === targetSquawk ? 'border-white text-white' : 'border-red-500 text-red-400 animate-pulse'
                      }`}
                    />
                    <span className="text-[8px] text-[#8a8a8f] mt-1.5 uppercase font-bold tracking-[0.5px]">Target: {targetSquawk}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* TELEMETRY SENSOR GRID */}
            {activeSession && (
              <div className="hidden md:flex flex-col space-y-3 border-t border-[#2a2a2f] pt-4 font-sans text-xs">
                <h3 className="text-[10px] uppercase font-bold tracking-[1.5px] text-[#8a8a8f]">[ System Sensors ]</h3>
                <div className="grid grid-cols-2 gap-2 font-mono">
                  {/* EGT */}
                  <div className="border border-[#2a2a2f] bg-black/45 p-2.5 flex flex-col justify-between">
                    <span className="text-[8px] uppercase font-bold tracking-[1px] text-[#8a8a8f]">EGT</span>
                    <span className="text-xs font-bold text-white mt-1">
                      {liveTelemetry.egt}°C
                    </span>
                  </div>
                  {/* Fan Speed */}
                  <div className="border border-[#2a2a2f] bg-black/45 p-2.5 flex flex-col justify-between">
                    <span className="text-[8px] uppercase font-bold tracking-[1px] text-[#8a8a8f]">RPM SPEED</span>
                    <div className="flex flex-col mt-0.5 text-[9px] text-[#8a8a8f] font-bold leading-tight">
                      <span>N1: {Math.max(0, Math.min(100, (liveTelemetry.rpm * 0.0095))).toFixed(1)}%</span>
                      <span>N2: {Math.max(0, Math.min(100, (liveTelemetry.rpm * 0.009))).toFixed(1)}%</span>
                    </div>
                  </div>
                  {/* Hydraulic Pressure */}
                  <div className="border border-[#2a2a2f] bg-black/45 p-2.5 flex flex-col justify-between">
                    <span className="text-[8px] uppercase font-bold tracking-[1px] text-[#8a8a8f]">Hyd Press</span>
                    <span className={`text-xs font-bold mt-1 ${
                      liveTelemetry.hyd > 2800 ? 'text-white' : 'text-red-400 animate-pulse'
                    }`}>
                      {liveTelemetry.hyd} PSI
                    </span>
                  </div>
                  {/* Cabin Pressure */}
                  <div className="border border-[#2a2a2f] bg-black/45 p-2.5 flex flex-col justify-between">
                    <span className="text-[8px] uppercase font-bold tracking-[1px] text-[#8a8a8f]">Cabin Press</span>
                    <span className="text-xs font-bold text-white mt-1">
                      {liveTelemetry.cabin} PSI
                    </span>
                  </div>
                  
                  {/* Wind Direction / Velocity */}
                  <div className="border border-[#2a2a2f] bg-black/45 p-2.5 flex flex-col justify-between col-span-1">
                    <span className="text-[8px] uppercase font-bold tracking-[1px] text-[#8a8a8f]">WIND DIR / VEL</span>
                    <span className="text-xs font-bold text-[#06b6d4] mt-1">
                      {windDir.toString().padStart(3, '0')}° / {windSpeed} KT
                    </span>
                  </div>
                  
                  {/* Distance Remaining */}
                  <div className="border border-[#2a2a2f] bg-black/45 p-2.5 flex flex-col justify-between col-span-1">
                    <span className="text-[8px] uppercase font-bold tracking-[1px] text-[#8a8a8f]">DIST REMAINING</span>
                    <span className="text-xs font-bold text-white mt-1">
                      {(() => {
                        const totalDistance = calculateDistanceNm(
                          selectedDep.latitude, selectedDep.longitude,
                          selectedArr.latitude, selectedArr.longitude
                        );
                        switch(currentPhase) {
                          case 'preflight':
                          case 'atis':
                          case 'clearance':
                          case 'pushback':
                          case 'taxi_out':
                          case 'holding_short':
                          case 'takeoff':
                            return totalDistance;
                          case 'departure':
                            return Math.round(totalDistance * 0.85);
                          case 'enroute':
                            return Math.round(totalDistance * 0.50);
                          case 'approach':
                            return Math.round(totalDistance * 0.12);
                          case 'final':
                            return Math.round(totalDistance * 0.04);
                          case 'landing':
                            return Math.round(totalDistance * 0.01);
                          case 'taxi_in':
                          case 'parking':
                          case 'completed':
                          default:
                            return 0;
                        }
                      })()} NM
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Sidebar display tabs selection */}
            <div className="hidden md:flex border-t border-[#2a2a2f] pt-4 space-x-2 font-sans text-xs">
              <button 
                type="button" 
                onClick={() => setLeftPanelTab('runway')}
                className={`flex-1 py-2 border text-[9px] uppercase font-bold tracking-[1px] transition-all rounded-full ${
                  leftPanelTab === 'runway' 
                    ? 'bg-white border-white text-black font-extrabold' 
                    : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:text-white'
                }`}
              >
                Map
              </button>
              <button 
                type="button" 
                onClick={() => setLeftPanelTab('radar')}
                className={`flex-1 py-2 border text-[9px] uppercase font-bold tracking-[1px] transition-all rounded-full ${
                  leftPanelTab === 'radar' 
                    ? 'bg-white border-white text-black font-extrabold' 
                    : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:text-white'
                }`}
              >
                Radar
              </button>
              <button 
                type="button" 
                onClick={() => setLeftPanelTab('briefings')}
                className={`flex-1 py-2 border text-[9px] uppercase font-bold tracking-[1px] transition-all rounded-full ${
                  leftPanelTab === 'briefings' 
                    ? 'bg-white border-white text-black font-extrabold' 
                    : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:text-white'
                }`}
              >
                Book
              </button>
            </div>

            {/* Switchable Sidebar Content Panel */}
            <div className="hidden md:block">
              {leftPanelTab === 'runway' ? (
                renderAirportMap(selectedDep)
              ) : leftPanelTab === 'radar' ? (
                <div className="w-full h-[210px] rounded-none overflow-hidden border border-[#2a2a2f]">
                  <InteractiveRadarMap 
                    departureAirport={selectedDep} 
                    arrivalAirport={selectedArr}
                    interactive={false}
                    currentPhase={currentPhase}
                    activeScenarioId={activeScenarioId}
                    openAipApiKey={openAipApiKey}
                    onSyncOpenAipData={setOpenAipDepData}
                  />
                </div>
              ) : (
                renderBriefings()
              )}
            </div>

            {/* Route */}
            <div className="hidden md:block border-t border-[#2a2a2f] pt-4 space-y-3 font-sans text-xs">
              <h3 className="text-[10px] uppercase font-bold tracking-[1.5px] text-[#8a8a8f]">[ Route Details ]</h3>
              <div className="flex items-center justify-between text-xs bg-black border border-[#2a2a2f] p-3">
                <div>
                  <span className="font-mono block text-white font-bold">{selectedDep.icaoCode}</span>
                  <span className="text-[9px] text-[#8a8a8f] block truncate w-20">{selectedDep.city}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white" />
                <div className="text-right">
                  <span className="font-mono block text-white font-bold">{selectedArr.icaoCode}</span>
                  <span className="text-[9px] text-[#8a8a8f] block truncate w-20">{selectedArr.city}</span>
                </div>
              </div>
            </div>

            {/* COM1 Radio Tuning Controls */}
            <div className="border-t border-[#2a2a2f] pt-4 space-y-3 hidden md:block font-sans text-xs">
              <h3 className="text-[10px] uppercase font-bold tracking-[1.5px] text-[#8a8a8f]">[ COM1 Radio ]</h3>
              <div className="bg-black/45 border border-[#2a2a2f] p-3 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-[8px] font-bold uppercase text-[#8a8a8f] tracking-wider mb-0.5">COM1 ACT</span>
                    <span className="font-mono text-xs font-bold text-[#22c55e] drop-shadow-[0_0_4px_rgba(34,197,94,0.4)]">
                      {com1Active.toFixed(3)} MHz
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={swapFrequencies}
                    className="p-1 px-2 border border-[#2a2a2f] hover:border-white hover:text-white transition-all bg-black text-white font-extrabold text-xs active:scale-95 select-none"
                    title="Swap Active and Standby (Flip-Flop)"
                  >
                    ↔
                  </button>
                  <div className="flex flex-col text-right">
                    <span className="text-[8px] font-bold uppercase text-[#8a8a8f] tracking-wider mb-0.5">COM1 STBY</span>
                    <span className="font-mono text-xs font-bold text-amber-500 drop-shadow-[0_0_4px_rgba(245,158,11,0.4)]">
                      {com1Standby.toFixed(3)} MHz
                    </span>
                  </div>
                </div>
                {/* Drag-to-Tune Rotary Knob */}
                <div className="flex flex-col items-center justify-center pt-2 border-t border-[#2a2a2f] space-y-1.5 select-none">
                  <div className="w-full flex items-center gap-2">
                    <label className="sr-only" htmlFor="manual-com1-standby">Manual COM1 standby frequency</label>
                    <input
                      id="manual-com1-standby"
                      type="number"
                      min={MIN_COM_FREQUENCY}
                      max={MAX_COM_FREQUENCY}
                      step="0.025"
                      value={manualCom1Input}
                      onChange={(event) => setManualCom1Input(event.target.value)}
                      onBlur={applyManualCom1Input}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          applyManualCom1Input();
                          event.currentTarget.blur();
                        }
                      }}
                      className="min-w-0 flex-1 bg-black border border-[#2a2a2f] px-2 py-1.5 text-[10px] text-amber-500 font-mono font-bold focus:outline-none focus:border-white rounded-none"
                      aria-label="Manual COM1 standby frequency"
                    />
                    <button
                      type="button"
                      onClick={applyManualCom1Input}
                      className="border border-[#2a2a2f] px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-[1px] text-white hover:border-white hover:bg-white hover:text-black transition-all"
                    >
                      Set
                    </button>
                  </div>
                  <span className="text-[7px] text-[#8a8a8f] uppercase tracking-wider font-mono">Type MHz or drag dial to tune STBY</span>
                  <div className="relative flex items-center justify-center">
                    {/* Knurled Outer dial ring */}
                    <div 
                      ref={knobRef}
                      onMouseDown={handleKnobMouseDown}
                      onTouchStart={handleKnobTouchStart}
                      className="w-16 h-16 rounded-full border-2 border-[#3a3a3f] bg-[#0c0c0e] hover:border-white transition-colors cursor-grab active:cursor-grabbing flex items-center justify-center relative shadow-[inset_0_0_10px_rgba(0,0,0,0.8)]"
                      style={{ transform: `rotate(${knobRotation}deg)` }}
                    >
                      {/* Dial Center marker line */}
                      <div className="absolute top-1 w-0.5 h-3 bg-amber-500 shadow-[0_0_4px_rgba(245,158,11,0.6)]" />
                      
                      {/* Knurl details */}
                      <div className="w-10 h-10 rounded-full border border-[#1a1a1f] flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full border border-[#2a2a2f] bg-black" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Comm Frequencies */}
            <div className="border-t border-[#2a2a2f] pt-4 space-y-3 hidden md:block font-sans text-xs">
              <h3 className="text-[10px] uppercase font-bold tracking-[1.5px] text-[#8a8a8f]">[ VHF Brevity ]</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center bg-black/45 px-3 py-2 border border-[#2a2a2f]">
                  <span className="text-[#8a8a8f] font-bold text-[9px] tracking-[1px] uppercase">Channel</span>
                  <span className="font-mono text-white font-bold">{com1Active.toFixed(3)} MHz</span>
                </div>
                <div className="flex justify-between items-center bg-black/45 px-3 py-2 border border-[#2a2a2f]">
                  <span className="text-[#8a8a8f] font-bold text-[9px] tracking-[1px] uppercase">Phase</span>
                  <span className="text-white font-bold uppercase">{getPhaseLabel(currentPhase)}</span>
                </div>
                <div className="flex justify-between items-center bg-black/45 px-3 py-2 border border-[#2a2a2f]">
                  <span className="text-[#8a8a8f] font-bold text-[9px] tracking-[1px] uppercase">Service</span>
                  <span className="text-white font-bold uppercase text-[9px] tracking-[0.5px]">
                    {serviceMode === 'openai' ? 'API CLOUD' : serviceMode === 'local' ? 'LOCAL LLM' : 'LOCAL BROWSER'}
                  </span>
                </div>
              </div>
            </div>

            {/* Session Actions */}
            <button 
              disabled={isAborting}
              onClick={async () => {
                setIsAborting(true);
                stopSidetone();

                const abortMsgText = `${callsign.toUpperCase()}, ATC cancels flight plan. Radar service terminated. Contact ground when clear. Good day.`;
                
                const abortAtcMsg: ConversationMessage = {
                  id: `abort-atc-${Date.now()}`,
                  speaker: 'atc',
                  text: abortMsgText,
                  phase: currentPhase,
                  timestamp: new Date(),
                  decoded: {
                    meaning: "The controller acknowledges your abort request, cancels your flight plan, and terminates radar service.",
                    action: "Clear the runway immediately, contact Ground control, and return to the ramp.",
                    expectedReadback: "Roger, flight plan cancelled, taxiing to ramp.",
                    terminology: [],
                    readbackRequired: false
                  }
                };

                setMessages(prev => [...prev, abortAtcMsg]);
                await playATCVoice(abortMsgText);

                setTimeout(() => {
                  window.speechSynthesis.cancel();
                  setIsAborting(false);
                  setInSetup(true);
                  setActiveScenarioId('');
                  setActiveSession(null);
                  setKneeboardOpen(false);
                  if (onSimulationStateChange) {
                    onSimulationStateChange(false);
                  }
                }, 4500);
              }}
              className="spacex-btn-ghost md:mt-auto py-2.5 w-full text-xs font-bold tracking-[1px] uppercase transition-all flex items-center justify-center space-x-2"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>Abort Flight</span>
            </button>
          </div>

          {/* CENTER PANEL: ATC Conversation History */}
          <div className="flex-1 flex flex-col min-h-0 bg-black">
          {/* SpaceX Style HUD */}
          <div className="w-full h-56 border-b border-[#2a2a2f] bg-[#050507] relative overflow-hidden flex items-center justify-between p-4 font-mono select-none">
            {/* Grid Background Overlay */}
            <div 
              className="absolute inset-0 opacity-5 pointer-events-none" 
              style={{
                backgroundImage: 'linear-gradient(to right, #22c55e 1px, transparent 1px), linear-gradient(to bottom, #22c55e 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            />

            {/* Boresight Crosshair Horizon pitch ladder */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
              {/* Horizon line */}
              <div className="w-48 h-[1px] bg-green-500/20 relative">
                {/* Center boresight dot & brackets */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 shadow-[0_0_4px_rgba(74,222,128,0.5)]" />
                  <div className="w-6 h-3 border-l border-r border-t border-green-400/60 -mt-0.5" />
                </div>
              </div>
              {/* Horizon pitch ladder */}
              <div className="absolute w-24 flex flex-col items-center space-y-6 text-[7px] text-green-500/35">
                <div className="w-12 border-t border-green-500/25 flex justify-between px-0.5"><span>+10</span><span>+10</span></div>
                <div className="w-16 border-t border-green-500/35 border-dashed flex justify-between px-0.5"><span>0</span><span>0</span></div>
                <div className="w-12 border-b border-green-500/25 flex justify-between px-0.5 pt-0.5"><span>-10</span><span>-10</span></div>
              </div>
            </div>

            {/* Top HUD Info Readout overlay */}
            <div className="absolute top-3 left-4 flex flex-col space-y-0.5 text-left text-[8px] uppercase tracking-wider text-[#8a8a8f] z-20">
              <div>RTE: <span className="text-white font-bold">{selectedDep.icaoCode} ➔ {selectedArr.icaoCode}</span></div>
              <div>VEH: <span className="text-white font-bold">{selectedAircraft.name}</span></div>
            </div>

            <div className="absolute top-3 right-4 flex flex-col space-y-0.5 text-right text-[8px] uppercase tracking-wider text-[#8a8a8f] z-20">
              <div>COM1: <span className="text-[#22c55e] font-bold">{com1Active.toFixed(3)}</span></div>
              <div>XPDR: <span className={`${pilotSquawk === targetSquawk ? 'text-white' : 'text-amber-500 animate-pulse'} font-bold`}>{pilotSquawk}</span></div>
            </div>

            {/* Bottom HUD Info Readout overlay */}
            <div className="absolute bottom-3 left-4 flex flex-col space-y-0.5 text-left text-[8px] uppercase tracking-wider text-[#8a8a8f] z-20">
              <div>WND: <span className="text-white font-bold">{windDir.toString().padStart(3, '0')}° / {windSpeed} KT</span></div>
              <div>GS: <span className="text-green-400 font-bold">{Math.round(hudSpeed)} KT</span></div>
            </div>

            <div className="absolute bottom-3 right-4 flex items-center space-x-2.5 z-20">
              <div className="flex flex-col space-y-0.5 text-right text-[8px] uppercase tracking-wider text-[#8a8a8f]">
                <div>PHS: <span className="text-white font-bold">{getPhaseLabel(currentPhase)}</span></div>
                <div>ALT: <span className="text-green-400 font-bold">{Math.round(hudAltitude)} FT</span></div>
              </div>
              <button
                type="button"
                onClick={() => setKneeboardOpen(true)}
                className="px-2 py-1 border border-amber-500/40 text-amber-500 hover:border-amber-400 hover:text-amber-400 transition-all bg-black/60 text-[8px] font-bold uppercase tracking-wider flex items-center space-x-1 shrink-0 cursor-pointer active:scale-95 animate-pulse"
              >
                <span>📋 PILOT KNEEBOARD</span>
              </button>
            </div>

            {/* HEADING COMPASS TAPE (Horizontal - Top Center) */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-64 h-12 overflow-hidden pointer-events-none z-20">
              <svg width="256" height="40" className="w-full h-full text-green-500 font-mono">
                {/* Tape Border Line */}
                <line x1="0" y1="26" x2="256" y2="26" stroke="rgba(34,197,94,0.3)" strokeWidth="1" />
                
                {/* Ticks and Cardinal headings */}
                <g className="transition-all duration-100 ease-linear">
                  {(() => {
                    const headingTicks = [];
                    const baseHeading = Math.round(hudHeading);
                    for (let offset = -35; offset <= 35; offset += 5) {
                      const tickHeading = (baseHeading + offset + 360) % 360;
                      headingTicks.push({ heading: tickHeading, offset });
                    }
                    
                    const getHeadingLabel = (h: number) => {
                      if (h === 0 || h === 360) return 'N';
                      if (h === 90) return 'E';
                      if (h === 180) return 'S';
                      if (h === 270) return 'W';
                      if (h % 30 === 0) return (h / 10).toString().padStart(2, '0');
                      return '';
                    };

                    return headingTicks.map(({ heading, offset }) => {
                      const x = 128 + offset * 2.8; // 2.8px per degree, center at 128
                      if (x < 5 || x > 251) return null;
                      const isMajor = heading % 10 === 0;
                      const isCardinal = heading % 90 === 0;
                      const label = getHeadingLabel(heading);
                      return (
                        <g key={offset} transform={`translate(${x}, 0)`}>
                          <line x1="0" y1="18" x2="0" y2="26" stroke="rgba(34, 197, 94, 0.7)" strokeWidth={isMajor ? 1.5 : 1} />
                          {label && (
                            <text x="0" y="12" fill={isCardinal ? '#ffcc00' : 'rgba(34, 197, 94, 0.85)'} fontSize="8" textAnchor="middle" fontWeight="bold">
                              {label}
                            </text>
                          )}
                        </g>
                      );
                    });
                  })()}
                </g>

                {/* Heading Pointer Box */}
                <polygon points="128,26 123,31 133,31" fill="#ffcc00" />
                <rect x="113" y="31" width="30" height="9" fill="black" stroke="#ffcc00" strokeWidth="1" />
                <text x="128" y="38" fill="#ffcc00" fontSize="8" fontWeight="bold" textAnchor="middle">
                  {Math.round(hudHeading).toString().padStart(3, '0')}
                </text>
              </svg>
            </div>

            {/* SPEED TAPE (Vertical - Left Side) */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-14 h-40 overflow-hidden pointer-events-none z-20">
              <svg width="56" height="160" className="w-full h-full text-green-500 font-mono">
                {/* Tape Border Line */}
                <line x1="50" y1="0" x2="50" y2="160" stroke="rgba(34,197,94,0.3)" strokeWidth="1" />

                {/* Ticks and text */}
                <g className="transition-all duration-100 ease-linear">
                  {(() => {
                    const speedRangeMin = Math.max(0, Math.floor(hudSpeed / 10) * 10 - 40);
                    const speedRangeMax = Math.floor(hudSpeed / 10) * 10 + 40;
                    const speedTicks = [];
                    for (let s = speedRangeMin; s <= speedRangeMax; s += 10) {
                      speedTicks.push(s);
                    }
                    
                    return speedTicks.map(s => {
                      const y = 80 - (s - hudSpeed) * 1.5; // 1.5px per knot, center is 80
                      if (y < 5 || y > 155) return null;
                      return (
                        <g key={s} transform={`translate(0, ${y})`}>
                          <line x1="42" y1="0" x2="50" y2="0" stroke="rgba(34, 197, 94, 0.7)" strokeWidth="1.2" />
                          {s % 20 === 0 && (
                            <text x="36" y="3" fill="rgba(34, 197, 94, 0.85)" fontSize="8" textAnchor="end" fontWeight="bold">
                              {s}
                            </text>
                          )}
                        </g>
                      );
                    });
                  })()}
                </g>

                {/* Current Speed Indicator pointer */}
                <polygon points="52,80 44,75 22,75 22,85 44,85" fill="black" stroke="#22c55e" strokeWidth="1" />
                <text x="33" y="83" fill="#22c55e" fontSize="8" fontWeight="bold" textAnchor="middle">
                  {Math.round(hudSpeed)}
                </text>
              </svg>
            </div>

            {/* ALTITUDE TAPE (Vertical - Right Side) */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-16 h-40 overflow-hidden pointer-events-none z-20">
              <svg width="64" height="160" className="w-full h-full text-green-500 font-mono">
                {/* Tape Border Line */}
                <line x1="8" y1="0" x2="8" y2="160" stroke="rgba(34,197,94,0.3)" strokeWidth="1" />

                {/* Ticks and text */}
                <g className="transition-all duration-100 ease-linear">
                  {(() => {
                    const altRangeMin = Math.max(0, Math.floor(hudAltitude / 200) * 200 - 800);
                    const altRangeMax = Math.floor(hudAltitude / 200) * 200 + 800;
                    const altTicks = [];
                    for (let a = altRangeMin; a <= altRangeMax; a += 100) {
                      altTicks.push(a);
                    }
                    
                    return altTicks.map(a => {
                      const y = 80 - (a - hudAltitude) * 0.08; // 0.08px per foot, center is 80
                      if (y < 5 || y > 155) return null;
                      const isMajor = a % 500 === 0;
                      return (
                        <g key={a} transform={`translate(0, ${y})`}>
                          <line x1="8" y1="0" x2="16" y2="0" stroke="rgba(34, 197, 94, 0.7)" strokeWidth={isMajor ? 1.5 : 1} />
                          {isMajor && (
                            <text x="20" y="3" fill="rgba(34, 197, 94, 0.85)" fontSize="8" textAnchor="start" fontWeight="bold">
                              {a}
                            </text>
                          )}
                        </g>
                      );
                    });
                  })()}
                </g>

                {/* Current Altitude Indicator pointer */}
                <polygon points="6,80 14,75 48,75 48,85 14,85" fill="black" stroke="#22c55e" strokeWidth="1" />
                <text x="31" y="83" fill="#22c55e" fontSize="8" fontWeight="bold" textAnchor="middle">
                  {Math.round(hudAltitude)}
                </text>
              </svg>
            </div>

          </div>

            {/* Conversation Messages */}
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col max-w-[90%] ${msg.speaker === 'pilot' ? 'ml-auto items-end' : 'mr-auto items-start'} animate-slide-up`}>
                  {/* Speaker Label */}
                  <div className="flex items-center space-x-2 mb-1.5 font-sans">
                    <span className="text-[10px] uppercase font-bold tracking-[1px] text-[#8a8a8f]">
                      {msg.speaker === 'atc' 
                        ? '📡 VHF-1 // Air Traffic Control' 
                        : msg.speaker === 'system' 
                        ? '⚠️ SYSTEM // Radio Static' 
                        : '🚀 VHF-1 // Pilot Readback'}
                    </span>
                    {msg.speaker === 'atc' && (
                      <button 
                        onClick={() => playATCVoice(msg.text)}
                        className="flex items-center space-x-1 px-2 py-0.5 border border-[#2a2a2f] text-[9px] font-bold text-[#8a8a8f] hover:text-white hover:border-white transition-all uppercase"
                      >
                        <Volume2 className="w-2.5 h-2.5" />
                        <span>Say again</span>
                      </button>
                    )}
                  </div>

                  {/* Message Bubble (Sleek text-log layout with left hairline border) */}
                  <div className={`p-4 border-l-2 font-mono text-sm leading-relaxed ${
                    msg.speaker === 'pilot' 
                      ? 'border-white text-white bg-white/5' 
                      : msg.speaker === 'system'
                      ? 'border-red-500 text-red-400 bg-red-950/10'
                      : 'border-[#8a8a8f] text-[#f0f0fa] bg-white/5'
                  }`}>
                    {msg.text}
                  </div>

                  {/* Evaluation Score */}
                  {msg.speaker === 'pilot' && msg.evaluation && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 font-sans text-[10px] font-bold uppercase tracking-[0.5px]">
                      <span className={`px-2 py-0.5 border ${
                        msg.evaluation.accuracyScore >= 90 
                          ? 'border-green-500 text-green-400' 
                          : msg.evaluation.accuracyScore >= 70 
                          ? 'border-yellow-500 text-yellow-400' 
                          : 'border-red-500 text-red-400 animate-pulse'
                      }`}>
                        Score: {msg.evaluation.accuracyScore}/100 ({msg.evaluation.phraseologyGrade})
                      </span>
                      {msg.evaluation.missingItems.length > 0 && (
                        <span className="text-red-400 border border-red-500/30 px-2 py-0.5">
                          Missing: {msg.evaluation.missingItems.join(', ')}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Input Controls & Waveform */}
            {currentPhase !== 'completed' && (
              <div className="p-6 border-t border-[#2a2a2f] bg-[#0a0a0a] space-y-4">
                {/* Audio Waveform Indicator */}
                {isRecording && (
                  <div className="flex justify-center items-center space-x-1.5 h-12 w-full border border-[#ff3b30] bg-[#ff3b30]/10">
                    <span className="text-[10px] font-bold text-[#ff3b30] uppercase tracking-[1.5px] mr-3">Transmitting...</span>
                    {waveformBars.map((val, idx) => (
                      <div 
                        key={idx} 
                        className="w-1 bg-[#ff3b30] rounded-full transition-all duration-75"
                        style={{ height: `${val}.5px` }}
                      />
                    ))}
                  </div>
                )}

                {/* Transcribing loader spinner */}
                {isTranscribing && (
                  <div className="flex justify-center items-center space-x-2 h-12 w-full border border-[#2a2a2f] text-[10px] text-[#8a8a8f] font-bold tracking-[1.2px] uppercase animate-pulse">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Transcribing voice signal...</span>
                  </div>
                )}

                {/* Evaluating loader spinner */}
                {isEvaluating && (
                  <div className="flex justify-center items-center space-x-2 h-12 w-full border border-[#2a2a2f] text-[10px] text-[#8a8a8f] font-bold tracking-[1.2px] uppercase animate-pulse">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Evaluating voice readback...</span>
                  </div>
                )}

                <div className="flex items-center space-x-3">
                  <input 
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    onPaste={(e) => e.preventDefault()}
                    onCopy={(e) => e.preventDefault()}
                    onCut={(e) => e.preventDefault()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => e.preventDefault()}
                    autoComplete="off"
                    placeholder={
                      isRecording 
                        ? "Transcribing..." 
                        : isTranscribing 
                        ? "Awaiting transcription..." 
                        : isEvaluating
                        ? "Evaluating readback..."
                        : "Type readback..."
                    }
                    disabled={isRecording || isTranscribing || isEvaluating}
                    className="flex-1 bg-black border border-[#2a2a2f] px-4 py-3 text-sm text-white focus:outline-none focus:border-white placeholder-slate-500 font-sans rounded-none"
                  />
                  
                  {/* VHF Intercom / Sidetone direct loopback toggle */}
                  <button 
                    type="button"
                    onClick={handleToggleSidetone}
                    aria-label="Toggle VHF Intercom Sidetone"
                    title="Toggle VHF Intercom Sidetone: practice talking in real-time with direct VHF radio loopback (no AI speech-to-text delay)."
                    className={`p-3 border transition-all rounded-full cursor-pointer spacex-focus-ring ${
                      sidetoneEnabled 
                        ? 'bg-[#06b6d4] border-[#06b6d4] text-white animate-pulse' 
                        : 'bg-black border-[#2a2a2f] text-[#8a8a8f] hover:text-white hover:border-white'
                    }`}
                  >
                    <Radio className="w-5 h-5" />
                  </button>

                  
                  {/* Push to talk microphone trigger */}
                  <button 
                    type="button"
                    onClick={handleToggleRecord}
                    disabled={isTranscribing || isEvaluating}
                    aria-label={isRecording ? "Stop recording voice input" : "Start recording voice input"}
                    className={`p-3 border transition-all rounded-full cursor-pointer spacex-focus-ring ${
                      isRecording 
                        ? 'bg-[#ff3b30] border-[#ff3b30] text-white animate-pulse' 
                        : 'bg-black border-[#2a2a2f] text-[#8a8a8f] hover:text-white hover:border-white disabled:opacity-30'
                    }`}
                  >
                    {isRecording ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                  </button>
                  
                  {/* Send readback button */}
                  <button 
                    type="button"
                    onClick={handleSendMessage}
                    disabled={!textInput.trim() || isRecording || isTranscribing || isEvaluating}
                    aria-label="Send readback transmission"
                    className="p-3 bg-white text-black border border-white hover:bg-transparent hover:text-white transition-all rounded-full cursor-pointer disabled:opacity-30 spacex-focus-ring"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                
                {/* Voice Activity Detection and Headphone Notice */}
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1.5 text-[9px] text-[#8a8a8f] uppercase tracking-[0.5px] font-sans pt-1 select-none">
                  <span>🎙️ VAD: Auto-transmitting after 2.5s of silence</span>
                  <span>🎧 Note: Use earphones/headphones for optimal noise isolation</span>
                </div>

                {speechError && (
                  <p className="text-[10px] text-[#ff3b30] flex items-center space-x-1 font-sans font-bold uppercase tracking-[0.5px]">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{speechError}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* RIGHT PANEL: Terminology Explanation & Decoder */}
          {learningMode === 'student' && currentPhase !== 'completed' && messages.length > 0 && (
            <div className="w-full md:w-80 bg-black border-t md:border-t-0 md:border-l border-[#2a2a2f] p-5 overflow-y-auto space-y-6 animate-slide-right font-sans text-xs">
              <div className="flex items-center space-x-2 border-b border-[#2a2a2f] pb-3">
                <HelpCircle className="w-4 h-4 text-white" />
                <h3 className="text-xs uppercase font-bold tracking-[1.5px] text-white">Phrase Decoder</h3>
              </div>

              {/* Decoded Meanings */}
              {messages.filter(m => m.speaker === 'atc').slice(-1).map((latestAtc) => {
                const decoded = latestAtc.decoded;
                if (!decoded) return null;
                return (
                  <div key={latestAtc.id} className="space-y-5 text-xs">
                    {/* Clear Meaning */}
                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-bold text-[#8a8a8f] uppercase tracking-[1.2px]">📖 Plain-Language Meaning</h4>
                      <p className="text-white bg-black/45 p-3.5 border border-[#2a2a2f] leading-relaxed">{decoded.meaning}</p>
                    </div>

                    {/* Action Step */}
                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-bold text-[#8a8a8f] uppercase tracking-[1.2px]">🎯 Recommended Action</h4>
                      <p className="text-white bg-black/45 p-3.5 border border-[#2a2a2f] leading-relaxed">{decoded.action}</p>
                    </div>

                    {/* Expected Readback */}
                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-bold text-[#8a8a8f] uppercase tracking-[1.2px]">✅ Required Readback Format</h4>
                      <p 
                        className="text-white font-mono text-[11px] bg-black/60 p-3.5 border border-white/50 leading-relaxed select-none pointer-events-none"
                        onCopy={(e) => e.preventDefault()}
                      >
                        {decoded.expectedReadback}
                      </p>
                    </div>

                    {/* Terminology Breakdown */}
                    {decoded.terminology.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <h4 className="text-[10px] font-bold text-[#8a8a8f] uppercase tracking-[1.2px]">📚 Aviation Terminology</h4>
                        <div className="space-y-3">
                          {decoded.terminology.map((item, idx) => (
                            <div key={idx} className="bg-black/45 border border-[#2a2a2f] p-3.5">
                              <span className={`text-[9px] font-bold px-2 py-0.5 border mr-2 uppercase ${
                                item.importance === 'critical' 
                                  ? 'border-[#ff3b30] text-[#ff3b30]' 
                                  : 'border-white text-white'
                              }`}>
                                {item.term}
                              </span>
                              <p className="text-xs text-[#8a8a8f] mt-2.5 leading-relaxed">{item.explanation}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}
    </div>
  );
}
