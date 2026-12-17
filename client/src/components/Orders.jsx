import {useEffect,useState} from 'react'
import {useLocation} from 'react-router-dom'
import {api} from '../api.js'
import {useShop,money} from '../context/Shop.jsx'
import {useLang} from '../context/LangContext.jsx'
import {Breakdown} from '../pages/Cart.jsx'
import {ReviewForm} from './Reviews.jsx'
import {Support} from '../pages/Help.jsx'

export default function Orders({seller,reload}){
  const {t}=useLang()
  const {state}=useLocation()
  const {refresh}=useShop()
  const [reviewed,setReviewed]=useState({})
  useEffect(()=>{if(!seller)api('/community/feedback').then(rows=>setReviewed(Object.fromEntries(rows.filter(r=>r.listing).map(r=>[r.listing._id,r.stars])))).catch(e=>setError(e.message))},[seller])
  const [page,setPage]=useState(1)
  const [data,setData]=useState(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  function load(){
    api('/orders?page='+page).then(setData).catch(e=>setError(e.message))
  }
  useEffect(()=>{
    load()
    const timer=setInterval(()=>{if(!document.hidden){load();if(seller)reload()}},30000)
    window.addEventListener('focus',load)
    return ()=>{clearInterval(timer);window.removeEventListener('focus',load)}
  },[page])
  async function change(id,status){
    if(busy||!window.confirm(t('confirmAction')+' '+t(status)+'?'))return
    setBusy(true);setError('')
    try{await api('/orders/'+id,{method:'PATCH',body:{status}})}
    catch(e){setError(e.message)}
    finally{load();reload();refresh();setBusy(false)}
  }
  return <section className="order-area">
    {state?.paid&&<p className="success" role="status">{t('orderPlaced')}</p>}
    <h2>{t(seller?'receivedOrders':'orders')}</h2>
    {error&&<p className="error" role="alert">{t(error)}</p>}
    {data&&<>
      <div className="metrics">{['placed','confirmed','total'].map(k=>
        <div key={k}><b>{data[k]}</b><span>{t(k==='total'?'allOrders':k)}</span></div>)}</div>
      {!data.total&&<p className="meta">{t('noOrders')}</p>}
      {data.orders.map(o=>{
        const actions=seller?(o.status==='placed'?['confirmed','declined']:o.status==='confirmed'?['completed','declined']:[]):o.status==='placed'?['cancelled']:[]
        return <article key={o._id} className="purchase">
          <div className="order-top"><strong>#{o._id.slice(-8).toUpperCase()} · {seller?o.buyerName:o.sellerName}</strong>
            <span className={'badge '+o.status}>{t(o.status==='placed'?'newOrder':o.status)}</span></div>
          <p className="meta">{new Date(o.createdAt).toLocaleString()} · {t(o.payment==='reversed'?'reversed':'demoPaid')}</p>
          {o.items.map(i=><div key={i.listing} className="order-product">
            <span>{i.title} · {i.quantity} {i.unit} × {money(i.price)}</span><strong>{money(i.amount)}</strong>
          </div>)}
          {!seller&&o.status==='completed'&&o.items.map(i=><ReviewForm key={i.listing} line={i} order={o._id}
            reviewed={reviewed[i.listing]} done={(id,stars)=>setReviewed(prev=>({...prev,[id]:stars}))}/>)}
          {!seller&&['confirmed','placed'].includes(o.status)&&<p className="meta">{t('reviewHint')}</p>}
          <p>{t('address')} · {o.address}</p>
          {seller?<p className="earnings">{t('sellerGets')} · {money(o.payment==='reversed'?0:o.net)}</p>:<Breakdown data={o}/>}
          {actions.map((status,i)=><button key={status} disabled={busy} className={i?'secondary':''} onClick={()=>change(o._id,status)}>{t('set_'+status)}</button>)}
        </article>
      })}
      {data.pages>1&&<div className="pager">
        <button disabled={page===1} onClick={()=>setPage(page-1)}>{t('prev')}</button>
        {page} / {data.pages}
        <button disabled={page>=data.pages} onClick={()=>setPage(page+1)}>{t('next')}</button>
      </div>}
    </>}
    <Support/>
  </section>
}
