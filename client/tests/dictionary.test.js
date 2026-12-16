import test from 'node:test'
import assert from 'node:assert/strict'
import defaults from '../../cms/tamil-dictionary.json' with {type:'json'}
import {parseVoice} from '../src/voice.js'
import {suggest} from '../src/category.js'

test('full tuna phrase wins over generic fish without changing the figures',()=>{
  const descTamil='சூரை மீன் 300 கிலோ, ஒரு கிலோ 800 ரூபாய்.'
  assert.deepEqual(parseVoice(descTamil),{descTamil,title:'சூரை மீன்',category:'tuna',type:'seafood',quantity:'300',unit:'kg',price:'800'})
  assert.deepEqual(suggest('சூரை மீன்'),{category:'tuna',type:'seafood'})
  assert.equal(parseVoice('சூரைமீன்').title,'சூரை மீன்')
  assert.equal(parseVoice('சுறா மீன்').title,'சுறா மீன்')
})
test('all default names and aliases resolve to one canonical product',()=>{
  const seen=new Set()
  for (const row of defaults.products){
    for(const alias of [row.name,...row.aliases.split(',').map(s=>s.trim()).filter(Boolean)]){
      assert.ok(!seen.has(alias.normalize()),alias)
      seen.add(alias.normalize())
      const draft=parseVoice(alias+' 20 கிலோ ஒரு கிலோ 500 ரூபாய்')
      assert.equal(draft.title,row.name.normalize(),alias)
      assert.equal(draft.category,row.category,alias)
      assert.equal(draft.type,row.type,alias)
    }
  }
})
test('separate products remain ambiguous, including two generic fish categories',()=>{
  for(const s of ['சூரை மீன் மற்றும் இறால்','மத்தி மீன், பாறை மீன்','சூரை மீன் and prawns']){
    assert.equal(parseVoice(s).title,undefined)
    assert.equal(suggest(s),null)
  }
})
test('Payload products can rename and add aliases without changing the transcript',()=>{
  const rows=[{name:'நாட்டுத் தக்காளி',category:'tomato',type:'agri',aliases:'நாட்டு தக்காளி, நாட்டுதக்காளி'}]
  const text='நாட்டு தக்காளி ௧௦ கிலோ'
  assert.equal(parseVoice(text,rows).title,'நாட்டுத் தக்காளி')
  assert.equal(parseVoice(text,rows).descTamil,text)
  assert.equal(parseVoice('சூரை மீன்',rows).title,undefined)
})
test('spoken price variant',()=>assert.equal(parseVoice('இறால் 50 கிலோ ஒரு கிலோ ஆயிரத்தி ஐநூறு ரூபா').price,'1500'))
