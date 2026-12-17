import { useState } from 'react';
import AddCart from './AddCart.jsx';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function ListingCard({ l }) {
  const { user } = useAuth();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ quantityWanted: '', message: '' });
  const [status, setStatus] = useState('');

  const request = async (e) => {
    e.preventDefault();
    try {
      await api('/inquiries', { method: 'POST', body: { listingId: l._id, ...form } });
      setStatus(t('requestSent'));
      setOpen(false);
      setForm({ quantityWanted: '', message: '' });
    } catch (err) { setStatus(err.message); }
  };

  return (
    <article className="card">
      {l.imageUrl ? <img src={l.imageUrl} alt={l.title} loading="lazy" /> : <div className="noimg">No photo</div>}
      <div className="body">
        <h3 lang="ta">{l.title}</h3>
        <p className="meta">{l.category}, {l.quantity} {l.unit}, {l.location}. {t('quality')}: {l.qualityTag} ({t('sellerRated')})</p>
        {l.descTamil && <p lang="ta">{l.descTamil}</p>}
        {l.descEng && <p>{l.descEng}</p>}
        {l.descSinhala && <p lang="si">{l.descSinhala}</p>}
        <p className="price">{l.price ? `LKR ${l.price}/${l.unit} ` : t('priceOnRequest')}</p>
        <p className="meta">{t('producer')}: {l.producer?.name}</p>
        {l.price>0 && <p className="meta">{t('priceHint')}</p>}
        {user?.role==='buyer' && l.price>0 && <AddCart item={l}/>}
        {user?.role === 'buyer' && !l.price && !open && <button onClick={() => setOpen(true)}>{t('askPrice')}</button>}
        {open && (
          <form onSubmit={request}>
            <label>{t('qtyWanted')} ({l.unit})
              <input type="number" min="1" step="any" value={form.quantityWanted} onChange={(e) => setForm({ ...form, quantityWanted: e.target.value })} />
            </label>
            <label>{t('msgOpt')}
              <textarea rows={2} maxLength={500} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </label>
            <button>{t('sendRequest')}</button>{' '}
            <button type="button" className="secondary" onClick={() => setOpen(false)}>{t('cancel')}</button>
          </form>
        )}
        {!user && <p className="meta"><Link to="/login">{t('buyerLogin')}</Link></p>}
        {status && <p role="status" className="meta">{status}</p>}
      </div>
    </article>
  );
}
