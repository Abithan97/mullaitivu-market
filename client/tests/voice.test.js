import test from 'node:test'
import assert from 'node:assert/strict'
import {parseVoice} from '../src/voice.js'
test('Tamil listing with thousands separators and two unit references',()=>{
 const descTamil='இன்று காலை பிடித்த 50 கிலோ இறால் என்னிடம் இருக்கிறது. ஒரு கிலோ 1,500 ரூபாய்.'
 assert.deepEqual(parseVoice(descTamil),{descTamil,title:'இறால்',type:'seafood',category:'prawn',quantity:'50',unit:'kg',price:'1500'})
})
test('spoken Tamil amounts',()=>{
 const draft=parseVoice('இறால் ஐம்பது கிலோ. ஒரு கிலோ ஆயிரத்து ஐநூறு ரூபாய்.')
 assert.equal(draft.quantity,'50')
 assert.equal(draft.price,'1500')
})
test('Tamil numerals and bundles',()=>{
 const draft=parseVoice('பயறு ௧௨ கட்டுகள் விலை ௨௦௦ ரூபாய்')
 assert.equal(draft.quantity,'12')
 assert.equal(draft.unit,'bundles')
 assert.equal(draft.price,'200')
 assert.equal(draft.type,'agri')
})
test('decimal stock',()=>assert.equal(parseVoice('நண்டு 2.5 kg').quantity,'2.5'))
test('no invented numbers',()=>assert.deepEqual(parseVoice('புதிய பொருள்'),{descTamil:'புதிய பொருள்'}))
test('total value is not unit price',()=>assert.equal(parseVoice('மீன் 10 கிலோ மொத்தம் 5000 ரூபாய்').price,undefined))
test('mixed products and multiple prices need manual entry',()=>{
 const draft=parseVoice('மீன் 300 ரூபாய், மாம்பழம் 150 ரூபாய்')
 assert.equal(draft.price,undefined)
 assert.equal(draft.category,undefined)
})
test('no input',()=>assert.deepEqual(parseVoice(' '),{}))
test('mixed Tamil and Arabic digits from a Whisper microphone fixture',()=>{
 const draft=parseVoice('இன்று காலை பிடித்த 50 கிலோ இரால் என்னிடம் இருக்கிறது 1 கிலோ ஆயிரத்து 500 ரூபாய்')
 assert.equal(draft.price,'1500')
 assert.equal(draft.quantity,'50')
 assert.equal(draft.title,'இறால்')
})
