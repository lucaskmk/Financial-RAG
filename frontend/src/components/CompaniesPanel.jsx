import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0f1623] border border-white/10 rounded-lg px-3 py-2 text-xs shadow-2xl">
      <p className="text-slate-300 font-medium mb-0.5">{label}</p>
      <p className="text-blue-400">{payload[0].value} chunks indexed</p>
    </div>
  )
}

export default function CompaniesPanel({ companies, selectedCiks, onSelectionChange, onAddCompany }) {
  const isSelected = (cik) => selectedCiks.includes(cik)
  const allSelected = selectedCiks.length === companies.length

  function toggleCompany(cik) {
    if (isSelected(cik)) {
      const next = selectedCiks.filter(c => c !== cik)
      onSelectionChange(next.length === 0 ? companies.map(c => c.cik) : next)
    } else {
      onSelectionChange([...selectedCiks, cik])
    }
  }

  const chartData = companies.map(c => ({
    name: c.name.length > 13 ? c.name.slice(0, 12) + '…' : c.name,
    chunks: c.chunks,
    cik: c.cik,
  }))

  return (
    <div className="flex flex-col h-full">
      {/* Panel header */}
      <div className="shrink-0 px-5 py-4 flex items-center justify-between border-b border-white/[0.05]">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
          Companies
        </span>
        {companies.length > 0 && (
          <button
            onClick={() => onSelectionChange(companies.map(c => c.cik))}
            className={`text-[11px] px-2.5 py-1 rounded-md border transition-all ${
              allSelected
                ? 'bg-blue-600/15 border-blue-500/30 text-blue-400'
                : 'border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-400'
            }`}
          >
            All
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {companies.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-center">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <p className="text-sm text-slate-500 font-medium">No companies yet</p>
            <p className="text-xs text-slate-600 mt-1">Add one below to get started</p>
          </div>
        ) : (
          <>
            {/* Chart */}
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
              <p className="text-[11px] text-slate-600 uppercase tracking-wider mb-3 font-medium">
                Indexed chunks
              </p>
              <ResponsiveContainer width="100%" height={Math.max(companies.length * 44, 80)}>
                <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 12, left: 4, bottom: 0 }}>
                  <XAxis type="number" tick={{ fill: '#334155', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} width={82} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                  <Bar dataKey="chunks" radius={[0, 4, 4, 0]} maxBarSize={20}>
                    {chartData.map(entry => (
                      <Cell
                        key={entry.cik}
                        fill={isSelected(entry.cik) ? '#3b82f6' : '#1e3a5f30'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Company list */}
            <div className="space-y-1.5">
              {companies.map(c => {
                const selected = isSelected(c.cik)
                return (
                  <button
                    key={c.cik}
                    onClick={() => toggleCompany(c.cik)}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border transition-all text-left group ${
                      selected
                        ? 'bg-blue-600/8 border-blue-500/20 hover:bg-blue-600/12'
                        : 'bg-transparent border-transparent hover:bg-white/[0.03] opacity-40 hover:opacity-60'
                    }`}
                  >
                    {/* Checkbox */}
                    <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                      selected
                        ? 'bg-blue-600 border-blue-600'
                        : 'border-slate-700 group-hover:border-slate-500'
                    }`}>
                      {selected && (
                        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 10 10">
                          <path d="M1.5 5l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-medium truncate transition-colors ${selected ? 'text-slate-200' : 'text-slate-400'}`}>
                        {c.name}
                      </p>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {c.chunks} chunks{c.filing_date ? ` · ${c.filing_date}` : ''}
                      </p>
                    </div>

                    {/* Active dot */}
                    {selected && <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />}
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>

      {/* Add company button */}
      <div className="shrink-0 p-4 border-t border-white/[0.05]">
        <button
          onClick={onAddCompany}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-xl text-sm font-medium transition-colors text-white"
        >
          + Add Company
        </button>
      </div>
    </div>
  )
}
