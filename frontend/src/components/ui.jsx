import { useState } from 'react'

const paths = {
  remember: <><path d="M12 5v14M5 12h14" /></>,
  recall: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  memify: <><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" /><path d="M19 15l.7 1.8L21.5 17.5l-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z" /></>,
  forget: <><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></>,
  database: <><ellipse cx="12" cy="5.5" rx="7" ry="2.5" /><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" /></>,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  alert: <><path d="M12 3 2.5 20h19z" /><path d="M12 10v4M12 17.5v.01" /></>,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></>,
  bolt: <path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" />,
  logo: <><circle cx="6" cy="7" r="2.2" /><circle cx="18" cy="6" r="2.2" /><circle cx="12" cy="18" r="2.2" /><path d="M7.8 8.3 10.7 16M16.4 7.6 13.3 16M8.2 7h7.6" /></>,
}

export function Icon({ name, size = 18, className = '' }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

export function Spinner() {
  return <span className="spinner" aria-hidden="true" />
}

export function PageHeader({ icon, title, desc }) {
  return (
    <div className="page-header">
      <div className="page-icon"><Icon name={icon} size={20} /></div>
      <div>
        <h2>{title}</h2>
        <p>{desc}</p>
      </div>
    </div>
  )
}

export function Callout({ tone = 'info', children }) {
  return (
    <div className={`callout ${tone}`}>
      <Icon name={tone === 'danger' ? 'alert' : tone === 'tip' ? 'bolt' : 'info'} size={16} />
      <div>{children}</div>
    </div>
  )
}

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-track"><span className="toggle-thumb" /></span>
      <span className="toggle-text">
        <span className="toggle-label">{label}</span>
        {hint && <span className="toggle-hint">{hint}</span>}
      </span>
    </label>
  )
}

export function CopyButton({ text }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setDone(true)
      setTimeout(() => setDone(false), 1500)
    } catch { /* clipboard unavailable */ }
  }
  return (
    <button type="button" className="icon-btn" onClick={copy} title="Copy">
      <Icon name={done ? 'check' : 'copy'} size={14} />
      <span>{done ? 'Copied' : 'Copy'}</span>
    </button>
  )
}

export function RawResponse({ result }) {
  return (
    <details className="raw">
      <summary>Raw response</summary>
      <pre>{JSON.stringify(result, null, 2)}</pre>
    </details>
  )
}

export function StatusResult({ result, title }) {
  if (!result) return null
  const isError = result.status === 'error'
  return (
    <div className={`result ${isError ? 'error' : 'success'}`} role="status">
      <div className="result-head">
        <Icon name={isError ? 'alert' : 'check'} size={16} />
        <span>{title || result.message || result.status}</span>
      </div>
      {result.message && title && <p className="result-msg">{result.message}</p>}
      {result.detail && <p className="result-msg danger-text">{result.detail}</p>}
      <RawResponse result={result} />
    </div>
  )
}
