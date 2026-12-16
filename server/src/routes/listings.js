import { Router } from 'express';
import Listing from '../models/Listing.js';
import User from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { upload,storePhoto } from '../middleware/upload.js';

const router = Router();
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TYPES = ['seafood', 'agri'];
const QUALITY = ['good', 'medium', 'needs ice'];

// Pagination: ?page=1&limit=12  ->  { items, page, limit, total, pages }
router.get('/', async (req, res, next) => {
  try {
    const { type, location, q } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const filter = { status: 'active', hiddenFromMarket: { $ne: true } };
    if (TYPES.includes(type)) filter.type = type;
    if (location) filter.location = new RegExp(esc(location), 'i');
    if (q) filter.$or = ['title', 'category', 'descTamil', 'descEng', 'descSinhala'].map((k) => ({ [k]: new RegExp(esc(q), 'i') }));
    const [items, total] = await Promise.all([
      Listing.find(filter).populate('producer', 'name location').sort('-featured -createdAt').skip((page - 1) * limit).limit(limit),
      Listing.countDocuments(filter),
    ]);
    res.json({ items, page, limit, total, pages: Math.ceil(total / limit) });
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

router.post('/', requireAuth, requireRole('producer'), upload.single('image'), async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.title || !TYPES.includes(b.type) || !b.category || !(Number(b.quantity) >= 0))
      return res.status(400).json({ message: 'Title, type, category and quantity are required' });
    if (b.price && Number(b.price) <= 0) return res.status(400).json({ message: 'Price must be above 0' });
    const me = await User.findById(req.user.id);
    const listing = await Listing.create({
      producer: me._id, title: b.title, descTamil: b.descTamil, descEng: b.descEng, descSinhala: b.descSinhala,
      type: b.type, category: b.category.toLowerCase(), quantity: Number(b.quantity), unit: b.unit || 'kg',
      price: b.price ? Number(b.price) : undefined, qualityTag: QUALITY.includes(b.qualityTag) ? b.qualityTag : 'good',
      imageUrl: req.file ? await storePhoto(req.file) : undefined, location: me.location,
    });
    res.status(201).json(listing);
  } catch (e) { next(e); }
});

// Edit own listing (all fields optional; new photo replaces the old one).
router.patch('/:id', requireAuth, requireRole('producer'), upload.single('image'), async (req, res, next) => {
  try {
    const b = req.body;
    if(req.file && !await Listing.exists({_id:req.params.id,producer:req.user.id}))return res.sendStatus(404)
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
      else if (Number(b.price) > 0) update.price = Number(b.price);
      else return res.status(400).json({ message: 'Price must be above 0' });
    }
    if (b.qualityTag !== undefined) {
      if (!QUALITY.includes(b.qualityTag)) return res.status(400).json({ message: 'Invalid quality tag' });
      update.qualityTag = b.qualityTag;
    }
    if (b.status && ['active', 'sold'].includes(b.status)) update.status = b.status; // allows re-activating
    if (req.file) update.imageUrl = await storePhoto(req.file);
    const l = await Listing.findOneAndUpdate({ _id: req.params.id, producer: req.user.id }, update, { returnDocument: 'after', runValidators: true });
    l ? res.json(l) : res.status(404).json({ message: 'Listing not found' });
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
    const l = await Listing.findOneAndDelete({ _id: req.params.id, producer: req.user.id });
    l ? res.json({ ok: true }) : res.status(404).json({ message: 'Listing not found' });
  } catch (e) { next(e); }
});

export default router;
