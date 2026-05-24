import { useEffect, useState } from 'react'
import type { CSSProperties, ElementType } from 'react'
import { AlertCircle, CheckSquare, Clock, FileText, Loader2, User } from 'lucide-react'
import { TimerProvider } from './context/TimerContext'
import { ensureAuth } from './lib/supabase'
import TimerTab from './components/TimerTab'
import TasksTab from './components/TasksTab'
import NotesTab from './components/NotesTab'
import ProfileTab from './components/ProfileTab'
import { AchievementToastContainer } from './components/AchievementToast'

type TabKey = 'timer' | 'tasks' | 'notes' | 'profile'

interface TabItem {
  key: TabKey
  label: string
  icon: ElementType
}

const tabs: TabItem[] = [
  { key: 'timer', label: 'Таймер', icon: Clock },
  { key: 'tasks', label: 'День', icon: CheckSquare },
  { key: 'notes', label: 'Заметки', icon: FileText },
  { key: 'profile', label: 'Профиль', icon: User },
]

const dragRegionStyle = { WebkitAppRegion: 'drag' } as CSSProperties
const noDragRegionStyle = { WebkitAppRegion: 'no-drag' } as CSSProperties

function AppContent({ activeTab }: { activeTab: TabKey }) {
  switch (activeTab) {
    case 'timer':
      return <TimerTab />
    case 'tasks':
      return <TasksTab />
    case 'notes':
      return <NotesTab />
    case 'profile':
      return <ProfileTab />
  }
}

function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('timer')
  const [ready, setReady] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    ensureAuth()
      .then(() => {
        if (mounted) setReady(true)
      })
      .catch(error => {
        if (!mounted) return
        setAuthError(error instanceof Error ? error.message : 'Не удалось войти в Supabase')
        setReady(true)
      })

    return () => {
      mounted = false
    }
  }, [])

  return (
    <TimerProvider>
      <div className="h-screen bg-[#030303] text-zinc-100 overflow-hidden">
        <div
          className="h-10 bg-[#030303] border-b border-zinc-900 flex items-center px-4"
          style={dragRegionStyle}
        >
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#ffdb89]" />
            <span className="text-xs font-semibold text-zinc-500 tracking-wide">Focus Flow</span>
          </div>
        </div>

        <div className="h-[calc(100vh-2.5rem)] grid grid-cols-[220px_1fr]">
          <aside className="bg-[#0b0b0c] border-r border-zinc-900 p-4 flex flex-col gap-2">
            <div className="px-3 pt-2 pb-4">
              <h1 className="text-lg font-bold text-[#ffdb89]">Focus Flow</h1>
              <p className="text-xs text-zinc-500 mt-1">Работа, отдых, заметки</p>
            </div>

            <nav className="flex flex-col gap-1" style={noDragRegionStyle}>
              {tabs.map(tab => {
                const Icon = tab.icon
                const active = activeTab === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#ffdb89] text-[#030303]'
                        : 'text-zinc-500 hover:text-zinc-200 hover:bg-[#1c1c1e]'
                    }`}
                  >
                    <Icon size={17} />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </nav>

            {authError && (
              <div className="mt-auto rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <AlertCircle size={14} />
                  Supabase
                </div>
                <p className="leading-relaxed">{authError}</p>
              </div>
            )}
          </aside>

          <main className="min-w-0 min-h-0 bg-[#111112]">
            {ready ? (
              <AppContent activeTab={activeTab} />
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500">
                <Loader2 size={24} className="animate-spin text-[#ffdb89]" />
              </div>
            )}
          </main>
        </div>

        <AchievementToastContainer />
      </div>
    </TimerProvider>
  )
}

export default App
