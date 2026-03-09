import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const HISTORY_STORAGE_KEY = 'voiceact-history-v1'

const categorizeTranscript = (text) => {
  const lower = text.toLowerCase()
  const taskKeywords = ['remember', 'remind', 'todo', 'task', 'need to', 'have to', 'must', 'should', "don't forget", 'pick up', 'buy', 'call', 'email', 'send', 'submit', 'finish', 'complete']
  const calendarKeywords = ['meeting', 'appointment', 'schedule', 'tomorrow', 'next week', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'calendar', 'event', 'zoom', 'interview']
  if (calendarKeywords.some((kw) => lower.includes(kw)) || /\bat\s+\d{1,2}(:\d{2})?\s*(am|pm)?\b/.test(lower)) return 'CALENDAR EVENT'
  if (taskKeywords.some((kw) => lower.includes(kw))) return 'TASK'
  return 'SUMMARY'
}

const extractKeyPoints = (text) => {
  if (!text) return []
  const segments = text.split(/[.!?]/).map((s) => s.trim()).filter(Boolean)
  const result = segments.length > 1 ? segments : text.split(',').map((s) => s.trim()).filter(Boolean)
  return [...new Set(result)].slice(0, 3)
}

const getCategoryColors = (cat) => {
  if (cat === 'TASK') return { backgroundColor: '#14532d', color: '#bbf7d0', borderColor: '#22c55e' }
  if (cat === 'CALENDAR EVENT') return { backgroundColor: '#1e3a8a', color: '#dbeafe', borderColor: '#60a5fa' }
  return { backgroundColor: '#6b21a8', color: '#f3e8ff', borderColor: '#a855f7' }
}

function App() {
  const [inputText, setInputText] = useState('')
  const [transcript, setTranscript] = useState('')
  const [category, setCategory] = useState(null)
  const [bulletPoints, setBulletPoints] = useState([])
  const [history, setHistory] = useState([])

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(HISTORY_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setHistory(parsed)
      }
    } catch {}
  }, [])

  const handleAnalyse = () => {
    const text = inputText.trim()
    if (!text) return

    const cat = categorizeTranscript(text)
    const points = extractKeyPoints(text)

    setTranscript(text)
    setCategory(cat)
    setBulletPoints(points)

    const note = {
      id: `${Date.now()}`,
      text,
      category: cat,
      points,
      createdAt: new Date().toISOString(),
    }

    setHistory((prev) => {
      const updated = [note, ...prev]
      try { window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated)) } catch {}
      return updated
    })
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f0f0f', color: '#f9fafb', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', paddingTop: 64, paddingBottom: 64, paddingLeft: 24, paddingRight: 24, fontFamily: '"DM Sans", Helvetica, sans-serif', boxSizing: 'border-box' }}>
      <div style={{ width: '100%', maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 28 }}>

        {/* Header */}
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0, marginBottom: 6 }}>VoiceAct</h1>
          <p style={{ margin: 0, fontSize: 14, color: '#6b7280' }}>paste any note, we'll sort it out</p>
        </div>

        {/* Text input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste or type your note, message, or idea here..."
            style={{
              width: '100%',
              minHeight: 120,
              resize: 'vertical',
              backgroundColor: '#1a1a1a',
              borderRadius: 16,
              border: '1px solid #222222',
              padding: 16,
              fontSize: 14,
              lineHeight: 1.6,
              color: '#f9fafb',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <button
            type="button"
            onClick={handleAnalyse}
            style={{
              alignSelf: 'flex-end',
              padding: '10px 22px',
              borderRadius: 999,
              border: 'none',
              backgroundColor: '#ffffff',
              color: '#111827',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Analyse
          </button>
        </div>

        {/* Transcript card */}
        <AnimatePresence>
          {transcript && (
            <motion.div key={transcript} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
              style={{ backgroundColor: '#111', border: '1px solid #222', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b7280' }}>Latest note</span>
                {category && (
                  <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '4px 10px', borderRadius: 999, border: '1px solid', ...getCategoryColors(category) }}>
                    {category}
                  </span>
                )}
              </div>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: '#e5e7eb' }}>{transcript}</p>
              {bulletPoints.length > 0 && (
                <div>
                  <p style={{ margin: 0, marginBottom: 8, fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Key points</p>
                  <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {bulletPoints.map((point) => (
                      <li key={point} style={{ fontSize: 13, color: '#d1d5db' }}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <h2 style={{ margin: 0, fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.1em' }}>History</h2>
            <span style={{ fontSize: 11, color: '#4b5563' }}>{history.length ? `${history.length} notes` : 'No notes yet'}</span>
          </div>
          <AnimatePresence>
            {history.map((note) => (
              <motion.div key={note.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                style={{ backgroundColor: '#111', border: '1px solid #1a1a1a', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#4b5563' }}>{new Date(note.createdAt).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' })}</span>
                  <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '3px 8px', borderRadius: 999, border: '1px solid', ...getCategoryColors(note.category) }}>{note.category}</span>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: '#e5e7eb', lineHeight: 1.5 }}>{note.text}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>
    </div>
  )
}

export default App