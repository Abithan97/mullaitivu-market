import {useLang} from '../context/LangContext.jsx'
import {useShop,money} from '../context/Shop.jsx'

export function Support(){
  const {t}=useLang()
  return <div className="help-links">
    <a href="https://wa.me/94704566278" target="_blank" rel="noopener noreferrer">WhatsApp · 070 456 6278 ↗</a>
    <a href="mailto:suthan.uov@gmail.com" aria-label={t('email')+' suthan.uov@gmail.com'}>suthan.uov@gmail.com</a>
  </div>
}

export function Terms(){
  const {t}=useLang()
  const {delivery}=useShop()
  return <article className="terms-page">
    <small>Mullaitivu Market</small>
    <h1>{t('terms')}</h1>
    <p className="demo-note">{t('demoNote')}</p>
    {['accounts','listingRules','fees','fulfil','cancelTerms','privacyTerms'].map(k=>
      <section key={k}><h2>{t(k)}</h2><p>{t(k+'Text')}</p>
      {k==='fees'&&delivery!==null&&<strong>{t('delivery')} · {money(delivery)} {t('perSeller')}</strong>}</section>)}
    <h2>{t('support')}</h2><Support/>
  </article>
}
