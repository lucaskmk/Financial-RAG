import { useState } from 'react'

export default function Message({ role, content, sources, chunks }) {
  const [showSources, setShowSources] = useState(false)
  const isUser = role === 'user'

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[75%] bg-blue-600/20 border border-blue-500/20 rounded-2xl rounded-tr-sm px-4 py-3">
          <p className="text-sm text-slate-200 leading-relaxed">{content}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3 items-start">
      {/* AI avatar */}
      <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 mt-0.5">
        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>

      <div className="flex-1 min-w-0 space-y-3">
        {/* Answer */}
        <div className="bg-white/[0.04] border border-white/[0.07] rounded-2xl rounded-tl-sm px-4 py-3.5">
          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{content}</p>
        </div>

        {/* Sources toggle */}
        {sources && sources.length > 0 && (
          <button
            onClick={() => setShowSources(v => !v)}
            className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-400 transition-colors"
          >
            <svg className={`w-3 h-3 transition-transform ${showSources ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 12 12" stroke="currentColor">
              <path d="M4 2l4 4-4 4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {showSources ? 'Hide' : 'Show'} {sources.length} source{sources.length > 1 ? 's' : ''}
          </button>
        )}

        {/* Source chunks */}
        {showSources && chunks && (
          <div className="space-y-2">
            {chunks.map((chunk, i) => (
              <div key={i} className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-3.5">
                <p className="text-[11px] text-blue-400/80 font-mono mb-1.5 truncate">{chunk.source}</p>
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{chunk.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
