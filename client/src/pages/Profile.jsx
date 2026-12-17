import {useState,useEffect} from 'react'
import {api} from '../api.js'
import {useAuth} from '../context/AuthContext.jsx'
import {useLang} from '../context/LangContext.jsx'

export default function Profile(){
  const {user,login}=useAuth()
  const {t}=useLang()
  const [profile,set]=useState(null)
  const [status,note]=useState('')
  const [busy,lock]=useState(false)
  useEffect(()=>{api('/community/profile').then(set).catch(e=>note(e.message))},[])
  async function submit(e){
    e.preventDefault()
    const form=e.currentTarget
    const body=new FormData(form)
    if(!body.get('avatar')?.size)body.delete('avatar')
    lock(true)
    try{
      const next=await api('/community/profile',{method:'PATCH',form:body})
      set(next);note('saved')
      for(const k of ['name','phone','location','bio'])if(form.elements[k])form.elements[k].value=next[k]||''
      form.elements.avatar.value=''
      if(form.elements.clearAvatar)form.elements.clearAvatar.checked=false
      login({user:{...user,name:next.name,location:next.location},token:localStorage.getItem('token')})
    }catch(err){note(err.message)}
    finally{lock(false)}
  }
  if(!profile)return <p>{status?t(status):'…'}</p>
  return <form className="panel wide profile-form" onSubmit={submit} onInput={()=>note('')}>
    <div className="identity"><Avatar person={profile}/><div><small>{t(user.role==='producer'?'sellerRole':'buyerRole')}</small><h2>{t('profile')}</h2></div></div>
    <p>{profile.email}</p>
    <label>{t('avatar')}<input type="file" name="avatar" accept="image/jpeg,image/png,image/webp"/></label>
    {profile.avatar&&<label className="inline-check"><input name="clearAvatar" value="true" type="checkbox"/>{t('remove')}</label>}
    {['name','location','phone'].map(k=><label key={k}>{t(k==='location'?'town':k)}<input name={k} maxLength={120} required type={k==='phone'?'tel':'text'} defaultValue={profile[k]}/></label>)}
    <p className="meta">{t('privatePhone')}</p>
    {user.role==='producer'&&<><label>{t('bio')}<textarea name="bio" maxLength={300} defaultValue={profile.bio}/></label><p className="meta">{t('publicInfo')}</p></>}
    <button disabled={busy}>{t('save')}</button> <span role="status">{t(status)}</span>
  </form>
}
export function Avatar({person}){
  return person?.avatar?<img className="avatar" src={person.avatar} alt=""/>:<span className="avatar" aria-hidden="true">{person?.name?.[0]||'•'}</span>
}
