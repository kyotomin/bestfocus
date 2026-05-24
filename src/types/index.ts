export interface Task {
  id: string
  user_id: string
  date: string
  title: string
  completed: boolean
  order_index: number
  completed_at: string | null
  created_at: string
}

export interface TimerSession {
  id: string
  user_id: string
  type: 'work' | 'rest'
  duration: number
  date: string
  created_at: string
}

export interface Note {
  id: string
  user_id: string
  content: string
  updated_at: string
}

export interface Achievement {
  id: string
  user_id: string
  achievement_key: string
  earned_at: string
}

export interface AchievementDef {
  key: string
  name: string
  description: string
  icon: string
  tier: 'bronze' | 'silver' | 'gold'
}

export interface DayStats {
  date: string
  workSeconds: number
  restSeconds: number
  tasksCompleted: number
  tasksTotal: number
}
