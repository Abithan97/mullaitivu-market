import mongoose from 'mongoose';
export const INQUIRY_STATUSES = ['pending', 'accepted', 'declined', 'cancelled'];
const inquirySchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  producer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, default: 'Interested - send me details', maxlength: 500 },
  quantityWanted: { type: Number, min: 0 },
  status: { type: String, enum: INQUIRY_STATUSES, default: 'pending', index: true },
  quotedPrice: Number,
  producerNote: { type: String, maxlength: 500 },
}, { timestamps: true });
export default mongoose.model('Inquiry', inquirySchema);
