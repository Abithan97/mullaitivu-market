import {test} from 'node:test'
import assert from 'node:assert/strict'
import defaults from '../../cms/tamil-dictionary.json' with {type:'json'}
import {speechHints} from '../src/services/dictionary.js'
test('Sarvam gets selected Tamil names and distinct, bounded hints',()=>{
  const hints=speechHints(defaults)
  assert.ok(hints.includes('சூரை மீன்') && hints.includes('முல்லைத்தீவு'))
  assert.ok(hints.length<=50)
  const products=[{name:'மீன்',boost:true},{name:'தேங்காய்',boost:false}]
  assert.deepEqual(speechHints({products,extraTerms:'மீன்,  கிலோ\nகிலோ'}),['மீன்','கிலோ'])
  assert.equal(speechHints({products,extraTerms:Array.from({length:80},(_,i)=>String(i)).join(',')}).length,50)
})
