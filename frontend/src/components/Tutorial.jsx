const STEPS = [
  {
    num: 1,
    icon: '⚡',
    title: 'Start the backend',
    code: 'uvicorn backend.main:app --reload',
    desc: 'Run this in the project root (with venv active).',
  },
  {
    num: 2,
    icon: '🌐',
    title: 'Start the frontend',
    code: 'cd frontend && npm run dev',
    desc: 'Open http://localhost:5173 in your browser.',
  },
  {
    num: 3,
    icon: '🏢',
    title: 'Add a company',
    desc: 'Click "+ Add Company" in the top right. Pick from the quick list or enter any SEC CIK number. The app downloads and indexes the latest 10-K automatically.',
  },
  {
    num: 4,
    icon: '💬',
    title: 'Ask questions',
    desc: 'Select which companies to analyze and ask anything about their filings. The AI answers grounded in the actual document text, with source citations.',
  },
]

export default function Tutorial({ open, onToggle }) {
  return (
    <div className="border-b border-slate-700">
      <button
        onClick={onToggle}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-800/40 transition-colors"
      >
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
          How to get started
        </span>
        <span className="text-slate-600 text-sm">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-6 pb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map(step => (
            <div key={step.num} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-xs flex items-center justify-center font-bold shrink-0">
                  {step.num}
                </span>
                <span className="text-sm font-medium text-slate-200">{step.title}</span>
              </div>
              {step.code && (
                <code className="block text-xs font-mono bg-slate-900 text-emerald-400 px-3 py-2 rounded-lg mb-2 break-all">
                  {step.code}
                </code>
              )}
              <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
