import React, { useEffect, useState } from 'react';
import ImagePicker from './ImagePicker';
import { DEFAULT_PIECE_OPTIONS } from '../../data/catalog';
import { fromOwnerPrice, parseNumberList, priceUnit, toOwnerPrice } from '../../data/pricing';

const CATEGORY_FOLDER = {
  snacks: 'Snacks',
  sweets: 'Sweets',
  nuts: 'Nuts',
  fruits: 'Fruits',
  'dry-fish': 'Dryfishes',
};

const inputClass =
  'border border-gray-300 rounded-md px-3 py-2 w-full focus:outline-none focus:border-primary';

const Label = ({ children }) => (
  <span className='block text-sm font-semibold text-gray-600 mb-1'>{children}</span>
);

// Builds the editable form state from a stored product.
const toForm = (product, interactive) => {
  const type = product?.type || 'weight';
  return {
    title: product?.title || '',
    img: product?.img || '',
    type,
    price: product?.price != null ? String(toOwnerPrice(type, product.price)) : '',
    inStock: product?.inStock ?? true,
    hidden: product?.hidden ?? false,
    pieceOptions: product?.pieceOptions?.join(', ') || '',
    hasVariants: interactive && !!product?.variants?.length,
    variants: (product?.variants || []).map((v) => ({
      title: v.title,
      img: v.img,
      price: String(toOwnerPrice(type, v.price)),
    })),
  };
};

// Pop-up form for adding or editing one product.
const ProductEditor = ({ product, categoryId, interactive, onSave, onCancel, saving }) => {
  const [form, setForm] = useState(() => toForm(product, interactive));
  const [error, setError] = useState('');
  const isNew = !product;
  const folder = CATEGORY_FOLDER[categoryId] || 'All';

  useEffect(() => {
    document.body.classList.add('overflow-hidden');
    return () => document.body.classList.remove('overflow-hidden');
  }, []);

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const setVariant = (index, field, value) =>
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === index ? { ...v, [field]: value } : v)),
    }));

  const addVariant = () =>
    setForm((prev) => ({ ...prev, variants: [...prev.variants, { title: '', img: prev.img, price: '' }] }));

  const removeVariant = (index) =>
    setForm((prev) => ({ ...prev, variants: prev.variants.filter((_, i) => i !== index) }));

  const toggleVariants = (on) =>
    setForm((prev) => ({
      ...prev,
      hasVariants: on,
      variants:
        on && prev.variants.length === 0
          ? [{ title: prev.title, img: prev.img, price: prev.price }]
          : prev.variants,
    }));

  const validPrice = (value) => Number.isFinite(Number(value)) && Number(value) > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const title = form.title.trim();
    if (!title) return setError('Please enter a product name.');

    if (!interactive) {
      if (!form.img) return setError('Please choose a photo.');
      return onSave({ ...(product || {}), title, img: form.img, hidden: form.hidden });
    }

    const item = {
      ...(product || {}),
      title,
      type: form.type,
      inStock: form.inStock,
      hidden: form.hidden,
    };

    if (form.hasVariants) {
      if (form.variants.length === 0) return setError('Add at least one type, or untick "several types".');
      for (const [i, v] of form.variants.entries()) {
        if (!v.title.trim()) return setError(`Type ${i + 1} needs a name.`);
        if (!validPrice(v.price)) return setError(`Type ${i + 1} needs a price above 0.`);
        if (!v.img) return setError(`Type ${i + 1} needs a photo.`);
      }
      item.variants = form.variants.map((v) => ({
        title: v.title.trim(),
        img: v.img,
        price: fromOwnerPrice(form.type, v.price),
      }));
      // The card in the shop shows the first type's photo and price.
      item.img = item.variants[0].img;
      item.price = item.variants[0].price;
    } else {
      if (!form.img) return setError('Please choose a photo.');
      if (!validPrice(form.price)) return setError('Please enter a price above 0.');
      item.img = form.img;
      item.price = fromOwnerPrice(form.type, form.price);
      delete item.variants;
    }
    delete item.variantIndex;

    if (form.type === 'pieces') {
      const options = parseNumberList(form.pieceOptions);
      if (options.length) item.pieceOptions = options;
      else delete item.pieceOptions;
    } else {
      delete item.pieceOptions;
    }

    return onSave(item);
  };

  const unit = priceUnit(form.type);

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4'>
      <form
        onSubmit={handleSubmit}
        className='bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-5'
      >
        <div className='flex justify-between items-center'>
          <h2 className='text-2xl font-bold'>{isNew ? 'Add product' : 'Edit product'}</h2>
          <button type='button' onClick={onCancel} className='text-2xl font-bold px-2' aria-label='Close'>
            &times;
          </button>
        </div>

        <label>
          <Label>Product name</Label>
          <input className={inputClass} value={form.title} onChange={(e) => set('title', e.target.value)} />
        </label>

        {interactive && (
          <div>
            <Label>Sold by</Label>
            <div className='flex gap-4'>
              {[
                ['weight', 'Weight (grams)'],
                ['pieces', 'Pieces'],
              ].map(([value, text]) => (
                <label key={value} className='flex items-center gap-2'>
                  <input type='radio' checked={form.type === value} onChange={() => set('type', value)} />
                  {text}
                </label>
              ))}
            </div>
          </div>
        )}

        {interactive && (
          <label className='flex items-center gap-2'>
            <input type='checkbox' checked={form.hasVariants} onChange={(e) => toggleVariants(e.target.checked)} />
            <span>This product has several types (like Oven / Spicy / Salted cashews)</span>
          </label>
        )}

        {!form.hasVariants && (
          <>
            {interactive && (
              <label>
                <Label>Price (Rs {unit})</Label>
                <input
                  className={inputClass}
                  type='number'
                  min='0'
                  step='any'
                  inputMode='decimal'
                  value={form.price}
                  onChange={(e) => set('price', e.target.value)}
                />
                {form.type === 'weight' && validPrice(form.price) && (
                  <span className='text-xs text-gray-500'>
                    That is Rs {Math.round(Number(form.price) * 10)} for 1kg.
                  </span>
                )}
              </label>
            )}
            <div>
              <Label>Photo</Label>
              <ImagePicker value={form.img} onChange={(key) => set('img', key)} defaultFolder={folder} />
            </div>
          </>
        )}

        {form.hasVariants && (
          <div className='flex flex-col gap-4'>
            {form.variants.map((v, i) => (
              <div key={i} className='border border-gray-200 rounded-md p-4 flex flex-col gap-3'>
                <div className='flex justify-between items-center'>
                  <span className='font-semibold'>Type {i + 1}{i === 0 ? ' (shown on the product card)' : ''}</span>
                  <button type='button' onClick={() => removeVariant(i)} className='text-sm text-red-500'>
                    Remove
                  </button>
                </div>
                <div className='grid sm:grid-cols-2 gap-3'>
                  <label>
                    <Label>Type name</Label>
                    <input className={inputClass} value={v.title} onChange={(e) => setVariant(i, 'title', e.target.value)} />
                  </label>
                  <label>
                    <Label>Price (Rs {unit})</Label>
                    <input
                      className={inputClass}
                      type='number'
                      min='0'
                      step='any'
                      inputMode='decimal'
                      value={v.price}
                      onChange={(e) => setVariant(i, 'price', e.target.value)}
                    />
                  </label>
                </div>
                <ImagePicker value={v.img} onChange={(key) => setVariant(i, 'img', key)} defaultFolder={folder} />
              </div>
            ))}
            <button type='button' onClick={addVariant} className='self-start text-primary font-semibold'>
              + Add another type
            </button>
          </div>
        )}

        {interactive && form.type === 'pieces' && (
          <label>
            <Label>Piece choices (separated by commas)</Label>
            <input
              className={inputClass}
              value={form.pieceOptions}
              placeholder={DEFAULT_PIECE_OPTIONS.join(', ')}
              onChange={(e) => set('pieceOptions', e.target.value)}
            />
            <span className='text-xs text-gray-500'>Leave empty to use {DEFAULT_PIECE_OPTIONS.join(', ')}.</span>
          </label>
        )}

        <div className='flex flex-col gap-2'>
          {interactive && (
            <label className='flex items-center gap-2'>
              <input type='checkbox' checked={form.inStock} onChange={(e) => set('inStock', e.target.checked)} />
              In stock
            </label>
          )}
          <label className='flex items-center gap-2'>
            <input type='checkbox' checked={form.hidden} onChange={(e) => set('hidden', e.target.checked)} />
            Hide from the website
          </label>
        </div>

        {error && <p className='text-red-500 text-sm'>{error}</p>}

        <div className='flex justify-end gap-3'>
          <button type='button' onClick={onCancel} className='border border-gray-300 rounded-md px-4 py-2'>
            Cancel
          </button>
          <button
            type='submit'
            disabled={saving}
            className='bg-gradient-to-r from-primary to-secondary text-white rounded-md px-6 py-2 font-semibold disabled:opacity-60'
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductEditor;
