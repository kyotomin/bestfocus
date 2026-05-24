import { supabase } from '../lib/supabase'
import type { Task } from '../types'

interface AchievementCheckParams {
  completedTask?: boolean
  totalCompleted?: number
  hour?: number
  dayTasks?: Task[]
  today?: string
  workSecondsToday?: number
  totalWorkSeconds?: number
  streak?: number
  workRestRatio?: number
}

async function award(userId: string, key: string): Promise<boolean> {
  const { error } = await supabase
    .from('achievements')
    .insert({ user_id: userId, achievement_key: key })
  return !error
}

async function hasAchievement(userId: string, key: string): Promise<boolean> {
  const { data } = await supabase
    .from('achievements')
    .select('id')
    .eq('user_id', userId)
    .eq('achievement_key', key)
    .maybeSingle()
  return !!data
}

export async function checkAndAwardAchievements(
  userId: string,
  params: AchievementCheckParams
): Promise<string[]> {
  const earned: string[] = []

  if (params.completedTask) {
    if (!(await hasAchievement(userId, 'first_task'))) {
      await award(userId, 'first_task')
      earned.push('first_task')
    }

    if (params.hour !== undefined) {
      if (params.hour < 8 && !(await hasAchievement(userId, 'early_bird'))) {
        await award(userId, 'early_bird')
        earned.push('early_bird')
      }
      if (params.hour >= 22 && !(await hasAchievement(userId, 'night_owl'))) {
        await award(userId, 'night_owl')
        earned.push('night_owl')
      }
    }

    if (params.totalCompleted !== undefined) {
      for (const [count, key] of [[10, 'tasks_10'], [50, 'tasks_50'], [100, 'tasks_100']] as [number, string][]) {
        if (params.totalCompleted >= count && !(await hasAchievement(userId, key))) {
          await award(userId, key)
          earned.push(key)
        }
      }
    }

    if (params.dayTasks) {
      const allDone = params.dayTasks.length > 0 && params.dayTasks.every(t => t.completed)
      if (allDone && !(await hasAchievement(userId, 'perfect_day'))) {
        await award(userId, 'perfect_day')
        earned.push('perfect_day')
      }
    }
  }

  if (params.workSecondsToday !== undefined) {
    if (params.workSecondsToday >= 3600 && !(await hasAchievement(userId, 'work_1h_day'))) {
      await award(userId, 'work_1h_day')
      earned.push('work_1h_day')
    }
    if (params.workSecondsToday >= 14400 && !(await hasAchievement(userId, 'work_4h_day'))) {
      await award(userId, 'work_4h_day')
      earned.push('work_4h_day')
    }
  }

  if (params.totalWorkSeconds !== undefined && params.totalWorkSeconds >= 28800) {
    if (!(await hasAchievement(userId, 'work_8h_total'))) {
      await award(userId, 'work_8h_total')
      earned.push('work_8h_total')
    }
  }

  if (params.streak !== undefined) {
    for (const [days, key] of [[3, 'streak_3'], [7, 'streak_7'], [30, 'streak_30']] as [number, string][]) {
      if (params.streak >= days && !(await hasAchievement(userId, key))) {
        await award(userId, key)
        earned.push(key)
      }
    }
  }

  if (params.workRestRatio !== undefined) {
    const ratio = params.workRestRatio
    if (ratio >= 0.6 && ratio <= 0.8 && !(await hasAchievement(userId, 'balanced'))) {
      await award(userId, 'balanced')
      earned.push('balanced')
    }
  }

  return earned
}
