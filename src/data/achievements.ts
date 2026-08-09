import type { Achievement } from '@/types';

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'ach-001', achievementType: 'first_flight', title: 'First Contact', description: 'Complete your first ATC conversation', icon: '📡', rarity: 'common' },
  { id: 'ach-002', achievementType: 'accuracy', title: 'Perfect Readback', description: 'Score 100% accuracy on a readback', icon: '🎯', rarity: 'common' },
  { id: 'ach-003', achievementType: 'streaks', title: 'Three Day Streak', description: 'Practice 3 days in a row', icon: '🔥', rarity: 'common' },
  { id: 'ach-004', achievementType: 'streaks', title: 'Week Warrior', description: 'Practice 7 days in a row', icon: '💪', rarity: 'uncommon' },
  { id: 'ach-005', achievementType: 'streaks', title: 'Month of Commitment', description: 'Practice 30 days in a row', icon: '📅', rarity: 'rare' },
  { id: 'ach-006', achievementType: 'volume', title: 'Radio Regular', description: 'Complete 10 practice sessions', icon: '📻', rarity: 'common' },
  { id: 'ach-007', achievementType: 'volume', title: 'Frequent Flyer', description: 'Complete 50 practice sessions', icon: '✈️', rarity: 'uncommon' },
  { id: 'ach-008', achievementType: 'volume', title: 'Air Miles Master', description: 'Complete 200 practice sessions', icon: '🌍', rarity: 'rare' },
  { id: 'ach-009', achievementType: 'missions', title: 'Mission Accomplished', description: 'Complete your first mission', icon: '🎖️', rarity: 'common' },
  { id: 'ach-010', achievementType: 'missions', title: 'Mission Master', description: 'Complete all 10 missions', icon: '🏅', rarity: 'epic' },
  { id: 'ach-011', achievementType: 'accuracy', title: 'Sharp Shooter', description: 'Score 90%+ accuracy on 10 consecutive readbacks', icon: '🎯', rarity: 'uncommon' },
  { id: 'ach-012', achievementType: 'special', title: 'Night Owl', description: 'Practice after midnight local time', icon: '🦉', rarity: 'uncommon' },
  { id: 'ach-013', achievementType: 'special', title: 'Globetrotter', description: 'Practice at 5 different airports', icon: '🌐', rarity: 'uncommon' },
  { id: 'ach-014', achievementType: 'special', title: 'World Traveler', description: 'Practice at airports on 3 different continents', icon: '🗺️', rarity: 'rare' },
  { id: 'ach-015', achievementType: 'special', title: 'Emergency Pro', description: 'Successfully handle an emergency scenario', icon: '🆘', rarity: 'rare' },
  { id: 'ach-016', achievementType: 'accuracy', title: 'Phraseology Expert', description: 'Receive "Excellent" phraseology grade 20 times', icon: '📜', rarity: 'rare' },
  { id: 'ach-017', achievementType: 'volume', title: 'Voice Commander', description: 'Complete 25 sessions using voice input', icon: '🎙️', rarity: 'uncommon' },
  { id: 'ach-018', achievementType: 'special', title: 'Full Flight', description: 'Complete a gate-to-gate flight scenario', icon: '🛫', rarity: 'uncommon' },
  { id: 'ach-019', achievementType: 'special', title: 'IFR Certified', description: 'Complete all IFR-related missions', icon: '🌧️', rarity: 'rare' },
  { id: 'ach-020', achievementType: 'special', title: 'Top Gun', description: 'Reach the rank of Captain', icon: '👨‍✈️', rarity: 'legendary' },
];
