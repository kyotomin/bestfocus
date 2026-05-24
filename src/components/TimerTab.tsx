import { useTimer } from '../context/useTimer'
import { Play, Square, Coffee, Zap } from 'lucide-react'

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function formatShort(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}ч ${m}м`
  if (m > 0) return `${m}м`
  return `${seconds}с`
}

export default function TimerTab() {
  const { mode, workSeconds, restSeconds, todayWorkSeconds, todayRestSeconds, switchMode, stopAll } = useTimer()

  const totalToday = todayWorkSeconds + todayRestSeconds + (mode === 'work' ? workSeconds : 0) + (mode === 'rest' ? restSeconds : 0)
  const workTotal = todayWorkSeconds + (mode === 'work' ? workSeconds : 0)
  const restTotal = todayRestSeconds + (mode === 'rest' ? restSeconds : 0)
  const workPct = totalToday > 0 ? Math.round((workTotal / totalToday) * 100) : 0

  return (
    <div className="flex flex-col h-full p-6 gap-8">
      <div>
        <h2 className="text-2xl font-bold text-[#ffdb89]">Таймер</h2>
        <p className="text-sm text-zinc-400 mt-0.5">Отслеживай работу и отдых</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Work timer */}
        <div
          className={`relative rounded-2xl p-6 border-2 transition-all cursor-pointer select-none ${
            mode === 'work'
              ? 'bg-[#2c2c2e] border-[#ffdb89] shadow-lg shadow-[#ffdb89]/10'
              : 'bg-[#1a1a1a] border-zinc-800 hover:border-zinc-600'
          }`}
          onClick={() => mode !== 'work' && switchMode('work')}
        >
          {mode === 'work' && (
            <div className="absolute top-3 right-3 w-2 h-2 bg-[#ffdb89] rounded-full animate-pulse" />
          )}
          <div className="flex items-center gap-2 mb-4">
            <div className={`p-2 rounded-xl ${mode === 'work' ? 'bg-[#ffdb89]/15' : 'bg-zinc-800'}`}>
              <Zap size={18} className={mode === 'work' ? 'text-[#ffdb89]' : 'text-zinc-500'} />
            </div>
            <span className={`text-sm font-semibold ${mode === 'work' ? 'text-[#ffdb89]' : 'text-zinc-500'}`}>
              Работа
            </span>
          </div>
          <div className={`text-4xl font-mono font-bold tracking-tight ${mode === 'work' ? 'text-white' : 'text-zinc-600'}`}>
            {formatTime(mode === 'work' ? workSeconds : 0)}
          </div>
          <div className="mt-2 text-xs text-zinc-500">
            Сегодня: <span className="text-zinc-400">{formatShort(workTotal)}</span>
          </div>
          {mode !== 'work' && (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-zinc-600">
              <Play size={11} />
              нажми, чтобы начать
            </div>
          )}
        </div>

        {/* Rest timer */}
        <div
          className={`relative rounded-2xl p-6 border-2 transition-all cursor-pointer select-none ${
            mode === 'rest'
              ? 'bg-[#2c2c2e] border-emerald-500/60 shadow-lg shadow-emerald-500/10'
              : 'bg-[#1a1a1a] border-zinc-800 hover:border-zinc-600'
          }`}
          onClick={() => mode !== 'rest' && switchMode('rest')}
        >
          {mode === 'rest' && (
            <div className="absolute top-3 right-3 w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          )}
          <div className="flex items-center gap-2 mb-4">
            <div className={`p-2 rounded-xl ${mode === 'rest' ? 'bg-emerald-500/15' : 'bg-zinc-800'}`}>
              <Coffee size={18} className={mode === 'rest' ? 'text-emerald-400' : 'text-zinc-500'} />
            </div>
            <span className={`text-sm font-semibold ${mode === 'rest' ? 'text-emerald-400' : 'text-zinc-500'}`}>
              Отдых
            </span>
          </div>
          <div className={`text-4xl font-mono font-bold tracking-tight ${mode === 'rest' ? 'text-white' : 'text-zinc-600'}`}>
            {formatTime(mode === 'rest' ? restSeconds : 0)}
          </div>
          <div className="mt-2 text-xs text-zinc-500">
            Сегодня: <span className="text-zinc-400">{formatShort(restTotal)}</span>
          </div>
          {mode !== 'rest' && (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-zinc-600">
              <Play size={11} />
              нажми, чтобы начать
            </div>
          )}
        </div>
      </div>

      {/* Stop button */}
      {mode !== 'idle' && (
        <button
          onClick={stopAll}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-zinc-700 text-zinc-400 hover:text-red-400 hover:border-red-500/40 transition-all text-sm"
        >
          <Square size={14} />
          Остановить
        </button>
      )}

      {/* Today summary */}
      <div className="bg-[#2c2c2e] rounded-2xl p-5 mt-auto">
        <p className="text-xs text-zinc-500 mb-4 font-medium uppercase tracking-wider">Сегодня</p>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <p className="text-xs text-zinc-500 mb-1">Работа</p>
            <p className="text-lg font-bold text-[#ffdb89]">{formatShort(workTotal || 0)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 mb-1">Отдых</p>
            <p className="text-lg font-bold text-emerald-400">{formatShort(restTotal || 0)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 mb-1">КПД</p>
            <p className="text-lg font-bold text-white">{workPct}%</p>
          </div>
        </div>
        {totalToday > 0 && (
          <div className="w-full h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#ffdb89] rounded-full transition-all duration-500"
              style={{ width: `${workPct}%` }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
