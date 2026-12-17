import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  avatar:String, bio:String,
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  sessionVersion: {type:Number,default:0},
  passwordHash: { type: String, required: true },
  location: { type: String, required: true },
  role: { type: String, enum: ['producer', 'buyer'], required: true },
}, { timestamps: true });
export default mongoose.model('User', userSchema);
