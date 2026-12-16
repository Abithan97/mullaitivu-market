import { useState } from 'react';
import { api } from '../api.js';
import { useLang } from '../context/LangContext.jsx';

export default function Descriptions({ f, setF, busy, setBusy }) {
  const { t } = useLang();
  const [error, setError] = useState('');
  const update = (key, value) => setF(previous => ({ ...previous, [key]: value }));
  async function translate(key, to) {
    if (f[key].trim() && !window.confirm(t('replaceText'))) return;
    setBusy(key);
    setError('');
    const tamil = f.descTamil.trim();
    try {
      const result = await api('/translate', {
        method: 'POST', body: { text: tamil || f.descEng, from: tamil ? 'ta' : 'en', to }
      });
      update(key, result.text);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  }
  return (
    <fieldset disabled={!!busy} style={{border:0, padding:0, margin:0, minWidth:0}}>
      <label>{t('descTamil')}<textarea lang="ta" rows={3} value={f.descTamil} onChange={e => update('descTamil', e.target.value)} /></label>
      <p className="meta">{t('translationNotice')}</p>
      {['descEng', 'descSinhala'].map((key, i) => (
        <div key={key}>
          <button type="button" className="secondary" onClick={() => translate(key, i ? 'si' : 'en')}
            disabled={!f.descTamil.trim() && !(i && f.descEng.trim())}>
            {busy === key ? t('translating') : t(i ? 'toSinhala' : 'toEnglish')}
          </button>
          <label>{t(key)}<textarea lang={i ? 'si' : 'en'} rows={3} value={f[key]} onChange={e => update(key, e.target.value)} /></label>
        </div>
      ))}
      {error && <p role="alert" className="error">{error}</p>}
    </fieldset>
  );
}
