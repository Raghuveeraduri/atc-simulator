import type { LearningMode } from './atc';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  experienceLevel: string;
  learningMode: LearningMode;
  totalXp: number;
  currentRank: number;
  streakDays: number;
  streakLastActivity?: Date | string;
  streakFreezesAvailable: number;
  preferences: UserPreferences;
}

export interface UserPreferences {
  voiceAccent: 'us' | 'uk' | 'icao' | 'asia_pacific';
  autoPlayAtcVoice: boolean;
  showPhoneticHelp: boolean;
  radioStaticEffect: boolean;
}

export interface Rank {
  level: number;
  title: string;
  xpRequired: number;
  badge: string;
  description: string;
}

export interface Achievement {
  id: string;
  achievementType: string;
  title: string;
  description: string;
  icon: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  objective: string;
  category: string;
  sequenceOrder: number;
  difficulty: string;
  xpReward: number;
  requiredRank: number;
  successCriteria: Record<string, unknown>;
}

export interface MissionProgress {
  id: string;
  missionId: string;
  status: 'locked' | 'available' | 'in_progress' | 'completed';
  attempts: number;
  bestScore: number;
  completedAt?: Date;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  category: string;
  sequenceOrder: number;
  difficulty: string;
  xpReward: number;
  content: LessonContent;
}

export interface LessonContent {
  sections: LessonSection[];
  quizzes?: Quiz[];
}

export interface LessonSection {
  title: string;
  body: string;
  example?: ATCExample;
}

export interface ATCExample {
  atcMessage: string;
  meaning: string;
  action: string;
  readback: string;
}

export interface Quiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonProgress {
  id: string;
  lessonId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progressPct: number;
  score: number;
  completedAt?: Date;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastActivity?: Date;
  freezesAvailable: number;
  isActiveToday: boolean;
}
