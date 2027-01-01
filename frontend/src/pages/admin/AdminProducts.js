import React, { useState } from 'react';
import ConfirmButton from '../../components/ConfirmButton';
import { ALL_CATEGORIES } from '../../categories';
import { useAccountData } from '../../hooks/useAccountData';
import { formatPrice } from '../../utils/currency';
import LoadState from './LoadState';
import ProductForm from './ProductForm';

const categoryLabel = (id) => ALL_CATEGORIES.find((category) => category.id === id)?.label || 'None';

const AdminProducts = ({ token, onSessionExpired, send, isSaving }) => {
  const [editing, setEditing] = useState(null); // A product, {} for a new one, or null
  const { data: products, error, reload } = useAccountData('/products', token, onSessionExpired);

  const save = async (values) => {
    const saved = editing.id
      ? await send('PUT', `/products/${editing.id}`, {
          ...values,
          expected_stock: editing.stock_quantity
        })
      : await send('POST', '/products', values);
    if (saved) setEditing(null);
    reload();
  };

  const remove = async (product) => {
    await send('DELETE', `/products/${product.id}`);
    reload();
  };

  if (editing) {
    return (
      <ProductForm
        product={editing}
        onSave={save}
        onCancel={() => setEditing(null)}
        isSaving={isSaving}
      />
    );
  }

  if (!products) return <LoadState error={error} reload={reload} />;

  return (
    <section>
      <div className="admin-actions">
        <button onClick={() => setEditing({})}>Add product</button>
      </div>
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Sold</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>{categoryLabel(product.category)}</td>
                <td>{formatPrice(product.price)}</td>
                <td>{product.stock_quantity}</td>
                <td>{product.units_sold}</td>
                <td>
                  <div className="admin-actions">
                    <button onClick={() => setEditing(product)} aria-label={`Edit ${product.name}`}>
                      Edit
                    </button>
                    <ConfirmButton
                      label="Delete"
                      question={`Delete ${product.name}?`}
                      onConfirm={() => remove(product)}
                      disabled={isSaving}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default AdminProducts;
