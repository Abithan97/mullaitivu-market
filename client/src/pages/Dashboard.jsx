import { useEffect, useState } from 'react';
import {useLocation} from 'react-router-dom'
import {SellerFeedback} from '../components/Reviews.jsx'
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
  const location=useLocation()
  useEffect(()=>{
    load()
    const timer=setInterval(()=>{if(!document.hidden&&!isProducer)load()},30000)
    window.addEventListener('focus',load)
    if(location.hash==='#enquiries')requestAnimationFrame(()=>document.getElementById('enquiries')?.scrollIntoView())
    return ()=>{window.removeEventListener('focus',load);clearInterval(timer)}
  },[location.key]);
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
      {isProducer&&<SellerFeedback listings={listings}/>}
      <h2 id="enquiries">{t('enquiries')}</h2>
      <p className="meta">{t(isProducer?'sellerQuestions':'buyerQuestions')} <Link to="/requests">{t('requirements')} →</Link></p>
      {!inquiries.length && <p className="empty">{t('noRequests')}</p>}
      {inquiries.map((i) => (
        <div className="line" key={i._id}>
          <div>
            <strong>{i.listing?.title}</strong> · <span className={`badge ${i.status}`}>{t(i.status)}</span>
            {' '}· {new Date(i.createdAt).toLocaleDateString()}
              {i.quotedPrice>0&&<b> · LKR {i.quotedPrice} / {i.listing?.unit}</b>}
              {i.producerNote&&<p>{i.producerNote}</p>}
              {i.listing&&<p><Link to={'/product/'+i.listing._id}>{t('viewProduct')} →</Link></p>}
            {i.quantityWanted ? <> · {i.quantityWanted} {i.listing?.unit}</> : null}
            {i.message && <><br /><em>"{i.message}"</em></>}
            <br /><span className="meta">
              {isProducer ? `${i.buyer?.name}, ${i.buyer?.location}` : `${t('producer')}: ${i.producer?.name}`}
            </span>
          </div>
          {i.status === 'pending' && (
            <div>
              {isProducer ? (
                <form className="reply-form" onSubmit={e=>{
                  e.preventDefault()
                  const f=new FormData(e.currentTarget)
                  const status=e.nativeEvent.submitter?.value==='declined'?'declined':'accepted'
                  act('/inquiries/'+i._id+'/status','PATCH',{status,quotedPrice:Number(f.get('quotedPrice')),producerNote:f.get('producerNote')})
                }}>
                  <label>{t('unitPrice')} / {i.listing?.unit}<input name="quotedPrice" type="number" required min="0.01" max="1000000" step="0.01" defaultValue={i.listing?.price}/></label>
                  <label>{t('msgOpt')}<input name="producerNote" maxLength="500"/></label>
                  <button value="accepted">{t('reply')}</button>{' '}
                  <button value="declined" formNoValidate className="secondary">{t('decline')}</button>
                </form>
              ) : (
                <button className="secondary" onClick={() => act(`/inquiries/${i._id}/cancel`, 'PATCH')}>{t('cancel')}</button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
