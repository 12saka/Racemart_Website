INSERT INTO users (id, full_name, email, phone, password_hash, role)
VALUES (
  'admin-001',
  'Racemart Admin',
  'admin@racemart.co.ke',
  '+254700000000',
  'racemart-admin-salt:0c49267c785074746b13a6be3661ca5b48d0dbc254755af08e2e1493e3785b08',
  'admin'
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO products (id, name, slug, category, brand, price, old_price, stock, rating, reviews, badge, image, description)
VALUES
('rm-001', 'Samsung Galaxy A35 5G 256GB', 'samsung-galaxy-a35-5g-256gb', 'Phones & Tablets', 'Samsung', 43999, 52999, 18, 4.7, 428, 'Top Deal', 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=80', 'A bright AMOLED display, smooth 5G performance, and dependable all-day battery life.'),
('rm-002', 'Hisense 55 Inch Smart 4K TV', 'hisense-55-inch-smart-4k-tv', 'Electronics', 'Hisense', 58999, 69999, 9, 4.6, 311, 'Flash Sale', 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80', 'Crisp 4K entertainment with built-in streaming apps and rich color.'),
('rm-003', 'Cooking Oil 5L Value Pack', 'cooking-oil-5l-value-pack', 'Supermarket', 'FreshFri', 1549, 1899, 80, 4.8, 650, 'Bulk Save', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80', 'Family-size kitchen essential with reliable quality and great value.'),
('rm-004', 'Nike Revolution Running Shoes', 'nike-revolution-running-shoes', 'Fashion', 'Nike', 6999, 9500, 35, 4.5, 217, 'Limited', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80', 'Lightweight comfort and grip for daily runs, walks, and casual wear.'),
('rm-005', 'Nivea Perfect & Radiant Set', 'nivea-perfect-radiant-set', 'Beauty', 'Nivea', 1899, 2499, 50, 4.3, 86, 'Best Seller', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80', 'A daily skincare kit for smooth, moisturized, and even-looking skin.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO suppliers (id, name, contact_name, email, phone, address, category)
VALUES
('sup-001', 'Apex Auto Distributors', 'John Doe', 'john@apexauto.co.ke', '+254711111111', 'Industrial Area, Nairobi', 'Auto'),
('sup-002', 'Global Electronics Ltd', 'Jane Smith', 'jane@globalelec.co.ke', '+254722222222', 'Mombasa Road, Nairobi', 'Electronics')
ON CONFLICT (id) DO NOTHING;

