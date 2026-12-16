import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Listing from '../models/Listing.js';

await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User.deleteMany({}), Listing.deleteMany({})]);
const hash = await bcrypt.hash('password123', 10);
const p = await User.create({ name: 'Kumaran (Fisher)', phone: '0771234567', email: 'producer@demo.lk', passwordHash: hash, location: 'Mullaitivu', role: 'producer' });
await User.create({ name: 'Ocean View Hotel', phone: '0112345678', email: 'buyer@demo.lk', passwordHash: hash, location: 'Colombo', role: 'buyer' });
await Listing.create({ producer: p._id, title: 'பிடிக்கப்பட்ட இறால்', descTamil: 'இன்று காலை பிடிக்கப்பட்ட புதிய இறால்', descEng: 'Fresh prawns caught this morning', type: 'seafood', category: 'prawn', quantity: 100, price: 1500, qualityTag: 'good', location: 'Mullaitivu' });
console.log('Seeded. Logins: producer@demo.lk / buyer@demo.lk (password123)');
process.exit(0);
