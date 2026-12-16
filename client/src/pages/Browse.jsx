import {useSearchParams} from 'react-router-dom'
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import ListingCard from '../components/ListingCard.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function Browse() {
  const { t } = useLang();
  const [data, setData] = useState({ items: [], page: 1, pages: 1 });
  const [params,setParams]=useSearchParams()
  const [f, setF] = useState({ type: params.get('type')||'', location: '', q: '' });
  useEffect(()=>{setPage(1);setF(prev=>({...prev,type:params.get('type')||''}))},[params])
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  // Debounce typing so we don't hit the API on every keystroke.
  useEffect(() => {
    const id = setTimeout(() => {
      const qs = new URLSearchParams({ ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)), page, limit: 12 }).toString();
      api('/listings?' + qs).then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message));
    }, 300);
    return () => clearTimeout(id);
  }, [f, page]);

  const set = (k) => (e) => { setPage(1); setF({ ...f, [k]: e.target.value }); };
  return (
    <>
      <h1>{t('market')}</h1>
      <div className="filters">
        <input placeholder={t('searchPh')} value={f.q} onChange={set('q')} />
        <select value={f.type} aria-label={t('allTypes')} onChange={e=>setParams(e.target.value?{type:e.target.value}:{})}>
          <option value="">{t('allTypes')}</option><option value="seafood">{t('seafood')}</option><option value="agri">{t('agri')}</option>
        </select>
        <input placeholder={t('location')} value={f.location} onChange={set('location')} />
      </div>
      {error && <p className="error">{error}</p>}
      {!data.items.length && !error && <p className="empty">{t('noListings')}</p>}
      <div className="grid">{data.items.map((l) => <ListingCard key={l._id} l={l} />)}</div>
      {data.pages > 1 && (
        <div className="pager">
          <button className="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t('prev')}</button>
          <span>{t('page')} {data.page} / {data.pages}</span>
          <button className="secondary" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>{t('next')}</button>
        </div>
      )}
    </>
  );
}
