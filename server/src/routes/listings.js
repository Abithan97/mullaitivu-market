import { Router } from 'express';
import Listing from '../models/Listing.js';
import User from '../models/User.js';
import { catalogueViewer, requireAuth, requireRole } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

import {challenge,enabled} from '../services/photoCheck.js'
import {rateLimit} from '../middleware/rateLimit.js'
import {route} from '../services/catalog.js'
import {notifyMatches} from '../services/alerts.js'
import {ratings} from './community.js'
import {visible,productDetails} from '../services/catalog.js'

const router = Router();
const photoLimit=rateLimit({max:25})
router.get('/photo-options',requireAuth,requireRole('producer'),route(()=>({ai:enabled(),vision:Boolean(process.env.GEMINI_API_KEY)})))
router.post('/camera',requireAuth,requireRole('producer'),photoLimit,route(req=>challenge(req.user.id)))
const limitScan=(req,res,next)=>(req.body?.scanPhotos==='true'||req.body?.inspectCover==='true')&&req.files?.length?photoLimit(req,res,next):next()
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TYPES = ['seafood', 'agri'];
const validStock=(n,unit)=>Number.isFinite(n)&&n>=0&&n<=1000000&&
  (unit==='kg'?Math.round(n*1000)/1000===n:Number.isInteger(n));
const validPrice=n=>n>0&&n<=1000000&&Math.round(n*100)/100===n;
const QUALITY = ['good', 'medium', 'needs ice'];

// Pagination: ?page=1&limit=12  ->  { items, page, limit, total, pages }
router.get('/', catalogueViewer, async (req, res, next) => {
  try {
    const { type, location, q } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const filter = { $and:[visible()] };
    if (TYPES.includes(type)) filter.type = type;
    if (location) filter.location = new RegExp(esc(location), 'i');
    if (q) filter.$or = ['title', 'category', 'descTamil', 'descEng', 'descSinhala'].map((k) => ({ [k]: new RegExp(esc(q), 'i') }));
    const query=Listing.find(filter).select('-stockRevision -openOrders')
    if(req.user)query.populate('producer','name location avatar')
    else query.select('-producer')
    const [items, total] = await Promise.all([
      query.lean().sort('-featured -createdAt').skip((page - 1) * limit).limit(limit),
      Listing.countDocuments(filter),
    ]);
    res.json({ items:await ratings(items), page, limit, total, pages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
});

router.get('/mine', requireAuth, requireRole('producer'), async (req, res, next) => {
  try { res.json(await Listing.find({ producer: req.user.id }).sort('-createdAt')); } catch (e) { next(e); }
});

router.get('/:id', requireAuth, requireRole('producer'), async (req, res, next) => {
  try {
    const l = await Listing.findOne({ _id: req.params.id, producer: req.user.id });
    l ? res.json(l) : res.status(404).json({ message: 'Listing not found' });
  } catch (e) { next(e); }
});

router.post('/', requireAuth, requireRole('producer'), upload.array('image',4), limitScan, async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.title || !TYPES.includes(b.type) || !b.category || !(Number(b.quantity) >= 0))
      return res.status(400).json({ message: 'Title, type, category and quantity are required' });
    if(!validStock(Number(b.quantity),b.unit||'kg'))return res.status(400).json({message:'Use whole units or up to three decimal places for kg.'});
    if (b.price && !validPrice(Number(b.price))) return res.status(400).json({ message: 'Use a positive price up to LKR 1,000,000 with at most two decimal places.' });
    const me = await User.findById(req.user.id);
    const listing = await Listing.create({
      producer: me._id, title: b.title, descTamil: b.descTamil, descEng: b.descEng, descSinhala: b.descSinhala,
      type: b.type, category: b.category.toLowerCase(), quantity: Number(b.quantity), unit: b.unit || 'kg',
      price: b.price ? Number(b.price) : undefined, qualityTag: QUALITY.includes(b.qualityTag) ? b.qualityTag : 'good',
      ...await productDetails(b,req.files,req.user.id), location: me.location,
    });
    res.status(201).json({...listing.toObject(),photoHashes:undefined});
    void notifyMatches(listing)
  } catch (e) { next(e); }
});

// Edit own listing (all fields optional; new photo replaces the old one).
router.patch('/:id', requireAuth, requireRole('producer'), upload.array('image',4), limitScan, async (req, res, next) => {
  try {
    const b = req.body;
    if(req.files?.length && !await Listing.exists({_id:req.params.id,producer:req.user.id}))return res.sendStatus(404)
    const update = {};
    for (const k of ['title', 'descTamil', 'descEng', 'descSinhala']) if (b[k] !== undefined) update[k] = b[k];
    if (b.type !== undefined) {
      if (!TYPES.includes(b.type)) return res.status(400).json({ message: 'Invalid type' });
      update.type = b.type;
    }
    if (b.category) update.category = b.category.toLowerCase();
    if (b.unit) update.unit = b.unit;
    if (b.quantity !== undefined && b.quantity !== '') {
      if (!(Number(b.quantity) >= 0)) return res.status(400).json({ message: 'Quantity must be 0 or more' });
      update.quantity = Number(b.quantity);
    }
    if (b.price !== undefined) {
      if (b.price === '') update.$unset = { price: 1 };
      else if (validPrice(Number(b.price))) update.price = Number(b.price);
      else return res.status(400).json({ message: 'Price must be above 0' });
    }
    if (b.qualityTag !== undefined) {
      if (!QUALITY.includes(b.qualityTag)) return res.status(400).json({ message: 'Invalid quality tag' });
      update.qualityTag = b.qualityTag;
    }
    if (b.status && ['active', 'sold'].includes(b.status)) update.status = b.status; // allows re-activating
    Object.assign(update,await productDetails(b,req.files,req.user.id,req.params.id));
    const where = { _id:req.params.id, producer:req.user.id };
    if (update.quantity!==undefined || update.unit!==undefined) {
      const current=await Listing.findOne(where);
      if (!current) return res.sendStatus(404);
      if(!validStock(update.quantity??current.quantity,update.unit??current.unit))
        return res.status(400).json({message:'Use whole units or up to three decimal places for kg.'});
      if (Number(b.stockRevision??0)!==current.stockRevision)
        return res.status(409).json({message:'Stock changed. Reload this listing before saving.'});
      where.stockRevision=current.stockRevision || {$in:[0,null]};
      update.$inc={stockRevision:1};
      if(update.unit && current.unit!==update.unit)where.openOrders={ $in:[0,null] };
    }
    const l = await Listing.findOneAndUpdate(where, update, { returnDocument: 'after', runValidators: true });
    if(l)void notifyMatches(l)
    l ? res.json(l) : res.status(409).json({ message:'Reload stock. Units cannot change during an open order.' });
  } catch (e) { next(e); }
});

router.patch('/:id/sold', requireAuth, requireRole('producer'), async (req, res, next) => {
  try {
    const l = await Listing.findOneAndUpdate({ _id: req.params.id, producer: req.user.id }, { status: 'sold' }, { returnDocument: 'after' });
    l ? res.json(l) : res.status(404).json({ message: 'Listing not found' });
  } catch (e) { next(e); }
});

router.delete('/:id', requireAuth, requireRole('producer'), async (req, res, next) => {
  try {
    const l = await Listing.findOneAndDelete({ _id: req.params.id, producer: req.user.id, openOrders:{$in:[0,null]} });
    l ? res.json({ ok: true }) : res.status(409).json({ message: 'Finish open orders before deleting this item.' });
  } catch (e) { next(e); }
});

export default router;
