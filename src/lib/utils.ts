import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { RANKS } from '@/data/ranks';
import type { FlightPhase } from '@/types';
import type { Rank } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFrequency(freq: number): string {
  return freq.toFixed(freq % 1 === 0 ? 1 : (freq * 1000) % 10 === 0 ? 2 : 3);
}

export function getRankForXP(xp: number): Rank {
  let currentRank = RANKS[0];
  for (const rank of RANKS) {
    if (xp >= rank.xpRequired) {
      currentRank = rank;
    } else {
      break;
    }
  }
  return currentRank;
}

export function getNextRank(xp: number): { rank: Rank | null; xpNeeded: number; progress: number } {
  const currentRank = getRankForXP(xp);
  const currentIndex = RANKS.findIndex((r) => r.level === currentRank.level);
  const nextRank = currentIndex < RANKS.length - 1 ? RANKS[currentIndex + 1] : null;

  if (!nextRank) {
    return { rank: null, xpNeeded: 0, progress: 100 };
  }

  const xpIntoCurrentRank = xp - currentRank.xpRequired;
  const xpForNextRank = nextRank.xpRequired - currentRank.xpRequired;
  const progress = Math.min(100, Math.round((xpIntoCurrentRank / xpForNextRank) * 100));

  return { rank: nextRank, xpNeeded: nextRank.xpRequired - xp, progress };
}

export function generateSquawk(): string {
  const reserved = ['7500', '7600', '7700'];
  let squawk: string;
  do {
    squawk = String(Math.floor(Math.random() * 7000) + 1000).padStart(4, '0');
    // Squawk codes are octal - digits 0-7 only
    squawk = squawk.split('').map(d => String(Math.min(parseInt(d), 7))).join('');
  } while (reserved.includes(squawk));
  return squawk;
}

export function getPhaseLabel(phase: FlightPhase): string {
  const labels: Record<FlightPhase, string> = {
    preflight: 'Pre-Flight',
    atis: 'ATIS',
    clearance: 'Clearance',
    pushback: 'Pushback',
    taxi_out: 'Taxi Out',
    holding_short: 'Holding Short',
    takeoff: 'Takeoff',
    departure: 'Departure',
    enroute: 'Enroute',
    approach: 'Approach',
    final: 'Final',
    landing: 'Landing',
    taxi_in: 'Taxi In',
    parking: 'Parking',
    completed: 'Completed',
  };
  return labels[phase] || phase;
}

export function getPhaseIcon(phase: FlightPhase): string {
  const icons: Record<FlightPhase, string> = {
    preflight: '📋',
    atis: '📡',
    clearance: '📝',
    pushback: '🔙',
    taxi_out: '🚕',
    holding_short: '✋',
    takeoff: '🛫',
    departure: '📤',
    enroute: '✈️',
    approach: '📥',
    final: '🎯',
    landing: '🛬',
    taxi_in: '🚕',
    parking: '🅿️',
    completed: '✅',
  };
  return icons[phase] || '❓';
}

export function getStripesForLevel(level: number): number {
  if (level >= 8) return 4;
  if (level >= 6) return 3;
  if (level >= 4) return 2;
  return 1;
}

