import {useState,useEffect} from 'react'
import Camera from './Camera.jsx'
import {useLang} from '../context/LangContext.jsx'

// Always work in Sri Lankan time, irrespective of the phone's time zone.
export const localTime=value=>value?new Date(+new Date(value)+19800000).toISOString().slice(0,16):''
export const instant=value=>new Date(value.slice(0,16)+':00+05:30').toISOString()
export const display=value=>localTime(value).replace('T',' · ')
export function appendHarvest(form,source){
  for(const k of ['harvestedAt','expiresAt'])if(source.elements[k].value)form.append(k,instant(source.elements[k].value))
  form.append('storage',source.elements.storage.value)
  if(source.elements.clearPhotos?.checked)form.append('clearPhotos','true')
  if(source.elements.cameraTicket)form.append('cameraTicket',source.elements.cameraTicket.value)
  if(source.elements.inspectCover?.checked)form.append('inspectCover','true')
  if(source.elements.scanPhotos?.checked)form.append('scanPhotos','true')
  for(const file of source.elements.gallery.files)form.append('image',file)
}
export function Harvest({initial={}}){
  const {t}=useLang()
  return <fieldset className="harvest"><legend>{t('freshness')}</legend>
    <div className="row">
      <label>{t('harvested')}<input type="datetime-local" name="harvestedAt" required defaultValue={localTime(initial.harvestedAt)}/></label>
      <label>{t('cutoff')}<input type="datetime-local" name="expiresAt" required defaultValue={localTime(initial.expiresAt)}/></label>
    </div>
    <label>{t('storage')}<select name="storage" defaultValue={initial.storage||''} required>
      <option value="" disabled>—</option>
      {['ambient','iced','chilled','frozen'].map(k=><option key={k} value={k}>{t(k)}</option>)}
    </select></label>
    <p className="meta">{t('clockNote')}</p>
    <Camera/>
    {initial.imageUrl&&<><p className="meta">{t('replaceSet')}</p><label className="inline-check"><input type="checkbox" name="clearPhotos"/>{t('removeSet')}</label></>}
  </fieldset>
}
export function useNow(){
  const [now,set]=useState(Date.now())
  useEffect(()=>{const timer=setInterval(()=>set(Date.now()),15000);return ()=>clearInterval(timer)},[])
  return now
}
export function Fresh({item}){
  const {t}=useLang()
  const now=useNow()
  if(!item.expiresAt)return <p className="meta">{t('noCutoff')}</p>
  const remaining=Date.parse(item.expiresAt)-now
  return <p className={'cutoff '+(remaining<86400000?'soon':'')}>
    {remaining<=0?t('expired'):remaining<86400000?t('endsSoon'):t('cutoff')} · {display(item.expiresAt)} LK
  </p>
}
