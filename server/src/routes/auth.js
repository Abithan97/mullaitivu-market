import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { issue, consume, problem } from '../services/otp.js'

const router = Router()
const text = v => typeof v === 'string' && v.trim() && v.length<=160
function address(value) {
  if(typeof value!=='string'||value.length>254||!/^\S+@[^@\s]+\.[^@\s]+$/.test(value.trim()))throw problem(400,'invalidEmail')
  return value.toLowerCase().trim()
}
function validate(password) {
  if(typeof password!=='string'||password.trim().length<8||Buffer.byteLength(password)>72)throw problem(400,'passwordLength')
}
function route(path,fn) {
  router.post(path,async(req,res,next)=>{
    try {
      const body=req.body||{}
      const email=address(body.email)
      const result=await fn(body,email)
      res.set('Cache-Control','no-store').json(typeof result==='string'?{challenge:result}:result)
    }catch(err){next(err.code===11000 ? problem(409,'duplicate') : err)}
  })
}
route('/register',async({name,role,password,phone,location},email)=>{
  if(![name,phone,location].every(text)||!['producer','buyer'].includes(role))throw problem(400,'required')
  validate(password)
  if(await User.exists({email}))throw problem(409,'duplicate')
  return issue('register',email,{name:name.trim(),role,location:location.trim(),phone:phone.trim(),passwordHash:await bcrypt.hash(password,12)})
})
const identity = user => ({id:String(user._id),version:user.sessionVersion||0})
route('/login',async({password},email)=>{
  const user=await User.findOne({email})
  if(!user || typeof password!=='string'||!await bcrypt.compare(password,user.passwordHash))throw problem(401,'wrong')
  return issue('login',email,identity(user))
})
route('/reset',async(_,email)=>{
  const user=await User.findOne({email})
  return issue('reset',email,user?identity(user):null)
})
route('/verify',async({purpose,code,password,challenge},email)=>{
  if(!['login','register','reset'].includes(purpose))throw problem(400,'badCode')
  if(purpose==='reset')validate(password)
  const data=await consume(purpose,email,code,challenge)
  let user
  if(purpose==='register') {
    user=await User.create({...data,email})
  } else {
    user=await User.findOne({_id:data.id,email})
    if(!user||identity(user).version!==data.version)throw problem(400,'badCode')
    if(purpose==='reset'){
      const updated=await User.updateOne({_id:user.id,passwordHash:user.passwordHash},
        {$set:{passwordHash:await bcrypt.hash(password,12)},$inc:{sessionVersion:1}})
      if(!updated.modifiedCount)throw problem(400,'badCode')
      return {reset:true}
    }
  }
  const token=jwt.sign({...identity(user),role:user.role,name:user.name},process.env.JWT_SECRET,{expiresIn:'7d'})
  return {token,user:{id:user.id,name:user.name,role:user.role,location:user.location}}
})
export default router
