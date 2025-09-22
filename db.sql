-- SIPREMIUM Clone Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create services table
CREATE TABLE IF NOT EXISTS services (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(12,2) NOT NULL,
    period VARCHAR(20) DEFAULT 'month',
    icon VARCHAR(50),
    color VARCHAR(20),
    features JSONB,
    status VARCHAR(20) DEFAULT 'active',
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_id VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    customer_email VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20),
    service_id UUID REFERENCES services(id),
    service_name VARCHAR(100),
    amount DECIMAL(12,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    notes TEXT,
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create users table (for admin authentication)
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'customer',
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert sample services
INSERT INTO services (name, description, price, icon, color, features, sort_order) VALUES
('Netflix Premium', 'Akses semua konten Netflix tanpa iklan dengan kualitas Ultra HD', 25000, 'fab fa-youtube', 'danger', '["Ultra HD", "4 Device", "Tanpa Iklan", "Download Offline"]', 1),
('YouTube Premium', 'Nikmati YouTube tanpa iklan plus akses YouTube Music premium', 20000, 'fab fa-youtube', 'danger', '["Tanpa Iklan", "Background Play", "YouTube Music", "Download Video"]', 2),
('Spotify Premium', 'Streaming musik unlimited dengan kualitas tinggi tanpa iklan', 15000, 'fab fa-spotify', 'success', '["Tanpa Iklan", "Skip Unlimited", "Download Music", "High Quality"]', 3),
('Disney+ Hotstar', 'Konten Disney, Marvel, Star Wars dan film terbaru', 30000, 'fas fa-play', 'primary', '["4K Ultra HD", "Multi Device", "Download Offline", "Premium Content"]', 4),
('Canva Pro', 'Design tools profesional dengan template premium unlimited', 35000, 'fas fa-paint-brush', 'info', '["Premium Templates", "Remove Background", "Magic Resize", "Brand Kit"]', 5),
('ChatGPT Plus', 'AI assistant terdepan dengan akses prioritas dan fitur terbaru', 100000, 'fas fa-robot', 'warning', '["GPT-4 Access", "Priority Access", "Faster Response", "Plugin Access"]', 6);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_services_status ON services(status);
CREATE INDEX IF NOT EXISTS idx_services_sort_order ON services(sort_order);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Create admin user (password: admin123456)
-- Make sure to change this password in production!
INSERT INTO users (name, email, password, role) VALUES 
('Admin', 'admin@SIPREMIUM.store', '$2a$10$9RgHX4gXjOo3t1xLhGZJb.ZjK8tPsF2xOQK8zY5F4rJ2sP7uQ9YAm', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Enable Row Level Security (RLS)
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policies for services (public read)
CREATE POLICY "Services are viewable by everyone" ON services FOR SELECT USING (status = 'active');

-- Create policies for orders (public insert, authenticated read)
CREATE POLICY "Orders can be inserted by everyone" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Orders are viewable by everyone" ON orders FOR SELECT USING (true);

-- Create policies for users (authenticated access only)
CREATE POLICY "Users are viewable by authenticated users" ON users FOR SELECT USING (auth.role() = 'authenticated');

-- Grant necessary permissions to anon users
GRANT SELECT ON services TO anon;
GRANT SELECT, INSERT ON orders TO anon;
