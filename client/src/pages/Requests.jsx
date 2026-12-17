import {useEffect,useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {useAuth} from '../context/AuthContext.jsx'
import {useLang} from '../context/LangContext.jsx'
import {money} from '../context/Shop.jsx'
import {display,instant,useNow} from '../components/Harvest.jsx'
import {api} from '../api.js'

const endpoint='/community/requests'
function NewRequest({send,busy}){
  const {t}=useLang()
  const [unit,setUnit]=useState('kg')
  function create(e){
    e.preventDefault()
    const form=e.currentTarget
    const f=Object.fromEntries(new FormData(form))
    send('', 'POST',{...f,quantity:Number(f.quantity),target:f.target?Number(f.target):null,
      requiredBy:instant(f.requiredBy),deadline:instant(f.deadline)},()=>{
        form.reset();setUnit('kg');form.closest('details').open=false
      })
  }
  return <details className="new-request">
    <summary>{t('newRequirement')}</summary>
    <form onSubmit={create}>
      <label>{t('wanted')}<input required name="title" maxLength="100"/></label>
      <div className="row">
        <label>{t('quantity')}<input name="quantity" type="number" required min={unit==='kg'?0.001:1} step={unit==='kg'?0.001:1} max={1000000}/></label>
        <label>{t('unit')}<select name="unit" value={unit} onChange={e=>setUnit(e.target.value)}>
          {['kg','pieces','bundles'].map(k=><option key={k} value={k}>{t(k)}</option>)}</select></label>
        <label>{t('targetPrice')}<input type="number" name="target" min="0.01" step="0.01" max="1000000"/></label>
      </div>
      <label>{t('townOnly')}<input required name="location" maxLength="100"/></label>
      <div className="row">{['deadline','requiredBy'].map(k=><label key={k}>{t(k)}<input required type="datetime-local" name={k}/></label>)}</div>
      <p className="meta">{t('requestNotice')}</p>
      <button disabled={busy}>{t('postRequest')}</button>
    </form>
  </details>
}
function QuoteForm({request:r,stock,send,busy,now}){
  const {t}=useLang()
  const choices=stock.filter(l=>l.unit===r.unit&&l.quantity>=r.quantity&&!l.hiddenFromMarket&&l.status==='active'&&!(Date.parse(l.expiresAt)<=now))
  if(!choices.length)return <p><Link to="/new">{t('needStock')}</Link></p>
  function offer(e){
    e.preventDefault()
    const f=Object.fromEntries(new FormData(e.currentTarget))
    send('/'+r._id+'/offers','POST',{listing:f.listing,price:Number(f.price)})
  }
  return <form className="row quote-form" onSubmit={offer}>
    <label>{t('matchListing')}<select name="listing" required defaultValue="">
      <option value="" disabled>—</option>
      {choices.map(l=><option key={l._id} value={l._id}>{l.title} · {l.quantity} {l.unit}</option>)}
    </select></label>
    <label>{t('unitPrice')} / {t(r.unit)}<input name="price" required type="number" min=".01" step=".01" max="1000000"/></label>
    <button disabled={busy}>{t('sendOffer')}</button>
  </form>
}
export default function Requests(){
  const {user}=useAuth()
  const {t}=useLang()
  const buyer=user.role==='buyer'
  const [params]=useSearchParams()
  const selected=buyer?params.get('request'):null
  const now=useNow()
  const [page,setPage]=useState(1)
  const [version,refresh]=useState(0)
  const [stock,setStock]=useState([])
  const [data,setData]=useState()
  const [busy,lock]=useState(false)
  const [error,setError]=useState('')
  useEffect(()=>{
    let live=true
    Promise.all([api(endpoint+'?page='+(selected?1:page)+(selected?'&request='+encodeURIComponent(selected):'')),buyer?[]:api('/listings/mine')])
      .then(([result,list])=>{if(live){setData(result);setStock(list)}})
      .catch(e=>{if(live)setError(e.message)})
    return ()=>{live=false}
  },[page,version,buyer,selected])
  async function send(path,method,body,after){
    if(busy)return
    lock(true);setError('')
    try{
      await api(endpoint+path,{method,body})
      if(after){after();setPage(1)}
      refresh(v=>v+1)
    }catch(e){setError(e.message)}
    finally{lock(false)}
  }
  return <section className="panel wide requirements">
    <div className="order-top"><h1>{t('requirements')}</h1>
      <button className="secondary" onClick={()=>{setError('');refresh(v=>v+1)}}>{t('reloadList')}</button></div>
    <p>{t(buyer?'buyerIntro':'sellerIntro')}</p>
    {selected&&<Link to="/requests">← {t('requirements')}</Link>}
    {buyer&&!selected&&<NewRequest send={send} busy={busy}/>}
    {error&&<p className="error" role="alert">{t(error)}</p>}
    {!data&&!error&&<p>…</p>}
    {data&&!data.items.length&&<p className="empty">{t('noNeeds')}</p>}
    {data?.items.map(r=>{
      const status=r.status==='open'&&Date.parse(r.deadline)<=now?'expired':r.status
      const open=status==='open'
      return <article className="requirement" key={r._id}>
        <div className="order-top"><strong>{r.title} · {r.quantity} {t(r.unit)}</strong>
          <span className="badge">{t('req_'+status)}</span></div>
        <p>{r.location}{r.target>0&&<> · {money(r.target)} / {t(r.unit)}</>}</p>
        <p className="meta">{t('deadline')} · {display(r.deadline)} LK<br/>{t('requiredBy')} · {display(r.requiredBy)} LK</p>
        {buyer&&<h3>{t('quotations')} ({r.offers.length})</h3>}
        {r.offers.slice().sort((a,b)=>a.price-b.price).map(o=>
          <div className="quote-item" key={o._id}>
            <div><b>{o.name}</b> · <Link to={'/product/'+o.listing}>{o.title}</Link>
              <div>{money(o.price)} / {t(r.unit)} · {money(Math.floor((o.price*Math.round(1000*r.quantity)+500)/1000))}</div>
              <small>{t('priceHint')}</small></div>
            {open&&buyer&&<Link className="button" to={'/cart?offer='+o._id}>{t('viewOffer')} →</Link>}
            {r.accepted===o._id&&<b>{t('req_ordered')}</b>}
            {open&&!buyer&&<button className="secondary" disabled={busy} onClick={()=>send('/'+r._id+'/offers','DELETE')}>{t('withdraw')}</button>}
          </div>)}
        {buyer&&open&&<button className="quiet" disabled={busy} onClick={()=>window.confirm(t('closeRequest')+'?')&&send('/'+r._id+'/close','PATCH',{})}>{t('closeRequest')}</button>}
        {!buyer&&open&&!r.offers.length&&<QuoteForm request={r} stock={stock} busy={busy} now={now} send={send}/>}
      </article>
    })}
    {(page>1||data?.more)&&<div className="pager">
      <button disabled={page===1} onClick={()=>setPage(page-1)}>{t('prev')}</button>{page}
      <button disabled={!data?.more} onClick={()=>setPage(page+1)}>{t('next')}</button>
    </div>}
  </section>
}
