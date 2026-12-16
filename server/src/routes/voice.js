import express from 'express'
import mongoose from 'mongoose'
import {requireAuth,requireRole} from '../middleware/auth.js'
import {rateLimit} from '../middleware/rateLimit.js'
import {wav,recognise} from '../services/voice.js'
const router=express.Router()
const limit=Number(process.env.VOICE_DAILY_LIMIT??30)
const apiKey=process.env.SARVAM_API_KEY?.trim()
const enabled=Boolean(apiKey && Number.isSafeInteger(limit) && limit>0)
router.use(requireAuth,requireRole('producer'))
router.get('/',(_req,res)=>res.json({enabled}))
router.post('/',rateLimit({max:10}),express.raw({type:'application/octet-stream',limit:640000}),async(req,res,next)=>{
  try{
    if(!enabled)return res.status(503).json({message:'Voice unavailable'})
    const audio=wav(req.body)
    // Atomic, shared per UTC day, including failed attempts.
    const usage=mongoose.connection.collection('voice_usage')
    const _id=new Date().toISOString().slice(0,10)
    await usage.updateOne({_id},{$setOnInsert:{count:0}},{upsert:true})
    const result=await usage.updateOne({_id,count:{$lt:limit}},{$inc:{count:1}})
    if(!result.modifiedCount)return res.status(429).json({message:'Daily limit reached'})
    try{
      const text=await recognise(audio,apiKey)
      res.set('Cache-Control','no-store').status(text?200:422).json({text})
    }catch(error){
      console.warn('Sarvam status',error.providerStatus||'connection failed')
      res.status(502).json({message:'Transcription unavailable'})
    }
  }catch(e){next(e)}
})
export default router
