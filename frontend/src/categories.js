// Keep the ids in step with CATEGORIES in backend/routes/products.js
export const FRAGRANCE_CATEGORIES = [
  { id: 'floral', label: 'Floral' },
  { id: 'fresh', label: 'Fresh' },
  { id: 'woody', label: 'Woody' },
  { id: 'sweet', label: 'Sweet' },
  { id: 'spicy', label: 'Spicy' }
];

export const ALL_CATEGORIES = [...FRAGRANCE_CATEGORIES, { id: 'gift-set', label: 'Gift Set' }];
