import {createContext,useContext,useEffect,useState} from 'react'
import {useLang} from './LangContext.jsx'

const CMS=(import.meta.env.VITE_CMS_URL || (['localhost','127.0.0.1'].includes(location.hostname)?'http://localhost:3000':'')).replace(/\/$/,'')
const Site=createContext(null)
export const useSite=()=>useContext(Site)
export function SiteProvider({children}){
  const {lang}=useLang()
  const [result,setResult]=useState({})
  useEffect(()=>{
    if(!CMS) return
    const controller=new AbortController()
    async function load(){
      try {
        const response=await fetch(CMS+'/api/globals/site?depth=1&fallback-locale=none&locale='+encodeURIComponent(lang),{signal:controller.signal,cache:'no-store'})
        if(response.ok) setResult({lang,data:await response.json()})
      }catch { /* Localised defaults are available offline. */ }
    }
    load()
    window.addEventListener('focus',load)
    return ()=>{controller.abort();window.removeEventListener('focus',load)}
  },[lang])
  const data=(result.lang===lang && result.data)||{}
  const photo=(field,name)=>data[field]?.filename ? CMS+'/api/media/file/'+encodeURIComponent(data[field].filename) : '/images/'+name+'.webp'
  return <Site.Provider value={{data,photo}}>{children}</Site.Provider>
}
