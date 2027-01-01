import React, { useState } from 'react';
import { ALL_CATEGORIES } from '../../categories';
import '../../styles/Auth.css';

const ProductForm = ({ product, onSave, onCancel, isSaving }) => {
  const [values, setValues] = useState({
    name: product.name || '',
    price: product.price ?? '',
    stock_quantity: product.stock_quantity ?? '',
    category: product.category || '',
    image: product.image || '',
    description: product.description || ''
  });

  const field = (name) => ({
    id: `product-${name}`,
    value: values[name],
    onChange: (e) => setValues({ ...values, [name]: e.target.value })
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...values,
      price: Number(values.price),
      stock_quantity: Number(values.stock_quantity)
    });
  };

  return (
    <form className="auth-form admin-card admin-form" onSubmit={handleSubmit}>
      <h2>{product.id ? `Edit ${product.name}` : 'Add product'}</h2>

      <label htmlFor="product-name">Name</label>
      <input {...field('name')} maxLength={255} required />

      <label htmlFor="product-price">Price (₹)</label>
      <input {...field('price')} type="number" min="0.01" step="0.01" required />

      <label htmlFor="product-stock_quantity">Stock</label>
      <input {...field('stock_quantity')} type="number" min="0" step="1" required />

      <label htmlFor="product-category">Category</label>
      <select {...field('category')}>
        <option value="">None</option>
        {ALL_CATEGORIES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select>

      <label htmlFor="product-image">Image address</label>
      <input
        {...field('image')}
        maxLength={500}
        placeholder="/images/my-perfume.jpg or https://..."
        aria-describedby="product-image-help"
      />
      <small id="product-image-help">
        Put the file in frontend/public/images and enter /images/ followed by its name. Leave empty
        for a temporary picture.
      </small>

      <label htmlFor="product-description">Description</label>
      <textarea {...field('description')} rows="4" maxLength={5000} />

      <div className="admin-actions">
        <button type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save'}</button>
        <button type="button" onClick={onCancel}>Close</button>
      </div>
    </form>
  );
};

export default ProductForm;
