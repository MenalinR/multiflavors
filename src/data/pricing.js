// Prices are stored per gram (weight products) or per piece (piece products),
// because that is what the cart multiplies by. The owner types prices per 100g
// instead, which is easier to think about.

const round2 = (n) => Math.round(n * 100) / 100;

export const toOwnerPrice = (type, price) =>
  type === 'weight' ? round2(Number(price) * 100) : round2(Number(price));

export const fromOwnerPrice = (type, value) =>
  type === 'weight' ? Number((Number(value) / 100).toFixed(6)) : round2(Number(value));

export const priceUnit = (type) => (type === 'weight' ? 'per 100g' : 'per piece');

// "10, 20, 30" -> [10, 20, 30]  (whole numbers above 0, no repeats, smallest first)
export const parseNumberList = (text) =>
  [...new Set(
    String(text)
      .split(/[\s,]+/)
      .map((part) => Number(part))
      .filter((n) => Number.isInteger(n) && n > 0)
  )].sort((a, b) => a - b);
