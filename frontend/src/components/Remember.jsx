import { useState, useEffect } from 'react'
import { PageHeader, Callout, Toggle, Spinner, StatusResult, Icon } from './ui'

export default function Remember({ callApi, loading, result, lastDataset, addSession }) {
  const [text, setText] = useState('')
  const [dataset, setDataset] = useState(lastDataset || 'main_dataset')
  const [sessionId, setSessionId] = useState('')
  const [background, setBackground] = useState(false)

  useEffect(() => {
    if (lastDataset) setDataset(lastDataset)
  }, [lastDataset])

  useEffect(() => {
    if (result?.status === 'stored' && result.session_id) {
      addSession({
        session_id: result.session_id,
        dataset_name: dataset,
        preview: text.trim().slice(0, 80),
        timestamp: Date.now(),
      })
    }
  }, [result])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    const id = sessionId.trim() || `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    setSessionId(id)
    callApi('remember', {
      text: text.trim(),
      dataset_name: dataset,
      session_id: id,
      run_in_background: background,
    })
  }

  return (
    <div className="pillar">
      <PageHeader icon="remember" title="Remember" desc="Store content in Cognee's persistent memory" />

      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste notes, documents or any information you want Cognee to remember…"
            rows={8}
          />
          <span className="field-foot">{text.length.toLocaleString()} / 100,000 characters</span>
        </div>

        <div className="row">
          <div className="field">
            <label htmlFor="dataset">Dataset</label>
            <input id="dataset" value={dataset} onChange={(e) => setDataset(e.target.value)} placeholder="main_dataset" />
          </div>
          <div className="field">
            <label htmlFor="sid">Session ID <span className="opt">optional</span></label>
            <input id="sid" value={sessionId} onChange={(e) => setSessionId(e.target.value)} placeholder="Auto-generated if empty" />
          </div>
        </div>

        <Toggle
          checked={background}
          onChange={setBackground}
          label="Process in background"
          hint="Returns instantly and builds the graph asynchronously. Recommended for large content."
        />

        <div className="actions">
          <button type="submit" className="btn primary" disabled={loading || !text.trim()}>
            {loading ? <><Spinner /> Storing…</> : <><Icon name="remember" size={15} /> Remember</>}
          </button>
        </div>
      </form>

      {result && (
        <>
          <StatusResult result={result} title={result.status === 'stored' ? 'Stored successfully' : undefined} />
          {result.session_id && result.status !== 'error' && (
            <div className="session-banner">
              <span>Session ID</span>
              <code>{result.session_id}</code>
              <em>Pre-selected in Recall for instant answers</em>
            </div>
          )}
        </>
      )}

      <Callout tone="tip">
        Content lands in <strong>session memory</strong> first (instant recall) and is bridged to the permanent knowledge graph in the background.
      </Callout>
    </div>
  )
}
