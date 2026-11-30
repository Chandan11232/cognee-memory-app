import { useState, useEffect } from 'react'
import Remember from './components/Remember'
import Recall from './components/Recall'
import Memify from './components/Memify'
import Forget from './components/Forget'
import { Icon } from './components/ui'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const PILLARS = [
  { key: 'remember', label: 'Remember', hint: 'Store knowledge' },
  { key: 'recall', label: 'Recall', hint: 'Ask questions' },
  { key: 'memify', label: 'Memify', hint: 'Enrich the graph' },
  { key: 'forget', label: 'Forget', hint: 'Delete datasets' },
]

export default function App() {
  const [active, setActive] = useState('remember')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [lastSessionId, setLastSessionId] = useState('')
  const [datasets, setDatasets] = useState([])
  const [online, setOnline] = useState(null)
  const [lastDataset, setLastDataset] = useState(() => localStorage.getItem('cognee_last_dataset') || '')
  const [sessions, setSessions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cognee_sessions') || '[]') } catch { return [] }
  })

  const refreshDatasets = () => {
    fetch(`${API_BASE}/datasets`)
      .then(r => r.json())
      .then(d => { if (d.datasets) setDatasets(d.datasets) })
      .catch(() => {})
  }

  const persistSessions = (updater) => {
    setSessions(prev => {
      const updated = updater(prev)
      localStorage.setItem('cognee_sessions', JSON.stringify(updated))
      return updated
    })
  }

  const addSession = (session) =>
    persistSessions(prev => [session, ...prev.filter(s => s.session_id !== session.session_id)])
  const removeSession = (sessionId) =>
    persistSessions(prev => prev.filter(s => s.session_id !== sessionId))
  const removeSessionsByDataset = (datasetName) =>
    persistSessions(prev => prev.filter(s => s.dataset_name !== datasetName))

  useEffect(() => {
    refreshDatasets()
    const ping = () =>
      fetch(`${API_BASE}/health`).then(r => setOnline(r.ok)).catch(() => setOnline(false))
    ping()
    const t = setInterval(ping, 15000)
    return () => clearInterval(t)
  }, [])

  const callApi = async (endpoint, body) => {
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch(`${API_BASE}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok && !data.status) data.status = 'error'
      if (endpoint === 'remember' && data.session_id) {
        setLastSessionId(data.session_id)
      }
      if (endpoint === 'remember' && data.status === 'stored' && data.dataset_name) {
        setLastDataset(data.dataset_name)
        localStorage.setItem('cognee_last_dataset', data.dataset_name)
        refreshDatasets()
      }
      if (endpoint === 'recall' && data.status === 'success' && body.dataset_name) {
        setLastDataset(body.dataset_name)
        localStorage.setItem('cognee_last_dataset', body.dataset_name)
      }
      if (endpoint === 'forget' && data.status === 'deleted') {
        refreshDatasets()
        removeSessionsByDataset(body.dataset_name)
        if (body.dataset_name === lastDataset) {
          setLastDataset('')
          localStorage.removeItem('cognee_last_dataset')
        }
      }
      setResult(data)
    } catch (err) {
      setResult({ status: 'error', message: err.message })
    } finally {
      setLoading(false)
    }
  }

  const renderPillar = () => {
    const props = { callApi, loading, result, setResult, lastSessionId, datasets, lastDataset, setLastDataset, refreshDatasets, sessions, addSession, removeSession }
    switch (active) {
      case 'remember': return <Remember {...props} />
      case 'recall': return <Recall {...props} />
      case 'memify': return <Memify {...props} />
      case 'forget': return <Forget {...props} />
      default: return null
    }
  }

  const current = PILLARS.find(p => p.key === active)

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Icon name="logo" size={20} /></div>
          <div>
            <div className="brand-name">Cognee</div>
            <div className="brand-sub">Memory Hub</div>
          </div>
        </div>

        <nav className="nav" aria-label="Primary">
          <span className="nav-section">Workspace</span>
          {PILLARS.map((p) => (
            <button
              key={p.key}
              className={`nav-btn ${active === p.key ? 'active' : ''} ${p.key === 'forget' ? 'danger' : ''}`}
              aria-current={active === p.key ? 'page' : undefined}
              onClick={() => { setActive(p.key); setResult(null) }}
            >
              <Icon name={p.key} size={17} />
              <span>{p.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-section">
          <span className="nav-section">Datasets · {datasets.length}</span>
          <div className="dataset-list">
            {datasets.length === 0 && <span className="muted small">None yet</span>}
            {datasets.slice(0, 8).map(d => (
              <div key={d.id} className={`dataset-chip ${d.name === lastDataset ? 'current' : ''}`}>
                <Icon name="database" size={13} />
                <span>{d.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="sidebar-foot">
          <span className={`status-dot ${online === null ? 'pending' : online ? 'ok' : 'down'}`} />
          <span>{online === null ? 'Connecting…' : online ? 'API connected' : 'API unreachable'}</span>
        </div>
      </aside>

      <div className="content">
        <header className="topbar">
          <div className="crumbs">
            <span>Workspace</span>
            <span className="sep">/</span>
            <strong>{current.label}</strong>
          </div>
          <span className="topbar-hint">{current.hint}</span>
        </header>

        <main className="main">
          <div className="card">{renderPillar()}</div>
        </main>
      </div>
    </div>
  )
}
