-- Adds ratings and a limit of one review per customer and product to existing
-- databases. New databases get both from schema.sql.
ALTER TABLE reviews
  ADD COLUMN rating TINYINT UNSIGNED NOT NULL AFTER user_id,
  ADD CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  ADD UNIQUE KEY unique_product_user (product_id, user_id);
