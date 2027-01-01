-- Adds product categories to existing databases and sorts the starter products
-- into them. New databases get both from schema.sql and seed.sql.
ALTER TABLE products
  ADD COLUMN category VARCHAR(30) NULL AFTER description,
  ADD INDEX idx_products_category (category);

UPDATE products SET category = 'floral'
  WHERE name IN ('Floral Paradise', 'Lavender Whisper', 'Rose Gold', 'Velvet Musk');
UPDATE products SET category = 'fresh'
  WHERE name IN ('Ocean Breeze', 'Citrus Spark', 'Green Meadow', 'Citrus Mint Frost');
UPDATE products SET category = 'woody' WHERE name IN ('Woody Elegance', 'Mystic Oud');
UPDATE products SET category = 'sweet'
  WHERE name IN ('Vanilla Dream', 'Amber Nights', 'Coconut Bliss', 'Coffee Noir');
UPDATE products SET category = 'spicy' WHERE name = 'Spicy Ember';
