-- Starter products. Safe to run again: products whose id already exists are left alone.
INSERT IGNORE INTO products (id, name, price, description, category, image, stock_quantity) VALUES
  (1, 'Floral Paradise', 749, 'A luxurious blend of jasmine, rose, and lily creating a romantic floral bouquet', 'floral', '/images/ChatGPT Image Sep 3, 2025, 10_04_25 PM.png', 50),
  (2, 'Ocean Breeze', 649, 'Refreshing aquatic scent with sea salt notes, capturing the essence of ocean air', 'fresh', '/images/placeholder.svg', 50),
  (3, 'Woody Elegance', 829, 'Sophisticated blend of sandalwood, cedar, and amber for a timeless appeal', 'woody', '/images/placeholder.svg', 50),
  (4, 'Citrus Spark', 599, 'Energizing fusion of lemon, bergamot, and mandarin zest for a bright experience', 'fresh', '/images/placeholder.svg', 50),
  (5, 'Vanilla Dream', 629, 'Sweet vanilla enriched with warm caramel notes for a comforting embrace', 'sweet', '/images/placeholder.svg', 50),
  (6, 'Mystic Oud', 1099, 'Intense blend of deep oud wood, musk, and smoky spices for an exotic journey', 'woody', '/images/placeholder.svg', 50),
  (7, 'Lavender Whisper', 599, 'Soothing lavender enhanced with delicate herbs for perfect relaxation', 'floral', '/images/placeholder.svg', 50),
  (8, 'Spicy Ember', 729, 'Warm blend of cinnamon, clove, and pepper creating a spicy atmosphere', 'spicy', '/images/placeholder.svg', 50),
  (9, 'Amber Nights', 799, 'Rich combination of amber, vanilla, and tonka bean for a sensual evening', 'sweet', '/images/placeholder.svg', 50),
  (10, 'Green Meadow', 619, 'Fresh blend of cut grass, basil, and mint for a natural outdoor feeling', 'fresh', '/images/placeholder.svg', 50),
  (11, 'Rose Gold', 949, 'Luxurious rose combined with exotic saffron and musk for ultimate sophistication', 'floral', '/images/placeholder.svg', 50),
  (12, 'Coconut Bliss', 549, 'Sweet coconut milk blended with tropical fruits for a paradise escape', 'sweet', '/images/placeholder.svg', 50),
  (13, 'Velvet Musk', 749, 'Elegant white musk with powdery iris and violet for a soft, luxurious touch', 'floral', '/images/placeholder.svg', 50),
  (14, 'Coffee Noir', 699, 'Rich blend of roasted coffee, dark cocoa, and vanilla for coffee lovers', 'sweet', '/images/placeholder.svg', 50),
  (15, 'Citrus Mint Frost', 599, 'Refreshing combination of lime, peppermint, and cool menthol for an invigorating boost', 'fresh', '/images/placeholder.svg', 50);
