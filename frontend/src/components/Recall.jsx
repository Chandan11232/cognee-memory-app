import { useState, useEffect } from 'react'
import { PageHeader, Callout, Spinner, StatusResult, RawResponse, CopyButton, Icon } from './ui'

const SOURCE_LABEL = { graph: 'Knowledge graph', session: 'Session memory' }

export default function Recall({ callApi, loading, result, lastSessionId, datasets, lastDataset, setLastDataset, sessions, removeSession }) {
  const [query, setQuery] = useState('')
  const [dataset, setDataset] = useState(lastDataset || '')
  const [sessionId, setSessionId] = useState('')

  useEffect(() => {
    if (lastSessionId) setSessionId(lastSessionId)
  }, [lastSessionId])

  useEffect(() => {
    if (lastDataset) {
      setDataset(lastDataset)
    } else if (datasets.length > 0 && !dataset) {
      setDataset(datasets[0].name)
    }
  }, [datasets, lastDataset])

  const handleDatasetChange = (e) => {
    const val = e.target.value
    setDataset(val)
    setLastDataset(val)
    localStorage.setItem('cognee_last_dataset', val)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    callApi('recall', {
      query: query.trim(),
      dataset_name: dataset || 'main_dataset',
      session_id: sessionId || null,
      top_k: 5,
    })
  }

  const onKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSubmit(e)
  }

  const formatTime = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const isError = result?.status === 'error'

  return (
    <div className="pillar">
      <PageHeader icon="recall" title="Recall" desc="Ask questions about your stored knowledge" />

      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="q">Question</label>
          <textarea
            id="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="What would you like to know?"
            rows={3}
          />
          <span className="field-foot">Press ⌘/Ctrl + Enter to ask</span>
        </div>

        <div className="field">
          <label htmlFor="ds">Dataset</label>
          <select id="ds" value={dataset} onChange={handleDatasetChange}>
            {datasets.length === 0 && <option value="">No datasets — use Remember first</option>}
            {datasets.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
        </div>

        <div className="field">
          <label>Session <span className="opt">optional · select for instant recall</span></label>
          {sessions.length === 0 ? (
            <div className="empty">No sessions yet. Store something with Remember to create one.</div>
          ) : (
            <div className="session-list">
              {sessions.map(s => (
                <div
                  key={s.session_id}
                  role="button"
                  tabIndex={0}
                  className={`session-item ${sessionId === s.session_id ? 'active' : ''}`}
                  onClick={() => setSessionId(s.session_id === sessionId ? '' : s.session_id)}
                  onKeyDown={(e) => { if (e.key === 'Enter') setSessionId(s.session_id === sessionId ? '' : s.session_id) }}
                >
                  <div className="session-top">
                    <code>{s.session_id}</code>
                    <span>{formatTime(s.timestamp)}</span>
                  </div>
                  <div className="session-meta">
                    <b>{s.dataset_name}</b>
                    {s.preview && <span>{s.preview}…</span>}
                  </div>
                  <button
                    type="button"
                    className="session-remove"
                    aria-label="Remove session"
                    onClick={(e) => { e.stopPropagation(); removeSession(s.session_id) }}
                  >
                    <Icon name="x" size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="actions">
          <button type="submit" className="btn primary" disabled={loading || !query.trim()}>
            {loading ? <><Spinner /> Searching…</> : <><Icon name="recall" size={15} /> Ask</>}
          </button>
        </div>
      </form>

      {result && isError && <StatusResult result={{ ...result, message: result.message || result.answer }} />}

      {result && !isError && (
        <div className="result success answer">
          <div className="result-head">
            <Icon name="check" size={16} />
            <span>Answer</span>
            {SOURCE_LABEL[result.source] && <span className="badge">{SOURCE_LABEL[result.source]}</span>}
            {result.answer && <span className="spacer"><CopyButton text={result.answer} /></span>}
          </div>
          {result.answer
            ? <div className="answer-body">{result.answer}</div>
            : <div className="answer-body muted">{result.message || 'No relevant memories found.'}</div>}
          {result.detail && <p className="result-msg danger-text">{result.detail}</p>}
          {result.source === 'session' && result.count > 0 && (
            <p className="result-msg">Answered from session “{sessionId}”. Run Memify to enrich it into the knowledge graph for deeper answers.</p>
          )}
          <RawResponse result={result} />
        </div>
      )}

      {!result && <Callout>Select a session to query data instantly, or leave it empty to search the permanent knowledge graph.</Callout>}
    </div>
  )
}
