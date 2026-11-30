import { useState, useEffect } from 'react'
import { PageHeader, Callout, Toggle, Spinner, StatusResult, Icon } from './ui'

export default function Memify({ callApi, loading, result, datasets, lastDataset }) {
  const [dataset, setDataset] = useState(lastDataset || '')
  const [background, setBackground] = useState(true)

  useEffect(() => {
    if (lastDataset) {
      setDataset(lastDataset)
    } else if (datasets.length > 0 && !dataset) {
      setDataset(datasets[0].name)
    }
  }, [datasets, lastDataset])

  const handleSubmit = (e) => {
    e.preventDefault()
    callApi('memify', {
      dataset_name: dataset || 'main_dataset',
      run_in_background: background,
    })
  }

  return (
    <div className="pillar">
      <PageHeader icon="memify" title="Memify" desc="Enrich and improve the knowledge graph" />

      <Callout>
        Memify runs enrichment passes over an existing dataset: it extracts deeper entities and relationships and consolidates information for better recall quality.
      </Callout>

      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="mds">Dataset to enrich</label>
          <select id="mds" value={dataset} onChange={(e) => setDataset(e.target.value)}>
            {datasets.length === 0 && <option value="">No datasets available</option>}
            {datasets.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
        </div>

        <Toggle
          checked={background}
          onChange={setBackground}
          label="Run in background"
          hint="Recommended — enrichment can take a while on large graphs."
        />

        <div className="actions">
          <button type="submit" className="btn primary" disabled={loading || datasets.length === 0}>
            {loading ? <><Spinner /> Processing…</> : <><Icon name="memify" size={15} /> Run Memify</>}
          </button>
        </div>
      </form>

      <StatusResult result={result} />
    </div>
  )
}
