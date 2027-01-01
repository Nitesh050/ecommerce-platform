-- Adds delivery details to existing databases. New databases get them from schema.sql.
ALTER TABLE orders
  ADD COLUMN delivery_name VARCHAR(255) NOT NULL AFTER total_amount,
  ADD COLUMN delivery_phone VARCHAR(20) NOT NULL AFTER delivery_name,
  ADD COLUMN delivery_address VARCHAR(500) NOT NULL AFTER delivery_phone,
  ADD COLUMN delivery_city VARCHAR(100) NOT NULL AFTER delivery_address,
  ADD COLUMN delivery_state VARCHAR(100) NOT NULL AFTER delivery_city,
  ADD COLUMN delivery_pincode VARCHAR(10) NOT NULL AFTER delivery_state,
  ADD INDEX idx_orders_user_created (user_id, created_at);
