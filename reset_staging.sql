-- Vajantri Staging Reset Data
-- Run this to clear all test data

TRUNCATE TABLE bookings CASCADE;
TRUNCATE TABLE vendor_media CASCADE;
TRUNCATE TABLE services CASCADE;
-- TRUNCATE TABLE vendors CASCADE; -- Be careful if you have real vendors
-- Better to delete by a flag or just everything in staging:
DELETE FROM vendors;
DELETE FROM customers;
