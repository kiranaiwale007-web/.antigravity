-- Vajantri Staging Seed Data
-- Run this in Supabase SQL Editor to preload a test vendor

-- 1. Create a dummy vendor (not yet linked to auth)
INSERT INTO vendors (name, city, price, type, description, contact_email)
VALUES (
    'The Staging Stars', 
    'Mumbai', 
    25000, 
    'Band', 
    'A premium band for staging and testing purposes. We play everything from Jazz to Bollywood.',
    'stars@example.com'
) ON CONFLICT (id) DO NOTHING;

-- 2. Get the ID of the inserted vendor (assuming it's id 1 for simplicity in a fresh DB)
-- Or use a CTE:
WITH new_vendor AS (
    SELECT id FROM vendors WHERE name = 'The Staging Stars' LIMIT 1
)
INSERT INTO services (vendor_id, name, price, description)
SELECT id, 'Wedding Sangeet Package', 25000, 'Full 4-hour performance with sound system.' FROM new_vendor;

WITH new_vendor AS (
    SELECT id FROM vendors WHERE name = 'The Staging Stars' LIMIT 1
)
INSERT INTO vendor_media (vendor_id, file_url, file_type)
SELECT id, 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800', 'image' FROM new_vendor;
