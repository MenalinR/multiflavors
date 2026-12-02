import React from 'react';
import ShopCategory from './ShopCategory';

// Products are edited by the owner at /admin. Defaults live in src/data/catalog.js.
const Nuts = ({ addToCart }) => <ShopCategory categoryId="nuts" addToCart={addToCart} />;

export default Nuts;
