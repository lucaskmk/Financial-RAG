import { useState, useRef, useEffect } from 'react'
import Message from './Message'

export default function Chat({ messages, onSubmit, loading, selectedCompanies, allSelected, hasCompanies }) {
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  function handleSubmit(e) {
    e.preventDefault()
    if (!input.trim() || loading || !hasCompanies) return
    onSubmit(input.trim())
    setInput('')
  }

  const noSelection = !allSelected && selectedCompanies.length === 0

  return (
    <div className="flex flex-col h-full">
      {/* Filter bar */}
      <div className="shrink-0 h-11 px-6 flex items-center gap-2.5 border-b border-white/[0.05] bg-[#080c14]/60">
        <span className="text-[11px] font-medium text-slate-600 uppercase tracking-wider">Scope</span>
        <div className="h-3 w-px bg-white/10" />
        {!hasCompanies ? (
          <span className="text-xs text-slate-600">Add a company to begin</span>
        ) : allSelected ? (
          <span className="text-xs px-2 py-0.5 bg-blue-600/10 text-blue-400 rounded border border-blue-500/20 font-medium">
            All companies
          </span>
        ) : noSelection ? (
          <span className="text-xs text-slate-600 italic">No companies selected</span>
        ) : (
          <div className="flex gap-1.5 flex-wrap">
            {selectedCompanies.map(c => (
              <span key={c.cik} className="text-xs px-2 py-0.5 bg-blue-600/10 text-blue-400 rounded border border-blue-500/20 font-medium">
                {c.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-sm">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center mx-auto mb-5">
                <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-slate-300 font-semibold text-base mb-2">Ask about the filings</p>
              <p className="text-slate-600 text-sm leading-relaxed">
                Try asking about risk factors, revenue, guidance, or compare companies side by side.
              </p>
              <div className="mt-5 space-y-2">
                {[
                  'What were the main risk factors?',
                  'How did revenue grow year over year?',
                  'What is the company\'s AI strategy?',
                ].map(q => (
                  <button
                    key={q}
                    onClick={() => hasCompanies && onSubmit(q)}
                    disabled={!hasCompanies}
                    className="block w-full text-left text-xs text-slate-500 hover:text-slate-300 px-3 py-2 rounded-lg hover:bg-white/[0.04] border border-transparent hover:border-white/[0.08] transition-all disabled:pointer-events-none"
                  >
                    "{q}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, i) => <Message key={i} {...msg} />)}

        {loading && (
          <div className="flex gap-3 items-start">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 mt-0.5">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="flex gap-1.5 items-center mt-2 text-slate-600">
              <span className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce [animation-delay:150ms]" />
              <span className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="shrink-0 px-6 py-4 border-t border-white/[0.05] bg-[#080c14]/40">
        <div className="flex gap-3">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={hasCompanies ? 'Ask a question about the selected filings…' : 'Add a company on the left to start…'}
            disabled={!hasCompanies}
            className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/[0.06] transition-all disabled:opacity-30"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading || !hasCompanies || noSelection}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl text-sm font-medium text-white transition-colors"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  )
}
