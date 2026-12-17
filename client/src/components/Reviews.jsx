import {useState} from 'react'
import {useLang} from '../context/LangContext.jsx'
import {api} from '../api.js'
export function Rating({value}){
  const {t}=useLang()
  return <span className="stars">{value?'★ '+value.average.toFixed(1)+' ('+value.count+')':t('noReviews')}</span>
}
export function ReviewForm({order,line,reviewed,done}){
  const {t}=useLang()
  const [msg,set]=useState('')
  const [busy,lock]=useState(false)
  if(reviewed)return <p className="meta">{t('reviewed')}</p>
  async function submit(e){
    e.preventDefault()
    const fields=Object.fromEntries(new FormData(e.currentTarget))
    lock(true)
    try{
      await api('/community/reviews',{method:'POST',body:{listing:line.listing,order,stars:Number(fields.stars),comment:fields.comment}})
      done(line.listing)
    }catch(err){set(err.message)}
    finally{lock(false)}
  }
  return <details className="review-form"><summary>{t('review')} · {line.title}</summary>
    <form onSubmit={submit}>
      <label>{t('rating')}<select name="stars" required defaultValue=""><option value="" disabled>—</option>
        {[5,4,3,2,1].map(n=><option key={n} value={n}>{'★'.repeat(n)} · {n}/5</option>)}</select></label>
      <label>{t('publicComment')}<textarea name="comment" maxLength={600}/></label>
      <button disabled={busy}>{t('postReview')}</button>
      {msg&&<p role="alert">{t(msg)}</p>}
    </form>
  </details>
}
