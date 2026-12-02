import React from 'react';
import ShopCategory from './ShopCategory';

// Products are edited by the owner at /admin. Defaults live in src/data/catalog.js.
const Snacks = ({ addToCart }) => <ShopCategory categoryId="snacks" addToCart={addToCart} />;

export default Snacks;
