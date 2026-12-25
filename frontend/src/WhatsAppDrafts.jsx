import { useEffect, useState } from 'react'
import { apiFetch } from './api'
import { whatsappLink } from './phoneLinks'
import './WhatsAppDrafts.css'

function WhatsAppDrafts({ session, onBack }) {
  const [drafts, setDrafts] = useState(null)
  const [error, setError] = useState(null)
  const [copiedId, setCopiedId] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const token = session.access_token

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/api/whatsapp-drafts', { token, signal: controller.signal })
      .then((data) => {
        setDrafts(data)
        setError(null)
      })
      .catch((err) => {
        if (err.message !== 'cancelled') setError(err.message)
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey])

  const handleCopy = async (draft) => {
    try {
      await navigator.clipboard.writeText(draft.reply)
      setCopiedId(draft.id)
    } catch {
      setError("Couldn't copy. Select the text and copy it manually.")
    }
  }

  return (
    <div>
      <button type="button" className="drafts-back" onClick={onBack}>
        ‹ Settings
      </button>
      <div className="list-header">
        <h2 className="registry-title">WhatsApp Drafts</h2>
        <button type="button" className="drafts-btn" onClick={() => setReloadKey((k) => k + 1)}>
          Refresh
        </button>
      </div>
      <p className="drafts-hint">Written by AI. Check every draft before you send it.</p>

      {error && <p className="drafts-error">{error}</p>}

      {drafts === null ? (
        !error && <p>Loading...</p>
      ) : drafts.length === 0 ? (
        <p>No drafts yet.</p>
      ) : (
        <ul className="drafts-list">
          {drafts.map((d) => (
            <li className="draft-card" key={d.id}>
              <div className="draft-top">
                <strong>{d.customer_name || 'Unknown'}</strong>
                <span className="draft-meta">{new Date(d.created_at).toLocaleString()}</span>
              </div>
              <span className="draft-meta">{d.customer_phone}</span>
              <p className="draft-label">Customer wrote</p>
              <p className="draft-text">{d.customer_message}</p>
              <p className="draft-label">Draft reply</p>
              <p className="draft-text draft-reply">{d.reply}</p>
              <div className="draft-actions">
                <button type="button" className="drafts-btn" onClick={() => handleCopy(d)}>
                  {copiedId === d.id ? 'Copied' : 'Copy'}
                </button>
                <a
                  className="drafts-btn"
                  href={`${whatsappLink(d.customer_phone)}?text=${encodeURIComponent(d.reply)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in WhatsApp
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default WhatsAppDrafts
