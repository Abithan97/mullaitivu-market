import {Mail,queueNotice} from '../services/orderMail.js'
import {Router} from 'express'
import mongoose from 'mongoose'
import {catalogueViewer,requireAuth,requireRole} from '../middleware/auth.js'
import {upload,storePhoto} from '../middleware/upload.js'
import {Review,Demand} from '../models/Community.js'
import Order from '../models/Order.js'
import User from '../models/User.js'
import Listing from '../models/Listing.js'
import {route,visible,objectId,nonempty} from '../services/catalog.js'
import {validQuantity} from '../services/checkout.js'
import {problem} from '../services/otp.js'

const router=Router()
const buyer=requireRole('buyer'),seller=requireRole('producer')
const sellerFields='name location avatar bio'
export async function ratings(items){
  const stats=await Review.aggregate([
    {$match:{listing:{$in:items.map(i=>i._id)}}},
    {$group:{_id:'$listing',average:{$avg:'$stars'},count:{$sum:1}}}
  ])
  const map=new Map(stats.map(s=>[String(s._id),s]))
  return items.map(item=>({...item,rating:map.get(String(item._id))}))
}
router.get('/products/:id',catalogueViewer,route(async(req,res)=>{
  const _id=req.params.id
  if(!objectId(_id))throw problem(404,'unavailable')
  const query=Listing.findOne({_id,...visible()}).select('-openOrders -stockRevision')
  if(req.user)query.populate('producer',sellerFields)
  else query.select('-producer')
  const item=await query.lean()
  if(!item)throw problem(404,'unavailable')
  const [rated]=await ratings([item])
  const reviews=await Review.find({listing:_id}).select('comment stars createdAt').sort('-createdAt').limit(30)
  return {...rated,reviews}
}))
router.use(requireAuth)
router.get('/alerts',route(async req=>{
  const filter={recipient:req.user.id,notice:{$exists:true}}
  const [items,count]=await Promise.all([
    Mail.find(filter).select('title path seen createdAt notice').sort('-createdAt').limit(25).lean(),
    Mail.countDocuments({...filter,seen:{$ne:true}})
  ])
  return {items,count}
}))
router.patch('/alerts/read',route(async req=>{
  await Mail.updateMany({recipient:req.user.id,notice:{$exists:true},seen:{$ne:true}},{$set:{seen:true}})
  return {ok:true}
}))
router.get('/eligibility/:id',buyer,route(async req=>{
  const listing=req.params.id
  if(!objectId(listing))throw problem(400,'invalidReview')
  const review=await Review.findOne({listing,buyer:req.user.id}).select('stars comment').lean()
  if(review)return {review}
  const order=await Order.findOne({buyer:req.user.id,status:'completed',payment:'demo','items.listing':listing}).select('_id')
  return {order:order?.id||null}
}))
router.get('/feedback',route(async req=>{
  const filter=req.user.role==='producer'?{seller:req.user.id}:{buyer:req.user.id}
  const rows=await Review.find(filter).select('listing stars comment createdAt').sort('-createdAt').limit(req.user.role==='producer'?30:500).lean()
  return Review.populate(rows,{path:'listing',model:Listing,select:'title'})
}))
const fields='name email phone role location avatar bio'
router.get('/profile',route(req=>User.findById(req.user.id).select(fields)))
router.patch('/profile',upload.single('avatar'),route(async req=>{
  const {name,phone,location,bio='',clearAvatar}=req.body
  if(![name,phone,location].every(v=>nonempty(v,120))||typeof bio!=='string'||bio.length>300)
    throw problem(400,'required')
  const update={name:name.trim(),phone:phone.trim(),location:location.trim(),bio:bio.trim()}
  if(req.file)update.avatar=await storePhoto(req.file)
  else if(clearAvatar==='true')update.avatar=null
  return User.findByIdAndUpdate(req.user.id,update,{returnDocument:'after',runValidators:true}).select(fields)
}))
router.post('/reviews',buyer,route(async req=>{
  const {order,listing,stars,comment=''}=req.body
  if(!objectId(order)||!objectId(listing)||!Number.isInteger(stars)||stars<1||stars>5||typeof comment!=='string'||comment.length>600)throw problem(400,'invalidReview')
  const purchase=await Order.findOne({_id:order,buyer:req.user.id,status:'completed',payment:'demo','items.listing':listing})
  if(!purchase)throw problem(403,'purchaseRequired')
  try{
    await Review.create({buyer:req.user.id,seller:purchase.seller,order,listing,stars,comment:comment.trim()})
    return {ok:true}
  }catch(err){if(err.code===11000)throw problem(409,'reviewed');throw err}
}))
router.get('/reviews/mine',buyer,route(async req=>Review.distinct('listing',{buyer:req.user.id})))
router.get('/sales',seller,route(async req=>{
  const id=new mongoose.Types.ObjectId(req.user.id)
  const [stats,stock,reviews]=await Promise.all([
    Order.aggregate([{$match:{seller:id}},{$facet:{
      totals:[{$match:{status:'completed',payment:'demo'}},{$group:{_id:null,net:{$sum:'$net'},count:{$sum:1}}}],
      pending:[{$match:{status:{$in:['placed','confirmed']}}},{$group:{_id:null,net:{$sum:'$net'}}}],
      months:[{$match:{status:'completed',payment:'demo'}},{$group:{_id:{$dateToString:{format:'%Y-%m',date:'$createdAt',timezone:'Asia/Colombo'}},net:{$sum:'$net'}}},{$sort:{_id:-1}},{$limit:6}],
      products:[{$match:{status:'completed',payment:'demo'}},{$unwind:'$items'},{$group:{_id:{listing:'$items.listing',unit:'$items.unit'},name:{$last:'$items.title'},sold:{$sum:'$items.quantity'},net:{$sum:'$items.amount'}}},{$sort:{net:-1}},{$limit:5}],
      units:[{$match:{status:'completed',payment:'demo'}},{$unwind:'$items'},{$group:{_id:'$items.unit',sold:{$sum:'$items.quantity'}}}]
    }}]),
    Listing.countDocuments({producer:id,...visible()}),
    Review.aggregate([{$match:{seller:id}},{$group:{_id:null,average:{$avg:'$stars'},count:{$sum:1}}}])
  ])
  return {...stats[0],stock,rating:reviews[0]}
}))

const cents=v=>typeof v==='number'&&v>0&&v<=1000000&&Math.round(v*100)/100===v?Math.round(v*100):0
router.post('/requests',buyer,route(async req=>{
  const {title,unit,quantity,deadline,requiredBy,location,target}=req.body
  if(!nonempty(title,100)||!nonempty(location,100)||!['kg','pieces','bundles'].includes(unit)||
    !validQuantity(quantity,unit)||typeof deadline!=='string'||typeof requiredBy!=='string'||!(Date.parse(deadline)>Date.now())||
    !(Date.parse(requiredBy)>=Date.parse(deadline))||(target!=null&&!cents(target)))throw problem(400,'checkRequest')
  return Demand.create({buyer:req.user.id,title:title.trim(),unit,quantity,location:location.trim(),deadline,requiredBy,target:cents(target)})
}))
router.get('/requests',route(async req=>{
  const mine=req.user.role==='buyer'
  const filter=mine?{buyer:req.user.id}:{status:'open',deadline:{$gt:new Date()}}
  const page=Math.max(1,Math.min(10000,parseInt(req.query.page)||1))
  if(mine&&objectId(req.query.request))filter._id=req.query.request
  const rows=await Demand.find(filter).sort('-createdAt').skip((page-1)*20).limit(21).lean()
  return {more:rows.length>20,items:rows.slice(0,20).map(({buyer,offers,...r})=>({
    ...r, offers:mine?offers:offers.filter(o=>String(o.seller)===req.user.id)
  }))}
}))
router.patch('/requests/:id/close',buyer,route(async req=>{
  if(!objectId(req.params.id)||!await Demand.findOneAndUpdate({_id:req.params.id,buyer:req.user.id,status:'open'},{status:'closed'}))throw problem(409,'changed')
  return {ok:true}
}))
router.post('/requests/:id/offers',seller,route(async req=>{
  const {listing,price}=req.body
  if(!objectId(listing)||!objectId(req.params.id)||!cents(price))throw problem(400,'checkRequest')
  const product=await Listing.findOne({_id:listing,producer:req.user.id,...visible()})
  if(!product)throw problem(409,'unavailable')
  const offer={listing,price:cents(price),title:product.title,name:req.user.name,seller:req.user.id,createdAt:new Date()}
  const changed=await Demand.findOneAndUpdate({_id:req.params.id,status:'open',deadline:{$gt:new Date()},
    unit:product.unit,quantity:{$lte:product.quantity},'offers.seller':{$ne:req.user.id},'offers.99':{$exists:false}},
    {$push:{offers:offer}})
  if(!changed)throw problem(409,'offerError')
  await queueNotice('offerAlert',changed.buyer,changed.id+'-'+req.user.id+'-'+Math.floor(Date.now()/3600000),changed.title,'/requests?request='+changed.id)
  return {ok:true}
}))
router.delete('/requests/:id/offers',seller,route(async req=>{
  if(!objectId(req.params.id))throw problem(400,'checkRequest')
  await Demand.updateOne({_id:req.params.id,status:'open'},{$pull:{offers:{seller:req.user.id}}})
  return {ok:true}
}))
export default router
