import { useEffect, useState } from 'react';
import Sales from '../components/Sales.jsx'
import {Fresh} from '../components/Harvest.jsx'
import ShareProduct from '../components/ShareProduct.jsx'
import Orders from '../components/Orders.jsx';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLang();
  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [error, setError] = useState('');
  const isProducer = user.role === 'producer';

  const load = () => {
    if (isProducer) api('/listings/mine').then(setListings).catch((e) => setError(e.message));
    api('/inquiries/mine').then(setInquiries).catch((e) => setError(e.message));
  };
  useEffect(load, []);
  const act = (path, method, body) => api(path, { method, body }).then(load).catch((e) => setError(e.message));
  const remove = (id) => window.confirm(t('confirmDelete')) && act(`/listings/${id}`, 'DELETE');

  return (
    <div className="panel wide">
      <img className="page-photo" src="/images/coast.webp" alt="" />
      {error && <p className="error">{error}</p>}
      {isProducer&&<Sales listings={listings}/>}
      <Orders seller={isProducer} reload={load}/>
      {isProducer && (
        <>
          <h2>{t('myListings')}</h2>
          {listings.map((l) => (
            <div className="line" key={l._id}>
              <span>{l.hiddenFromMarket && <span className="badge declined">Hidden by admin</span>} <strong>{l.title}</strong>, {l.quantity} {l.unit}, {t(l.quantity<=0?'outStock':l.status)}{l.openOrders>0 && <> · {t('inProgress')} {l.openOrders}</>}<Fresh item={l}/></span>
              <span>
                {l.status==='active'&&!l.hiddenFromMarket&&l.quantity>0&&!(Date.parse(l.expiresAt)<=Date.now())&&<>
                  <Link to={'/product/'+l._id}>{t('viewProduct')} ↗</Link> <ShareProduct item={l}/> </>}
                <Link className="button secondary" to={`/edit/${l._id}`}>{t('edit')}</Link>{' '}
                {l.status === 'active'
                  ? <button className="secondary" onClick={() => act(`/listings/${l._id}/sold`, 'PATCH')}>{t('markSold')}</button>
                  : <button className="secondary" onClick={() => act(`/listings/${l._id}`, 'PATCH', { status: 'active' })}>{t('reactivate')}</button>}{' '}
                <button className="secondary" onClick={() => remove(l._id)}>{t('del')}</button>
              </span>
            </div>
          ))}
        </>
      )}
      <h2>{t('enquiries')}</h2>
      {!inquiries.length && <p className="empty">{t('noRequests')}</p>}
      {inquiries.map((i) => (
        <div className="line" key={i._id}>
          <span>
            <strong>{i.listing?.title}</strong> · <span className={`badge ${i.status}`}>{t(i.status)}</span>
            {' '}· {new Date(i.createdAt).toLocaleDateString()}
            {i.quantityWanted ? <> · {i.quantityWanted} {i.listing?.unit}</> : null}
            {i.message && <><br /><em>"{i.message}"</em></>}
            <br /><span className="meta">
              {isProducer ? `${i.buyer?.name}, ${i.buyer?.location}` : `${t('producer')}: ${i.producer?.name}`}
            </span>
          </span>
          {i.status === 'pending' && (
            <span>
              {isProducer ? (
                <>
                  <button onClick={() => act(`/inquiries/${i._id}/status`, 'PATCH', { status: 'accepted' })}>{t('accept')}</button>{' '}
                  <button className="secondary" onClick={() => act(`/inquiries/${i._id}/status`, 'PATCH', { status: 'declined' })}>{t('decline')}</button>
                </>
              ) : (
                <button className="secondary" onClick={() => act(`/inquiries/${i._id}/cancel`, 'PATCH')}>{t('cancel')}</button>
              )}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
