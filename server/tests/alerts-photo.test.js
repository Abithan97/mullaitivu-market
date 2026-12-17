import test from 'node:test'
import assert from 'node:assert/strict'
import {matches} from '../src/services/alerts.js'
import {digest,scan,appearance,evidence} from '../src/services/photoCheck.js'
import {charges,delivery} from '../src/services/checkout.js'

const item={title:'சூரை மீன்',category:'seafood',quantity:15,unit:'kg'}
const request={title:'Fresh tuna for hotel',quantity:10,unit:'kg'}
const file={buffer:Buffer.from('ffd8ffabcd','hex'),mimetype:'image/jpeg'}
test('Tamil, English and Sinhala product words match across languages',()=>{
  assert.ok(matches(request,item))
  assert.ok(matches({...request,title:'තක්කාලි'},{...item,title:'தக்காளி'}))
  assert.ok(!matches({...request,title:'Crab'},item))
})
test('short stock and incompatible units are excluded',()=>{
  assert.ok(!matches(request,{...item,quantity:9}))
  assert.ok(!matches(request,{...item,unit:'pieces'}))
})
test('delivery default is LKR 5000 and the fee applies only to the goods',()=>{
  if(!process.env.DELIVERY_LKR)assert.equal(delivery,500000)
  assert.equal(charges(750000).total,825000+delivery)
})
test('identical files are rejected within one gallery',async()=>{
  assert.equal(digest(file),digest({...file,name:'renamed.jpg'}))
  await assert.rejects(evidence({},[file,file]),{message:'duplicateSet'})
})
test('wrong photo type rejected before contacting an external service',async t=>{
  const spy=t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected request')})
  await assert.rejects(evidence({scanPhotos:'true'},[{...file,mimetype:'image/png'}]),{status:400})
  assert.equal(spy.mock.callCount(),0)
})
function keys(t){
  for(const k of ['GEMINI_API_KEY','SIGHTENGINE_USER','SIGHTENGINE_SECRET']){
    const old=process.env[k]
    process.env[k]='test-only'
    t.after(()=>{if(old===undefined)delete process.env[k];else process.env[k]=old})
  }
}
test('outages are labelled as unavailable',async t=>{
  keys(t)
  t.mock.method(globalThis,'fetch',async()=>({ok:false,status:429}))
  assert.equal(await scan(file),'scanFailed')
  assert.equal((await appearance(file,'123456')).condition,'scanFailed')
})
test('visual check withholds expected code and accepts only known labels',async t=>{
  keys(t)
  let output={condition:'damage',card:'123456'}
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    assert.ok(!opts.body.includes('123456'))
    return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify(output)}]}}]})}
  })
  assert.deepEqual(await appearance(file,'123456'),{condition:'visibleDamage',card:'readCode'})
  output={condition:'safe',card:'000000'}
  assert.deepEqual(await appearance(file,'123456'),{condition:'unclearView',card:'unreadCode'})
})
test('detector scores are never returned as proof',async t=>{
  keys(t)
  let score=0.9
  t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>({status:'success',type:{ai_generated:score}})}))
  assert.equal(await scan(file),'checkAI')
  score=0.1
  assert.equal(await scan(file),'noStrongSignal')
  score=null
  assert.equal(await scan(file),'scanFailed')
})

test('Sightengine keeps zero, 22% and 85% distinct from missing results',async t=>{
  keys(t)
  const {scanDetails}=await import('../src/services/photoCheck.js')
  let value=0
  t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>({status:'success',type:{ai_generated:value}})}))
  for(value of [0,0.22,0.85,1]){
    assert.deepEqual(await scanDetails(file),{aiScore:value,signal:value>=0.85?'checkAI':'noStrongSignal'})
  }
})
test('only safe diagnostic codes reach logs and no failure gets a score',async t=>{
  keys(t)
  const {scanDetails}=await import('../src/services/photoCheck.js')
  const logs=[]
  t.mock.method(console,'warn',line=>logs.push(line))
  let reply=async()=>({ok:false,status:400,json:async()=>({error:{type:'usage_limit',code:32,message:'sensitive'}})})
  t.mock.method(globalThis,'fetch',()=>reply())
  assert.deepEqual(await scanDetails(file),{signal:'scanFailed'})
  assert.equal(logs[0],'[Sightengine] reason=usage_limit http=400 code=32')
  reply=async()=>{throw new DOMException('sensitive','TimeoutError')}
  assert.deepEqual(await scanDetails(file),{signal:'scanFailed'})
  assert.equal(logs[1],'[Sightengine] reason=timeout http=- code=-')
})
