import mongoose from 'mongoose'
const id=mongoose.Schema.Types.ObjectId
const line = new mongoose.Schema({
  listing:id,title:String,unit:String,quantity:Number,price:Number,amount:Number
},{_id:false})
// All monetary amounts in orders and quotes are integer LKR cents.
const schema=new mongoose.Schema({
  checkout:String, buyer:{type:id,index:true}, buyerName:String,
  seller:{type:id,index:true},sellerName:String,items:[line],address:String,
  subtotal:Number,delivery:Number,commission:Number,net:Number,total:Number,
  status:{type:String,enum:['placed','confirmed','completed','declined','cancelled'],default:'placed'},
  payment:{type:String,enum:['demo','reversed'],default:'demo'}
},{timestamps:true})
schema.index({buyer:1,checkout:1,seller:1},{unique:true})
export default mongoose.model('Order',schema)
