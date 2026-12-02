import React from 'react';
import ShopCategory from './ShopCategory';

// Products are edited by the owner at /admin. Defaults live in src/data/catalog.js.
const DryFishes = ({ addToCart }) => <ShopCategory categoryId="dry-fish" addToCart={addToCart} />;

export default DryFishes;
