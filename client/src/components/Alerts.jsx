import {useState,useEffect,useRef} from 'react'
import {Link} from 'react-router-dom'
import {api} from '../api.js'
import {useLang} from '../context/LangContext.jsx'
import {display} from './Harvest.jsx'

export default function Alerts(){
  const {t}=useLang()
  const [data,set]=useState({items:[],count:0})
  const [error,note]=useState('')
  const box=useRef()
  function refresh(){
    if(!document.hidden)api('/community/alerts').then(d=>{set(d);note('')}).catch(()=>note('failed'))
  }
  useEffect(()=>{
    refresh()
    const timer=setInterval(refresh,30000)
    window.addEventListener('focus',refresh)
    function outside(e){if(box.current&&!box.current.contains(e.target))box.current.open=false}
    document.addEventListener('pointerdown',outside)
    return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('pointerdown',outside)}
  },[])
  async function mark(){
    try{await api('/community/alerts/read',{method:'PATCH',body:{}});refresh()}catch{note('failed')}
  }
  return <details className="alerts" ref={box} onToggle={e=>{if(e.currentTarget.open)refresh()}}>
    <summary>{t('notices')} <b className="counter">{data.count}</b></summary>
    <div className="alert-list">
      {error&&<p role="alert">{t(error)}</p>}
      {!data.items.length&&!error&&<p>{t('noAlerts')}</p>}
      {data.count>0&&<button className="secondary" onClick={mark}>{t('readAll')}</button>}
      {data.items.map(a=><Link key={a._id} className={a.seen?'':'unread'} to={a.path} onClick={()=>{box.current.open=false}}>
        <b>{t(a.notice)}</b><span>{a.title}</span><small>{display(a.createdAt)} LK</small>
      </Link>)}
    </div>
  </details>
}
