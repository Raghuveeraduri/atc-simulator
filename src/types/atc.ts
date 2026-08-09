export type FlightPhase = 
  | 'preflight' | 'atis' | 'clearance' | 'pushback' | 'taxi_out'
  | 'holding_short' | 'takeoff' | 'departure' | 'enroute'
  | 'approach' | 'final' | 'landing' | 'taxi_in' | 'parking' | 'completed';

export type FlightRules = 'vfr' | 'ifr';
export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';
export type LearningMode = 'student' | 'intermediate' | 'expert';
export type Speaker = 'atc' | 'pilot' | 'system';

export type InstructionType =
  | 'atis' | 'clearance' | 'pushback' | 'taxi' | 'hold_short'
  | 'runway_crossing' | 'line_up_wait' | 'takeoff' | 'departure'
  | 'altitude' | 'heading' | 'speed' | 'frequency_change'
  | 'direct' | 'hold' | 'approach' | 'landing' | 'go_around'
  | 'emergency' | 'traffic' | 'weather' | 'information';

export interface ATCMessage {
  id: string;
  speaker: Speaker;
  text: string;
  phase: FlightPhase;
  instructionType?: InstructionType;
  timestamp: Date;
  audioUrl?: string;
}

export interface TerminologyItem {
  term: string;
  explanation: string;
  importance: 'critical' | 'important' | 'informational';
}

export interface DecodedInstruction {
  meaning: string;
  action: string;
  expectedReadback: string;
  terminology: TerminologyItem[];
  readbackRequired: boolean;
  safetyNote?: string;
}

export interface ReadbackEvaluation {
  accuracyScore: number;
  missingItems: string[];
  incorrectItems: Array<{ said: string; shouldBe: string }>;
  phraseologyGrade: 'excellent' | 'good' | 'fair' | 'poor';
  feedback: string;
  mandatoryItemsPresent: boolean;
}

export interface ConversationMessage extends ATCMessage {
  decoded?: DecodedInstruction;
  evaluation?: ReadbackEvaluation;
}
