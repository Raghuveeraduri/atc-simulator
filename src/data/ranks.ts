import type { Rank } from '@/types';

export const RANKS: Rank[] = [
  { level: 1, title: 'Ground School Student', xpRequired: 0, badge: '📗', description: 'Just starting your aviation journey' },
  { level: 2, title: 'Solo Student', xpRequired: 500, badge: '📘', description: 'Learning the basics of radio communication' },
  { level: 3, title: 'Student Pilot', xpRequired: 1500, badge: '🎓', description: 'Comfortable with basic ATC phraseology' },
  { level: 4, title: 'Private Pilot', xpRequired: 3500, badge: '🪪', description: 'Proficient in VFR communications' },
  { level: 5, title: 'Instrument Pilot', xpRequired: 7000, badge: '🧭', description: 'Can handle IFR clearances and approaches' },
  { level: 6, title: 'Commercial Pilot', xpRequired: 12000, badge: '✈️', description: 'Professional-level radio discipline' },
  { level: 7, title: 'Airline Pilot', xpRequired: 20000, badge: '🛩️', description: 'Mastery of complex ATC scenarios' },
  { level: 8, title: 'Captain', xpRequired: 35000, badge: '👨‍✈️', description: 'Expert in all communication phases' },
  { level: 9, title: 'Check Airman', xpRequired: 60000, badge: '⭐', description: 'Could evaluate other pilots\' radio work' },
  { level: 10, title: 'Chief Pilot', xpRequired: 100000, badge: '🏆', description: 'Legendary aviation communicator' },
];
