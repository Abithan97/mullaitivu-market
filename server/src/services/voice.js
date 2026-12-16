import {readDictionary,speechHints} from './dictionary.js'
// The browser posts mono 16-bit little-endian PCM at 16 kHz, never a user file or URL.
export function wav(pcm) {
  if(!Buffer.isBuffer(pcm) || pcm.length<10000 || pcm.length>640000 || pcm.length%2)
    throw Object.assign(new Error('Invalid audio length'),{status:400})
  const h=Buffer.alloc(44)
  h.write('RIFF'); h.writeUInt32LE(36+pcm.length,4); h.write('WAVEfmt ',8)
  h.writeUInt32LE(16,16); h.writeUInt16LE(1,20); h.writeUInt16LE(1,22)
  h.writeUInt32LE(16000,24); h.writeUInt32LE(32000,28); h.writeUInt16LE(2,32)
  h.writeUInt16LE(16,34); h.write('data',36); h.writeUInt32LE(pcm.length,40)
  return Buffer.concat([h,pcm])
}

export async function recognise(audio,apiKey,send=fetch){
  const form=new FormData()
  form.append('file',new Blob([audio],{type:'audio/wav'}),'listing.wav')
  form.append('model','saaras:v4')
  form.append('mode','transcribe')
  form.append('language_code','ta-IN')
  const keyterms=speechHints(await readDictionary())
  if(keyterms.length)form.append('keyterms',JSON.stringify(keyterms))
  const response=await send('https://api.sarvam.ai/speech-to-text',{
    method:'POST',headers:{'api-subscription-key':apiKey},body:form,
    redirect:'error',signal:AbortSignal.timeout(55000)
  })
  if(!response.ok)throw Object.assign(new Error('Transcription unavailable'),{providerStatus:response.status})
  const {transcript}=await response.json()
  if(typeof transcript!=='string')throw new Error('Unexpected transcription response')
  const text=transcript.trim().normalize().slice(0,600)
  return /[\u0b80-\u0bff]/.test(text)?text:''
}
