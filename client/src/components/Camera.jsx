import {useEffect,useRef,useState} from 'react'
import {api} from '../api.js'
import {useLang} from '../context/LangContext.jsx'
const display=date=>new Date(Date.parse(date)+19800000).toISOString().slice(0,16).replace('T',' · ')

export function PhotoInfo({info}){
  const {t}=useLang()
  if(!info)return <p className="meta">{t('unchecked')}</p>
  return <div className="photo-info">
    <small>{t('received')} · {display(info.received)} LK</small>
    {info.code&&<p>{t('compareCode')} <strong>{info.code}</strong></p>}
    {info.reused&&<p className="error">{t('reused')}</p>}
    {info.condition&&<p>Gemini · {t(info.condition)}</p>}
    {info.card&&<p>{t(info.card)}</p>}
    <p><strong>Sightengine{Number.isFinite(info.aiScore)&&<> · {t('aiScoreLabel')} {Number((info.aiScore*100).toFixed(2))}%</>}</strong>
      <br/>{t(info.signal||'unchecked')}</p>
    <p className="meta">{t('photoLimits')}</p>
  </div>
}

function Preview({file,remove}){
  const {t}=useLang()
  const [src,set]=useState('')
  const [warning,warn]=useState('')
  useEffect(()=>{
    const url=URL.createObjectURL(file);set(url)
    return ()=>URL.revokeObjectURL(url)
  },[file])
  function check(e){
    const im=e.target
    if(Math.min(im.naturalWidth,im.naturalHeight)<360)return warn('smallPhoto')
    const c=document.createElement('canvas')
    c.width=c.height=100
    const ctx=c.getContext('2d')
    ctx.drawImage(im,0,0,100,100)
    const a=ctx.getImageData(0,0,100,100).data
    let light=0,edges=0
    for(let i=0;i<a.length;i+=4){
      light+=a[i+1]
      if(i%400)edges+=Math.abs(a[i+1]-a[i-3])
    }
    warn(light<380000||light>2300000?'exposure':edges<24000?'lowDetail':'')
  }
  return <div>{src&&<img src={src} onLoad={check} onError={()=>warn('images')} alt={file.name}/>}
    {warning&&<p className="error">{t(warning)}</p>}
    <button type="button" className="secondary" onClick={remove}>{t('remove')}</button></div>
}

export default function Camera(){
  const {t}=useLang()
  const [files,setFiles]=useState([])
  const [options,setOptions]=useState({})
  const [ticket,setTicket]=useState(null)
  const [captured,setCaptured]=useState(false)
  const [loading,setLoading]=useState(false)
  const [err,setErr]=useState('')
  const video=useRef(),stream=useRef(),gallery=useRef(),alive=useRef(true)
  function stop(){
    stream.current?.getTracks().forEach(track=>track.stop())
    stream.current=null
    if(video.current)video.current.srcObject=null
  }
  useEffect(()=>{
    alive.current=true
    api('/listings/photo-options').then(setOptions).catch(()=>{})
    return ()=>{alive.current=false;stop()}
  },[])
  async function open(){
    setLoading(true);setErr('')
    try{
      const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1600}},audio:false})
      if(!alive.current){media.getTracks().forEach(x=>x.stop());return}
      stream.current=media
      video.current.srcObject=media
      const value=await api('/listings/camera',{method:'POST',body:{}})
      if(alive.current)setTicket(value)
    }catch{stop();setErr('cameraError')}
    finally{setLoading(false)}
  }
  function sync(next){
    const transfer=new DataTransfer()
    for(const f of next)transfer.items.add(f)
    gallery.current.files=transfer.files
    setFiles(next);setErr('')
  }
  function capture(){
    const v=video.current
    if(!v.videoWidth||loading)return
    const c=document.createElement('canvas')
    const scale=Math.min(1,1600/Math.max(v.videoWidth,v.videoHeight))
    c.width=v.videoWidth*scale;c.height=v.videoHeight*scale
    c.getContext('2d').drawImage(v,0,0,c.width,c.height)
    setLoading(true)
    c.toBlob(blob=>{
      if(!alive.current)return
      setLoading(false)
      if(!blob){setErr('cameraError');return}
      sync([new File([blob],'camera.jpg',{type:'image/jpeg'}),...files])
      setCaptured(true);stop()
    },'image/jpeg',0.9)
  }
  function galleryChanged(e){
    const chosen=[...e.target.files]
    const next=captured?[files[0],...chosen]:chosen
    if(next.length>4||next.some(f=>f.size>5000000||!['image/jpeg','image/png','image/webp'].includes(f.type))){
      sync(files);setErr('images');return
    }
    sync(next)
  }
  function remove(i){
    if(captured&&i===0){setCaptured(false);setTicket(null)}
    sync(files.filter((_,j)=>i!==j))
  }
  return <section className="camera-box">
    <label>{t('images')}<input ref={gallery} type="file" multiple name="gallery" disabled={loading||!!stream.current}
      accept="image/png,image/jpeg,image/webp" onChange={galleryChanged}/></label>
    {!captured&&!ticket&&files.length<4&&<button type="button" disabled={loading} className="secondary" onClick={open}>📷 {t('openCam')}</button>}
    <video ref={video} autoPlay muted playsInline hidden={!ticket||captured}/>
    {ticket&&!captured&&<div>
      <p>{t('writeCode')} <b>{ticket.code}</b></p>
      <button type="button" disabled={loading} onClick={capture}>{t('snap')}</button>{' '}
      <button type="button" disabled={loading} className="secondary" onClick={()=>{stop();setTicket(null)}}>{t('cancel')}</button>
    </div>}
    {captured&&<><input type="hidden" name="cameraTicket" value={ticket.ticket}/>
      <p>{t('submitBy')} {display(ticket.expires)} LK · {ticket.code}</p></>}
    <div className="photo-grid">{files.map((f,i)=><Preview file={f} key={i+'-'+f.lastModified+f.name} remove={()=>remove(i)}/>)}</div>
    {options.vision&&files.length>0&&<label className="inline-check"><input type="checkbox" name="inspectCover"/>{t('consentVision')}</label>}
    {options.ai&&files.length>0&&<label className="inline-check"><input type="checkbox" name="scanPhotos"/>{t('consentAI')}</label>}
    {err&&<p role="alert" className="error">{t(err)}</p>}
  </section>
}
