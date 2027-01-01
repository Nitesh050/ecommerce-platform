-- Adds a role to existing databases. New databases get it from schema.sql.
ALTER TABLE users
  ADD COLUMN role ENUM('customer','admin') NOT NULL DEFAULT 'customer' AFTER password_hash;
