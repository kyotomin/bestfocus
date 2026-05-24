import { useEffect, useState, useCallback } from 'react'
import {
  Target, CheckSquare, TrendingUp, Award, Flame, Zap, Shield,
  Clock, Brain, Trophy, Star, Sunrise, Moon, Activity, Lock
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Achievement, DayStats, Task } from '../types'
import { ACHIEVEMENT_DEFS } from '../lib/achievements'
import { getLocalDateKey } from '../lib/date'

const ICON_MAP: Record<string, React.ElementType> = {
  Target, CheckSquare, TrendingUp, Award, Flame, Zap, Shield,
  Clock, Brain, Trophy, Star, Sunrise, Moon, Activity,
}

function formatHours(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}ч ${m}м`
  if (m > 0) return `${m}м`
  return `${seconds}с`
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
}

interface DayDetailModal {
  date: string
  stats: DayStats
  tasks: Task[]
}

function DayModal({ detail, onClose }: { detail: DayDetailModal; onClose: () => void }) {
  const total = detail.stats.workSeconds + detail.stats.restSeconds
  const workPct = total > 0 ? Math.round((detail.stats.workSeconds / total) * 100) : 0

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-[#1c1c1e] border border-zinc-800 rounded-2xl p-6 w-80 max-h-[80vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-[#ffdb89] font-bold">{formatDate(detail.date)}</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 text-lg leading-none">&times;</button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-[#2c2c2e] rounded-xl p-3">
            <p className="text-xs text-zinc-500 mb-1">Работа</p>
            <p className="text-base font-bold text-[#ffdb89]">{formatHours(detail.stats.workSeconds)}</p>
          </div>
          <div className="bg-[#2c2c2e] rounded-xl p-3">
            <p className="text-xs text-zinc-500 mb-1">Отдых</p>
            <p className="text-base font-bold text-emerald-400">{formatHours(detail.stats.restSeconds)}</p>
          </div>
        </div>

        <div className="mb-5">
          <div className="flex justify-between text-xs text-zinc-500 mb-2">
            <span>КПД дня</span>
            <span className="text-white font-medium">{workPct}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-[#ffdb89] rounded-full" style={{ width: `${workPct}%` }} />
          </div>
        </div>

        <div>
          <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wide">
            Задачи ({detail.stats.tasksCompleted}/{detail.stats.tasksTotal})
          </p>
          {detail.tasks.length === 0 ? (
            <p className="text-sm text-zinc-600">Нет задач</p>
          ) : (
            <div className="space-y-1.5">
              {detail.tasks.map(task => (
                <div key={task.id} className="flex items-center gap-2 text-sm">
                  <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                    task.completed ? 'bg-[#ffdb89]' : 'border border-zinc-700'
                  }`}>
                    {task.completed && <span className="text-[#030303] text-xs font-bold">✓</span>}
                  </div>
                  <span className={task.completed ? 'text-zinc-400 line-through' : 'text-zinc-300'}>
                    {task.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ProfileTab() {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [dayStats, setDayStats] = useState<Map<string, DayStats>>(new Map())
  const [totalTasksDone, setTotalTasksDone] = useState(0)
  const [totalWorkSeconds, setTotalWorkSeconds] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [activeDays, setActiveDays] = useState(0)
  const [selectedDay, setSelectedDay] = useState<DayDetailModal | null>(null)
  const [dayTasks, setDayTasks] = useState<Map<string, Task[]>>(new Map())

  const loadData = useCallback(async (uid: string) => {
    const [achRes, timerRes, taskRes] = await Promise.all([
      supabase.from('achievements').select('*').eq('user_id', uid),
      supabase.from('timer_sessions').select('type, duration, date').eq('user_id', uid),
      supabase.from('tasks').select('*').eq('user_id', uid),
    ])

    if (achRes.data) setAchievements(achRes.data as Achievement[])

    const statsMap = new Map<string, DayStats>()
    const tasksMap = new Map<string, Task[]>()

    if (timerRes.data) {
      let totalWork = 0
      timerRes.data.forEach(s => {
        const existing = statsMap.get(s.date) ?? {
          date: s.date, workSeconds: 0, restSeconds: 0, tasksCompleted: 0, tasksTotal: 0
        }
        if (s.type === 'work') {
          existing.workSeconds += s.duration
          totalWork += s.duration
        } else {
          existing.restSeconds += s.duration
        }
        statsMap.set(s.date, existing)
      })
      setTotalWorkSeconds(totalWork)
    }

    if (taskRes.data) {
      const tasks = taskRes.data as Task[]
      let done = 0
      tasks.forEach(t => {
        const existing = tasksMap.get(t.date) ?? []
        existing.push(t)
        tasksMap.set(t.date, existing)
        const stat = statsMap.get(t.date) ?? {
          date: t.date, workSeconds: 0, restSeconds: 0, tasksCompleted: 0, tasksTotal: 0
        }
        stat.tasksTotal++
        if (t.completed) { stat.tasksCompleted++; done++ }
        statsMap.set(t.date, stat)
      })
      setTotalTasksDone(done)
    }

    setDayStats(statsMap)
    setDayTasks(tasksMap)

    const allDates = Array.from(new Set([
      ...Array.from(statsMap.keys()),
      ...Array.from(tasksMap.keys()).filter(d => (tasksMap.get(d) ?? []).some(t => t.completed)),
    ]))

    setActiveDays(allDates.length)

    // Calculate streaks
    let cur = 0, best = 0, running = 0
    const today = getLocalDateKey()
    const sortedAsc = [...allDates].sort()
    const sortedDesc = [...sortedAsc].reverse()
    let prev: string | null = today
    for (const d of sortedDesc) {
      if (!prev) break
      const diff = Math.round((new Date(prev + 'T12:00:00').getTime() - new Date(d + 'T12:00:00').getTime()) / 86400000)
      if (diff <= 1) {
        running++
        prev = d
      } else {
        break
      }
    }
    cur = running

    let maxRun = sortedAsc.length > 0 ? 1 : 0
    let tempRun = sortedAsc.length > 0 ? 1 : 0
    for (let i = 1; i < sortedAsc.length; i++) {
      const diff = Math.round((new Date(sortedAsc[i] + 'T12:00:00').getTime() - new Date(sortedAsc[i - 1] + 'T12:00:00').getTime()) / 86400000)
      if (diff === 1) { tempRun++; maxRun = Math.max(maxRun, tempRun) }
      else tempRun = 1
    }
    best = Math.max(maxRun, cur)

    setStreak(cur)
    setBestStreak(best)
  }, [])

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) loadData(user.id)
    })
  }, [loadData])

  const handleDayClick = async (date: string) => {
    const stats = dayStats.get(date)
    if (!stats && !dayTasks.has(date)) return
    const tasks = dayTasks.get(date) ?? []
    const s = stats ?? { date, workSeconds: 0, restSeconds: 0, tasksCompleted: 0, tasksTotal: 0 }
    setSelectedDay({ date, stats: s, tasks })
  }

  // Build 52-week grid
  const today = new Date()
  const weeks: string[][] = []
  const startDate = new Date(today)
  startDate.setDate(startDate.getDate() - 363)
  startDate.setDate(startDate.getDate() - startDate.getDay())

  for (let w = 0; w < 53; w++) {
    const week: string[] = []
    for (let d = 0; d < 7; d++) {
      const date = new Date(startDate)
      date.setDate(startDate.getDate() + w * 7 + d)
      if (date <= today) {
        week.push(getLocalDateKey(date))
      } else {
        week.push('')
      }
    }
    weeks.push(week)
  }

  function getDayIntensity(date: string): number {
    if (!date) return -1
    const s = dayStats.get(date)
    const tasks = dayTasks.get(date) ?? []
    const hasActivity = (s && (s.workSeconds > 0 || s.restSeconds > 0)) || tasks.some(t => t.completed)
    if (!hasActivity) return 0
    const work = s?.workSeconds ?? 0
    if (work >= 14400) return 4
    if (work >= 7200) return 3
    if (work >= 3600) return 2
    return 1
  }

  const intensityColors = [
    'bg-zinc-800',
    'bg-[#ffdb89]/30',
    'bg-[#ffdb89]/55',
    'bg-[#ffdb89]/80',
    'bg-[#ffdb89]',
  ]

  const earnedKeys = new Set(achievements.map(a => a.achievement_key))

  return (
    <div className="flex flex-col h-full overflow-y-auto p-6 gap-7">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#ffdb89]">Профиль</h2>
          <p className="text-sm text-zinc-400 mt-0.5">Твоя статистика и достижения</p>
        </div>
        <div className="flex items-center gap-1.5 bg-[#2c2c2e] px-3 py-2 rounded-xl">
          <Flame size={16} className="text-orange-400" />
          <span className="text-white font-bold">{streak}</span>
          <span className="text-zinc-500 text-xs">дней</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Активных дней', value: activeDays, sub: null },
          { label: 'Задач выполнено', value: totalTasksDone, sub: null },
          { label: 'Время в работе', value: formatHours(totalWorkSeconds), sub: null },
          { label: 'Лучший стрик', value: bestStreak, sub: 'дней' },
        ].map(({ label, value, sub }) => (
          <div key={label} className="bg-[#2c2c2e] rounded-2xl p-4">
            <p className="text-xs text-zinc-500 mb-2">{label}</p>
            <p className="text-xl font-bold text-white">
              {value}
              {sub && <span className="text-sm text-zinc-500 ml-1 font-normal">{sub}</span>}
            </p>
          </div>
        ))}
      </div>

      {/* Activity grid */}
      <div className="bg-[#2c2c2e] rounded-2xl p-5">
        <p className="text-xs text-zinc-500 mb-4 font-medium uppercase tracking-wider">Активность за год</p>
        <div className="overflow-x-auto">
          <div className="flex gap-1" style={{ minWidth: 'fit-content' }}>
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {week.map((date, di) => {
                  const intensity = getDayIntensity(date)
                  const hasData = date && intensity > 0
                  return (
                    <div
                      key={di}
                      title={date ? `${date}${hasData ? ': активный день' : ''}` : ''}
                      onClick={() => hasData && handleDayClick(date)}
                      className={`w-3 h-3 rounded-sm transition-all ${
                        !date
                          ? 'opacity-0'
                          : intensity === -1
                          ? 'bg-transparent'
                          : intensityColors[intensity]
                      } ${hasData ? 'cursor-pointer hover:ring-1 hover:ring-[#ffdb89]/50' : ''}`}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end gap-1.5 mt-3">
          <span className="text-xs text-zinc-600">Меньше</span>
          {intensityColors.map((c, i) => (
            <div key={i} className={`w-3 h-3 rounded-sm ${c}`} />
          ))}
          <span className="text-xs text-zinc-600">Больше</span>
        </div>
      </div>

      {/* Achievements */}
      <div>
        <p className="text-xs text-zinc-500 mb-4 font-medium uppercase tracking-wider">
          Достижения · {earnedKeys.size}/{ACHIEVEMENT_DEFS.length}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {ACHIEVEMENT_DEFS.map(def => {
            const earned = earnedKeys.has(def.key)
            const Icon = ICON_MAP[def.icon] ?? Target
            const tierColors = {
              bronze: 'text-amber-600',
              silver: 'text-zinc-400',
              gold: 'text-[#ffdb89]',
            }
            const tierBg = {
              bronze: 'bg-amber-600/15',
              silver: 'bg-zinc-600/20',
              gold: 'bg-[#ffdb89]/15',
            }
            return (
              <div
                key={def.key}
                className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all ${
                  earned
                    ? 'bg-[#2c2c2e] border-zinc-700'
                    : 'bg-[#161616] border-zinc-800 opacity-50'
                }`}
              >
                <div className={`p-2.5 rounded-xl flex-shrink-0 ${earned ? tierBg[def.tier] : 'bg-zinc-800'}`}>
                  {earned
                    ? <Icon size={18} className={tierColors[def.tier]} />
                    : <Lock size={18} className="text-zinc-600" />
                  }
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold truncate ${earned ? 'text-white' : 'text-zinc-600'}`}>
                    {def.name}
                  </p>
                  <p className="text-xs text-zinc-500 leading-snug mt-0.5 line-clamp-2">
                    {def.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {selectedDay && (
        <DayModal detail={selectedDay} onClose={() => setSelectedDay(null)} />
      )}
    </div>
  )
}
