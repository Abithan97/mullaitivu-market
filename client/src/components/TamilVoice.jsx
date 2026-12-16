import {useEffect,useRef,useState} from 'react'
import {useLang} from '../context/LangContext.jsx'
import {parseVoice} from '../voice.js'

const example='இறால் ஐம்பது கிலோ. ஒரு கிலோ ஆயிரத்து ஐநூறு ரூபாய்.'
function release(job){
  clearInterval(job.timer)
  job.stream?.getTracks().forEach(track=>track.stop())
  job.controller?.abort()
}
export default function TamilVoice({f,setF,busy,setBusy,products}){
  const {t}=useLang()
  const current=useRef(null)
  const [status,setStatus]=useState('')
  const [text,setText]=useState('')
  const [open,setOpen]=useState(false)
  const [count,setCount]=useState(0)
  const [error,setError]=useState('')
  const draft=parseVoice(text,products)
  const active=busy==='voice'
  useEffect(()=>()=>{const job=current.current;current.current=null;if(job)release(job)},[])
  function end(job,key='',next=''){
    if(job!==current.current)return
    current.current=null
    release(job)
    setError(key);setStatus(next);setBusy('');setCount(0)
    if(key)setOpen(true)
  }
  async function transcribe(job,blob){
    if(current.current!==job)return
    release(job)
    setStatus('decoding');setCount(0)
    try{
      const ctx=new OfflineAudioContext(1,16000,16000)
      const buffer=await ctx.decodeAudioData(await blob.arrayBuffer())
      const samples=buffer.getChannelData(0).slice(0,320000)
      if(job!==current.current)return
      if(samples.length<5000 || !samples.some(x=>Math.abs(x)>0.008))return end(job,'decodeError')
      const pcm=new DataView(new ArrayBuffer(samples.length*2))
      samples.forEach((x,i)=>pcm.setInt16(i*2,Math.max(-1,Math.min(1,x))*32767,true))
      job.controller=new AbortController()
      const response=await fetch('/api/voice',{
        method:'POST',headers:{...job.headers,'Content-Type':'application/octet-stream'},
        signal:job.controller.signal,body:pcm.buffer
      })
      if(!response.ok)return end(job,response.status===422?'decodeError':'modelError')
      const result=await response.json()
      if(current.current!==job)return
      setText(result.text);setOpen(true);end(job)
    }catch{end(job,job.controller?'modelError':'decodeError')}
  }
  async function start(){
    if(current.current || busy || (text.trim()&&!window.confirm(t('replaceText'))))return
    const job={headers:{Authorization:'Bearer '+localStorage.getItem('token')}}
    current.current=job
    setError('');setBusy('voice');setStatus('permission');setCount(0)
    try{
      const check=await fetch('/api/voice',{headers:job.headers,cache:'no-store',signal:AbortSignal.timeout(15000)})
      if(!check.ok || !(await check.json()).enabled)return end(job,'modelError')
    }catch{return end(job,'modelError')}
    if(current.current!==job)return
    if(!window.confirm(t('voiceInfo')))return end(job)
    try{
      if(!window.MediaRecorder||!window.OfflineAudioContext)throw Error()
      job.stream=await navigator.mediaDevices.getUserMedia({audio:true})
      if(current.current!==job){release(job);return}
      const recorder=new MediaRecorder(job.stream)
      const chunks=[]
      job.recorder=recorder
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
      recorder.onerror=()=>end(job,'micError')
      recorder.onstop=()=>transcribe(job,new Blob(chunks,{type:recorder.mimeType}))
      recorder.start()
      setStatus('recording')
      const started=Date.now()
      job.timer=setInterval(()=>{
        const secs=Math.floor((Date.now()-started)/1000)
        setCount(secs)
        if(secs>=20 && recorder.state==='recording')recorder.stop()
      },250)
    }catch{end(job,'micError')}
  }
  function apply(){
    if((f.descTamil||f.title||f.category||f.price||f.quantity||f.descEng||f.descSinhala) && !window.confirm(t('overwrite')))return
    setF(prev=>({...prev,...draft}))
    setText('');setOpen(false);setError('');setStatus('applied')
  }
  return <section className="voice">
    <h3>{t('voice')}</h3>
    <p lang="ta">“{example}”</p>
    <p className="meta">{t('voiceInfo')}</p>
    <div className="voiceActions">
      {!active && <button type="button" disabled={!!busy} onClick={start}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/></svg>{t('record')}</button>}
      {status==='recording' && <button type="button" className="stop" onClick={()=>current.current?.recorder.stop()}>{t('stop')} · {count}/20 s</button>}
      {active && <button type="button" className="secondary" onClick={()=>end(current.current)}>{t('cancel')}</button>}
      {!active&&!open && <button type="button" className="secondary" onClick={()=>{setOpen(true);setStatus('')}}>{t('manual')}</button>}
    </div>
    {status && status!=='recording' && <p role="status">{t(status)}</p>}
    {error && <p className="error" role="alert">{t(error)}</p>}
    {open && !active && <>
      <label>{t('transcript')}<textarea lang="ta" value={text} placeholder={example} rows={3} maxLength={600} onChange={e=>{setText(e.target.value);setError('')}}/></label>
      {text.trim() && <>
        <p>{t('preview')}</p>
        <dl>{['title','type','category','quantity','unit','price'].map(key=><div key={key}>
          <dt>{t(key)}</dt><dd>{draft[key]?(['type','unit'].includes(key)?t(draft[key]):draft[key]):'—'}</dd></div>)}</dl>
        <button type="button" disabled={!!busy} onClick={apply}>{t('apply')}</button>{' '}
      </>}
      <button type="button" className="secondary" onClick={()=>{setOpen(false);setText('');setError('')}}>{t('clear')}</button>
    </>}
  </section>
}
