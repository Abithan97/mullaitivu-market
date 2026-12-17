import AccountHelp from '../components/AccountHelp.jsx'
import {useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {useLang} from '../context/LangContext.jsx'
import {useAuth} from '../context/AuthContext.jsx'
import {useSite} from '../context/Site.jsx'
import {api} from '../api.js'
import {community} from '../i18n/community.js'
import {useShop,money} from '../context/Shop.jsx'
import {Support} from './Help.jsx'
import ListingCard from '../components/ListingCard.jsx'

function useCopy(){
  const {t}=useLang()
  const {data,photo}=useSite()
  return {t,data,photo,copy:key=>data[key]?.trim()||t(key)}
}

function Actions(){
  const {user}=useAuth()
  const {t}=useLang()
  return <div className="actions">
    <Link className="primary" to="/market">{t('browse')} <span>→</span></Link>
    {user?.role!=='buyer' && <Link to={user?'/new':'/register'}>{user?t('addListing'):t('sell')}</Link>}
  </div>
}

function Steps(){
  const {t,copy}=useCopy()
  return <section className="block"><h2>{t('guide')}</h2>
    <div className="steps">{['list','request','agree'].map((key,i)=>
      <article key={key}><small>0{i+1}</small><h3>{t(key)}</h3>
      <p>{copy(['stepOne','stepTwo','stepThree'][i])}</p></article>)}</div>
  </section>
}

export function Home(){
  const {user}=useAuth()
  const {t,data,photo,copy}=useCopy()
  const [items,setItems]=useState([])
  useEffect(()=>{api('/listings?limit=3').then(r=>setItems(r.items)).catch(()=>setItems([]))},[])
  return <>
    {data.announcement && <aside className="announcement">{data.announcement}</aside>}
    <section className="landing">
      <img src={photo('hero','coast')} alt="" fetchpriority="high"/>
      <div className="lead"><small>{t('place')}</small><h1>{copy('headline')}</h1><p>{copy('intro')}</p><Actions/></div>
    </section>
    {!user && <AccountHelp/>}
    <section className="block">
      <div className="sectionTitle"><h2>{t('categories')}</h2><Link to="/market">{t('allTypes')} →</Link></div>
      <div className="departments">
        {['seafood','agri'].map((type,i)=><Link key={type} to={'/market?type='+type}>
          <img alt="" src={i?photo('producePhoto','produce'):photo('seafoodPhoto','seafood')}/>
          <strong>{t(type)}</strong><span aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 19L19 5M6 5H19V18" fill="none" stroke="currentColor" strokeWidth="2"/></svg></span>
        </Link>)}
      </div>
    </section>
    {items.length>0 && <section className="block"><h2>{t('latest')}</h2>
      <div className="grid">{items.map(l=><ListingCard key={l._id} l={l}/>)}</div></section>}
    <section className="split"><img loading="lazy" src={photo('aboutPhoto','trade')} alt=""/>
      <div><small>{t('about')}</small><h2>{copy('aboutTitle')}</h2><p>{copy('story')}</p><Link to="/about">{t('about')} →</Link></div>
    </section>
    <Steps/>
  </>
}

function Topics({title,rows}){
  return <section className="block"><h2>{title}</h2>
    <div className="steps">{rows.map(([heading,text],index)=>
      <article key={heading}><small>0{index+1}</small><h3>{heading}</h3><p>{text}</p></article>
    )}</div>
  </section>
}

export function About(){
  const {t,copy,photo}=useCopy()
  const {lang}=useLang()
  const {delivery}=useShop()
  const words=community[lang]||community.en
  return <div className="community-page">
    <section className="split"><div><small>{t('about')}</small><h1>{words.title}</h1>
      <p>{copy('story')}</p><p>{copy('mission')}</p><Actions/></div>
      <img src={photo('aboutPhoto','trade')} alt=""/></section>
    <Topics title={words.benefits} rows={words.people}/>
    <section className="split compact"><img src={photo('vendorPhoto','vendor')} alt=""/><div>
      <h2>{t('languages')}</h2><p>{copy('translationInfo')}</p><Link to="/how-it-works">{t('guide')} →</Link></div></section>
    <Topics title={words.ai} rows={words.tools}/>
    <Topics title={words.market} rows={words.details}/>
    <section className="split compact"><img loading="lazy" src={photo('producePhoto','produce')} alt=""/><div>
      <h2>{t('fees')}</h2><p>{words.example}</p>
      {delivery!=null && <p>{t('delivery')} · {money(delivery)} {t('perSeller')}<br/>
        <strong>{t('total')} · {money(1100000+delivery)}</strong></p>}
      <p className="demo-note">{t('demoNote')}</p><Link to="/terms">{t('terms')} →</Link>
    </div></section>
    <section className="block"><h2>{words.help}</h2><p>{words.privacy}</p><Support/></section>
  </div>
}

export function FAQ(){
  const {data,t}=useCopy()
  const questions=data.questions?.length?data.questions:[1,2,3].map(i=>({question:t('q'+i),answer:t('a'+i)}))
  return <section className="faq"><h2>{t('faq')}</h2>{questions.map((q,i)=>
    <details key={i}><summary>{q.question}</summary><p>{q.answer}</p></details>)}</section>
}

export function Guide(){
  const {t,copy,photo}=useCopy()
  return <><Steps/><section className="split compact">
    <img src={photo('vendorPhoto','vendor')} alt=""/><div><h2>{t('languages')}</h2><p>{copy('translationInfo')}</p><Actions/></div>
    </section><FAQ/><Link to="/contact">{t('support')} →</Link></>
}

export function Contact(){
  const {t}=useCopy()
  const [state,setState]=useState('')
  async function send(e){
    e.preventDefault()
    const form=e.currentTarget
    setState('busy')
    try{
      await api('/contact',{method:'POST',body:Object.fromEntries(new FormData(form))})
      form.reset()
      setState('sent')
    }catch(err){setState(err.message)}
  }
  return <section className="contact"><div><small>{t('place')}</small><h1>{t('support')}</h1>
    <Support/><FAQ/></div>
    <form onSubmit={send} className="panel">
      <label>{t('email')}<input type="email" name="email" required maxLength={254}/></label>
      <label>{t('subject')}<input name="subject" required maxLength={120}/></label>
      <label>{t('message')}<textarea name="message" required rows={6} maxLength={2500}/></label>
      <button disabled={state==='busy'}>{t('send')}</button>
      <p role="status">{state==='sent'?t('sent'):state==='busy'?'…':state}</p>
    </form></section>
}
export function Footer(){
  const {t}=useLang()
  return <footer><strong>Mullaitivu Market</strong><Link to="/market">{t('market')}</Link><Link to="/about">{t('about')}</Link>
  <Link to="/how-it-works">{t('guide')}</Link><Link to="/contact">{t('contact')}</Link>
  <Link to="/terms">{t('terms')}</Link>
  <div className="support-row"><span>{t('support')}</span><Support/></div>
  <div className="rights">© {new Date().getFullYear()} Mullaitivu Market · {t('rights')}</div></footer>
}
