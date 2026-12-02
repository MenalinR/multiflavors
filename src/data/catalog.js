// The shop's categories and their starting products.
//
// Each category is stored in Firestore as one document: categories/{id}
//   { items: [...products], weightOptions: [...grams], updatedAt }
// Until the owner saves a category from the admin dashboard, the website shows
// the default products below. After that, Firestore is the source of truth.
//
// Product fields:
//   id          unique id (used by the cart)
//   title       name shown to customers
//   img         photo key from productImages.js, e.g. "Sweets/swt1.jpg"
//   type        "weight" (price is per gram) or "pieces" (price is per piece)
//   price       Rs per gram or per piece
//   inStock     false shows "Out of Stock" and disables Select
//   hidden      true removes the product from the website without deleting it
//   pieceOptions  optional list of piece counts, e.g. [5, 10, 20]
//   variants    optional list of { title, price, img } (e.g. the cashew types)

export const DEFAULT_WEIGHT_OPTIONS = [50, 100, 250, 500, 1000];
export const DEFAULT_PIECE_OPTIONS = [10, 20, 30, 40, 50];

export const CATEGORIES = [
  { id: 'new-arrivals', title: 'New Arrivals', interactive: false },
  { id: 'snacks', title: 'Snacks', interactive: true },
  { id: 'sweets', title: 'Sweets', interactive: true },
  { id: 'nuts', title: 'Nuts', interactive: true },
  { id: 'fruits', title: 'Fruits', interactive: true },
  { id: 'dry-fish', title: 'Dry Fish', interactive: true },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const DEFAULT_CATALOG = {
  'new-arrivals': {
    weightOptions: DEFAULT_WEIGHT_OPTIONS,
    items: [
      { id: 1, img: 'Snacks/snk5.jpg', title: 'Sweet Murukku' },
      { id: 2, img: 'Snacks/snk8.jpg', title: 'Point pedro Vadai' },
      { id: 3, img: 'Dryfishes/sambol.jpg', title: 'Maldive fish sambol' },
      { id: 4, img: 'Sweets/swt4.jpg', title: 'Dates Sweet' },
      { id: 5, img: 'Snacks/snk7.jpg', title: 'Pakoda' },
    ],
  },
  snacks: {
    weightOptions: DEFAULT_WEIGHT_OPTIONS,
    items: [
      { id: 1, img: 'Snacks/snk1.jpg', title: 'Spicy Muruku', type: 'weight', price: 2.5, inStock: true },
      { id: 2, img: 'Snacks/snk2.jpeg', title: 'Thenkuzhal Muruku', type: 'weight', price: 12, inStock: false },
      { id: 3, img: 'Snacks/snk3.jpg', title: 'strip Muruku', type: 'weight', price: 2, inStock: true },
      { id: 4, img: 'Snacks/snk5.jpg', title: 'Sweet Murukku', type: 'weight', price: 2.5, inStock: true },
      { id: 5, img: 'Snacks/snk6.jpg', title: 'Snack', type: 'weight', price: 0.7, inStock: false },
      { id: 6, img: 'Snacks/snk7.jpg', title: 'Pakoda', type: 'weight', price: 2, inStock: true },
      { id: 7, img: 'Snacks/snk8.jpg', title: 'Point pedro Vadai', type: 'weight', price: 2, inStock: true },
      { id: 8, img: 'Snacks/snk9.jpg', title: 'Snack', type: 'weight', price: 0.9, inStock: false },
    ],
  },
  sweets: {
    weightOptions: DEFAULT_WEIGHT_OPTIONS,
    items: [
      { id: 1, img: 'Sweets/swt1.jpg', title: 'Laddu', type: 'pieces', price: 50, inStock: true },
      { id: 2, img: 'Sweets/swt2.jpg', title: 'Milk Toffee', type: 'pieces', price: 50, inStock: true },
      { id: 3, img: 'Sweets/swt3.jpg', title: 'Rich Cake', type: 'pieces', price: 220, inStock: false },
      { id: 4, img: 'Sweets/swt4.jpg', title: 'Dates Sweet', type: 'pieces', price: 60, inStock: true },
      { id: 'nut-bar', img: 'Sweets/nutsbar.jpg', title: 'Nut Bar', type: 'pieces', price: 450, inStock: true, pieceOptions: [5, 10, 20, 30, 40, 50] },
    ],
  },
  nuts: {
    weightOptions: DEFAULT_WEIGHT_OPTIONS,
    items: [
      // One "Cashews" card; its popup switches between the four cashew types.
      {
        id: 'cashews',
        img: 'Nuts/nut1.jpg',
        title: 'Cashews',
        type: 'weight',
        price: 7.2,
        inStock: true,
        variants: [
          { img: 'Nuts/nut1.jpg', title: 'Oven Cashews', price: 7.2 },
          { img: 'Nuts/s.cashew.jpg', title: 'Spicy Cashews', price: 8.6 },
          { img: 'Nuts/SC.png', title: 'Salted Cashews', price: 8.6 },
          { img: 'Nuts/RCN.png', title: 'Roasted Cashews', price: 8.6 },
        ],
      },
      { id: 5, img: 'Nuts/nut2.jpg', title: 'Peanuts', type: 'weight', price: 1.5, inStock: true },
      { id: 6, img: 'Nuts/nut3.jpg', title: 'Pistachios', type: 'weight', price: 7.6, inStock: true },
      { id: 7, img: 'Nuts/nut4.jpg', title: 'Almonds', type: 'weight', price: 5, inStock: true },
      { id: 8, img: 'Nuts/nut5.jpg', title: 'Walnuts', type: 'weight', price: 5, inStock: true },
      { id: 9, img: 'Nuts/nut6.jpeg', title: 'Mixed Nuts', type: 'weight', price: 8, inStock: true },
    ],
  },
  fruits: {
    weightOptions: [50, 100, 250, 400, 500, 1000],
    items: [
      { id: 1, img: 'Fruits/dat.jpg', title: 'Dates', type: 'weight', price: 2.375, inStock: true },
      { id: 2, img: 'Fruits/staw.jpeg', title: 'Dried Strawberry', type: 'weight', price: 2.375, inStock: true },
      { id: 3, img: 'Fruits/plum.png', title: 'Dried plums', type: 'weight', price: 2.375, inStock: true },
      { id: 4, img: 'Fruits/figs.png', title: 'Dried Figs', type: 'weight', price: 7.6, inStock: true },
      { id: 5, img: 'Fruits/apricot.png', title: 'Dried Apricot', type: 'weight', price: 7.2, inStock: true },
    ],
  },
  'dry-fish': {
    weightOptions: DEFAULT_WEIGHT_OPTIONS,
    items: [
      { id: 1, img: 'Dryfishes/katta.jpg', title: 'Katta', type: 'weight', price: 4, inStock: true },
      { id: 2, img: 'Dryfishes/si.jpg', title: 'Grey mullet', type: 'weight', price: 3, inStock: true },
      { id: 3, img: 'Dryfishes/se.jpg', title: 'Sengani', type: 'weight', price: 2.5, inStock: true },
      { id: 4, img: 'Dryfishes/sada.jpg', title: 'Atlantic tripletail', type: 'weight', price: 3, inStock: true },
      { id: 5, img: 'Dryfishes/sp.jpg', title: 'Sprats', type: 'weight', price: 2.5, inStock: true },
      { id: 6, img: 'Dryfishes/sambol.jpg', title: 'Maldive fish sambol', type: 'weight', price: 6, inStock: true },
      { id: 7, img: 'Dryfishes/raal.jpg', title: 'Raal sambol', type: 'weight', price: 3, inStock: false },
    ],
  },
};
