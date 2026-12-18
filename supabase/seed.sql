-- ==============================================================================
-- BABOYHUB VILLAREAL, SAMAR — SEED DATA SCRIPT
-- Run AFTER executing supabase/schema.sql in the Supabase SQL Editor.
-- Note: profiles.id references auth.users(id), so real seller accounts are
-- created automatically via handle_new_user() when users sign up.
-- To seed demo listings for a specific signed-up user, replace the UUID below
-- with your user ID from Authentication -> Users in Supabase.
-- ==============================================================================

-- Example: Seed Villareal, Samar listings for an existing auth user
-- Replace '00000000-0000-0000-0000-000000000001' with an actual auth.users.id UUID!

/*
INSERT INTO public.listings (
    seller_id, title, slug, description, breed, category, weight_kg, age_weeks,
    price, negotiable, quantity, province, city, barangay, location, latitude, longitude,
    is_vaccinated, vaccine_details, status, views_count
) VALUES
(
    '00000000-0000-0000-0000-000000000001',
    'High Quality Landrace Piglets (Biik) - Malalakas Kumain, Dewormed & Iron Given',
    'landrace-piglets-biik-central-villareal-samar',
    'Available 15 heads high-grade Landrace piglets. Complete iron shots, vitamins, and 1st deworming done. Pwedeng pumili sa kulungan sa Brgy. Central (Poblacion), Villareal, Samar.',
    'Landrace',
    'piglet',
    14.50,
    6,
    3200.00,
    true,
    15,
    'Samar',
    'Villareal',
    'Central (Poblacion)',
    'Brgy. Central (Poblacion), Villareal, Samar',
    11.5648,
    124.9254,
    true,
    'Iron shot, Parvo-Lepto, Dewormed',
    'available',
    120
),
(
    '00000000-0000-0000-0000-000000000001',
    'Ready-to-Harvest Fatteners (95-105kg) - Magandang Laman, Mababa Backfat',
    'ready-to-harvest-fatteners-guintarcan-villareal-samar',
    '30 heads available commercial fatteners, timbang 95 to 105 kilos. Ready para sa palengke ng Villareal o lechonan. Pickup sa Brgy. Guintarcan, Villareal, Samar.',
    'Large White',
    'fattener',
    100.00,
    20,
    14800.00,
    true,
    30,
    'Samar',
    'Villareal',
    'Guintarcan',
    'Brgy. Guintarcan, Villareal, Samar',
    11.5712,
    124.9411,
    true,
    'Mycoplasma, Hog Cholera, Dewormed',
    'available',
    85
),
(
    '00000000-0000-0000-0000-000000000001',
    'Organic Native Baboy (Baboy Kalan / Damo) Free-Range For Lechon & Breeding',
    'organic-native-baboy-damo-san-andres-villareal-samar',
    'Authentic black native pigs na pinalaki nang free-range sa Brgy. San Andres, Villareal, Samar. Malutong ang balat kapag inilechon at matibay sa sakit.',
    'Native (Baboy Kalan/Damo)',
    'breeder',
    35.00,
    24,
    5500.00,
    false,
    8,
    'Samar',
    'Villareal',
    'San Andres',
    'Brgy. San Andres, Villareal, Samar',
    11.5521,
    124.9498,
    true,
    'Natural immunity, Herbal dewormed',
    'available',
    64
)
ON CONFLICT (slug) DO NOTHING;
*/
