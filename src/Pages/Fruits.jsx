import React from 'react';
import ShopCategory from './ShopCategory';

// Products are edited by the owner at /admin. Defaults live in src/data/catalog.js.
const Fruits = ({ addToCart }) => <ShopCategory categoryId="fruits" addToCart={addToCart} />;

export default Fruits;
