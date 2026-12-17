import mongoose from 'mongoose'
const id=mongoose.Schema.Types.ObjectId
const review=new mongoose.Schema({
  order:{type:id,required:true}, listing:{type:id,required:true,index:true},
  buyer:{type:id,required:true}, seller:{type:id,required:true,index:true},
  stars:{type:Number,required:true,min:1,max:5}, comment:String
},{timestamps:true})
review.index({buyer:1,listing:1},{unique:true})
export const Review=mongoose.model('ProductReview',review)

const demand=new mongoose.Schema({
  buyer:{type:id,index:true}, title:String, location:String, unit:String, quantity:Number,
  target:Number, deadline:{type:Date,index:true}, requiredBy:Date,
  status:{type:String,enum:['open','closed','ordered'],default:'open'},
  accepted:id,
  offers:[{seller:id,name:String,listing:id,title:String,price:Number,createdAt:Date}]
},{timestamps:true})
export const Demand=mongoose.model('BuyingRequest',demand)
