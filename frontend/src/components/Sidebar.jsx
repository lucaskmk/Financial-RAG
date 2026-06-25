export default function Sidebar({ companies, onAddCompany }) {
  return (
    <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col shrink-0">
      <div className="p-5 border-b border-slate-700">
        <h1 className="text-lg font-bold text-emerald-400">FinRAG</h1>
        <p className="text-xs text-slate-400 mt-0.5">Financial Filing Assistant</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Indexed Companies
        </p>
        {companies.length === 0 ? (
          <p className="text-sm text-slate-500">No companies yet. Add one below.</p>
        ) : (
          <ul className="space-y-1">
            {companies.map(c => (
              <li key={c.cik} className="px-3 py-2 rounded-lg bg-slate-700/50 text-sm text-slate-300">
                <span className="font-medium">{c.name}</span>
                <span className="block text-xs text-slate-500 mt-0.5">CIK {c.cik}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={onAddCompany}
          className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium transition-colors"
        >
          + Add Company
        </button>
      </div>
    </aside>
  )
}
