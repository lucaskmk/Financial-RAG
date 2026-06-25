import { useState, useEffect } from 'react'
import CompaniesPanel from './components/CompaniesPanel'
import Chat from './components/Chat'
import AddCompanyModal from './components/AddCompanyModal'

export default function App() {
  const [companies, setCompanies] = useState([])
  const [selectedCiks, setSelectedCiks] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => { fetchCompanies() }, [])

  useEffect(() => {
    if (companies.length > 0 && selectedCiks.length === 0) {
      setSelectedCiks(companies.map(c => c.cik))
    }
  }, [companies])

  async function fetchCompanies() {
    try {
      const res = await fetch('/api/companies')
      setCompanies(await res.json())
    } catch (e) { console.error(e) }
  }

  async function handleQuestion(question) {
    setMessages(prev => [...prev, { role: 'user', content: question }])
    setLoading(true)
    const allSelected = selectedCiks.length === companies.length
    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, cik_filter: allSelected ? null : selectedCiks }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.answer,
        sources: data.sources,
        chunks: data.retrieved_chunks,
      }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error connecting to the server.' }])
    } finally {
      setLoading(false)
    }
  }

  async function handleAddCompany(cik) {
    const res = await fetch('/api/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cik }),
    })
    if (!res.ok) throw new Error('Ingest failed')
    await fetchCompanies()
    setShowModal(false)
  }

  const selectedCompanies = companies.filter(c => selectedCiks.includes(c.cik))
  const allSelected = selectedCiks.length === companies.length

  return (
    <div className="h-screen bg-[#060910] text-slate-100 flex flex-col overflow-hidden" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <header className="shrink-0 h-14 border-b border-white/[0.06] flex items-center px-6 gap-4 bg-[#080c14]">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center shrink-0">
            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 16 16">
              <path d="M2 12 L5 4 L8 9 L11 6 L14 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="font-semibold text-white tracking-tight">Financial RAG</span>
        </div>
        <div className="h-4 w-px bg-white/10" />
        <span className="text-slate-500 text-sm">Financial Filing Assistant</span>
      </header>

      {/* Two-column body */}
      <div className="flex-1 flex overflow-hidden">
        <aside className="w-[340px] shrink-0 border-r border-white/[0.05] flex flex-col overflow-hidden bg-[#080c14]">
          <CompaniesPanel
            companies={companies}
            selectedCiks={selectedCiks}
            onSelectionChange={setSelectedCiks}
            onAddCompany={() => setShowModal(true)}
          />
        </aside>
        <main className="flex-1 flex flex-col overflow-hidden bg-[#060910]">
          <Chat
            messages={messages}
            onSubmit={handleQuestion}
            loading={loading}
            selectedCompanies={selectedCompanies}
            allSelected={allSelected}
            hasCompanies={companies.length > 0}
          />
        </main>
      </div>

      {showModal && <AddCompanyModal onClose={() => setShowModal(false)} onAdd={handleAddCompany} />}
    </div>
  )
}
