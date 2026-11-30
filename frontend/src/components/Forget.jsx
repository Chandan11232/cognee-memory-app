import { useState, useEffect } from 'react'
import { PageHeader, Callout, Spinner, StatusResult, Icon } from './ui'

export default function Forget({ callApi, loading, result, datasets, lastDataset }) {
  const [dataset, setDataset] = useState('')
  const [confirmText, setConfirmText] = useState('')

  useEffect(() => {
    if (dataset && datasets.some(d => d.name === dataset)) return
    setDataset(lastDataset && datasets.some(d => d.name === lastDataset) ? lastDataset : (datasets[0]?.name || ''))
  }, [datasets, lastDataset])

  useEffect(() => { setConfirmText('') }, [dataset, result])

  const canDelete = !!dataset && confirmText === dataset

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!canDelete) return
    callApi('forget', { dataset_name: dataset })
  }

  return (
    <div className="pillar">
      <PageHeader icon="forget" title="Forget" desc="Permanently remove data from memory" />

      <Callout tone="danger">
        <strong>This cannot be undone.</strong> Deleting a dataset removes its graph data, embeddings and metadata.
      </Callout>

      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label>Dataset to delete</label>
          {datasets.length === 0 ? (
            <div className="empty">No datasets available</div>
          ) : (
            <div className="radio-group">
              {datasets.map(d => (
                <label key={d.id} className={`radio-item ${dataset === d.name ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="forget-dataset"
                    value={d.name}
                    checked={dataset === d.name}
                    onChange={(e) => setDataset(e.target.value)}
                  />
                  <Icon name="database" size={15} />
                  <span>{d.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {dataset && (
          <div className="field">
            <label htmlFor="confirm">Type <code className="inline">{dataset}</code> to confirm</label>
            <input
              id="confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={dataset}
              autoComplete="off"
            />
          </div>
        )}

        <div className="actions">
          <button type="submit" className="btn danger" disabled={loading || !canDelete}>
            {loading ? <><Spinner /> Deleting…</> : <><Icon name="forget" size={15} /> Forget dataset</>}
          </button>
        </div>
      </form>

      <StatusResult result={result} />
    </div>
  )
}
