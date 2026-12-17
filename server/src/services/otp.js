import mongoose from 'mongoose'
import { createHmac, randomInt, randomUUID } from 'node:crypto'

const challenge = new mongoose.Schema({
  _id: String, nonce: String, purpose: String, email: String, digest: String,
  attempts: Number, sent: Date, expires: { type: Date, expires: 0 },
  payload: mongoose.Schema.Types.Mixed
}, { versionKey: false })
const Code = mongoose.model('EmailChallenge', challenge)
export const problem = (status, message) => Object.assign(new Error(message), { status })
const hash = value => createHmac('sha256', process.env.JWT_SECRET).update('email-code:'+value).digest('hex')
const key = (purpose, email) => hash(purpose+':'+email)

async function send(email, purpose, code) {
  const action = {register:'create your account', login:'sign in', reset:'reset your password'}[purpose]
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', signal: AbortSignal.timeout(10000),
    headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type':'application/json' },
    body: JSON.stringify({
      sender: {name:'Mullaitivu Market',email:process.env.OTP_FROM_EMAIL},
      to:[{email}], subject:'Mullaitivu Market · Verification code',
      textContent:'Use '+code+' to '+action+' on Mullaitivu Market. It expires in 10 minutes. Never share it. If you did not request it, ignore this email.'
    })
  })
  if (!response.ok) throw problem(503,'mailError')
}

export async function issue(purpose, email, payload) {
  if (!process.env.BREVO_API_KEY || !process.env.OTP_FROM_EMAIL) throw problem(503,'mailError')
  const _id = key(purpose,email)
  const nonce = randomUUID()
  const code = String(randomInt(100000,1000000))
  try {
    await Code.updateOne({_id, sent:{$lte:new Date(Date.now()-60000)}}, {$set:{
      nonce, email, purpose, payload, digest:hash(nonce+':'+code),
      attempts:0, sent:new Date(), expires:new Date(Date.now()+600000)
    }}, {upsert:true})
  } catch (e) {
    if(e.code===11000) throw problem(429,'cooldown')
    throw e
  }
  // Reset requests always return the same response, irrespective of account existence.
  if (!payload) return nonce
  const delivery = send(email,purpose,code).catch(async () => {
    await Code.deleteOne({_id,nonce})
    throw problem(503,'mailError')
  })
  if(purpose==='reset') {
    delivery.catch(()=>console.warn('Password reset email delivery failed'))
  } else await delivery
  return nonce
}

export async function consume(purpose,email,code,nonce) {
  const invalid=problem(400,'badCode')
  if(typeof nonce!=='string'||typeof code!=='string'||!/^\d{6}$/.test(code))throw invalid
  const _id=key(purpose,email)
  const attempt=await Code.findOneAndUpdate(
    {_id, nonce, attempts:{$lt:5},expires:{$gt:new Date()}}, {$inc:{attempts:1}},
    {returnDocument:'after',projection:{nonce:1}}
  )
  if(!attempt)throw invalid
  const item=await Code.findOneAndDelete({_id,nonce:attempt.nonce,
    digest:hash(attempt.nonce+':'+code),expires:{$gt:new Date()}})
  if(!item?.payload)throw invalid
  return item.payload
}
