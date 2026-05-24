import { createContext } from 'react'

export type TimerMode = 'work' | 'rest' | 'idle'

export interface TimerState {
  mode: TimerMode
  workSeconds: number
  restSeconds: number
  sessionStart: number | null
}

export interface TimerContextValue extends TimerState {
  switchMode: (next: 'work' | 'rest') => void
  stopAll: () => void
  todayWorkSeconds: number
  todayRestSeconds: number
  refreshTodayTotals: () => void
}

export const TimerContext = createContext<TimerContextValue | null>(null)
