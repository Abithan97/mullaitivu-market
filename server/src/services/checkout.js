import {createHash} from 'node:crypto'
import mongoose from 'mongoose'
import Listing from '../models/Listing.js'
import Order from '../models/Order.js'
import {enqueue} from './orderMail.js'
import {Demand} from '../models/Community.js'
import {visible,current,objectId} from './catalog.js'
import {problem} from './otp.js'

export const delivery = Math.round(Number(process.env.DELIVERY_LKR||5000)*100)
if (!Number.isSafeInteger(delivery)||delivery<0||delivery>100000000) throw Error('Invalid DELIVERY_LKR')
export function charges(subtotal) {
  // Round the buyer fee once per seller order, never on delivery.
  const commission=Math.floor((subtotal+5)/10)
  return {subtotal,commission,delivery,total:subtotal+commission+delivery,net:subtotal}
}
export const validQuantity=(value,unit)=> Number.isFinite(value)&&value>0&&value<=1000000&&
  (unit==='kg'?Math.round(value*1000)/1000===value:Number.isSafeInteger(value))

export async function quote(lines,session=null,user=null,offerId=null) {
  let bid, request
  if(offerId){
    if(!objectId(offerId)||!user)throw problem(400,'checkRequest')
    request=await Demand.findOne({'offers._id':offerId,buyer:user.id,status:'open',deadline:{$gt:new Date()}}).session(session)
    if(!request)throw problem(409,'offerError')
    bid=request.offers.id(offerId)
    lines=[{id:String(bid.listing),quantity:request.quantity}]
  }
  if(!Array.isArray(lines)||!lines.length||lines.length>40)throw problem(400,'checkCart')
  const requested=new Map()
  for(const row of lines){
    if(typeof row?.id!=='string'||!/^[0-9a-f]{24}$/.test(row.id)||requested.has(row.id))throw problem(400,'checkCart')
    requested.set(row.id,row.quantity)
  }
  const listings=await Listing.find({_id:{$in:[...requested.keys()]},...visible()})
    .select('producer title quantity unit price').sort({_id:1}).session(session)
    .populate('producer','name').lean()
  if(listings.length!==requested.size)throw problem(409,'unavailable')
  const groups=new Map()
  for(const item of listings){
    const quantity=requested.get(String(item._id))
    if(!validQuantity(quantity,item.unit))throw problem(400,'badQuantity')
    if(!item.producer||quantity>item.quantity)throw problem(409,'lowStock')
    if(bid && (item.unit!==request.unit||String(item.producer._id)!==String(bid.seller)||item.title!==bid.title))
      throw problem(409,'offerError')
    const price=bid?bid.price:Math.round(item.price*100)
    if(!Number.isSafeInteger(price)||price<=0||price>100000000)throw problem(409,'unavailable')
    const amount=Number((BigInt(price)*BigInt(Math.round(quantity*1000))+500n)/1000n)
    if(!amount||amount>100000000000)throw problem(400,'checkCart')
    const seller=String(item.producer._id)
    if(!groups.has(seller))groups.set(seller,{seller,sellerName:item.producer.name,items:[],subtotal:0})
    const group=groups.get(seller)
    group.items.push({listing:String(item._id),title:item.title,quantity,unit:item.unit,price,amount})
    group.subtotal+=amount
  }
  const orders=[...groups.values()].map(g=>({...g,...charges(g.subtotal)}))
  const totals={}
  for(const field of ['subtotal','commission','delivery','total'])totals[field]=orders.reduce((a,o)=>a+o[field],0)
  return {orders,...totals,revision:createHash('sha256').update(JSON.stringify([orders,offerId])).digest('hex')}
}

const Receipt=mongoose.model('CheckoutReceipt',new mongoose.Schema({_id:String,revision:String}))
export async function checkout(user,body) {
  const {items,revision,reference,address,terms,payment}=body
  if(typeof reference!=='string'||!/^[a-f0-9-]{36}$/.test(reference)||typeof revision!=='string'||
    typeof address!=='string'||address.trim().length<5||address.length>300||terms!==true)throw problem(400,'checkCart')
  if(payment!=='demo-approved')throw problem(402,'failedDemo')
  const key=user.id+':'+reference
  async function previous(){
    const receipt=await Receipt.findById(key)
    if(!receipt)return null
    if(receipt.revision!==revision)throw problem(409,'changed')
    return {reference,duplicate:true}
  }
  const existing=await previous()
  if(existing)return existing
  try {
    return await mongoose.connection.transaction(async session=>{
      // The receipt, all stock changes and all seller orders commit together.
      await Receipt.create([{_id:key,revision}],{session})
      const fresh=await quote(items,session,user,body.offerId)
      if(body.offerId){
        const result=await Demand.updateOne({buyer:user.id,'offers._id':body.offerId,status:'open',deadline:{$gt:new Date()}},
          {$set:{status:'ordered',accepted:body.offerId}},{session})
        if(result.modifiedCount!==1)throw problem(409,'offerError')
      }
      if(revision!==fresh.revision)throw problem(409,'changed')
      for(const order of fresh.orders){
        for(const line of order.items){
          const changed=await Listing.collection.updateOne({
            _id:new mongoose.Types.ObjectId(line.listing),quantity:{$gte:line.quantity},
            status:'active',hiddenFromMarket:{$ne:true},...current()
          },[{$set:{
            quantity:{$round:[{$subtract:['$quantity',line.quantity]},3]},
            openOrders:{$add:[{$ifNull:['$openOrders',0]},1]},
            stockRevision:{$add:[{$ifNull:['$stockRevision',0]},1]},updatedAt:'$$NOW'
          }}],{session})
          if(!changed.modifiedCount)throw problem(409,'lowStock')
        }
        const [saved]=await Order.create([{...order,buyer:user.id,buyerName:user.name,address:address.trim(),checkout:reference}],{session})
        await enqueue(saved,session)
      }
      return {reference}
    })
  }catch(err){
    if(err.code===11000){
      const prior=await previous()
      if(prior)return prior
    }
    throw err
  }
}

export async function changeOrder(user,id,status) {
  if(!/^[a-f0-9]{24}$/.test(id))throw problem(400,'checkCart')
  const seller=user.role==='producer'
  const possible=seller?{placed:['confirmed','declined'],confirmed:['completed','declined']}:{placed:['cancelled']}
  return mongoose.connection.transaction(async session=>{
    const order=await Order.findOne({_id:id,[seller?'seller':'buyer']:user.id}).session(session)
    if(!order)throw problem(404,'unavailable')
    if(!possible[order.status]?.includes(status))throw problem(409,'changed')
    const restore=status==='declined'||status==='cancelled'
    if(status!=='confirmed'){
      for(const line of order.items){
        const updated=await Listing.collection.updateOne({_id:line.listing,openOrders:{$gt:0}},
          [{$set:{openOrders:{$subtract:['$openOrders',1]},updatedAt:'$$NOW',
            ...(restore?{quantity:{$round:[{$add:['$quantity',line.quantity]},3]},
              stockRevision:{$add:['$stockRevision',1]}}:{})}}],{session})
        if(!updated.modifiedCount)throw problem(409,'changed')
      }
    }
    if(restore)order.payment='reversed'
    order.status=status
    await order.save({session})
    await enqueue(order,session)
    return {status}
  })
}
