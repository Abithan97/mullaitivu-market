import { Router } from 'express';
import Inquiry from '../models/Inquiry.js';
import Listing from '../models/Listing.js';
import User from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { notifyNewInquiry, notifyInquiryStatus } from '../services/notify.js';

import {visible} from '../services/catalog.js'
const router = Router();

router.post('/', requireAuth, requireRole('buyer'), async (req, res, next) => {
  try {
    const { listingId, message, quantityWanted } = req.body;
    const listing = await Listing.findOne({_id:listingId,...visible()}).populate('producer', 'name email');
    if (!listing || listing.hiddenFromMarket || listing.status !== 'active') return res.status(404).json({ message: 'Listing not found or already sold' });
    if (listing.price) return res.status(409).json({message:'Use the cart for priced listings.'});
    if (quantityWanted !== undefined && quantityWanted !== '' && !(Number(quantityWanted) > 0))
      return res.status(400).json({ message: 'Quantity must be above 0' });

    // Avoid duplicate open requests for the same listing from the same buyer.
    const dup = await Inquiry.findOne({ listing: listing._id, buyer: req.user.id, status: 'pending' });
    if (dup) return res.status(409).json({ message: 'You already have a pending request for this listing' });

    const inq = await Inquiry.create({
      listing: listing._id, buyer: req.user.id, producer: listing.producer._id,
      message: message?.trim() || undefined,
      quantityWanted: quantityWanted ? Number(quantityWanted) : undefined,
    });
    const buyer = await User.findById(req.user.id).select('name location');
    notifyNewInquiry({ producer: listing.producer, buyer, listing, quantityWanted: inq.quantityWanted, message: inq.message });
    res.status(201).json(inq);
  } catch (e) { next(e); }
});

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const filter = req.user.role === 'producer' ? { producer: req.user.id } : { buyer: req.user.id };
    res.json(await Inquiry.find(filter).sort('-createdAt')
      .populate('listing', 'title unit price').populate('buyer', 'name location').populate('producer', 'name'));
  } catch (e) { next(e); }
});

// Producer accepts / declines a pending request (optionally with a note).
router.patch('/:id/status', requireAuth, requireRole('producer'), async (req, res, next) => {
  try {
    const { status, producerNote } = req.body;
    if (!['accepted', 'declined'].includes(status)) return res.status(400).json({ message: 'Status must be accepted or declined' });
    const inq = await Inquiry.findOne({ _id: req.params.id, producer: req.user.id });
    if (!inq) return res.status(404).json({ message: 'Request not found' });
    if (inq.status !== 'pending') return res.status(409).json({ message: `Request is already ${inq.status}` });
    inq.status = status;
    if (producerNote) inq.producerNote = String(producerNote).slice(0, 500);
    await inq.save();
    const [buyer, producer, listing] = await Promise.all([
      User.findById(inq.buyer).select('name email'), User.findById(inq.producer).select('name'), Listing.findById(inq.listing).select('title'),
    ]);
    notifyInquiryStatus({ buyer, producer, listing, status, producerNote: inq.producerNote });
    res.json(inq);
  } catch (e) { next(e); }
});

// Buyer cancels their own pending request.
router.patch('/:id/cancel', requireAuth, requireRole('buyer'), async (req, res, next) => {
  try {
    const inq = await Inquiry.findOneAndUpdate({ _id: req.params.id, buyer: req.user.id, status: 'pending' }, { status: 'cancelled' }, { returnDocument: 'after' });
    inq ? res.json(inq) : res.status(404).json({ message: 'No pending request found' });
  } catch (e) { next(e); }
});

export default router;
