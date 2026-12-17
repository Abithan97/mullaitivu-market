import {useState,useEffect} from 'react'
import {Link,useNavigate,useSearchParams} from 'react-router-dom'
import {useShop,money} from '../context/Shop.jsx'
import {useAuth} from '../context/AuthContext.jsx'
import {useLang} from '../context/LangContext.jsx'
import {api} from '../api.js'
import {Support} from './Help.jsx'

export function Breakdown({data}){
  const {t}=useLang()
  return <dl className="breakdown">
    {['subtotal','commission','delivery','total'].map(k=><div key={k}><dt>{t(k)}</dt><dd>{money(data[k])}</dd></div>)}
  </dl>
}

export default function Cart(){
  const [params]=useSearchParams()
  const offerId=params.get('offer')||null
  return <Checkout key={offerId||'regular'} offerId={offerId}/>
}
function Checkout({offerId}){
  const {cart:regular,update}=useShop()
  const {user}=useAuth()
  const {t}=useLang()
  const nav=useNavigate()
  const [bill,setBill]=useState(null)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [refresh,setRefresh]=useState(0)
  const [review,setReview]=useState(false)
  const [address,setAddress]=useState('')
  const [agree,setAgree]=useState(false)
  const cart=offerId?(bill?.orders[0].items.map(i=>({...i,id:i.listing,seller:bill.orders[0].sellerName}))||[]):regular
  const items=cart.map(({id,quantity})=>({id,quantity:Number(quantity)}))
  useEffect(()=>{
    if(!offerId&&!regular.length)return
    let live=true
    const timer=setTimeout(()=>api('/orders/quote',{method:'POST',body:offerId?{offerId}:{items}})
      .then(result=>{if(live)setBill(result)}).catch(err=>{if(live)setError(err.message)}),220)
    return ()=>{live=false;clearTimeout(timer)}
  },[regular,refresh,offerId])
  function edit(list){
    setReview(false);setError('');setBill(null);setAgree(false);update(list)
  }
  async function submit(e){
    e.preventDefault()
    if(!bill||busy)return
    if(!review){setReview(true);setError('');return}
    if(e.nativeEvent.submitter?.value!=='approve'){setError('failedDemo');return}
    setBusy(true);setError('')
    try{
      const key='mm-payment-'+user.id+'-'+bill.revision
      const reference=localStorage.getItem(key)||crypto.randomUUID()
      localStorage.setItem(key,reference)
      await api('/orders/checkout',{method:'POST',body:{items,offerId,address,terms:agree,revision:bill.revision,reference,payment:'demo-approved'}})
      if(!offerId)update([])
      localStorage.removeItem(key)
      nav('/dashboard',{replace:true,state:{paid:true}})
    }catch(err){
      setError(err.message)
      if(['changed','unavailable','lowStock'].includes(err.message)){
        setBill(null);setReview(false);setAgree(false);setRefresh(x=>x+1)
      }
    }finally{setBusy(false)}
  }
  if(offerId&&!bill)return <section className="panel"><Link to="/requests">← {t('requirements')}</Link><p role="status">{error?t(error):'…'}</p></section>
  if(!cart.length)return <div className="panel wide"><h2>{t('emptyCart')}</h2><Link to="/market">{t('browse')} →</Link></div>
  return <section className="shopping">
    <small>{t('place')}</small>
    <h1>{t(review?'demoGateway':offerId?'quoteCheckout':'cart')}</h1>
    <form onSubmit={submit} className="basket">
      <div>
        {cart.map(i=>{
          const line=bill?.orders.flatMap(o=>o.items).find(r=>r.listing===i.id)
          return <div className="cart-line" key={i.id}>
            {i.photo && <img src={i.photo} alt=""/>}
            <div><strong>{line?.title||i.title}</strong><p className="meta">{i.seller}</p>
              {line && <p>{money(line.price)} / {line.unit} · <b>{money(line.amount)}</b></p>}</div>
            <label>{t('quantity')} ({line?.unit||i.unit})
              <input required type="number" min={i.unit==='kg'?0.001:1} step={i.unit==='kg'?0.001:1}
                disabled={busy||review||!!offerId} value={i.quantity} onChange={e=>edit(cart.map(row=>row===i?{...row,quantity:e.target.value}:row))}/>
            </label>
            {!review&&!offerId&&<button disabled={busy} type="button" className="quiet" onClick={()=>edit(cart.filter(x=>x!==i))}>{t('remove')}</button>}
          </div>
        })}
        <div className="delivery-box">
          <label>{t('address')}<textarea required minLength={5} maxLength={300} disabled={busy||review} rows={3}
            value={address} onChange={e=>setAddress(e.target.value)}/></label>
          <p className="meta">{t('localOnly')}</p>
          <Support/>
        </div>
        {!review&&<Link to={offerId?'/requests':'/market'}>← {t(offerId?'requirements':'browse')}</Link>}
      </div>
      <aside className="receipt">
        <h2>{t('summary')}</h2>
        {bill&&<>
          <p className="meta">{bill.orders.length} × {money(bill.orders[0].delivery)} · {t('perSeller')}</p>
          <Breakdown data={bill}/>
          {bill.orders.length>1 && <details><summary>{t('split')}</summary>
            {bill.orders.map(o=><div key={o.seller}><strong>{o.sellerName}</strong><Breakdown data={o}/></div>)}
          </details>}
        </>}
        {!bill&&!error&&<p>…</p>}
        {!bill&&error&&<button type="button" className="secondary" onClick={()=>{setError('');setRefresh(x=>x+1)}}>{t('refreshQuote')}</button>}
        <p className="demo-note">{t('demoNote')}</p>
        {!review && <label className="accept-terms"><input type="checkbox" required checked={agree} onChange={e=>setAgree(e.target.checked)}/>
          <span>{t('agreeTo')} <Link target="_blank" rel="noopener" to="/terms">{t('terms')}</Link></span></label>}
        {error&&<p role="alert" className="error">{t(error)}</p>}
        {review?<div className="payment-actions">
          <button type="submit" value="approve" disabled={busy}>{t('approve')} · {money(bill.total)}</button>
          <button type="submit" value="decline" className="secondary" disabled={busy}>{t('simulateFail')}</button>
          <button type="button" className="quiet" disabled={busy} onClick={()=>{setReview(false);setError('')}}>{t('backCart')}</button>
        </div>:<button disabled={!bill||busy||!agree||address.trim().length<5}>{t('checkout')}</button>}
      </aside>
    </form>
  </section>
}
