import test from 'node:test'
import assert from 'node:assert/strict'
import {previewTags} from '../src/services/sharePage.js'
import {productDetails,visible} from '../src/services/catalog.js'
import {quote} from '../src/services/checkout.js'
import {Review,Demand} from '../src/models/Community.js'

test('freshness rejects impossible timestamps and unsupported storage',async()=>{
  const future=new Date(Date.now()+3600000).toISOString()
  const past=new Date(Date.now()-3600000).toISOString()
  for(const fields of [{expiresAt:past},{harvestedAt:future},{storage:'bad'},{expiresAt:'x'}]){
    await assert.rejects(productDetails(fields),{status:400})
  }
  const data=await productDetails({harvestedAt:past,expiresAt:future,storage:'iced'})
  assert.equal(data.expiresAt.toISOString(),future)
  assert.equal(data.harvestedAt.toISOString(),past)
})
test('active products need stock and a valid or legacy deadline',()=>{
  const filter=visible()
  assert.equal(filter.status,'active')
  assert.equal(filter.hiddenFromMarket.$ne,true)
  assert.equal(filter.quantity.$gt,0)
  assert.equal(filter.$or[0].expiresAt,null)
  assert.ok(filter.$or[1].expiresAt.$gt instanceof Date)
})
test('editing without images retains the set unless removal is requested',async()=>{
  assert.deepEqual(await productDetails({}),{})
  assert.deepEqual(await productDetails({clearPhotos:'true'}),{photos:[],imageUrl:null})
})
test('social previews escape user text and use the marketplace image origin',()=>{
  const tags=previewTags('https://market.example','/product/123',{title:'சூரை <img src="bad">',unit:'kg',quantity:4,price:800,imageUrl:'https://other.example/x.jpg'})
  assert.match(tags,/சூரை &lt;img/)
  assert.doesNotMatch(tags,/<img|other.example/)
  assert.match(tags,/og:image" content="https:\/\/market.example\/images\/market-preview.jpg/)
  assert.match(tags,/LKR 800\/kg/)
})
test('malformed quotations cannot be turned into ordinary cart orders',async()=>{
  const user={id:'a'.repeat(24)}
  for(const offer of ['bad-id',{$gt:0},true])await assert.rejects(quote([{id:'b'.repeat(24),quantity:1}],null,user,offer),{status:400})
})
test('a valid buyer offer overrides submitted items, quantity and public price',async t=>{
  const Listing=(await import('../src/models/Listing.js')).default
  const id='a'.repeat(24), buyer='c'.repeat(24), seller='b'.repeat(24), offerId='d'.repeat(24)
  t.mock.method(Demand,'findOne',filter=>{
    assert.equal(filter.buyer,buyer)
    assert.equal(filter.status,'open')
    assert.equal(filter['offers._id'],offerId)
    assert.ok(filter.deadline.$gt instanceof Date)
    return {session:()=>({quantity:10,unit:'kg',offers:{id:()=>({listing:id,seller,price:75000,title:'Tuna'})}})}
  })
  t.mock.method(Listing,'find',()=>({
    select(){return this},sort(){return this},session(){return this},populate(){return this},
    lean:()=>[{_id:id,producer:{_id:seller,name:'Seller'},quantity:300,unit:'kg',price:800,title:'Tuna'}]
  }))
  const q=await quote([{id,quantity:1}],null,{id:buyer},offerId)
  assert.equal(q.orders[0].net,750000)
  assert.equal(q.commission,75000)
  assert.equal(q.total,825000+q.delivery)
})
test('reviews are unique per buyer and product and use a 1–5 scale',async()=>{
  assert.ok(Review.schema.indexes().some(([k,o])=>k.buyer&&k.listing&&o.unique))
  const id='a'.repeat(24)
  const review=new Review({order:id,buyer:id,listing:id,seller:id,stars:6})
  await assert.rejects(review.validate(),err=>Boolean(err.errors.stars))
  review.stars=5
  await review.validate()
})
