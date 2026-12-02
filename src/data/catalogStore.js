import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { DEFAULT_CATALOG, DEFAULT_WEIGHT_OPTIONS } from './catalog';
import { imageUrl } from './productImages';

// Loaded categories are kept for the rest of the visit, so moving between
// pages costs one Firestore read per category at most.
const cache = new Map();

const clone = (value) => JSON.parse(JSON.stringify(value));

const defaultsFor = (categoryId) =>
  clone(DEFAULT_CATALOG[categoryId] || { items: [], weightOptions: DEFAULT_WEIGHT_OPTIONS });

// Returns { items, weightOptions, fromDatabase } with raw image keys (for the admin).
export const loadCategory = async (categoryId, { fresh = false } = {}) => {
  if (!fresh && cache.has(categoryId)) return clone(cache.get(categoryId));

  let result;
  try {
    const snap = await getDoc(doc(db, 'categories', categoryId));
    if (snap.exists()) {
      const data = snap.data();
      result = {
        items: Array.isArray(data.items) ? data.items : [],
        weightOptions:
          Array.isArray(data.weightOptions) && data.weightOptions.length
            ? data.weightOptions
            : DEFAULT_WEIGHT_OPTIONS,
        fromDatabase: true,
      };
    } else {
      result = { ...defaultsFor(categoryId), fromDatabase: false };
    }
  } catch (err) {
    // If Firestore can't be reached, keep the shop working with the built-in list.
    console.error(`Could not load category "${categoryId}":`, err);
    if (fresh) throw err;
    return { ...defaultsFor(categoryId), fromDatabase: false };
  }

  cache.set(categoryId, result);
  return clone(result);
};

// Owner only (enforced by Firestore rules). Saves the whole category at once.
export const saveCategory = async (categoryId, { items, weightOptions }) => {
  await setDoc(doc(db, 'categories', categoryId), {
    items,
    weightOptions,
    updatedAt: serverTimestamp(),
  });
  cache.set(categoryId, { items: clone(items), weightOptions: [...weightOptions], fromDatabase: true });
};

// Turns stored products into what the shop pages display: hidden products are
// removed and photo keys become real image URLs.
export const toShopItems = (items) =>
  items
    .filter((item) => !item.hidden)
    .map((item) => {
      const variants = item.variants?.length
        ? item.variants.map((v) => ({ ...v, img: imageUrl(v.img) }))
        : undefined;
      return {
        ...item,
        img: variants ? variants[0].img : imageUrl(item.img),
        price: variants ? variants[0].price : item.price,
        variants,
        variantIndex: 0,
      };
    });

// Hook for the customer-facing category pages.
export const useShopCategory = (categoryId) => {
  const [state, setState] = useState({ loading: true, items: [], weightOptions: DEFAULT_WEIGHT_OPTIONS });

  useEffect(() => {
    let active = true;
    loadCategory(categoryId).then((data) => {
      if (active) setState({ loading: false, items: toShopItems(data.items), weightOptions: data.weightOptions });
    });
    return () => {
      active = false;
    };
  }, [categoryId]);

  return state;
};
