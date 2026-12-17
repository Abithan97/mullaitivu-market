import {useEffect,useState} from 'react'
import {api} from '../api.js'
import {useLang} from '../context/LangContext.jsx'
import {money} from '../context/Shop.jsx'
import {Rating} from './Reviews.jsx'

export default function Sales({listings}){
  const {t}=useLang()
  const [report,set]=useState()
  useEffect(()=>{let active=true;api('/community/sales').then(r=>{if(active)set(r)}).catch(()=>{if(active)set(null)});return ()=>{active=false}},[listings])
  if(!report)return <p>{report===null?t('failed'):'…'}</p>
  const max=Math.max(1,...report.months.map(m=>m.net))
  return <section className="sales">
    <div className="earn-head"><small>{t('sales')}</small><h2>{money(report.totals[0]?.net||0)}</h2>
    <div>{t('deliveredValue')} · {report.totals[0]?.count||0} {t('completed')}</div></div>
    <div className="metrics">
      <div><b>{money(report.pending[0]?.net||0)}</b>{t('pendingValue')}</div>
      <div><b>{report.stock}</b>{t('liveStock')}</div>
      <div><b><Rating value={report.rating}/></b>{t('rating')}</div>
    </div>
    {report.months.length>0&&<div className="sales-detail">
      <div><h3>{t('byMonth')}</h3>
        {report.months.map(m=><div key={m._id}><div className="order-top">{m._id}<b>{money(m.net)}</b></div>
          <meter value={m.net} min={0} max={max}/></div>)}</div>
      <div><h3>{t('best')}</h3>{report.products.map(p=><div className="order-product" key={p._id.listing+p._id.unit}>
        <span>{p.name} · {+p.sold.toFixed(3)} {p._id.unit}</span><b>{money(p.net)}</b></div>)}
        <p>{t('soldUnits')} · {report.units.map(u=>+u.sold.toFixed(3)+' '+u._id).join(' / ')}</p>
      </div></div>}
  </section>
}
