import AccountHelp from './AccountHelp.jsx'
import {useState} from 'react'
import {Link,useLocation,useNavigate} from 'react-router-dom'
import {useLang} from '../context/LangContext.jsx'
import {useAuth} from '../context/AuthContext.jsx'
import {api} from '../api.js'

export default function Account({register=false,reset=false}){
  const {t}=useLang()
  const {login,logout}=useAuth()
  const nav=useNavigate()
  const {state}=useLocation()
  const productId=/^[a-f0-9]{24}$/i.test(state?.productId||'') ? state.productId : null
  const buyerPath=productId ? '/product/'+productId : '/market'
  const [email,setEmail]=useState('')
  const [error,setError]=useState('')
  const [challenge,setChallenge]=useState('')
  const [done,setDone]=useState(false)
  const [busy,setBusy]=useState(false)
  const action=reset?'reset':register?'register':'login'
  async function submit(e){
    e.preventDefault()
    if(busy)return
    const fields=Object.fromEntries(new FormData(e.currentTarget))
    if(fields.confirm && fields.password!==fields.confirm)return setError('mismatch')
    delete fields.confirm
    setBusy(true);setError('')
    try{
      if(!email){
        const response=await api('/auth/'+action,{method:'POST',body:fields})
        setChallenge(response.challenge)
        setEmail(fields.email.trim())
      }else{
        const result=await api('/auth/verify',{method:'POST',body:{...fields,email,purpose:action,challenge}})
        if(reset){logout();setDone(true)}
        else{login(result);nav(result.user.role==='buyer'?buyerPath:'/dashboard',{replace:true})}
      }
    }catch(err){setError(err.message.startsWith('Too many')?'wait':err.message)}
    finally{setBusy(false)}
  }
  if(done)return <div className="panel"><h2>{t('resetDone')}</h2><Link state={state} to="/login">{t('login')}</Link></div>
  return <div className={'panel account '+action}>
    <img src={register?'/images/vendor.webp':'/images/coast.webp'} alt=""/>
    <form key={email||action} onSubmit={submit} onInput={()=>setError('')}>
      <h2>{t(email?'verifyEmail':reset?'resetTitle':register?'create':'login')}</h2>
      <AccountHelp/>
      {email ? <>
        <p>{t(reset?'resetHint':'codeHint')} <bdi>{email}</bdi></p>
        <label>{t('otp')}<input className="code-input" name="code" autoComplete="one-time-code" inputMode="numeric" required pattern="[0-9]{6}" maxLength={6}/></label>
        <p className="meta">{t('expires')}</p>
        {reset && <>
          <label>{t('newPassword')}<input name="password" type="password" autoComplete="new-password" minLength={8} required/></label>
          <label>{t('repeatPassword')}<input name="confirm" type="password" autoComplete="new-password" required/></label>
        </>}
      </> : <>
        {register && <>
          <label>{t('role')}<select name="role" required defaultValue={productId?'buyer':''}><option disabled value="">— {t('role')} —</option><option value="producer">{t('sellerRole')}</option><option value="buyer">{t('buyerRole')}</option></select></label>
          <label>{t('name')}<input name="name" autoComplete="name" required/></label>
          <label>{t('phone')}<input type="tel" name="phone" autoComplete="tel" required/></label>
          <label>{t('town')}<input name="location" autoComplete="address-level2" required/></label>
        </>}
        <label>{t('email')}<input type="email" name="email" autoComplete="email" required/></label>
        {!reset && <label>{t(register?'newPassword':'pass')}<input type="password" name="password" autoComplete={register?'new-password':'current-password'} minLength={register?8:1} required/></label>}
        {register && <p className="meta">{t('privatePhone')} <Link state={state} to="/terms">{t('terms')}</Link></p>}
      </>}
      {error && <p role="alert" className="error">{t(error)}</p>}
      <button disabled={busy}>{t(email?(reset?'resetTitle':'verifyEmail'):'sendCode')}{busy?'…':''}</button>
      {email && <p><button type="button" className="secondary" disabled={busy} onClick={()=>{setEmail('');setError('')}}>{t('startAgain')}</button></p>}
      {!reset && !register && <p><Link state={state} to="/forgot-password">{t('forgot')}</Link></p>}
      <Link state={state} to={register||reset?'/login':'/register'}>{t(register||reset?'login':'create')}</Link>
    </form>
  </div>
}
