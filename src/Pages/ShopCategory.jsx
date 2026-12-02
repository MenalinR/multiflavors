import React from 'react';
import CategoryPage from './CategoryPage';
import { CATEGORY_BY_ID } from '../data/catalog';
import { useShopCategory } from '../data/catalogStore';

// A customer-facing category page whose products come from Firestore
// (or the built-in defaults until the owner has saved that category).
const ShopCategory = ({ categoryId, addToCart }) => {
  const category = CATEGORY_BY_ID[categoryId];
  const { loading, items, weightOptions } = useShopCategory(categoryId);

  if (loading) {
    return (
      <div className='container mx-auto py-8'>
        <h1 className='text-3xl font-bold mb-6 text-center'>{category.title}</h1>
        <p className='text-center text-gray-500 py-16'>Loading products…</p>
      </div>
    );
  }

  return (
    <CategoryPage
      title={category.title}
      data={items}
      addToCart={addToCart}
      interactive={category.interactive}
      weightOptions={weightOptions}
    />
  );
};

export default ShopCategory;
