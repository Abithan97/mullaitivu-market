import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {useLang} from '../context/LangContext.jsx'
import {useAuth} from '../context/AuthContext.jsx'
import {api} from '../api.js'

const errors = {
  'Wrong email or password':'wrong','Email already registered':'duplicate',
  'All fields are required':'required','Password needs 6+ characters':'short',
  'Too many login attempts, try again later':'wait'
}
export default function Account({register=false}){
  const {t}=useLang()
  const {login}=useAuth()
  const nav=useNavigate()
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const action=register?'register':'login'
  async function submit(e){
    e.preventDefault()
    if(busy)return
    const form=e.currentTarget
    const body=Object.fromEntries(new FormData(form))
    if(Object.values(body).some(v=>!v.trim()))return setError('required')
    if(!form.elements.email.validity.valid)return setError('invalidEmail')
    if(register && body.password.length<6)return setError('short')
    setBusy(true)
    try{
      login(await api('/auth/'+action,{method:'POST',body}))
      nav('/')
    }catch(err){setError(errors[err.message]||'failed')}
    finally{setBusy(false)}
  }
  return <div className={'panel account '+action}>
    <img src={register?'/images/vendor.webp':'/images/coast.webp'} alt=""/>
    <form onSubmit={submit} noValidate onInput={()=>setError('')}>
      <h2>{t(register?'create':'login')}</h2>
      {register && <>
        <label>{t('role')}<select name="role"><option value="producer">{t('sellerRole')}</option><option value="buyer">{t('buyerRole')}</option></select></label>
        <label>{t('name')}<input name="name" autoComplete="name" required/></label>
        <label>{t('phone')}<input type="tel" name="phone" autoComplete="tel" required/></label>
        <label>{t('town')}<input name="location" autoComplete="address-level2" required/></label>
      </>}
      <label>{t('email')}<input type="email" name="email" autoComplete="email" required/></label>
      <label>{t(register?'passNew':'pass')}<input type="password" name="password" autoComplete={register?'new-password':'current-password'} required/></label>
      {register && <p className="meta">{t('note')}</p>}
      {error && <p role="alert" className="error">{t(error)}</p>}
      <button disabled={busy}>{t(action)}{busy?'…':''}</button>
    </form>
  </div>
}
