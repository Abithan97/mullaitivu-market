import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { translate } from '../services/translate.js';
import { suggestPrice } from '../utils/pricing.js';

const router = Router();

router.post('/translate', requireAuth, async (req, res, next) => {
  try {
    const { text, from = 'ta', to = 'en' } = req.body;
    res.json(await translate(text, from, to));
  } catch (e) { next(e); }
});

router.get('/price-hint', (req, res) => res.json(suggestPrice(req.query.category)));

export default router;
