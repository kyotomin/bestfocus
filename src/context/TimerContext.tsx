import { useEffect, useRef, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { getLocalDateKey } from '../lib/date'
import { TimerContext, type TimerState } from './timer-context'

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const initialState: TimerState = {
    mode: 'idle',
    workSeconds: 0,
    restSeconds: 0,
    sessionStart: null,
  }
  const [state, setState] = useState<TimerState>({
    ...initialState,
  })
  const [todayWorkSeconds, setTodayWorkSeconds] = useState(0)
  const [todayRestSeconds, setTodayRestSeconds] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const stateRef = useRef<TimerState>(initialState)

  const today = getLocalDateKey()

  const updateState = useCallback((next: TimerState) => {
    stateRef.current = next
    setState(next)
  }, [])

  const refreshTodayTotals = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('timer_sessions')
      .select('type, duration')
      .eq('user_id', user.id)
      .eq('date', today)
    if (!data) return
    const work = data.filter(s => s.type === 'work').reduce((a, s) => a + s.duration, 0)
    const rest = data.filter(s => s.type === 'rest').reduce((a, s) => a + s.duration, 0)
    setTodayWorkSeconds(work)
    setTodayRestSeconds(rest)
  }, [today])

  useEffect(() => {
    refreshTodayTotals()
  }, [refreshTodayTotals])

  const saveSession = useCallback(async (type: 'work' | 'rest', duration: number) => {
    if (duration < 5) return
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from('timer_sessions').insert({
      user_id: user.id,
      type,
      duration,
      date: today,
    })
    if (error) return
    if (type === 'work') {
      setTodayWorkSeconds(prev => prev + duration)
    } else {
      setTodayRestSeconds(prev => prev + duration)
    }
    refreshTodayTotals()
  }, [today, refreshTodayTotals])

  const startTick = useCallback((mode: 'work' | 'rest') => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = setInterval(() => {
      setState(prev => ({
        ...prev,
        workSeconds: mode === 'work' ? prev.workSeconds + 1 : prev.workSeconds,
        restSeconds: mode === 'rest' ? prev.restSeconds + 1 : prev.restSeconds,
      }))
    }, 1000)
  }, [])

  useEffect(() => {
    stateRef.current = state
  }, [state])

  const switchMode = useCallback(async (next: 'work' | 'rest') => {
    const prev = stateRef.current
    if (prev.mode === next) return
    if (prev.mode !== 'idle') {
      const elapsed = prev.mode === 'work' ? prev.workSeconds : prev.restSeconds
      saveSession(prev.mode, elapsed)
    }
    updateState({ mode: next, workSeconds: 0, restSeconds: 0, sessionStart: Date.now() })
    startTick(next)
  }, [saveSession, startTick, updateState])

  const stopAll = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    const prev = stateRef.current
    if (prev.mode !== 'idle') {
      const elapsed = prev.mode === 'work' ? prev.workSeconds : prev.restSeconds
      saveSession(prev.mode, elapsed)
    }
    updateState({ mode: 'idle', workSeconds: 0, restSeconds: 0, sessionStart: null })
  }, [saveSession, updateState])

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  return (
    <TimerContext.Provider value={{
      ...state,
      switchMode,
      stopAll,
      todayWorkSeconds,
      todayRestSeconds,
      refreshTodayTotals,
    }}>
      {children}
    </TimerContext.Provider>
  )
}
