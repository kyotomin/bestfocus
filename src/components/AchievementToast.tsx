import { useEffect, useState } from 'react'
import { Award } from 'lucide-react'
import { getAchievementDef } from '../lib/achievements'
import { setAchievementToastHandler } from '../lib/achievementToast'

interface Toast {
  id: string
  achievementKey: string
}

export function AchievementToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    setAchievementToastHandler((key: string) => {
      const id = Math.random().toString(36).slice(2)
      setToasts(prev => [...prev, { id, achievementKey: key }])
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id))
      }, 4000)
    })
    return () => setAchievementToastHandler(null)
  }, [])

  return (
    <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-50 pointer-events-none">
      {toasts.map(toast => {
        const def = getAchievementDef(toast.achievementKey)
        if (!def) return null
        return (
          <div
            key={toast.id}
            className="bg-[#2c2c2e] border border-[#ffdb89]/30 rounded-2xl p-4 flex items-center gap-3 shadow-2xl shadow-black/50 animate-slide-in pointer-events-auto"
            style={{ minWidth: 260 }}
          >
            <div className="bg-[#ffdb89]/15 p-2.5 rounded-xl flex-shrink-0">
              <Award size={18} className="text-[#ffdb89]" />
            </div>
            <div>
              <p className="text-xs text-[#ffdb89] font-semibold uppercase tracking-wide mb-0.5">
                Достижение получено
              </p>
              <p className="text-white font-semibold text-sm">{def.name}</p>
              <p className="text-zinc-400 text-xs">{def.description}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
