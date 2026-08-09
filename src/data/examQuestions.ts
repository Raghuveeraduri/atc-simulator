export interface ExamQuestion {
  id: string;
  type: 'multiple-choice' | 'fill-in-the-blank';
  scenario?: string;
  question: string;
  options?: string[];
  correctAnswer: number | string; // index for multiple choice, exact string for fill-in-the-blank
  explanation: string;
}

export const EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'eq-001',
    type: 'multiple-choice',
    question: 'What is the correct phonetic pronunciation of the letter "A" according to ICAO standards?',
    options: ['Alpha', 'Alfa', 'Able', 'Adam'],
    correctAnswer: 1,
    explanation: 'ICAO specifies the spelling "Alfa" (with an "f") to avoid spelling and pronunciation confusion in international languages.'
  },
  {
    id: 'eq-002',
    type: 'fill-in-the-blank',
    question: 'Complete the NATO phonetic word for the letter "Q": __________',
    correctAnswer: 'quebec',
    explanation: 'The letter Q is pronounced "Quebec" (kay-beck).'
  },
  {
    id: 'eq-003',
    type: 'multiple-choice',
    question: 'How is the number 9 pronounced in aviation radio communications?',
    options: ['Nine', 'Niner', 'Nein', 'Nyen'],
    correctAnswer: 1,
    explanation: '"Niner" is used to prevent confusion with the German word "nein" (no) and to distinguish it from "five" in noisy channels.'
  },
  {
    id: 'eq-004',
    type: 'multiple-choice',
    question: 'In aviation numbers, how is the number 3 correctly pronounced?',
    options: ['Three', 'Tree', 'Thri', 'Trey'],
    correctAnswer: 1,
    explanation: '"Tree" is the standard pronunciation to help non-native speakers who may struggle with the "th" sound.'
  },
  {
    id: 'eq-005',
    type: 'fill-in-the-blank',
    question: 'In radio communication, what word is pronounced as "FIFE"? (Enter the digit as a number or word)',
    correctAnswer: '5',
    explanation: 'The number 5 is pronounced as "FIFE" to distinguish it from other numbers.'
  },
  {
    id: 'eq-006',
    type: 'multiple-choice',
    scenario: 'You are contacted by ATC while cruising and given a heading.',
    question: 'How should you read back a compass heading of 090 degrees?',
    options: ['Heading ninety', 'Heading zero nine zero', 'Heading zero niner zero', 'Heading ninety degrees'],
    correctAnswer: 2,
    explanation: 'Headings must always be three individual digits, and the number 9 is pronounced "niner".'
  },
  {
    id: 'eq-007',
    type: 'multiple-choice',
    scenario: 'You are requesting taxi instructions from Ground Control.',
    question: 'Which of the following is the correct framework (the "4 Ws") for building an initial radio call?',
    options: [
      'Who you are, Where you are, What you want, When you want it',
      'Who you are calling, Who you are, Where you are, What your request is',
      'Who you are calling, What altitude you are, Where you are, Weather status',
      'Who you are, What you want, Wind direction, Weather information'
    ],
    correctAnswer: 1,
    explanation: 'The 4 Ws are: 1. Who you are calling (ATC), 2. Who you are (Callsign), 3. Where you are (Position), 4. What you want (Request).'
  },
  {
    id: 'eq-008',
    type: 'fill-in-the-blank',
    question: 'What abbreviation is used for the continuous loop broadcast containing local airport weather and active runway details? (Enter 4-letter acronym)',
    correctAnswer: 'atis',
    explanation: 'ATIS stands for Automatic Terminal Information Service.'
  },
  {
    id: 'eq-009',
    type: 'multiple-choice',
    scenario: 'You have just listened to the ATIS broadcast labeled with information letter "Bravo".',
    question: 'When establishing contact with Ground, what should you say at the end of your transmission?',
    options: [
      'with bravo information',
      'with information bravo',
      'checked bravo',
      'bravo weather received'
    ],
    correctAnswer: 1,
    explanation: 'Stating "with Information Bravo" proves to the controller that you have listened to the latest ATIS broadcast.'
  },
  {
    id: 'eq-010',
    type: 'multiple-choice',
    scenario: 'Ground Control instructs: "November One Two Three, taxi to Runway Two Five Right, hold short Runway Two Five Left."',
    question: 'What is the most critical instruction you MUST read back word-for-word?',
    options: [
      'Taxi to Runway Two Five Right',
      'Hold short Runway Two Five Left',
      'November One Two Three',
      'Both taxi and hold short instructions'
    ],
    correctAnswer: 3,
    explanation: 'You must read back the runway assignment, any route instructions, and crucially, any "hold short" instructions including the runway number.'
  },
  {
    id: 'eq-011',
    type: 'fill-in-the-blank',
    question: 'What word must you NEVER say on the radio unless ATC has explicitly cleared you for it or cancelled the clearance? (Hint: It relates to leaving the ground)',
    correctAnswer: 'takeoff',
    explanation: 'The word "takeoff" is strictly restricted. In all other circumstances, use "departure" to avoid accidental takeoff rolls.'
  },
  {
    id: 'eq-012',
    type: 'multiple-choice',
    scenario: 'You reach the runway hold-short line and are ready to depart.',
    question: 'What is the correct phrasing to tell the Tower controller you are ready?',
    options: [
      'Ready for takeoff',
      'Ready for departure',
      'Request takeoff clearance',
      'Ready to go'
    ],
    correctAnswer: 1,
    explanation: 'Say "ready for departure" to follow strict radio discipline. Never say "takeoff" unless repeating a clearance.'
  },
  {
    id: 'eq-013',
    type: 'multiple-choice',
    scenario: 'Tower instructs: "November Three Alpha Bravo, Runway Two Five Left, line up and wait."',
    question: 'What does "line up and wait" mean?',
    options: [
      'Taxi onto the runway and begin immediate takeoff roll.',
      'Taxi onto the runway, line up on centerline, and stop. Do not take off.',
      'Wait behind the hold-short line for other traffic to land.',
      'Align yourself with the runway on the taxiway.'
    ],
    correctAnswer: 1,
    explanation: '"Line up and wait" authorizes you to enter the runway and line up, but you must wait for takeoff clearance.'
  },
  {
    id: 'eq-014',
    type: 'fill-in-the-blank',
    question: 'What mnemonic is used to write down and read back an IFR clearance? (Enter the 5-letter word)',
    correctAnswer: 'craft',
    explanation: 'CRAFT stands for: Clearance limit, Route, Altitude, Frequency (Departure), Transponder (Squawk).'
  },
  {
    id: 'eq-015',
    type: 'multiple-choice',
    question: 'In the IFR clearance mnemonic CRAFT, what does the letter "A" stand for?',
    options: ['Arrival airport', 'Airway assignment', 'Altitude', 'Approach procedure'],
    correctAnswer: 2,
    explanation: 'A stands for Altitude (your initial and expected cruise altitudes).'
  },
  {
    id: 'eq-016',
    type: 'multiple-choice',
    question: 'Which squawk code is designated for general emergencies (distress or urgency)?',
    options: ['7500', '7600', '7700', '1200'],
    correctAnswer: 2,
    explanation: '7700 is the squawk code for general emergencies. (7500 is hijack, 7600 is radio loss).'
  },
  {
    id: 'eq-017',
    type: 'fill-in-the-blank',
    question: 'What transponder code should you squawk if your radio completely fails? (Enter the 4-digit code)',
    correctAnswer: '7600',
    explanation: '7600 is the transponder code for a communications/radio failure.'
  },
  {
    id: 'eq-018',
    type: 'multiple-choice',
    question: 'What transponder code is reserved for an unlawful interference (hijack) situation?',
    options: ['7500', '7600', '7700', '7200'],
    correctAnswer: 0,
    explanation: '7500 is squawked in hijack emergencies. ("75 taken alive").'
  },
  {
    id: 'eq-019',
    type: 'multiple-choice',
    question: 'Under Visual Flight Rules (VFR) in the United States, what is the standard squawk code you should set?',
    options: ['7000', '1200', '7700', '0000'],
    correctAnswer: 1,
    explanation: '1200 is the standard VFR squawk code in the US. (7000 is standard VFR in Europe).'
  },
  {
    id: 'eq-020',
    type: 'multiple-choice',
    question: 'In an aviation emergency, what is the absolute priority order of tasks you must execute?',
    options: [
      'Communicate, Navigate, Aviate',
      'Navigate, Aviate, Communicate',
      'Aviate, Navigate, Communicate',
      'Aviate, Communicate, Navigate'
    ],
    correctAnswer: 2,
    explanation: 'Aviate (fly the plane first), Navigate (fly it somewhere safe), Communicate (talk on the radio third).'
  },
  {
    id: 'eq-021',
    type: 'multiple-choice',
    scenario: 'You experience engine failure and immediate forced landing is required.',
    question: 'Which word should you repeat three times at the beginning of your radio transmission?',
    options: ['PAN-PAN', 'MAYDAY', 'EMERGENCY', 'HELP'],
    correctAnswer: 1,
    explanation: '"MAYDAY" signifies distress (immediate grave danger to life or aircraft). "PAN-PAN" is for urgency.'
  },
  {
    id: 'eq-022',
    type: 'fill-in-the-blank',
    scenario: 'You have a passenger on board experiencing a severe, but non-life-threatening medical situation.',
    question: 'What prefix word should you repeat three times to declare an urgency situation? (Enter the word)',
    correctAnswer: 'pan-pan',
    explanation: '"PAN-PAN" is used for urgent but not immediately life-threatening emergencies.'
  },
  {
    id: 'eq-023',
    type: 'multiple-choice',
    scenario: 'ATC reports: "November Three Alpha Bravo, traffic two o\'clock, five miles, southbound, Bonanza, four thousand."',
    question: 'Where should you look to find the traffic?',
    options: [
      'Directly behind you',
      'Slightly to your right, ahead of the wing',
      'Slightly to your left, ahead of the wing',
      'Directly to your left side'
    ],
    correctAnswer: 1,
    explanation: '2 o\'clock is about 60 degrees to your right (with 12 o\'clock being straight ahead).'
  },
  {
    id: 'eq-024',
    type: 'multiple-choice',
    scenario: 'You search for traffic reported by ATC but do not see it yet.',
    question: 'What is the correct phraseology to respond to ATC?',
    options: [
      'Negative traffic',
      'Looking for traffic',
      'No contact',
      'Roger, looking'
    ],
    correctAnswer: 1,
    explanation: 'Response is "Looking for traffic" or "Negative contact" until you have visual contact, at which point you state "Traffic in sight".'
  },
  {
    id: 'eq-025',
    type: 'multiple-choice',
    scenario: 'You are flying under VFR and want to enter Class B airspace around a major terminal.',
    question: 'Which statement is true regarding entry requirements?',
    options: [
      'You only need to establish two-way radio communications with the controller.',
      'You must receive an explicit clearance stating "Cleared into Class Bravo airspace".',
      'You can enter if the controller acknowledges your callsign without saying "standby".',
      'Class B airspace is open to all aircraft with a transponder.'
    ],
    correctAnswer: 1,
    explanation: 'VFR aircraft must receive an explicit clearance containing the words "cleared" to enter Class B airspace. Acknowledgment of callsign is not enough.'
  },
  {
    id: 'eq-026',
    type: 'fill-in-the-blank',
    question: 'What class of controlled airspace surrounds moderately busy airports (with tower and radar controls) and requires only establishing two-way communications for entry? (Enter a single letter: A, B, C, D, E, or G)',
    correctAnswer: 'c',
    explanation: 'Class C airspace requires establishing two-way radio communication (ATC reading back your callsign) before entry.'
  },
  {
    id: 'eq-027',
    type: 'multiple-choice',
    scenario: 'ATC instructs: "Speedbird One Two Three, contact Departure on one two four point fife."',
    question: 'What is the proper readback for this frequency handoff?',
    options: [
      'Handoff departure, Speedbird One Two Three.',
      'Contact Departure on one two four point fife, Speedbird One Two Three.',
      'Going to one two four point five, Speedbird.',
      'Roger, departure frequency.'
    ],
    correctAnswer: 1,
    explanation: 'Handoffs require reading back the new frequency and controller name along with your callsign.'
  },
  {
    id: 'eq-028',
    type: 'multiple-choice',
    scenario: 'Approach instructs: "November Three Alpha Bravo, maintain two thousand until established on the localizer, cleared ILS Runway Two Five Left approach."',
    question: 'When are you allowed to descend below 2,000 feet?',
    options: [
      'Immediately upon receiving the clearance.',
      'Only after your instruments show you are centered on the localizer course.',
      'When you are five miles from the airport.',
      'When you can see the runway.'
    ],
    correctAnswer: 1,
    explanation: '"Until established" means you must maintain 2,000 ft until your localizer needle registers that you are centered on the approach path.'
  },
  {
    id: 'eq-029',
    type: 'fill-in-the-blank',
    question: 'What radio term is used to mean "I have received your transmission and will comply"? (Enter the 5-letter word)',
    correctAnswer: 'wilco',
    explanation: 'WILCO stands for "Will Comply". (ROGER means "I received it", but not necessarily "I will comply").'
  },
  {
    id: 'eq-030',
    type: 'multiple-choice',
    question: 'What does the term "ROGER" mean when spoken on the radio?',
    options: [
      'Yes, I will do that.',
      'I have received all of your last transmission.',
      'I agree with your suggestion.',
      'That is correct.'
    ],
    correctAnswer: 1,
    explanation: '"Roger" simply means "I have received your transmission." It does not mean "yes" or "will comply" (which is WILCO).'
  },
  {
    id: 'eq-031',
    type: 'multiple-choice',
    scenario: 'You are flying at FL180. This altitude is 18,000 feet set to standard atmospheric pressure.',
    question: 'How is "FL180" pronounced on the radio?',
    options: [
      'Flight Level eighteen thousand',
      'Flight Level one eight zero',
      'Flight Level one eight zero hundred',
      'Eighteen thousand feet'
    ],
    correctAnswer: 1,
    explanation: 'Flight levels are always spoken digit by digit, preceded by the words "Flight Level".'
  },
  {
    id: 'eq-032',
    type: 'fill-in-the-blank',
    question: 'What standard altimeter pressure setting (in inches of Mercury) is set when passing above transition altitude into flight levels? (Enter the 4 digits, e.g. XX.XX)',
    correctAnswer: '29.92',
    explanation: 'Standard pressure setting for high altitudes (FL180 and above in US) is 29.92 inches of Mercury.'
  },
  {
    id: 'eq-033',
    type: 'multiple-choice',
    scenario: 'An aircraft is told: "Cessna Three Alpha Bravo, taxi to Runway Two Seven via Alpha, hold short Runway Three Three."',
    question: 'Which runway is the aircraft authorized to cross without further clearance?',
    options: [
      'Runway Three Three',
      'Runway Two Seven',
      'No runways are cleared to cross.',
      'Both runways.'
    ],
    correctAnswer: 2,
    explanation: 'A taxi clearance to a runway authorizes you to taxi via the route, but you MUST hold short of all intersecting runways unless explicitly cleared to cross them.'
  },
  {
    id: 'eq-034',
    type: 'multiple-choice',
    question: 'What is the phonetic alphabet word for the letter "M"?',
    options: ['Metro', 'Mike', 'Mary', 'Mexico'],
    correctAnswer: 1,
    explanation: 'M is pronounced "Mike" in the phonetic alphabet.'
  },
  {
    id: 'eq-035',
    type: 'fill-in-the-blank',
    question: 'Complete the phonetic spelling word for the letter "H": __________',
    correctAnswer: 'hotel',
    explanation: 'H is spelled and pronounced "Hotel".'
  },
  {
    id: 'eq-036',
    type: 'multiple-choice',
    scenario: 'A controller says: "Cessna Three Alpha Bravo, Squawk VFR."',
    question: 'What action should you take in the cockpit?',
    options: [
      'Set your transponder code to 1200.',
      'Say "Squawking VFR" and maintain altitude.',
      'Turn off your transponder.',
      'Fly under visual rules without changing transponder.'
    ],
    correctAnswer: 0,
    explanation: '"Squawk VFR" instructs the pilot to set the transponder to the standard VFR code, which is 1200 in the US.'
  },
  {
    id: 'eq-037',
    type: 'multiple-choice',
    scenario: 'You hear: "Speedbird One Two Three, climb and maintain Flight Level three fife zero."',
    question: 'What is your assigned altitude in feet?',
    options: ['3,500 feet', '35,000 feet', '350 feet', '30,500 feet'],
    correctAnswer: 1,
    explanation: 'Flight Level 350 represents 35,000 feet at standard pressure.'
  },
  {
    id: 'eq-038',
    type: 'fill-in-the-blank',
    question: 'In the phonetic alphabet, the letter "U" is represented by what word?',
    correctAnswer: 'uniform',
    explanation: 'U is pronounced "Uniform".'
  },
  {
    id: 'eq-039',
    type: 'multiple-choice',
    scenario: 'Tower commands: "Cessna Three Alpha Bravo, GO AROUND, traffic on the runway."',
    question: 'What is your immediate response and action?',
    options: [
      'Acknowledge "Wilco" and continue descent to look for traffic.',
      'Acknowledge "Going around, Cessna Three Alpha Bravo", apply full power, and initiate climb.',
      'Land quickly to clear the runway.',
      'Orbit over the threshold at current speed.'
    ],
    correctAnswer: 1,
    explanation: 'A go-around instruction requires immediate power application, pitch change to climb, and verbal readback of "going around".'
  },
  {
    id: 'eq-040',
    type: 'multiple-choice',
    question: 'Which of the following is NOT an element of the ATIS broadcast?',
    options: [
      'Current wind direction and speed',
      'Active runways in use',
      'The pilot\'s fuel remaining',
      'Current altimeter setting'
    ],
    correctAnswer: 2,
    explanation: 'ATIS is a broadcast of local airport weather and operations, and has no knowledge of individual aircraft fuel states.'
  },
  {
    id: 'eq-041',
    type: 'fill-in-the-blank',
    question: 'Complete the phonetic word for the letter "W": __________',
    correctAnswer: 'whiskey',
    explanation: 'W is pronounced "Whiskey".'
  },
  {
    id: 'eq-042',
    type: 'multiple-choice',
    question: 'What does the term "AFFIRMATIVE" mean on the radio?',
    options: ['Yes', 'Correct', 'I understand', 'I will comply'],
    correctAnswer: 0,
    explanation: '"Affirmative" is used instead of "yes" to ensure clear transmission over noisy frequencies.'
  },
  {
    id: 'eq-043',
    type: 'multiple-choice',
    question: 'What does the term "NEGATIVE" mean on the radio?',
    options: ['No', 'Incorrect', 'Cancel clearance', 'I cannot comply'],
    correctAnswer: 0,
    explanation: '"Negative" is the standard radio word for "no".'
  },
  {
    id: 'eq-044',
    type: 'fill-in-the-blank',
    scenario: 'You hear a transmission: "November Three Alpha Bravo, Telemetry Base, say intentions."',
    question: 'What does "say intentions" ask you to do? (Briefly explain in a few words, e.g. "state plans")',
    correctAnswer: 'state plans',
    explanation: '"Say intentions" is a query asking the pilot to state their flight plans or requests.'
  },
  {
    id: 'eq-045',
    type: 'multiple-choice',
    scenario: 'You are on the ground and hear: "Cessna Three Alpha Bravo, Ground, squawk seven four zero two."',
    question: 'What does this instruct you to do?',
    options: [
      'Set your radio frequency to 124.02.',
      'Set your transponder dial code to 7402.',
      'Fly a heading of 074 degrees.',
      'Park at gate 74.'
    ],
    correctAnswer: 1,
    explanation: '"Squawk XXXX" instructs you to input that 4-digit octal code into your transponder.'
  },
  {
    id: 'eq-046',
    type: 'multiple-choice',
    scenario: 'You are entering traffic pattern and Tower says: "Cessna Three Alpha Bravo, report left downwind Runway Two Five."',
    question: 'When should you call Tower?',
    options: [
      'Immediately upon receiving the call.',
      'When your aircraft is flying parallel to the runway, opposite the direction of landing, on the left side.',
      'When you turn onto the final approach segment.',
      'When you have landed.'
    ],
    correctAnswer: 1,
    explanation: 'Left downwind is the leg of the pattern flown parallel to and opposite the landing runway direction on the left-hand side.'
  },
  {
    id: 'eq-047',
    type: 'fill-in-the-blank',
    question: 'What phonetic word is used to represent the letter "Z"?',
    correctAnswer: 'zulu',
    explanation: 'Z is pronounced "Zulu".'
  },
  {
    id: 'eq-048',
    type: 'multiple-choice',
    scenario: 'You hear: "Cessna Three Alpha Bravo, report established on final."',
    question: 'What does "established on final" mean?',
    options: [
      'You are aligned with the runway centerline on your final landing path.',
      'You have touched down on the runway.',
      'You are in the taxiway queue.',
      'You have exited the runway.'
    ],
    correctAnswer: 0,
    explanation: 'Established on final means your aircraft is lined up with the runway centerline ready for landing.'
  },
  {
    id: 'eq-049',
    type: 'multiple-choice',
    scenario: 'You are on a taxiway and see a red sign with white letters "15-33".',
    question: 'What does this sign indicate?',
    options: [
      'Taxiway route designation.',
      'Runway boundary line; you must stop before crossing unless cleared.',
      'A speed limit zone of 15 to 33 knots.',
      'The distance to the terminal is 1.5 miles.'
    ],
    correctAnswer: 1,
    explanation: 'Red signs with white numbers indicate runway intersections (a mandatory holding position). You must stop before them unless cleared.'
  },
  {
    id: 'eq-050',
    type: 'fill-in-the-blank',
    question: 'What phonetic alphabet word represents the letter "V"?',
    correctAnswer: 'victor',
    explanation: 'V is pronounced "Victor" in the phonetic alphabet.'
  },
  {
    id: 'eq-051',
    type: 'multiple-choice',
    scenario: 'You are parked at the gate and ready to depart.',
    question: 'What is the correct phraseology to request pushback and engine start from Ground Control, specifying the direction you need to face?',
    options: [
      'Ground, [Callsign], ready to push back and start engine facing [Direction].',
      'Ground, [Callsign], [Gate/Location], request push and start, facing [Direction].',
      'Ground, [Callsign], requests permission to back up and start engines to the [Direction].',
      'Ground, pushback and start request for [Callsign] facing [Direction].'
    ],
    correctAnswer: 1,
    explanation: 'The standard radio format specifies who you are calling, who you are, where you are (gate/location), and then the request ("request push and start, facing [Direction]").'
  },
  {
    id: 'eq-052',
    type: 'multiple-choice',
    question: 'Under what conditions is a "line up and wait" (or "line up") instruction issued, and what does it authorize?',
    options: [
      'It authorizes the pilot to proceed onto the active runway and align on the centerline, depending on traffic conditions (such as traffic separation or light traffic) while waiting for takeoff clearance.',
      'It authorizes the pilot to enter the runway and begin takeoff immediately if they see no traffic.',
      'It is a taxi instruction to cross an active runway without stopping under low traffic conditions.',
      'It requires the pilot to hold short of the active runway and wait for landing traffic to clear.'
    ],
    correctAnswer: 0,
    explanation: 'A "line up and wait" instruction authorizes you to enter and align on the active runway centerline, but you must wait for explicit takeoff clearance. It is used to position aircraft for departure when takeoff clearance cannot yet be given due to traffic spacing or separation requirements.'
  },
  {
    id: 'eq-053',
    type: 'multiple-choice',
    question: 'Which of the following describes the primary reasons Air Traffic Control (ATC) may issue radar vectors (headings) to an aircraft?',
    options: [
      'To sequence aircraft during busy arrivals, maintain traffic separation, assist with weather avoidance, or steer clear of restricted airspace like active military zones.',
      'To test the aircraft\'s autopilot navigation accuracy and compass calibration.',
      'To allow the pilot to sight-see local landmarks or save fuel by flying random flight paths.',
      'To delegate navigation responsibility entirely back to the pilot under Visual Flight Rules.'
    ],
    correctAnswer: 0,
    explanation: 'ATC issues flight vectors (specific headings) to manage traffic separation, sequence aircraft during busy arrivals, assist with weather or turbulence avoidance, and navigate around restricted areas like active military zones.'
  },
  {
    id: 'eq-054',
    type: 'multiple-choice',
    question: 'When a pilot initiates a go-around (e.g., due to an unstable approach or runway obstruction), what is the correct standard radio phraseology to announce this to the Tower?',
    options: [
      'Going around, [Callsign]',
      'Aborting landing, [Callsign]',
      'Missed approach, [Callsign]',
      'Climbing out, [Callsign]'
    ],
    correctAnswer: 0,
    explanation: 'The correct, standard phraseology for a pilot-initiated go-around is "Going around, [Callsign]". This immediately informs Tower of the aircraft\'s intention to abort the landing and climb.'
  }
];

