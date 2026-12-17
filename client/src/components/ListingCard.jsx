import {useShop,money} from '../context/Shop.jsx'
import { useState } from 'react';
import {Fresh,useNow} from './Harvest.jsx'
import {Rating} from './Reviews.jsx'
import AddCart from './AddCart.jsx';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function ListingCard({ l,detail=false }) {
  const {delivery}=useShop()
  const { user } = useAuth();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ quantityWanted: '', message: '' });
  const [status, setStatus] = useState('');

  const [sending,lock]=useState(false)
  const now=useNow()
  if(Date.parse(l.expiresAt)<=now)return null
  const path='/product/'+l._id
  const request = async (e) => {
    e.preventDefault();
    if(sending)return
    lock(true)
    try {
      await api('/inquiries', { method: 'POST', body: { listingId: l._id, ...form } });
      setStatus(t('requestSent'));
      setOpen(false);
      setForm({ quantityWanted: '', message: '' });
    } catch (err) { setStatus(t(err.message)); } finally {lock(false)}
  };

  return (
    <article className="card">
      {!detail&&<Link className="product-link" to={path} aria-label={l.title}>{l.imageUrl ? <img src={l.imageUrl} alt={l.title} loading="lazy" /> : <div className="noimg">{t('noImage')}</div>}</Link>}
      <div className="body">
        {detail?<h1>{l.title}</h1>:<h3><Link to={path}>{l.title}</Link></h3>}
        <Rating value={l.rating}/>
        <Fresh item={l}/>
        <p className="meta">{l.category}, {l.quantity} {t(l.unit)}, {l.location}. {t('quality')}: {l.qualityTag} ({t('sellerRated')})</p>
        {l.descTamil && <p lang="ta">{l.descTamil}</p>}
        {l.descEng && <p>{l.descEng}</p>}
        {l.descSinhala && <p lang="si">{l.descSinhala}</p>}
        <p className="price">{l.price ? `LKR ${l.price}/${t(l.unit)} ` : t('priceOnRequest')}</p>
        {user && !detail && l.producer?.name && <p className="meta">{t('producer')}: {l.producer.name}</p>}
        {l.price>0 && <p className="meta">{t('priceHint')}{delivery!==null && <><br/>{t('delivery')} · {money(delivery)} {t('perSeller')}</>}</p>}
        {user?.role==='buyer' && l.price>0 && <AddCart item={l}/>}
        {user?.role === 'buyer' && !open && <button className="secondary" onClick={() => setOpen(true)}>{t('askPrice')}</button>}
        {open && (
          <form onSubmit={request}>
            <label>{t('qtyWanted')} ({l.unit})
              <input type="number" min={l.unit==='kg'?0.001:1} step={l.unit==='kg'?0.001:1} value={form.quantityWanted} onChange={(e) => setForm({ ...form, quantityWanted: e.target.value })} />
            </label>
            <label>{t('msgOpt')}
              <textarea rows={2} maxLength={500} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </label>
            <button disabled={sending}>{t('sendRequest')}</button>{' '}
            <button type="button" className="secondary" onClick={() => setOpen(false)}>{t('cancel')}</button>
          </form>
        )}
        {!user && <p className="meta"><Link to="/login" state={{productId:l._id}}>{t('buyerLogin')}</Link></p>}
        {status && <p role="status" className="meta">{status}</p>}
      </div>
    </article>
  );
}
