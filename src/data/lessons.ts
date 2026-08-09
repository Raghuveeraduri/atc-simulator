import type { Lesson } from '@/types';

export const LESSONS: Lesson[] = [
  {
    id: 'lesson-001',
    title: 'The Phonetic Alphabet',
    description: 'Master the NATO/ICAO phonetic alphabet used in all aviation radio communications worldwide.',
    category: 'phraseology',
    sequenceOrder: 1,
    difficulty: 'beginner',
    xpReward: 25,
    content: {
      sections: [
        {
          title: 'Why Use a Phonetic Alphabet?',
          body: 'Radio communications can be distorted by static, interference, and engine noise. Letters like B, D, E, G, P, and T sound similar over the radio. The NATO/ICAO phonetic alphabet assigns a unique word to each letter, making misunderstandings nearly impossible.\n\nFor example, the callsign "GBDEP" could be confused easily. But "Golf Bravo Delta Echo Papa" is unmistakable, even through heavy static.',
        },
        {
          title: 'The 26 Letters',
          body: 'Here are all 26 phonetic letters with their standard pronunciations:\n\n| Letter | Word | Say It As |\n|--------|------|-----------|\n| A | Alfa | AL-fah |\n| B | Bravo | BRAH-voh |\n| C | Charlie | CHAR-lee |\n| D | Delta | DELL-tah |\n| E | Echo | ECK-oh |\n| F | Foxtrot | FOKS-trot |\n| G | Golf | GOLF |\n| H | Hotel | hoh-TELL |\n| I | India | IN-dee-ah |\n| J | Juliett | JEW-lee-ett |\n| K | Kilo | KEY-loh |\n| L | Lima | LEE-mah |\n| M | Mike | MIKE |\n| N | November | no-VEM-ber |\n| O | Oscar | OSS-cah |\n| P | Papa | pah-PAH |\n| Q | Quebec | keh-BECK |\n| R | Romeo | ROW-me-oh |\n| S | Sierra | see-AIR-ah |\n| T | Tango | TANG-go |\n| U | Uniform | YOU-nee-form |\n| V | Victor | VIK-tah |\n| W | Whiskey | WISS-key |\n| X | X-ray | ECKS-ray |\n| Y | Yankee | YANG-key |\n| Z | Zulu | ZOO-loo |\n\n**Note**: It\'s "Alfa" not "Alpha" — the ICAO spelling avoids confusion in languages where "ph" isn\'t pronounced as "f".',
        },
        {
          title: 'Numbers in Radio',
          body: 'Aviation numbers also have specific pronunciations:\n\n| Number | Say It As |\n|--------|-----------|\n| 0 | ZEE-ro |\n| 1 | WUN |\n| 2 | TOO |\n| 3 | TREE |\n| 4 | FOW-er |\n| 5 | FIFE |\n| 6 | SIX |\n| 7 | SEV-en |\n| 8 | AIT |\n| 9 | NIN-er |\n\nThe most important are **3 (tree)**, **5 (fife)**, and **9 (niner)** — these are the ones most often mispronounced by beginners.',
        },
        {
          title: 'Practice: Spell Your Callsign',
          body: 'Every aircraft has a callsign that must be spoken using the phonetic alphabet. For example:\n\n- **N123AB** → "November One Two Three Alfa Bravo"\n- **G-ABCD** → "Golf Alfa Bravo Charlie Delta"\n- **Speedbird 445** → "Speedbird Four Four Fife"\n\nAirline callsigns use their company name (not phonetic letters) followed by the flight number spoken digit by digit.',
          example: {
            atcMessage: 'November One Two Tree Alfa Bravo, Los Angeles Ground, taxi to Runway Two Fife Right via Bravo.',
            meaning: 'The controller is addressing aircraft N123AB and giving taxi directions.',
            action: 'Begin taxiing along taxiway B toward Runway 25R.',
            readback: 'Taxi to Runway Two Fife Right via Bravo, November Tree Alfa Bravo.',
          },
        },
      ],
      quizzes: [
        {
          question: 'How do you say the number 9 on the radio?',
          options: ['Nine', 'Niner', 'Nyne', 'Nein'],
          correctIndex: 1,
          explanation: '"Niner" is used to avoid confusion with the German word "nein" (no) and to distinguish it from "five" in noisy environments.',
        },
        {
          question: 'How do you spell the letter "A" in the phonetic alphabet?',
          options: ['Alpha', 'Alfa', 'Able', 'Adam'],
          correctIndex: 1,
          explanation: 'ICAO uses "Alfa" (not "Alpha") because the "ph" spelling might not be pronounced as "f" in all languages.',
        },
      ],
    },
  },
  {
    id: 'lesson-002',
    title: 'Numbers in Aviation',
    description: 'Learn how altitudes, headings, frequencies, and runways are spoken on the radio.',
    category: 'phraseology',
    sequenceOrder: 2,
    difficulty: 'beginner',
    xpReward: 25,
    content: {
      sections: [
        {
          title: 'Altitudes & Flight Levels',
          body: 'Below 18,000 feet (in the US), altitudes are spoken using "thousand" and "hundred":\n\n- 3,000 ft → "Three thousand"\n- 4,500 ft → "Four thousand five hundred"\n- 10,000 ft → "One zero thousand"\n\nAbove 18,000 feet, we use Flight Levels (FL). Altitudes are spoken digit by digit:\n\n- FL350 (35,000 ft) → "Flight Level tree fife zero"\n- FL410 (41,000 ft) → "Flight Level fow-er wun zero"',
        },
        {
          title: 'Headings',
          body: 'Headings are ALWAYS three digits and spoken digit by digit:\n\n- 090° → "Heading zero niner zero"\n- 270° → "Heading two seven zero"\n- 005° → "Heading zero zero fife"\n\nNever say "heading ninety" — always use three individual digits.',
          example: {
            atcMessage: 'Speedbird 123, turn left heading two seven zero.',
            meaning: 'Turn your aircraft to a compass heading of 270 degrees (due west) by turning to the left.',
            action: 'Initiate a left turn to heading 270°.',
            readback: 'Left heading two seven zero, Speedbird 123.',
          },
        },
        {
          title: 'Frequencies',
          body: 'Radio frequencies are spoken digit by digit with "point" or "decimal" for the period:\n\n- 121.9 → "One two one point niner"\n- 118.75 → "One one eight point seven fife"\n- 135.425 → "One tree fife point fow-er two fife"\n\nSometimes the trailing zero is dropped: 120.50 may be said as "one two zero point fife."',
        },
        {
          title: 'Runways',
          body: 'Runway numbers are based on magnetic heading divided by 10:\n\n- Runway 27 = heading ~270°\n- Runway 09 = heading ~090°\n\nParallel runways get L (Left), C (Center), or R (Right):\n\n- "Runway Two Seven Left" (27L)\n- "Runway Zero Niner Right" (09R)\n\nRunway numbers are spoken digit by digit, never as "twenty-seven."',
        },
      ],
      quizzes: [
        {
          question: 'How do you say an altitude of 5,000 feet on the radio?',
          options: ['Five zero zero zero', 'Five thousand', 'Fife thousand', 'Fifty hundred'],
          correctIndex: 2,
          explanation: 'Altitudes below 18,000 ft use "thousand" and "hundred", and 5 is pronounced "fife".',
        },
        {
          question: 'How do you say the heading 090°?',
          options: ['Ninety degrees', 'Heading ninety', 'Heading zero niner zero', 'Zero nine zero'],
          correctIndex: 2,
          explanation: 'Headings always use three digits, spoken individually, preceded by the word "heading".',
        },
      ],
    },
  },
  {
    id: 'lesson-003',
    title: 'Your First Radio Call',
    description: 'Learn the 4 Ws framework for building any initial radio call: Who you\'re calling, Who you are, Where you are, What you want.',
    category: 'phraseology',
    sequenceOrder: 3,
    difficulty: 'beginner',
    xpReward: 30,
    content: {
      sections: [
        {
          title: 'The 4 Ws Framework',
          body: 'Every initial radio call follows the same structure:\n\n1. **WHO** you\'re calling (the ATC facility)\n2. **WHO** you are (your callsign)\n3. **WHERE** you are (your position)\n4. **WHAT** you want (your request)\n\nThis framework works for EVERY initial contact in aviation. Memorize it.',
        },
        {
          title: 'Building Your First Call',
          body: 'Let\'s say you\'re in a Cessna 172 (callsign N54321) at Gate 5 at a small airport. You want to taxi to Runway 18. You\'ve listened to ATIS and have Information Bravo:\n\n1. WHO you\'re calling: "Ground"\n2. WHO you are: "Cessna Five Four Three Two One"\n3. WHERE you are: "at Gate Five"\n4. WHAT you want: "request taxi to Runway One Eight with Information Bravo"\n\n**Complete call:** "Ground, Cessna Five Four Three Two One, at Gate Five, request taxi to Runway One Eight with Information Bravo."',
          example: {
            atcMessage: 'Cessna 54321, Los Angeles Ground, taxi to Runway Two Five Right via Alpha, Bravo.',
            meaning: 'Ground control is telling you which taxiways to follow to reach your departure runway.',
            action: 'Follow Taxiway Alpha then Taxiway Bravo to reach Runway 25R.',
            readback: 'Taxi to Runway Two Five Right via Alpha, Bravo, Cessna Three Two One.',
          },
        },
        {
          title: 'Think Before You Key',
          body: 'The #1 beginner mistake is pressing the push-to-talk (PTT) button before thinking about what to say. This leads to:\n\n- Long pauses on the radio (blocking the frequency)\n- "Uhh" and "umm" (unprofessional)\n- Forgetting parts of your message\n\n**The fix:** Mentally rehearse your entire call BEFORE pressing PTT. Some pilots write it on their kneeboard first.',
        },
        {
          title: 'Listen Before You Speak',
          body: 'Before transmitting on any frequency:\n\n1. **Listen for 2-3 seconds** — make sure nobody else is talking\n2. **Don\'t "step on" other transmissions** — if two people transmit at the same time, neither message gets through\n3. **Wait for a gap** in busy communications\n\nThis is called "radio discipline" and it\'s one of the hallmarks of a professional pilot.\n\nAt busy airports, there may be multiple concurrent communications happening in the background, requiring pilots to stay focused and tune in specifically to their own callsign. To handle this immense volume of traffic, ATC facilities run teams of 10 to 15 controllers simultaneously at major hubs, dividing the airspace and ground areas to maintain safety.',
        },
      ],
      quizzes: [
        {
          question: 'What are the 4 Ws in order?',
          options: [
            'What, When, Where, Why',
            'Who you call, Who you are, Where you are, What you want',
            'Weather, Wind, Waypoint, Wilco',
            'Who, When, What, Why',
          ],
          correctIndex: 1,
          explanation: 'The 4 Ws provide a universal structure for every initial radio call in aviation.',
        },
      ],
    },
  },
  {
    id: 'lesson-004',
    title: 'Understanding ATIS',
    description: 'Decode the Automatic Terminal Information Service broadcast — the first thing every pilot listens to.',
    category: 'radio_discipline',
    sequenceOrder: 4,
    difficulty: 'beginner',
    xpReward: 30,
    content: {
      sections: [
        {
          title: 'What is ATIS?',
          body: 'ATIS (Automatic Terminal Information Service) is a recorded broadcast that loops continuously on a dedicated frequency. It contains:\n\n- **Information letter** (Alpha, Bravo, Charlie...) — changes with each update\n- **Current weather** (wind, visibility, clouds, temperature, pressure)\n- **Active runway(s)**\n- **Approach type in use** (ILS, Visual, etc.)\n- **NOTAMs** (Notices to Air Missions) — temporary hazards or changes\n\nYou MUST listen to ATIS before contacting any ATC facility. When you make your first call, include "with Information [letter]" to prove you listened.',
        },
        {
          title: 'Reading an ATIS',
          body: 'Here\'s a sample ATIS:\n\n"Los Angeles International Airport, Information Sierra, 1800 Zulu. Wind two four zero at one zero. Visibility one zero. Few clouds at two five thousand. Temperature two two, dewpoint one five. Altimeter two niner niner two. ILS Runway Two Five Left approach in use. Landing and departing Runways Two Five Left and Two Five Right. Notice to air missions: taxiway Bravo closed between Alpha and Charlie. Advise on initial contact you have Information Sierra."\n\nKey items to note:\n- Information **Sierra** (the current letter)\n- Wind **240° at 10 knots**\n- Altimeter **29.92** (you\'ll set this in your altimeter)\n- Active runways: **25L and 25R**',
        },
        {
          title: 'Using ATIS on Your First Call',
          body: 'After listening to ATIS, include the information letter in your first contact with any ATC facility:\n\n"Ground, Cessna 3AB, at the south ramp, request taxi to Runway 25 Left **with Information Sierra**."\n\nThis tells the controller you have current information. If ATIS updates while you\'re on the ground, the controller will tell you: "New ATIS Information Tango is current" — and you should acknowledge it.',
        },
      ],
      quizzes: [
        {
          question: 'Why do you say "with Information Sierra" when contacting ATC?',
          options: [
            'It\'s your security clearance code',
            'It proves you\'ve listened to the current ATIS',
            'It tells ATC your destination',
            'It requests special handling',
          ],
          correctIndex: 1,
          explanation: 'Stating the ATIS letter tells ATC you have current airport information, so they don\'t need to repeat it.',
        },
      ],
    },
  },
  {
    id: 'lesson-005',
    title: 'Taxi Like a Pro',
    description: 'Master ground communications for taxiing to and from runways.',
    category: 'phraseology',
    sequenceOrder: 5,
    difficulty: 'easy',
    xpReward: 35,
    content: {
      sections: [
        {
          title: 'Before Taxi: Pushback & Engine Start Sequence',
          body: 'Before taxiing, commercial flights require a pushback and engine start sequence, which involves a pilot\'s request, ATC confirmation, pilot\'s ready status, and ATC engine start approval with direction.\n\nStructured Example:\n- Pilot: \'Ground, Philippine Five Five Four Five, request pushback and engine start, facing northeast.\'\n- ATC: \'Philippine Five Five Four Five, pushback confirmed, facing northeast, contact ground when ready.\'\n- Pilot: \'Ground, Philippine Five Five Four Five, ready for pushback.\'\n- ATC: \'Philippine Five Five Four Five, starting push and engine start approved.\'',
        },
        {
          title: 'Taxi Basics',
          body: 'Taxiing is driving your aircraft on the ground. Key terms:\n\n- **Taxiway**: Paved paths connecting gates/ramps to runways (labeled A, B, C... or Alpha, Bravo, Charlie...)\n- **Ramp/Apron**: Where aircraft park at gates\n- **Hold short**: STOP before a specified point (usually a runway)\n- **Give way**: Yield to specified traffic\n- **Cross Runway XX**: Permission to taxi across a runway',
        },
        {
          title: 'Taxi Clearances',
          body: 'A taxi clearance includes:\n\n1. **Destination**: "Taxi to Runway 27 Right"\n2. **Route** (optional): "via Alpha, Bravo"\n3. **Restrictions**: "Hold short of Runway 22 Left"\n\nYou MUST read back:\n- The assigned runway\n- Any hold-short instruction\n- The taxi route',
          example: {
            atcMessage: 'November 3AB, taxi to Runway 27 Right via Bravo, hold short Runway 22 Left.',
            meaning: 'Drive your aircraft along taxiway B toward Runway 27R, but STOP before you reach Runway 22L.',
            action: 'Begin taxiing on taxiway B. When you reach Runway 22L, stop and wait for further instructions.',
            readback: 'Taxi to Runway 27 Right via Bravo, hold short Runway 22 Left, November 3AB.',
          },
        },
        {
          title: '⚠️ Hold Short — The Critical Instruction',
          body: '"Hold short" is the most safety-critical ground instruction. It means STOP before the specified runway. You must:\n\n1. **Read it back word for word** — this is MANDATORY\n2. **Include the runway number** in your readback\n3. **Actually stop** at the hold-short line (painted on the taxiway)\n\nRunway incursions (entering a runway without permission) are among the most dangerous events in aviation. The Tenerife disaster (1977), the worst accident in aviation history, was caused by a runway incursion. Never, ever cross a runway without explicit permission.',
        },
        {
          title: 'Line Up Instructions during Taxi',
          body: 'Under light traffic, ATC might command "taxi to [runway] and line up", allowing the pilot to enter the active runway directly without stopping at the hold-short line.',
        },
      ],
    },
  },
  {
    id: 'lesson-006',
    title: 'Takeoff & Departure',
    description: 'From holding short to climbing away — tower and departure control communications.',
    category: 'phraseology',
    sequenceOrder: 6,
    difficulty: 'easy',
    xpReward: 40,
    content: {
      sections: [
        {
          title: 'Contacting Tower',
          body: 'When you reach the runway, you contact Tower (not Ground). Your call:\n\n"Tower, Cessna 3AB, holding short Runway 27 Right, ready for departure."\n\n⚠️ **NEVER say "ready for takeoff"!** The word "takeoff" is ONLY used by ATC when clearing you, or when cancelling a takeoff clearance. At all other times, say "departure."',
        },
        {
          title: 'Takeoff Clearance',
          body: 'ATC may give you several instructions:\n\n**Line Up and Wait:** Enter the runway but DON\'T take off yet.\n"Cessna 3AB, Runway 27 Right, line up and wait."\nReadback: "Line up and wait, Runway 27 Right, Cessna 3AB."\n\n**Cleared for Takeoff:** You may begin your takeoff roll.\n"Cessna 3AB, Runway 27 Right, cleared for takeoff, wind 240 at 10."\nReadback: "Cleared for takeoff, Runway 27 Right, Cessna 3AB."',
          example: {
            atcMessage: 'Cessna 3AB, Runway 27 Right, cleared for takeoff, wind two four zero at one zero.',
            meaning: 'You are authorized to begin your takeoff from Runway 27R. The wind is from 240 degrees at 10 knots.',
            action: 'Apply full power, release brakes, accelerate down the runway and take off.',
            readback: 'Cleared for takeoff, Runway 27 Right, Cessna 3AB.',
          },
        },
        {
          title: 'Contacting Departure',
          body: 'After takeoff, Tower will hand you off to Departure Control:\n\n"Cessna 3AB, contact Departure on 124.5."\nReadback: "Contact Departure 124.5, Cessna 3AB."\n\nOn the new frequency, your initial call includes WHO you are and your current situation:\n"Departure, Cessna 3AB, passing two thousand five hundred, climbing five thousand."\n\nDeparture will respond with radar contact and further instructions.',
        },
      ],
    },
  },
  {
    id: 'lesson-007',
    title: 'VFR Communications',
    description: 'Radio procedures for Visual Flight Rules operations.',
    category: 'vfr',
    sequenceOrder: 7,
    difficulty: 'medium',
    xpReward: 45,
    content: {
      sections: [
        {
          title: 'VFR Flight Following',
          body: 'VFR flight following is a radar service where ATC watches your flight and provides traffic advisories. To request it:\n\n"SoCal Approach, Cessna 3AB, over Santa Monica at 4,500, VFR, request flight following to San Diego."\n\nATC will respond with a squawk code and radar contact. This service is workload-permitting — ATC can decline if they\'re too busy.',
        },
        {
          title: 'Traffic Advisories',
          body: 'ATC uses clock position to describe where traffic is relative to you:\n\n"Cessna 3AB, traffic 2 o\'clock, 5 miles, southbound, Bonanza, 4,000."\n\nYour response options:\n- "Traffic in sight, Cessna 3AB." (you see it)\n- "Looking for traffic, Cessna 3AB." OR "Negative contact, Cessna 3AB." (you don\'t see it)\n\nRemember: under VFR, see-and-avoid is YOUR responsibility.',
        },
        {
          title: 'Entering Controlled Airspace',
          body: 'Class B airspace (around major airports) requires explicit clearance:\n\n"SoCal Approach, Cessna 3AB, 15 miles north of LAX at 4,500, request Class Bravo transition."\n\nYou must hear the words "cleared into Class Bravo airspace" or "cleared through Class Bravo." Anything less ("standby", "roger") does NOT authorize entry.\n\nClass C airspace requires two-way radio communication — you need ATC to say your callsign.',
        },
      ],
    },
  },
  {
    id: 'lesson-008',
    title: 'IFR Clearances',
    description: 'Decode and read back instrument flight rules clearances using the CRAFT mnemonic.',
    category: 'ifr',
    sequenceOrder: 8,
    difficulty: 'medium',
    xpReward: 50,
    content: {
      sections: [
        {
          title: 'The CRAFT Mnemonic',
          body: 'IFR clearances follow the CRAFT structure:\n\n- **C** = Clearance limit (usually your destination)\n- **R** = Route (SID, airways, waypoints)\n- **A** = Altitude (initial and final)\n- **F** = Frequency (departure frequency)\n- **T** = Transponder (squawk code)\n\nWrite these down on your kneeboard as ATC reads them. Don\'t try to memorize — WRITE IT DOWN.',
        },
        {
          title: 'Example IFR Clearance',
          body: 'Here\'s a full IFR clearance:\n\n"Speedbird 123 is cleared to London Heathrow Airport via the DOTTY5 departure, MERIT transition, then as filed. Climb and maintain Flight Level 350. Expect Flight Level 390 ten minutes after departure. Departure frequency 124.5. Squawk 4521."\n\nBreaking it down:\n- **C**: London Heathrow (EGLL)\n- **R**: DOTTY5 SID → MERIT → as filed\n- **A**: FL350 initially, expect FL390\n- **F**: 124.5\n- **T**: 4521',
          example: {
            atcMessage: 'Speedbird 123 is cleared to Heathrow via the DOTTY5 departure, MERIT transition, then as filed. Climb and maintain Flight Level 350. Departure frequency 124.5. Squawk 4521.',
            meaning: 'This is your complete route clearance. ATC is telling you exactly how to fly from takeoff to destination.',
            action: 'Write down every element. Set your initial altitude, departure frequency, and transponder code.',
            readback: 'Cleared to Heathrow via DOTTY5 departure, MERIT transition, then as filed. Climb and maintain Flight Level 350. Departure 124.5. Squawk 4521. Speedbird 123.',
          },
        },
        {
          title: 'Abbreviated Clearances',
          body: 'If your filed route is approved without changes, ATC may say:\n\n"Speedbird 123, cleared to Heathrow as filed. Climb and maintain Flight Level 350. Squawk 4521."\n\nThe key phrase is **"as filed"** — it means your flight plan route was accepted. You still must read back the altitude and squawk.',
        },
      ],
    },
  },
  {
    id: 'lesson-009',
    title: 'Approach & Landing',
    description: 'Communications from descent through landing — approach control, vectors, and landing clearance.',
    category: 'ifr',
    sequenceOrder: 9,
    difficulty: 'hard',
    xpReward: 55,
    content: {
      sections: [
        {
          title: 'Contacting Approach',
          body: 'As you descend, Center will hand you off to Approach Control:\n\n"Speedbird 123, contact Los Angeles Approach on 124.5."\n\nYour initial call to Approach:\n"Los Angeles Approach, Speedbird 123, descending through Flight Level 180, with Information Sierra."\n\nAlways include your altitude and ATIS information.',
        },
        {
          title: 'Flight Vectors & Plan Deviations',
          body: 'Flight vectors are heading and altitude instructions given by ATC that deviate from the pilot\'s filed flight plan. Controllers issue vectors for arrivals, traffic separation, weather avoidance, or keeping aircraft clear of military zones.',
        },
        {
          title: 'Holding Patterns for Spacing',
          body: 'Under heavy traffic conditions, ATC uses holding patterns to manage arrival spacing. A holding pattern is an oval tracking course flown over a specific fix. ATC will issue instructions like "maintain and hold [altitude]" (e.g. "maintain and hold 5000ft") to hold aircraft until the runway or approach path clears.',
        },
        {
          title: 'Approach Clearance',
          body: 'ATC will vector you toward the runway, then clear you for an approach:\n\n"Speedbird 123, turn left heading 010, maintain 2,000 until established on the localizer, cleared ILS Runway 25 Left approach."\n\nCritical readback items:\n- Heading (010)\n- Altitude (2,000 until established)\n- Approach type and runway (ILS 25L)\n\nThe phrase "until established" means maintain that altitude until your navigation instruments show you\'re on the approach course.',
          example: {
            atcMessage: 'Speedbird 123, five miles from GROVE, turn left heading zero one zero, maintain two thousand until established on the localizer, cleared ILS Runway 25 Left approach.',
            meaning: 'ATC is giving you a final heading to intercept the ILS approach course. Maintain 2,000 ft until your instruments show you\'re on the localizer.',
            action: 'Turn left to heading 010°. Stay at 2,000 ft. When the localizer needle centers, begin following the approach.',
            readback: 'Left heading zero one zero, maintain two thousand until established, cleared ILS Runway Two Five Left approach, Speedbird 123.',
          },
        },
        {
          title: 'Landing Clearance',
          body: 'As you get close to the runway, Tower clears you to land:\n\n"Speedbird 123, Runway 25 Left, cleared to land, wind 240 at 8."\nReadback: "Cleared to land, Runway 25 Left, Speedbird 123."\n\nAfter landing, Tower tells you to exit:\n"Speedbird 123, turn right on Alpha, contact Ground 121.65."\nReadback: "Right on Alpha, Ground 121.65, Speedbird 123."',
        },
        {
          title: 'Go-Around Sequence (Pilot Initiated)',
          body: 'A pilot initiates a go-around when they experience an unstable approach. The go-around phraseology is as follows:\n\n- Pilot: \'Going around, Philippine Five Five Four Five\'\n- ATC: \'Philippine Five Five Four Five, affirmative, climb and maintain 3500ft, contact tower 121.800 when approach established.\'\n- Pilot: \'Climb and maintain 3500ft, contact tower 121.800 when approach established, Philippine Five Five Four Five.\'',
        },
      ],
    },
  },
  {
    id: 'lesson-010',
    title: 'Emergency Communications',
    description: 'MAYDAY and PAN-PAN — the calls every pilot must know but hopes never to use.',
    category: 'emergencies',
    sequenceOrder: 10,
    difficulty: 'hard',
    xpReward: 60,
    content: {
      sections: [
        {
          title: 'Two Levels of Emergency',
          body: '**MAYDAY** (Distress) — Grave and imminent danger to the aircraft or persons on board.\nExamples: engine fire, structural failure, ditching, loss of control\n\n**PAN-PAN** (Urgency) — A serious situation that is NOT immediately life-threatening.\nExamples: medical emergency, navigation equipment failure, low fuel\n\nBoth words come from French: "m\'aider" (help me) and "panne" (breakdown).',
        },
        {
          title: 'MAYDAY Format',
          body: 'The MAYDAY call format:\n\n1. "MAYDAY, MAYDAY, MAYDAY" (say it three times)\n2. [Station you\'re calling]\n3. [Your callsign] (three times)\n4. [Aircraft type]\n5. [Nature of emergency]\n6. [Your intentions]\n7. [Present position and altitude]\n8. [Souls on board]\n9. [Fuel remaining]\n10. [Any other useful information]',
          example: {
            atcMessage: 'All stations, MAYDAY aircraft on this frequency. Break break. Speedbird 123, roger your MAYDAY. Fly heading 090, vectors to LAX Runway 25 Left. Emergency equipment is being dispatched.',
            meaning: 'ATC is acknowledging your emergency, clearing other traffic, and giving you priority vectors to the nearest suitable runway.',
            action: 'Turn to heading 090°, follow all ATC instructions, declare your needs clearly.',
            readback: 'Heading zero niner zero, vectors LAX 25 Left, Speedbird 123.',
          },
        },
        {
          title: 'Emergency Squawk Codes',
          body: 'Set your transponder to these codes in emergencies:\n\n- **7700** — General Emergency (MAYDAY or PAN-PAN)\n- **7600** — Communications Failure (radio dead)\n- **7500** — Hijacking / Unlawful Interference\n\nMnemonic: "75 taken alive, 76 need a fix, 77 going to heaven"\n\n⚠️ NEVER set 7500 unless there is an actual hijacking. It triggers an immediate military and law enforcement response.',
        },
        {
          title: 'Remember: Aviate, Navigate, Communicate',
          body: 'In any emergency, the priority order is:\n\n1. **AVIATE** — Fly the airplane first. Don\'t crash while making a radio call.\n2. **NAVIGATE** — Point toward a safe landing spot.\n3. **COMMUNICATE** — Then tell ATC about it.\n\nThe radio is important, but it\'s third priority. No one ever saved an airplane by talking on the radio.',
        },
      ],
      quizzes: [
        {
          question: 'What squawk code should you set for a general emergency?',
          options: ['7500', '7600', '7700', '1200'],
          correctIndex: 2,
          explanation: '7700 is the general emergency code. 7500 = hijack, 7600 = radio failure, 1200 = VFR.',
        },
        {
          question: 'What is the correct priority order in an emergency?',
          options: [
            'Communicate, Navigate, Aviate',
            'Navigate, Communicate, Aviate',
            'Aviate, Communicate, Navigate',
            'Aviate, Navigate, Communicate',
          ],
          correctIndex: 3,
          explanation: 'Aviate (fly the plane), Navigate (go somewhere safe), Communicate (tell ATC). Flying comes first!',
        },
      ],
    },
  },
  {
    id: 'lesson-011',
    title: 'FAA/ICAO Flight Radio Written Exam',
    description: 'Comprehensive theoretical exam evaluating your knowledge of radio discipline, phonetic alphabets, flight levels, taxi rules, IFR clearances, and emergency situations.',
    category: 'exam',
    sequenceOrder: 11,
    difficulty: 'hard',
    xpReward: 100,
    content: {
      sections: [
        {
          title: 'Welcome to the FAA/ICAO Flight Radio Written Exam',
          body: 'This comprehensive exam evaluates your understanding of radio discipline, phraseology, phonetic alphabets, transponder codes, and emergency procedures.\n\n**Exam Rules:**\n- There are 10 multiple-choice questions.\n- You must achieve a score of 80% (8/10 correct answers) to pass.\n- Take your time and think carefully before selecting your answers.',
        },
      ],
      quizzes: [
        {
          question: 'In the NATO/ICAO phonetic alphabet, how is the letter "C" pronounced?',
          options: ['Charlie', 'Coca', 'Charles', 'Coco'],
          correctIndex: 0,
          explanation: '"Charlie" is the standard NATO/ICAO phonetic term for the letter "C".',
        },
        {
          question: 'What is the correct transponder code to set in the event of a radio communications failure?',
          options: ['7500', '7600', '7700', '1200'],
          correctIndex: 1,
          explanation: 'Squawk 7600 indicates a communications failure. (7500 is for hijack/unlawful interference, 7700 is for general emergency, and 1200 is for standard VFR).',
        },
        {
          question: 'When communicating on the Common Traffic Advisory Frequency (CTAF) at a non-towered airport, you should broadcast:',
          options: [
            'Only before landing',
            'Your position and intentions at key phases of flight',
            'Continuously throughout your flight',
            'Only when requested by other traffic',
          ],
          correctIndex: 1,
          explanation: 'At non-towered airports, pilot self-announcements of position and intentions on CTAF are vital for situational awareness and collision avoidance.',
        },
        {
          question: 'What does the acronym "CRAFT" stand for in IFR departure clearances?',
          options: [
            'Callsign, Route, Altitude, Fuel, Time',
            'Clearance Limit, Route, Altitude, Frequency, Transponder',
            'Course, Radials, Altitude, Fixed, Transponder',
            'Climb, Route, Approach, Final, Tower',
          ],
          correctIndex: 1,
          explanation: 'CRAFT stands for Clearance Limit, Route, Altitude, Frequency (departure), and Transponder (squawk code).',
        },
        {
          question: 'How should the altitude of 10,500 feet be spoken on the radio below 18,000 feet?',
          options: [
            'Ten thousand five hundred',
            'One zero thousand five hundred',
            'One zero point fife',
            'Ten point five thousand',
          ],
          correctIndex: 1,
          explanation: 'Under standard phraseology, altitudes below 18,000 feet are pronounced using "thousand" and "hundred" with individual digits for ten: "One zero thousand fife hundred" (or "One zero thousand five hundred").',
        },
        {
          question: 'What is the absolute first priority in an emergency situation?',
          options: [
            'Communicate (tell ATC immediately)',
            'Navigate (point toward a safe landing spot)',
            'Aviate (fly the airplane first)',
            'Squawk 7700',
          ],
          correctIndex: 2,
          explanation: 'The golden rule of aviation safety is Aviate, Navigate, Communicate. Flying the airplane is always the top priority.',
        },
        {
          question: 'Which word should be used on the radio when ready to take off at a towered runway?',
          options: ['Ready for takeoff', 'Ready for departure', 'Ready to go', 'Ready for line up'],
          correctIndex: 1,
          explanation: 'To prevent accidental takeoff clearances, pilots must use the word "departure" when ready (e.g., "ready for departure"). The word "takeoff" is reserved for ATC clearing the aircraft.',
        },
        {
          question: 'What does the urgency signal "PAN-PAN" indicate?',
          options: [
            'A distress situation with grave and imminent danger',
            'A radio failure requiring immediate separation',
            'An urgent situation concerning the safety of an aircraft or person, but not requiring immediate assistance',
            'A request for VFR flight following',
          ],
          correctIndex: 2,
          explanation: '"PAN-PAN" is the international urgency signal. "MAYDAY" is reserved for distress (grave and imminent danger).',
        },
        {
          question: 'If Ground instructs you to "taxi to Runway 27 Right via Bravo, hold short of Runway 22 Left", what must you do?',
          options: [
            'Taxi to Runway 27 Right and cross Runway 22 Left if clear',
            'Taxi to Runway 27 Right but stop before crossing Runway 22 Left and read back the hold-short instruction',
            'Stop on taxiway Bravo and wait for another aircraft to pass',
            'Acknowledge the taxi route and cross Runway 22 Left',
          ],
          correctIndex: 1,
          explanation: 'You must read back the hold-short instruction including the runway name and stop before crossing Runway 22 Left. Runway incursions are highly dangerous.',
        },
        {
          question: 'In the phonetic alphabet, how is the letter "Z" pronounced?',
          options: ['Zulu', 'Zebra', 'Zero', 'Zeus'],
          correctIndex: 0,
          explanation: '"Zulu" is the official phonetic representation for the letter "Z".',
        },
      ],
    },
  },
];
