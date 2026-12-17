import mongoose from 'mongoose';
const listingSchema = new mongoose.Schema({
  producer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  hiddenFromMarket: Boolean, featured: {type:Boolean,default:false},
  title: { type: String, required: true },
  descTamil: { type: String, default: '' },
  descEng: { type: String, default: '' },
  descSinhala: { type: String, default: '' },
  type: { type: String, enum: ['seafood', 'agri'], required: true },
  category: { type: String, required: true },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, default: 'kg' },
  price: { type: Number, min: 0 },
  qualityTag: { type: String, enum: ['good', 'medium', 'needs ice'], default: 'good' },
  stockRevision:{type:Number,default:0}, openOrders:{type:Number,default:0},
  imageUrl: String, photos:[String], storage:String, harvestedAt:Date, expiresAt:{type:Date,index:true},
  location: String,
  status: { type: String, enum: ['active', 'sold'], default: 'active' },
}, { timestamps: true });
export default mongoose.model('Listing', listingSchema);
