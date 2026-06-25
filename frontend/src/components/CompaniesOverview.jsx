import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'

const COLORS = {
  active: '#10b981',
  inactive: '#1e4d3d',
  activeBorder: 'border-emerald-600/50',
  inactiveBorder: 'border-slate-700',
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs">
      <p className="text-slate-300 font-medium">{label}</p>
      <p className="text-emerald-400">{payload[0].value} chunks indexed</p>
    </div>
  )
}

export default function CompaniesOverview({ companies, selectedCiks, onSelectionChange }) {
  const allSelected = selectedCiks.length === companies.length
  const isSelected = (cik) => selectedCiks.includes(cik)

  function toggleCompany(cik) {
    if (isSelected(cik)) {
      const next = selectedCiks.filter(c => c !== cik)
      onSelectionChange(next.length === 0 ? companies.map(c => c.cik) : next)
    } else {
      onSelectionChange([...selectedCiks, cik])
    }
  }

  function selectAll() {
    onSelectionChange(companies.map(c => c.cik))
  }

  const chartData = companies.map(c => ({
    name: c.name.length > 14 ? c.name.slice(0, 13) + '…' : c.name,
    chunks: c.chunks,
    cik: c.cik,
  }))

  return (
    <div className="border-b border-slate-700 px-6 py-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold text-slate-200">Indexed Companies</h2>
        <button
          onClick={selectAll}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
            allSelected
              ? 'bg-emerald-600 border-emerald-500 text-white'
              : 'border-slate-600 text-slate-400 hover:border-emerald-600 hover:text-emerald-400'
          }`}
        >
          Select All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
          <p className="text-xs text-slate-500 mb-4 uppercase tracking-wider">Indexed chunks per company</p>
          <ResponsiveContainer width="100%" height={Math.max(companies.length * 52, 120)}>
            <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }}>
              <XAxis
                type="number"
                tick={{ fill: '#475569', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={100}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="chunks" radius={[0, 6, 6, 0]} maxBarSize={28}>
                {chartData.map(entry => (
                  <Cell
                    key={entry.cik}
                    fill={isSelected(entry.cik) ? COLORS.active : COLORS.inactive}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Company selector */}
        <div className="space-y-2">
          {companies.map(c => {
            const selected = isSelected(c.cik)
            return (
              <button
                key={c.cik}
                onClick={() => toggleCompany(c.cik)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${
                  selected
                    ? `bg-slate-800 ${COLORS.activeBorder}`
                    : `bg-slate-800/30 ${COLORS.inactiveBorder} opacity-50`
                }`}
              >
                <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                  selected ? 'bg-emerald-600 border-emerald-600' : 'border-slate-600'
                }`}>
                  {selected && <span className="text-white text-[10px] leading-none">✓</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{c.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    CIK {c.cik}
                    {c.filing_date && ` · Filed ${c.filing_date}`}
                    {` · ${c.chunks} chunks`}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
