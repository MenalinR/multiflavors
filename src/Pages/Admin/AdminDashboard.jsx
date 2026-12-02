import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ProductEditor from '../../components/Admin/ProductEditor';
import { CATEGORIES, CATEGORY_BY_ID, DEFAULT_WEIGHT_OPTIONS } from '../../data/catalog';
import { loadCategory, saveCategory } from '../../data/catalogStore';
import { imageUrl } from '../../data/productImages';
import { parseNumberList, priceUnit, toOwnerPrice } from '../../data/pricing';

const newId = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const priceLabel = (item) => {
  if (item.variants?.length) {
    const prices = item.variants.map((v) => toOwnerPrice(item.type, v.price));
    const low = Math.min(...prices);
    const high = Math.max(...prices);
    return `${item.variants.length} types · Rs ${low === high ? low : `${low}–${high}`} ${priceUnit(item.type)}`;
  }
  return `Rs ${toOwnerPrice(item.type, item.price)} ${priceUnit(item.type)}`;
};

// Owner dashboard: pick a category, then add, edit, reorder, hide or delete
// its products. Every change is saved to Firestore straight away.
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [categoryId, setCategoryId] = useState(CATEGORIES[1].id);
  const [items, setItems] = useState([]);
  const [weightOptions, setWeightOptions] = useState(DEFAULT_WEIGHT_OPTIONS);
  const [weightText, setWeightText] = useState('');
  const [fromDatabase, setFromDatabase] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'ok' | 'error', text }
  const [editing, setEditing] = useState(null); // null | { product } (product null = new)

  const category = CATEGORY_BY_ID[categoryId];

  const load = useCallback(async (id) => {
    setLoading(true);
    setLoadError('');
    setStatus(null);
    try {
      const data = await loadCategory(id, { fresh: true });
      setItems(data.items);
      setWeightOptions(data.weightOptions);
      setWeightText(data.weightOptions.join(', '));
      setFromDatabase(data.fromDatabase);
    } catch {
      setLoadError('Could not load products. Check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(categoryId);
  }, [categoryId, load]);

  // Saves the whole category. Returns true on success.
  const persist = async (nextItems, nextWeightOptions = weightOptions, message = 'Saved.') => {
    setSaving(true);
    setStatus(null);
    try {
      await saveCategory(categoryId, { items: nextItems, weightOptions: nextWeightOptions });
      setItems(nextItems);
      setWeightOptions(nextWeightOptions);
      setFromDatabase(true);
      setStatus({ type: 'ok', text: `${message} Customers will see it next time they open the page.` });
      return true;
    } catch (err) {
      console.error(err);
      setStatus({
        type: 'error',
        text:
          err.code === 'permission-denied'
            ? 'Not saved: this account is not allowed to edit products. Check the Firestore rules.'
            : 'Not saved. Check your internet connection and try again.',
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const updateItem = (index, changes, message) =>
    persist(items.map((item, i) => (i === index ? { ...item, ...changes } : item)), undefined, message);

  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    persist(next, undefined, 'Order saved.');
  };

  const remove = (index) => {
    const item = items[index];
    const ok = window.confirm(
      `Delete "${item.title}" for good?\n\nTip: use "Hide" instead if you might sell it again.`
    );
    if (ok) persist(items.filter((_, i) => i !== index), undefined, `"${item.title}" deleted.`);
  };

  const handleEditorSave = async (product) => {
    const isNew = !editing.product;
    const next = isNew
      ? [...items, { ...product, id: newId() }]
      : items.map((item) => (item.id === editing.product.id ? product : item));
    const ok = await persist(next, undefined, isNew ? `"${product.title}" added.` : `"${product.title}" saved.`);
    if (ok) setEditing(null);
  };

  const saveWeightOptions = () => {
    const options = parseNumberList(weightText);
    if (options.length === 0) {
      setStatus({ type: 'error', text: 'Enter at least one weight, for example: 50, 100, 250, 500, 1000' });
      return;
    }
    setWeightText(options.join(', '));
    persist(items, options, 'Weight choices saved.');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const hasWeightProducts = category.interactive && items.some((item) => item.type === 'weight');

  return (
    <div className='container mx-auto px-4 py-10'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8'>
        <div>
          <h1 className='text-3xl font-bold'>Owner Dashboard</h1>
          <p className='text-gray-500'>Signed in as {user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className='border border-gray-300 rounded-md px-4 py-2 hover:border-primary hover:text-primary self-start'
        >
          Log out
        </button>
      </div>

      <div className='flex flex-wrap gap-2 mb-6'>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoryId(c.id)}
            disabled={saving}
            className={`px-4 py-2 rounded-full border ${
              c.id === categoryId ? 'bg-primary text-white border-primary' : 'border-gray-300 hover:border-primary'
            }`}
          >
            {c.title}
          </button>
        ))}
      </div>

      <div className='bg-white shadow-md rounded-lg p-4 sm:p-6'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4'>
          <h2 className='text-2xl font-semibold'>{category.title}</h2>
          <button
            onClick={() => setEditing({ product: null })}
            disabled={loading || !!loadError || saving}
            className='bg-gradient-to-r from-primary to-secondary text-white rounded-md px-4 py-2 font-semibold self-start disabled:opacity-60'
          >
            + Add product
          </button>
        </div>

        {!category.interactive && (
          <p className='text-sm text-gray-500 mb-4'>
            New Arrivals is a showcase: customers see the photo and name only. Prices are set in the other categories.
          </p>
        )}

        {!loading && !loadError && !fromDatabase && (
          <p className='text-sm bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4'>
            This category is still using the website&apos;s built-in list. Your first change will save it online.
          </p>
        )}

        {status && (
          <p
            className={`text-sm rounded-md p-3 mb-4 ${
              status.type === 'ok' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
            }`}
          >
            {status.text}
          </p>
        )}

        {loading && <p className='text-gray-500 py-8 text-center'>Loading products…</p>}

        {loadError && (
          <div className='text-center py-8'>
            <p className='text-red-500 mb-3'>{loadError}</p>
            <button onClick={() => load(categoryId)} className='border border-gray-300 rounded-md px-4 py-2'>
              Try again
            </button>
          </div>
        )}

        {!loading && !loadError && items.length === 0 && (
          <p className='text-gray-500 py-8 text-center'>No products yet. Click &quot;Add product&quot; to add one.</p>
        )}

        {!loading && !loadError && (
          <ul className='divide-y divide-gray-200'>
            {items.map((item, index) => (
              <li key={item.id} className={`py-4 flex flex-col md:flex-row md:items-center gap-3 ${item.hidden ? 'opacity-60' : ''}`}>
                <div className='flex items-center gap-3 flex-1 min-w-0'>
                  <img
                    src={imageUrl(item.img)}
                    alt={item.title}
                    className='w-16 h-16 object-cover rounded-md bg-gray-100 shrink-0'
                  />
                  <div className='min-w-0'>
                    <p className='font-semibold truncate'>{item.title}</p>
                    {category.interactive && <p className='text-sm text-gray-600'>{priceLabel(item)}</p>}
                    <div className='flex flex-wrap gap-2 mt-1'>
                      {category.interactive && !item.inStock && (
                        <span className='text-xs bg-red-100 text-red-600 rounded-full px-2 py-0.5'>Out of stock</span>
                      )}
                      {item.hidden && (
                        <span className='text-xs bg-gray-200 text-gray-700 rounded-full px-2 py-0.5'>Hidden</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className='flex flex-wrap items-center gap-2'>
                  {category.interactive && (
                    <button
                      onClick={() =>
                        updateItem(index, { inStock: !item.inStock }, `"${item.title}" marked ${item.inStock ? 'out of stock' : 'in stock'}.`)
                      }
                      disabled={saving}
                      className='text-sm border border-gray-300 rounded-md px-3 py-1 hover:border-primary'
                    >
                      {item.inStock ? 'Mark out of stock' : 'Mark in stock'}
                    </button>
                  )}
                  <button
                    onClick={() =>
                      updateItem(index, { hidden: !item.hidden }, `"${item.title}" ${item.hidden ? 'is visible again' : 'hidden'}.`)
                    }
                    disabled={saving}
                    className='text-sm border border-gray-300 rounded-md px-3 py-1 hover:border-primary'
                  >
                    {item.hidden ? 'Show' : 'Hide'}
                  </button>
                  <button
                    onClick={() => setEditing({ product: item })}
                    disabled={saving}
                    className='text-sm border border-primary text-primary rounded-md px-3 py-1'
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => move(index, -1)}
                    disabled={saving || index === 0}
                    aria-label='Move up'
                    className='text-sm border border-gray-300 rounded-md px-2 py-1 disabled:opacity-30'
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => move(index, 1)}
                    disabled={saving || index === items.length - 1}
                    aria-label='Move down'
                    className='text-sm border border-gray-300 rounded-md px-2 py-1 disabled:opacity-30'
                  >
                    ↓
                  </button>
                  <button
                    onClick={() => remove(index)}
                    disabled={saving}
                    className='text-sm text-red-500 rounded-md px-2 py-1 hover:bg-red-50'
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {!loading && !loadError && hasWeightProducts && (
          <div className='mt-6 border-t pt-6'>
            <h3 className='font-semibold mb-1'>Weight choices for {category.title}</h3>
            <p className='text-sm text-gray-500 mb-2'>
              The gram sizes customers can pick, separated by commas.
            </p>
            <div className='flex flex-col sm:flex-row gap-2'>
              <input
                value={weightText}
                onChange={(e) => setWeightText(e.target.value)}
                className='border border-gray-300 rounded-md px-3 py-2 flex-1 focus:outline-none focus:border-primary'
              />
              <button
                onClick={saveWeightOptions}
                disabled={saving}
                className='border border-primary text-primary rounded-md px-4 py-2 font-semibold'
              >
                Save weights
              </button>
            </div>
          </div>
        )}
      </div>

      {editing && (
        <ProductEditor
          key={editing.product?.id ?? 'new'}
          product={editing.product}
          categoryId={categoryId}
          interactive={category.interactive}
          saving={saving}
          onSave={handleEditorSave}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
