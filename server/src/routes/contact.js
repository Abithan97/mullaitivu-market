import {Router} from 'express';
import mongoose from 'mongoose';
import {rateLimit} from '../middleware/rateLimit.js';
const router = Router();
router.post('/',rateLimit({max:8}),async(req,res,next)=>{
  try {
    const {email,subject,message}=req.body;
    if (![email,subject,message].every(x=>typeof x==='string' && x.trim()) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254 || subject.length>120 || message.length>2500)
      return res.status(400).json({message:'Check your email, subject and message.'});
    const now=new Date();
    await mongoose.connection.collection('messages').insertOne({
      email:email.trim(), subject:subject.trim(), message:message.trim(), resolved:false,createdAt:now,updatedAt:now
    });
    res.status(201).json({ok:true});
  } catch(err){next(err)}
});
export default router;
