import {Link} from 'react-router-dom'
import {useState,useEffect} from 'react'
import {useLang} from '../context/LangContext.jsx'
import {api} from '../api.js'
export function Rating({value}){
  const {t}=useLang()
  return <span className="stars">{value?'★ '+value.average.toFixed(1)+' ('+value.count+')':t('noReviews')}</span>
}
export function ReviewForm({order,line,reviewed,done}){
  const {t}=useLang()
  const [stars,choose]=useState(0)
  const [msg,set]=useState('')
  const [busy,lock]=useState(false)
  if(reviewed)return <p className="meta" role="status">{t('reviewed')} · {line.title} {'★'.repeat(Number(reviewed)||0)}</p>
  async function submit(e){
    e.preventDefault()
    const fields=Object.fromEntries(new FormData(e.currentTarget))
    lock(true)
    try{
      await api('/community/reviews',{method:'POST',body:{listing:line.listing,order,stars,comment:fields.comment}})
      done(line.listing,stars)
    }catch(err){set(err.message)}
    finally{lock(false)}
  }
  return <section className="review-form"><strong>{t('review')} · {line.title}</strong>
    <form onSubmit={submit}>
      <div className="star-choice" role="group" aria-label={t('rating')}>
        {[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={n+' / 5'} aria-pressed={n===stars}
          onClick={()=>choose(n)}>{n<=stars?'★':'☆'}</button>)} {stars>0&&<b>{stars}/5</b>}
      </div>
      <label>{t('publicComment')}<textarea name="comment" maxLength={600}/></label>
      <button disabled={busy||!stars}>{t('postReview')}</button>
      {msg&&<p role="alert">{t(msg)}</p>}
    </form>
  </section>
}

export function ProductReview({item,refresh}){
  const {t}=useLang()
  const [eligibility,set]=useState()
  useEffect(()=>{
    let live=true
    const load=()=>api('/community/eligibility/'+item._id).then(v=>{if(live)set(v)}).catch(()=>{if(live)set(null)})
    load()
    window.addEventListener('focus',load)
    return ()=>{live=false;window.removeEventListener('focus',load)}
  },[item._id])
  if(!eligibility)return <p>{eligibility===null?t('failed'):'…'}</p>
  if(eligibility.review)return <p role="status">{t('reviewed')} · {'★'.repeat(eligibility.review.stars)}</p>
  if(!eligibility.order)return <p>{t('reviewHint')} <Link to="/dashboard">{t('orders')} →</Link></p>
  return <ReviewForm order={eligibility.order} line={{listing:item._id,title:item.title}}
    done={(_,stars)=>{set({review:{stars}});refresh()}}/>
}

export function SellerFeedback({listings}){
  const {t}=useLang()
  const [rows,set]=useState([])
  useEffect(()=>{api('/community/feedback').then(set).catch(()=>set(null))},[listings])
  return <section className="seller-feedback"><h3>{t('reviews')}</h3>
    {!rows?.length&&<p className="meta">{t(rows?'noReviews':'failed')}</p>}
    {rows?.map(r=><article key={r._id}><b>{r.listing?.title||'—'}</b> · <span className="stars">{'★'.repeat(r.stars)}</span>
      <p>{r.comment}</p></article>)}
  </section>
}
