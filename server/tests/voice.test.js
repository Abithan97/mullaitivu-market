import test from 'node:test'
import assert from 'node:assert/strict'
import {wav,recognise} from '../src/services/voice.js'
test('PCM input is bounded and converted to mono 16kHz WAV',()=>{
  for (const len of [9998,10001,640002]) assert.throws(()=>wav(Buffer.alloc(len)))
  const data=wav(Buffer.alloc(640000))
  assert.equal(data.length,640044)
  assert.equal(data.toString('ascii',0,4),'RIFF')
  assert.equal(data.readUInt16LE(22),1)
  assert.equal(data.readUInt32LE(24),16000)
  assert.equal(data.readUInt32LE(40),640000)
})
test('Tamil transcription request with simulated Sarvam response',async()=>{
  const result=await recognise(wav(Buffer.alloc(16000)),'example',async(url,{headers,body})=>{
    assert.equal(url,'https://api.sarvam.ai/speech-to-text')
    assert.deepEqual(headers,{'api-subscription-key':'example'})
    assert.equal(body.get('file').type,'audio/wav')
    assert.equal(body.get('model'),'saaras:v4')
    assert.equal(body.get('language_code'),'ta-IN')
    assert.equal(body.get('mode'),'transcribe')
    const words=JSON.parse(body.get('keyterms'))
    assert.ok(words.includes('இறால்') && words.length<=50 && words.every(w=>w.length<=64))
    return Response.json({transcript:' இறால் '})
  })
  assert.equal(result,'இறால்')
  assert.equal(await recognise(Buffer.alloc(0),'example',async()=>Response.json({transcript:'abc'})),'')
  await assert.rejects(recognise(Buffer.alloc(0),'example',async()=>new Response('err',{status:402})),{providerStatus:402})
})
test('Sarvam empty and unexpected responses cannot populate fields',async()=>{
  const mock=transcript=>async()=>Response.json({transcript})
  assert.equal(await recognise(Buffer.alloc(0),'example',mock('')),'')
  await assert.rejects(recognise(Buffer.alloc(0),'example',mock(undefined)),/Unexpected/)
  assert.equal((await recognise(Buffer.alloc(0),'example',mock('அ'.repeat(620)))).length,600)
})
test('Sarvam transcript maps to the existing Tamil listing fields',async()=>{
  const {parseVoice}=await import('../../client/src/voice.js')
  const transcript='என்னட்ட 50 கிலோ இறால் இருக்கு. ஒரு கிலோ 1,500 ரூபா.'
  const result=await recognise(wav(Buffer.alloc(32000)),'example',async()=>Response.json({transcript,language_code:'ta-IN'}))
  assert.deepEqual(parseVoice(result),{descTamil:transcript,title:'இறால்',type:'seafood',category:'prawn',quantity:'50',unit:'kg',price:'1500'})
})
