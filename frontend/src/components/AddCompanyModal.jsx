import { useState, useEffect, useRef } from 'react'

const QUICK_PICKS = [
  { name: 'Apple', cik: '0000320193' },
  { name: 'Amazon', cik: '0001018724' },
  { name: 'Microsoft', cik: '0000789019' },
  { name: 'Tesla', cik: '0001318605' },
  { name: 'Alphabet', cik: '0001652044' },
]

const STAGES = [
  { at: 0,  label: 'Connecting to SEC EDGAR…' },
  { at: 12, label: 'Downloading 10-K filing…' },
  { at: 30, label: 'Parsing document…' },
  { at: 45, label: 'Chunking text…' },
  { at: 58, label: 'Generating embeddings…' },
  { at: 82, label: 'Indexing in vector store…' },
]

export default function AddCompanyModal({ onClose, onAdd }) {
  const [cik, setCik] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState('')
  const intervalRef = useRef(null)

  useEffect(() => {
    if (!loading) { clearInterval(intervalRef.current); return }
    setProgress(0)
    setStage(STAGES[0].label)
    intervalRef.current = setInterval(() => {
      setProgress(prev => {
        const inc = prev < 88 ? 0.6 : 0.04
        const next = Math.min(prev + inc, 97)
        const s = [...STAGES].reverse().find(s => s.at <= next)
        if (s) setStage(s.label)
        return next
      })
    }, 300)
    return () => clearInterval(intervalRef.current)
  }, [loading])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!cik.trim()) return
    setLoading(true)
    setError('')
    try {
      await onAdd(cik.trim())
      setProgress(100)
    } catch {
      setError('Failed to ingest. Check the CIK and try again.')
      setLoading(false)
      setProgress(0)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[#0f1623] border border-white/[0.08] rounded-2xl p-6 w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="font-semibold text-white">Add Company</h2>
            <p className="text-sm text-slate-500 mt-0.5">Downloads the latest 10-K from SEC EDGAR</p>
          </div>
          <button onClick={onClose} disabled={loading} className="text-slate-600 hover:text-slate-400 transition-colors disabled:opacity-30 p-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor">
              <path d="M3 3l10 10M13 3L3 13" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Quick picks */}
        <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-widest mb-2.5">Quick picks</p>
        <div className="flex flex-wrap gap-2 mb-5">
          {QUICK_PICKS.map(c => (
            <button
              key={c.cik}
              onClick={() => !loading && setCik(c.cik)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                cik === c.cik
                  ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                  : 'bg-white/[0.03] border-white/[0.08] text-slate-400 hover:border-white/20 hover:text-slate-300'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">SEC CIK Number</label>
            <input
              value={cik}
              onChange={e => setCik(e.target.value)}
              placeholder="e.g. 0000320193"
              disabled={loading}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-all disabled:opacity-40"
            />
          </div>

          {/* Progress bar */}
          {loading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 animate-pulse">{stage}</span>
                <span className="text-blue-400 font-medium tabular-nums">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-white/[0.06] rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-1.5 rounded-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-2.5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] disabled:opacity-30 rounded-xl text-sm text-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!cik.trim() || loading}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl text-sm font-medium text-white transition-colors"
            >
              {loading ? 'Indexing…' : 'Add & Index'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
