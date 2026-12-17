import {useTamilProducts} from '../useTamilProducts.js'
import TamilVoice from '../components/TamilVoice.jsx'
import Suggestion from '../components/Suggestion.jsx'
import Descriptions from '../components/Descriptions.jsx';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {Harvest,appendHarvest} from '../components/Harvest.jsx'
import { api } from '../api.js';
import { useLang } from '../context/LangContext.jsx';

export default function EditListing() {
  const { id } = useParams();
  const products = useTamilProducts()
  const nav = useNavigate();
  const { t } = useLang();
  const [f, setF] = useState(null);
  const [initial,setInitial]=useState({})
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    api(`/listings/${id}`).then((l) => {setInitial(l);setF({
      title: l.title, descTamil: l.descTamil || '', descEng: l.descEng || '', descSinhala: l.descSinhala || '', type: l.type, category: l.category,
      stockRevision: l.stockRevision || 0, quantity: l.quantity, unit: l.unit, price: l.price ?? '', qualityTag: l.qualityTag,
    })}).catch((e) => setError(e.message));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const form = new FormData();
    Object.entries(f).forEach(([k, v]) => form.append(k, v)); // empty price => clears price on the server
    if(e.currentTarget.elements.gallery.disabled){setError(t('finishCam'));return}
    appendHarvest(form,e.currentTarget);
    try { await api(`/listings/${id}`, { method: 'PATCH', form }); nav('/dashboard'); }
    catch (err) { setError(t(err.message)); }
  };

  if (!f) return <p className="empty">{error || '...'}</p>;
  return (
    <form className="panel wide" onSubmit={submit}>
      <img className="page-photo" src={f.type === 'agri' ? '/images/produce.webp' : '/images/seafood.webp'} alt="" />
      <h2>{t('editListing')}</h2>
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
      <label>{t('price')}<input type="number" min="1" step="0.01" value={f.price} onChange={set('price')} /></label>
      <Harvest initial={initial}/>
      {error && <p className="error">{error}</p>}
      <button disabled={!!busy}>{t('save')}</button>
    </form>
  );
}
