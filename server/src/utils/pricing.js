// DEMO ONLY: fixed reference ranges (LKR/kg), not a forecast.
const RANGES = {
  prawn: [1200, 1800], crab: [1500, 2500], tuna: [800, 1200], fish: [400, 900],
  vegetable: [100, 300], banana: [120, 250], groundnut: [350, 600],
};
export function suggestPrice(category = '') {
  const [min, max] = RANGES[String(category).toLowerCase()] || [100, 500];
  return { min, max, mid: Math.round((min + max) / 2), unit: 'LKR/kg', demo: true,
    note: 'Indicative only. Confirm with local market rates before agreeing a price.' };
}
export const commission = (total, rate = 0.1) => Math.round(total * rate);
