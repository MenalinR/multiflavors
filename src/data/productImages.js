// Every product photo that ships with the website, keyed by its path inside
// src/assets (for example "Sweets/swt1.jpg"). Products saved in Firestore store
// this key, not the image itself, because the free Firebase plan cannot store
// uploaded photos. To offer a new photo, drop it into one of these folders.
const modules = import.meta.glob(
  '../assets/{Snacks,Sweets,Nuts,Fruits,Dryfishes}/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}',
  { eager: true, import: 'default' }
);

export const PRODUCT_IMAGES = Object.fromEntries(
  Object.entries(modules).map(([path, url]) => [path.replace('../assets/', ''), url])
);

export const IMAGE_KEYS = Object.keys(PRODUCT_IMAGES).sort();

export const imageUrl = (key) => PRODUCT_IMAGES[key] || '';
