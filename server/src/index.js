import 'dotenv/config';
import {productDictionary} from './services/dictionary.js'
import {requireAuth,requireRole} from './middleware/auth.js'
import voice from './routes/voice.js'
import {getPhoto} from './middleware/upload.js'
import contact from './routes/contact.js';

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateEnv, corsOrigins } from './config/env.js';
import { connectDB } from './config/db.js';
import { rateLimit } from './middleware/rateLimit.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import authRoutes from './routes/auth.js';
import listingRoutes from './routes/listings.js';
import community from './routes/community.js'
import {flushMail} from './services/orderMail.js'
import {sharePage} from './services/sharePage.js'
import orders from './routes/orders.js';
import inquiryRoutes from './routes/inquiries.js';
import toolRoutes from './routes/tools.js';

validateEnv();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set('trust proxy', 1); // correct client IP behind Railway/Render proxies
app.use(securityHeaders);
app.use(cors({ origin: corsOrigins() }));
app.use(express.json({ limit: '100kb' }));
app.get('/uploads/:name',getPhoto)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', rateLimit({ max: 300 }));                                   // general API limit
app.use('/api/auth', rateLimit({ max: 20, message: 'Too many login attempts, try again later' })); // brute-force guard
app.use('/api/translate', rateLimit({ windowMs: 60 * 60 * 1000, max: 60 })); // limits translation requests
app.get('/api/tamil-products',requireAuth,requireRole('producer'),productDictionary);
app.use('/api/voice', voice);
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/orders',orders);
app.use('/api', toolRoutes);
app.use('/api/contact',contact);
app.use('/api/community',community);
if(process.env.NODE_ENV==='production'){
  const web=path.resolve(__dirname,'../../client/dist');
  app.use(express.static(web,{index:false}));
  app.get(/^\/(?!api\/|uploads\/).*/,sharePage(path.join(web,'index.html')));
}

app.use((err, _req, res, _next) => {
  console.error(err.name,err.code||err.status||'request failed');
  const status = err.status || (err.name === 'MulterError' ? 400 : 500);
  res.status(status).json({ message: status === 500 ? 'Server error' : err.message });
});

await connectDB();
setInterval(flushMail,60000).unref()
void flushMail()
app.listen(process.env.PORT || 5001, () => console.log('API running on :' + (process.env.PORT || 5001)));
