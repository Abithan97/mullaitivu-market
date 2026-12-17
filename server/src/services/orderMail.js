import mongoose from 'mongoose'
import User from '../models/User.js'
import Order from '../models/Order.js'

// A committed order event creates two delivery jobs. No recipient addresses are copied into the queue.
export const Mail=mongoose.model('OrderMail',new mongoose.Schema({
  _id:String, order:mongoose.Schema.Types.ObjectId, recipient:mongoose.Schema.Types.ObjectId,
  notice:String, title:String, path:String, seen:{type:Boolean,default:false},
  status:String, state:String, next:Date, attempts:Number, lastStatus:Number
},{timestamps:true}).index({state:1,next:1}).index({recipient:1,notice:1,createdAt:-1}))
export async function enqueue(order,session){
  if(process.env.ORDER_EMAILS==='false')return
  for(const recipient of [order.buyer,order.seller]){
    await Mail.create([{_id:[order.id,order.status,recipient].join('-'),order:order._id,recipient,
      status:order.status,state:'pending',attempts:0,next:new Date()}],{session})
  }
}
const labels={placed:'placed',confirmed:'confirmed',declined:'declined',completed:'delivered',cancelled:'cancelled'}
const money=v=>'LKR '+(v/100).toFixed(2)
const subjects={
  matchAlert:'A listing may match your buying request',offerAlert:'A seller sent a quotation',
  questionAlert:'A buyer asked about a product',replyAlert:'A seller answered your price enquiry'
}
export async function queueNotice(notice,recipient,ref,title,path){
  try{
    const _id=[notice,recipient,ref].join('-')
    const state=process.env.ORDER_EMAILS==='false'||process.env.MARKET_EMAILS==='false'?'off':'pending'
    const label=String(title||'Product').replace(/[\r\n]/g,' ').slice(0,100)
    const result=await Mail.updateOne({_id},{$setOnInsert:{recipient,notice,title:label,path,state,attempts:0,next:new Date(),createdAt:new Date()}},{upsert:true,timestamps:false})
    if(result.upsertedCount&&state==='pending')void flushMail()
  }catch{console.warn('Marketplace alert unavailable')}
}
async function deliver(job){
  if(job.notice){
    const user=await User.findById(job.recipient).select('email')
    if(!user)return 404
    const subject=subjects[job.notice]
    const origin=new URL((process.env.CLIENT_URL||'http://localhost:5173').split(',')[0]).origin
    return send(user.email,subject,[subject,'Open Mullaitivu Market to check the latest details.',origin+job.path].join('\n'))
  }
  const [order,user]=await Promise.all([Order.findById(job.order),User.findById(job.recipient).select('email')])
  if(!order||!user)return 404
  if(!process.env.BREVO_API_KEY||!process.env.OTP_FROM_EMAIL)return 503
  const ref=order.id.slice(-8).toUpperCase()
  const buyer=String(order.buyer)===String(job.recipient)
  const origin=new URL((process.env.CLIENT_URL||'http://localhost:5173').split(',')[0]).origin
  const amount=buyer?'Order total including fees and delivery: '+money(order.total):'Goods subtotal: '+money(order.net)
  const body=['Mullaitivu Market · Demo order #'+ref,'Status: '+labels[job.status],
    ...order.items.map(i=>i.quantity+' '+i.unit+' × '+i.title.slice(0,100)),amount,
    'This is a simulation. No money moves. Check your account for the latest status.',origin+'/dashboard'].join('\n')
  return send(user.email,'Demo order #'+ref+' · '+labels[job.status],body)
}
async function send(email,subject,body){
  if(!process.env.BREVO_API_KEY||!process.env.OTP_FROM_EMAIL)return 503
  const response=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',signal:AbortSignal.timeout(10000),
    headers:{'api-key':process.env.BREVO_API_KEY,'content-type':'application/json'},
    body:JSON.stringify({sender:{name:'Mullaitivu Market',email:process.env.OTP_FROM_EMAIL},
      to:[{email}],subject,textContent:body})})
  return response.status
}
let busy=false
export async function flushMail(){
  if(busy||process.env.ORDER_EMAILS==='false')return
  busy=true
  try{
    for(let i=0;i<12;i++){
      const job=await Mail.findOneAndUpdate({state:'pending',...(process.env.MARKET_EMAILS==='false'?{notice:null}:{}),next:{$lte:new Date()}},
        {$set:{next:new Date(Date.now()+60000)},$inc:{attempts:1}},{sort:{createdAt:1},returnDocument:'after'})
      if(!job)break
      const status=await deliver(job).catch(()=>503)
      const state=status>=200&&status<300?'sent':job.attempts>=4?'failed':'pending'
      await Mail.updateOne({_id:job.id},{$set:{state,lastStatus:status,next:new Date(Date.now()+60000*job.attempts**2)}})
      if(state==='failed')console.warn('Order notification failed',status)
    }
  }catch{console.warn('Could not check order email queue')}
  finally{busy=false}
}
