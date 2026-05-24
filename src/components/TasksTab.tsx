import { useEffect, useState, useCallback } from 'react'
import { Plus, Check, Trash2, Calendar } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Task } from '../types'
import { checkAndAwardAchievements } from '../hooks/useAchievements'
import { fireAchievementToast } from '../lib/achievementToast'
import { getLocalDateKey } from '../lib/date'

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })
}

export default function TasksTab() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)

  const today = getLocalDateKey()

  const loadTasks = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', uid)
      .eq('date', today)
      .order('order_index', { ascending: true })
    if (data) setTasks(data as Task[])
    setLoading(false)
  }, [today])

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        setLoading(false)
        return
      }
      setUserId(user.id)
      loadTasks(user.id)
    })
  }, [loadTasks])

  const addTask = async () => {
    if (!input.trim() || !userId) return
    const newTask = {
      user_id: userId,
      date: today,
      title: input.trim(),
      completed: false,
      order_index: tasks.length,
    }
    const { data } = await supabase.from('tasks').insert(newTask).select().maybeSingle()
    if (data) setTasks(prev => [...prev, data as Task])
    setInput('')
  }

  const toggleTask = async (task: Task) => {
    const now = new Date().toISOString()
    const hour = new Date().getHours()
    const updated = {
      completed: !task.completed,
      completed_at: !task.completed ? now : null,
    }
    await supabase.from('tasks').update(updated).eq('id', task.id)
    const updatedTasks = tasks.map(t => t.id === task.id ? { ...t, ...updated } : t)
    setTasks(updatedTasks)

    if (!task.completed && userId) {
      const totalCompleted = (await supabase
        .from('tasks')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('completed', true)).count ?? 0

      const earned = await checkAndAwardAchievements(userId, {
        completedTask: true,
        totalCompleted,
        hour,
        dayTasks: updatedTasks,
        today,
      })
      earned.forEach(fireAchievementToast)
    }
  }

  const deleteTask = async (id: string) => {
    await supabase.from('tasks').delete().eq('id', id)
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  const completedCount = tasks.filter(t => t.completed).length

  return (
    <div className="flex flex-col h-full p-6 gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#ffdb89]">День</h2>
          <p className="text-sm text-zinc-400 mt-0.5 flex items-center gap-1.5">
            <Calendar size={13} />
            {formatDate(today)}
          </p>
        </div>
        {tasks.length > 0 && (
          <div className="text-right">
            <div className="text-2xl font-bold text-[#ffdb89]">
              {completedCount}<span className="text-zinc-500 text-lg">/{tasks.length}</span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">выполнено</p>
          </div>
        )}
      </div>

      {tasks.length > 0 && (
        <div className="w-full bg-[#2c2c2e] rounded-full h-1.5 overflow-hidden">
          <div
            className="h-full bg-[#ffdb89] rounded-full transition-all duration-500"
            style={{ width: `${tasks.length ? (completedCount / tasks.length) * 100 : 0}%` }}
          />
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="Добавить задачу..."
          className="flex-1 bg-[#2c2c2e] border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#ffdb89] transition-colors text-sm"
        />
        <button
          onClick={addTask}
          disabled={!input.trim()}
          className="bg-[#ffdb89] text-[#030303] px-4 py-3 rounded-xl font-semibold hover:bg-[#ffd166] disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 flex items-center gap-1.5 text-sm"
        >
          <Plus size={16} />
          Добавить
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-[#ffdb89] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 gap-3 text-zinc-600">
            <div className="w-12 h-12 rounded-2xl bg-[#2c2c2e] flex items-center justify-center">
              <Calendar size={22} className="text-zinc-600" />
            </div>
            <p className="text-sm">Пока нет задач на сегодня</p>
          </div>
        ) : (
          tasks.map(task => (
            <div
              key={task.id}
              className={`group flex items-center gap-3 p-4 rounded-xl border transition-all ${
                task.completed
                  ? 'bg-[#1a1a1a] border-zinc-800 opacity-60'
                  : 'bg-[#2c2c2e] border-zinc-700 hover:border-zinc-600'
              }`}
            >
              <button
                onClick={() => toggleTask(task)}
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  task.completed
                    ? 'bg-[#ffdb89] border-[#ffdb89]'
                    : 'border-zinc-600 hover:border-[#ffdb89]'
                }`}
              >
                {task.completed && <Check size={13} className="text-[#030303]" strokeWidth={3} />}
              </button>
              <span className={`flex-1 text-sm ${task.completed ? 'line-through text-zinc-500' : 'text-zinc-100'}`}>
                {task.title}
              </span>
              <button
                onClick={() => deleteTask(task.id)}
                className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400 transition-all"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
