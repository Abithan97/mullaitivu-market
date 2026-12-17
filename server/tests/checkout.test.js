import test from 'node:test'
import assert from 'node:assert/strict'
import {charges,validQuantity,delivery,quote} from '../src/services/checkout.js'

test('buyer pays 10% of products and one delivery fee, seller gets the full product value',()=>{
  const order=charges(800000)
  assert.deepEqual(order,{subtotal:800000,commission:80000,delivery,total:880000+delivery,net:800000})
  assert.equal(charges(105).commission,11)
  assert.equal(charges(104).commission,10)
})
test('two sellers incur two deliveries and two independently rounded commissions',()=>{
  assert.equal(charges(800000).total+charges(100000).total,990000+2*delivery)
})
test('kilograms allow grams, items and bundles require whole quantities',()=>{
  for(const bad of [-1,0,Infinity,NaN,0.0005,'2'])assert.equal(validQuantity(bad,'kg'),false)
  assert.equal(validQuantity(0.125,'kg'),true)
  assert.equal(validQuantity(1.25,'pieces'),false)
  assert.equal(validQuantity(2,'bundles'),true)
})
test('empty carts, invalid IDs and duplicate listing rows are rejected',async()=>{
  const row={id:'a'.repeat(24),quantity:1}
  for(const value of [[],null,[{id:4}],[row,row]])await assert.rejects(quote(value),{status:400})
})
