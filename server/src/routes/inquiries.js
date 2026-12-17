import { Router } from 'express';
import Inquiry from '../models/Inquiry.js';
import Listing from '../models/Listing.js';
import {queueNotice} from '../services/orderMail.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {rateLimit} from '../middleware/rateLimit.js'

import {validQuantity} from '../services/checkout.js'
import {visible,objectId} from '../services/catalog.js'
const router = Router();

router.post('/', requireAuth, requireRole('buyer'), rateLimit({max:15}), async (req, res, next) => {
  try {
    const { listingId, message, quantityWanted } = req.body;
    if(!objectId(listingId))return res.status(400).json({message:'unavailable'})
    const listing = await Listing.findOne({_id:listingId,...visible()}).populate('producer', 'name');
    if (!listing || listing.hiddenFromMarket || listing.status !== 'active') return res.status(404).json({ message: 'Listing not found or already sold' });
    if(message!=null&&(typeof message!=='string'||message.length>500))return res.status(400).json({message:'required'})
    if (quantityWanted !== undefined && quantityWanted !== '' && !validQuantity(Number(quantityWanted),listing.unit))
      return res.status(400).json({ message:'badQuantity' });

    // Avoid duplicate open requests for the same listing from the same buyer.
    const dup = await Inquiry.findOne({ listing: listing._id, buyer: req.user.id, status: 'pending' });
    if (dup) return res.status(409).json({ message: 'You already have a pending request for this listing' });

    const inq = await Inquiry.create({
      listing: listing._id, buyer: req.user.id, producer: listing.producer._id,
      message: message?.trim() || '',
      quantityWanted: quantityWanted ? Number(quantityWanted) : undefined,
    });
    await queueNotice('questionAlert',inq.producer,inq.id,listing.title,'/dashboard#enquiries')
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
    const update={status,producerNote:typeof producerNote==='string'?producerNote.trim().slice(0,500):''}
    if(status==='accepted'){
      const price=req.body.quotedPrice
      if(!Number.isFinite(price)||price<=0||price>1000000||Math.round(price*100)/100!==price)
        return res.status(400).json({message:'priceRequired'})
      update.quotedPrice=price
    }
    const inq=await Inquiry.findOneAndUpdate({_id:req.params.id,producer:req.user.id,status:'pending'},update,{returnDocument:'after'})
    if(!inq)return res.status(409).json({message:'changed'})
    const listing=await Listing.findById(inq.listing).select('title')
    await queueNotice('replyAlert',inq.buyer,inq.id,listing?.title,'/dashboard#enquiries')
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
