import React from 'react';
import ShopCategory from './ShopCategory';

// Products are edited by the owner at /admin. Defaults live in src/data/catalog.js.
const NewArrivals = ({ addToCart }) => <ShopCategory categoryId="new-arrivals" addToCart={addToCart} />;

export default NewArrivals;
