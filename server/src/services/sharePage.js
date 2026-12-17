import { readFileSync } from 'node:fs';
import {visible} from './catalog.js'
import Listing from '../models/Listing.js';

const brand = 'Mullaitivu Market';
const pages = new Map([
  ['/', ['முல்லைத்தீவு சந்தை', 'Buy fresh seafood and produce directly from fishers and farmers in Mullaitivu, Sri Lanka.']],
  ['/market', ['Today’s market', 'Browse local catches and harvests, check prices and contact sellers in Mullaitivu.']],
  ['/about', ['About us', 'Meet the community behind Mullaitivu’s local seafood and produce market.']],
  ['/how-it-works', ['How it works', 'Learn how to list a product, request an order and agree on delivery.']],
  ['/contact', ['Contact us', 'Get help with your listing or order on Mullaitivu Market.']],
]);
const escape = value => String(value).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const short = (val, n) => Array.from(String(val || '').replace(/\s+/gu, ' ').trim()).slice(0, n).join('');

export function previewTags(origin, path, item) {
  const [label, intro] = pages.get(path) || pages.get('/');
  let title = path === '/' ? brand + ' | ' + label : label + ' | ' + brand;
  let description = intro;
  let photo = '/images/market-preview.jpg';
  if (item) {
    title = short(item.title, 76) + ' | ' + brand;
    const unit = short(item.unit, 12);
    const price = item.price ? 'LKR ' + Number(item.price).toLocaleString('en-LK', { maximumFractionDigits: 2 }) + '/' + unit : 'Price on request';
    description = [price, 'Plus 10% service fee and delivery', short(item.quantity, 12) + ' ' + unit,
      short(item.location, 42), 'Mullaitivu Market'].filter(Boolean).join(' · ');
    if (/^\/uploads\/[a-f0-9-]{36}\.(?:jpg|png|webp)$/i.test(item.imageUrl)) photo = item.imageUrl;
  } else if (path.startsWith('/product/')) {
    title = 'Listing unavailable | ' + brand;
    description = 'Browse other fresh catches and harvests in Mullaitivu.';
  }
  const url = origin + path;
  const meta = {
    description, 'og:site_name': brand, 'og:type': 'website', 'og:title': title,
    'og:description': description, 'og:url': url, 'og:image': origin + photo,
    'og:image:alt': item && photo.startsWith('/uploads/') ? short(item.title, 76) : 'Mullaitivu coast',
    'twitter:card': 'summary_large_image', 'twitter:title': title,
    'twitter:description': description, 'twitter:image': origin + photo,
  };
  return [
    '<title>' + escape(title) + '</title>',
    '<link rel="canonical" href="' + escape(url) + '">',
    ...Object.entries(meta).map(([name, value]) =>
      '<meta ' + (name.startsWith('og:') ? 'property' : 'name') + '="' + name + '" content="' + escape(value) + '">'),
  ].join('\n    ');
}

export function sharePage(file) {
  const template = readFileSync(file, 'utf8');
  // Use the configured marketplace origin. Never trust incoming Host headers for previews.
  const origin = new URL(process.env.CLIENT_URL.split(',')[0].trim()).origin;
  return async (req, res, next) => {
    try {
      const match = /^\/product\/([a-f0-9]{24})\/?$/i.exec(req.path);
      const path = match ? '/product/' + match[1] : pages.has(req.path) ? req.path : '/';
      let item;
      if (match) {
        item = await Listing.findOne({ _id: match[1], ...visible() })
          .select('title price unit quantity location imageUrl').lean();
        if (!item) res.status(404).set('X-Robots-Tag', 'noindex');
      }
      const tags = previewTags(origin, path, item);
      res.set('Cache-Control', 'no-cache').type('html')
        .send(template.replace(/<title>[^<]*<\/title>/, () => tags));
    } catch (error) { next(error); }
  };
}
