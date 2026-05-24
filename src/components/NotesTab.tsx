import { useEffect, useState, useRef, useCallback } from 'react'
import { Save, FileText } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function NotesTab() {
  const [content, setContent] = useState('')
  const [saved, setSaved] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [noteId, setNoteId] = useState<string | null>(null)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const loadNote = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from('notes')
      .select('id, content')
      .eq('user_id', uid)
      .maybeSingle()
    if (data) {
      setNoteId(data.id)
      setContent(data.content || '')
    }
  }, [])

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUserId(user.id)
        loadNote(user.id)
      }
    })
  }, [loadNote])

  const saveNote = useCallback(async (text: string, uid: string) => {
    if (noteId) {
      await supabase
        .from('notes')
        .update({ content: text, updated_at: new Date().toISOString() })
        .eq('id', noteId)
    } else {
      const { data } = await supabase
        .from('notes')
        .insert({ user_id: uid, content: text })
        .select('id')
        .maybeSingle()
      if (data) setNoteId(data.id)
    }
    setSaved(true)
  }, [noteId])

  const handleChange = (val: string) => {
    setContent(val)
    setSaved(false)
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    if (userId) {
      saveTimerRef.current = setTimeout(() => saveNote(val, userId), 1200)
    }
  }

  const handleManualSave = async () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    if (userId) await saveNote(content, userId)
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0
  const charCount = content.length

  return (
    <div className="flex flex-col h-full p-6 gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#ffdb89]">Заметки</h2>
          <p className="text-sm text-zinc-400 mt-0.5 flex items-center gap-1.5">
            <FileText size={13} />
            {wordCount} слов · {charCount} символов
          </p>
        </div>
        <button
          onClick={handleManualSave}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            saved
              ? 'text-zinc-600 border border-zinc-800'
              : 'text-[#ffdb89] border border-[#ffdb89]/30 hover:bg-[#ffdb89]/10'
          }`}
        >
          <Save size={13} />
          {saved ? 'Сохранено' : 'Сохранить'}
        </button>
      </div>

      <textarea
        value={content}
        onChange={e => handleChange(e.target.value)}
        placeholder="Начни писать здесь... Поддерживает обычный текст. Автосохранение включено."
        className="flex-1 bg-[#2c2c2e] border border-zinc-800 rounded-2xl p-5 text-zinc-100 placeholder-zinc-600 resize-none focus:outline-none focus:border-zinc-600 text-sm leading-relaxed transition-colors font-mono"
        style={{ fontFamily: "'SF Mono', 'Fira Code', 'Cascadia Code', monospace" }}
      />
    </div>
  )
}
