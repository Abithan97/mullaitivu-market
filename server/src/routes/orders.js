import {Router} from 'express'
import {requireAuth,requireRole} from '../middleware/auth.js'
import {changeOrder,checkout,quote,delivery} from '../services/checkout.js'
import Order from '../models/Order.js'
import {flushMail} from '../services/orderMail.js'
const router=Router()
const run=fn=>async(req,res,next)=>{
  try{res.json(await fn(req));if(req.method!=='GET' && req.path!=='/quote')void flushMail()}catch(err){next(err)}
}
router.get('/pricing',run(()=>({delivery})))
router.use(requireAuth)
router.post('/quote',requireRole('buyer'),run(req=>quote(req.body.items,null,req.user,req.body.offerId)))
router.post('/checkout',requireRole('buyer'),run(req=>checkout(req.user,req.body)))
const own=user=>({[user.role==='producer'?'seller':'buyer']:user.id})
router.get('/count',run(async req=>({count:await Order.countDocuments({...own(req.user),status:'placed'})})))
router.get('/',run(async req=>{
  const page=Math.min(10000,Math.max(1,parseInt(req.query.page,10)||1))
  const filter=own(req.user)
  const [orders,total,placed,confirmed]=await Promise.all([
    Order.find(filter).sort({createdAt:-1,_id:-1}).skip((page-1)*10).limit(10).lean(),
    ...[filter,{...filter,status:'placed'},{...filter,status:'confirmed'}].map(q=>Order.countDocuments(q))
  ])
  return {orders,total,placed,confirmed,page,pages:Math.ceil(total/10)}
}))
router.patch('/:id',run(req=>changeOrder(req.user,req.params.id,req.body.status)))
export default router
