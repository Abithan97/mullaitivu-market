import {useTamilProducts} from '../useTamilProducts.js'
import {useLang} from '../context/LangContext.jsx'
import TamilVoice from '../components/TamilVoice.jsx'
import Suggestion from '../components/Suggestion.jsx'
import Descriptions from '../components/Descriptions.jsx';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function NewListing() {
  const {t}=useLang()
  const products = useTamilProducts()
  const nav = useNavigate();
  const [f, setF] = useState({ title: '', descTamil: '', descEng: '', descSinhala: '', type: 'seafood', category: '', quantity: '', unit: 'kg', price: '', qualityTag: 'good' });
  const [image, setImage] = useState(null);
  const [hint, setHint] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const getHint = async () => setHint(await api('/price-hint?category=' + encodeURIComponent(f.category)));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const form = new FormData();
    Object.entries(f).forEach(([k, v]) => v !== '' && form.append(k, v));
    if (image) form.append('image', image);
    try { await api('/listings', { method: 'POST', form }); nav('/dashboard'); }
    catch (err) { setError(err.message); }
  };

  return (
    <form className="panel wide" onSubmit={submit}>
      <img className="page-photo" src={f.type === 'agri' ? '/images/produce.webp' : '/images/seafood.webp'} alt="" />
      <h2>{t('addListing')}</h2>
      <TamilVoice products={products} f={f} setF={setF} busy={busy} setBusy={setBusy}/>
      <label>{t('title')}<input lang="ta" required value={f.title} onChange={set('title')} /></label>
      <Suggestion products={products} f={f} setF={setF}/>
      <div className="row">
        <label>{t('type')}<select value={f.type} onChange={set('type')}><option value="seafood">{t('seafood')}</option><option value="agri">{t('agri')}</option></select></label>
        <label>{t('category')}<input required value={f.category} onChange={set('category')} /></label>
      </div>
      <Descriptions f={f} setF={setF} busy={busy} setBusy={setBusy} />
      <div className="row">
        <label>{t('quantity')}<input type="number" min="0" step="any" required value={f.quantity} onChange={set('quantity')} /></label>
        <label>{t('unit')}<select value={f.unit} onChange={set('unit')}><option value="kg">{t('kg')}</option><option value="pieces">{t('pieces')}</option><option value="bundles">{t('bundles')}</option></select></label>
        <label>{t('quality')}<select value={f.qualityTag} onChange={set('qualityTag')}><option value="good">{t('good')}</option><option value="medium">{t('medium')}</option><option value="needs ice">{t('needs ice')}</option></select></label>
      </div>
      <div className="row">
        <label>{t('price')}<input type="number" min="1" step="0.01" value={f.price} onChange={set('price')} /></label>
        <button type="button" className="secondary" onClick={getHint} disabled={!f.category}>{t('hint')}</button>
      </div>
      {hint && <p className="meta">{t('hint')} · LKR {hint.min}–{hint.max}/kg</p>}
      <label>{t('photo')}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setImage(e.target.files[0])} /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={!!busy}>{t('publish')}</button>
    </form>
  );
}
