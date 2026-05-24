import type { AchievementDef } from '../types'

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  {
    key: 'first_task',
    name: 'First Step',
    description: 'Complete your very first task',
    icon: 'Target',
    tier: 'bronze',
  },
  {
    key: 'tasks_10',
    name: 'Getting Started',
    description: 'Complete 10 tasks total',
    icon: 'CheckSquare',
    tier: 'bronze',
  },
  {
    key: 'tasks_50',
    name: 'Productive',
    description: 'Complete 50 tasks total',
    icon: 'TrendingUp',
    tier: 'silver',
  },
  {
    key: 'tasks_100',
    name: 'Centurion',
    description: 'Complete 100 tasks total',
    icon: 'Award',
    tier: 'gold',
  },
  {
    key: 'streak_3',
    name: 'On a Roll',
    description: '3-day activity streak',
    icon: 'Flame',
    tier: 'bronze',
  },
  {
    key: 'streak_7',
    name: 'Week Warrior',
    description: '7-day activity streak',
    icon: 'Zap',
    tier: 'silver',
  },
  {
    key: 'streak_30',
    name: 'Iron Will',
    description: '30-day activity streak',
    icon: 'Shield',
    tier: 'gold',
  },
  {
    key: 'work_1h_day',
    name: 'In the Zone',
    description: '1 hour of work in a single day',
    icon: 'Clock',
    tier: 'bronze',
  },
  {
    key: 'work_4h_day',
    name: 'Deep Focus',
    description: '4 hours of work in a single day',
    icon: 'Brain',
    tier: 'silver',
  },
  {
    key: 'work_8h_total',
    name: 'Marathon',
    description: '8 hours total work time across all days',
    icon: 'Trophy',
    tier: 'gold',
  },
  {
    key: 'perfect_day',
    name: 'Perfect Day',
    description: 'Complete all tasks you planned for a day',
    icon: 'Star',
    tier: 'silver',
  },
  {
    key: 'early_bird',
    name: 'Early Bird',
    description: 'Complete a task before 8 AM',
    icon: 'Sunrise',
    tier: 'bronze',
  },
  {
    key: 'night_owl',
    name: 'Night Owl',
    description: 'Complete a task after 10 PM',
    icon: 'Moon',
    tier: 'bronze',
  },
  {
    key: 'balanced',
    name: 'Balanced',
    description: 'Keep work/rest ratio between 60/40 and 80/20 in a day',
    icon: 'Activity',
    tier: 'silver',
  },
]

export function getAchievementDef(key: string): AchievementDef | undefined {
  return ACHIEVEMENT_DEFS.find(a => a.key === key)
}
