import { useState } from 'react'
import { useLang } from '../context/LangContext.jsx'

export default function ShareProduct({ item }) {
  const { t } = useLang()
  const [status, setStatus] = useState('')
  const url = new URL('/product/' + item._id, window.location.origin).href
  async function share() {
    setStatus('')
    if (navigator.share) {
      try { await navigator.share({ title: item.title, url }); return }
      catch (e) { if (e.name === 'AbortError') return }
    }
    try { await navigator.clipboard.writeText(url); setStatus('copied') }
    catch { setStatus('copyManually') }
  }
  return <>
    <button type="button" className="secondary share-product" onClick={share}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/>
        <path d="M8 10.5 15 6.5M8 13.5 15 17.5"/>
      </svg>{t('shareProduct')}
    </button>
    {status && <span role="status" className="meta">{t(status)}</span>}
    {status === 'copyManually' && <input aria-label={t(status)} readOnly value={url} onFocus={e => e.target.select()}/>}
  </>
}
