import React from 'react';
import ShopCategory from './ShopCategory';

// Products are edited by the owner at /admin. Defaults live in src/data/catalog.js.
const Sweets = ({ addToCart }) => <ShopCategory categoryId="sweets" addToCart={addToCart} />;

export default Sweets;
