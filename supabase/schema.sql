-- ==============================================================================
-- BABOYHUB VILLAREAL, SAMAR — HARDENED DATABASE SCHEMA & SECURITY POLICIES
-- Execute this script in the Supabase SQL Editor to set up / upgrade the database
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
    phone TEXT CHECK (phone IS NULL OR phone ~ '^[0-9+\-\s()]{7,20}$'),
    role TEXT NOT NULL DEFAULT 'seller' CHECK (role IN ('buyer', 'seller', 'admin')),
    farm_name TEXT CHECK (farm_name IS NULL OR char_length(farm_name) <= 120),
    location TEXT DEFAULT 'Villareal, Samar' CHECK (location IS NULL OR char_length(location) <= 160),
    avatar_url TEXT CHECK (avatar_url IS NULL OR avatar_url ~ '^https://'),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger for updated_at (locked search_path)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER set_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Helper: Safe admin check (SECURITY DEFINER with locked search_path)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$;

-- SECURITY CRITICAL: Prevent self-escalation of role or is_verified on UPDATE
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Allow service_role (auth.uid() IS NULL) or verified admins
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
        IF NEW.role IS DISTINCT FROM OLD.role THEN
            RAISE EXCEPTION 'Permission denied: only administrators may change user roles';
        END IF;
        IF NEW.is_verified IS DISTINCT FROM OLD.is_verified THEN
            RAISE EXCEPTION 'Permission denied: only administrators may change verification status';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_privileged_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_privileged_columns
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.protect_profile_privileged_columns();

-- 2. LISTINGS TABLE (Scoped to Villareal, Samar with strict bounds)
CREATE TABLE IF NOT EXISTS public.listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 5 AND 160),
    slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
    description TEXT NOT NULL CHECK (char_length(trim(description)) BETWEEN 10 AND 3000),
    breed TEXT NOT NULL CHECK (char_length(trim(breed)) BETWEEN 2 AND 80),
    category TEXT NOT NULL CHECK (category IN ('piglet', 'fattener', 'breeder', 'sow', 'boar')),
    weight_kg NUMERIC(6, 2) NOT NULL CHECK (weight_kg > 0 AND weight_kg <= 500),
    age_weeks INTEGER NOT NULL CHECK (age_weeks >= 1 AND age_weeks <= 260),
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 500 AND price <= 250000),
    negotiable BOOLEAN NOT NULL DEFAULT TRUE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 500),
    province TEXT NOT NULL DEFAULT 'Samar' CHECK (province = 'Samar'),
    city TEXT NOT NULL DEFAULT 'Villareal' CHECK (city = 'Villareal'),
    barangay TEXT NOT NULL CHECK (char_length(trim(barangay)) BETWEEN 2 AND 80),
    location TEXT NOT NULL CHECK (char_length(trim(location)) BETWEEN 4 AND 160),
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    is_vaccinated BOOLEAN NOT NULL DEFAULT TRUE,
    vaccine_details TEXT CHECK (vaccine_details IS NULL OR char_length(vaccine_details) <= 300),
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'sold')),
    views_count INTEGER NOT NULL DEFAULT 0 CHECK (views_count >= 0),
    search_vector TSVECTOR,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE TRIGGER set_listings_updated_at
BEFORE UPDATE ON public.listings
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Full-Text Search TSVECTOR trigger (includes barangay)
CREATE OR REPLACE FUNCTION public.listings_search_trigger()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.search_vector :=
        setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.breed, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.category, '')), 'B') ||
        setweight(
            to_tsvector(
                'english',
                COALESCE(NEW.barangay, '') || ' ' ||
                COALESCE(NEW.city, '') || ' ' ||
                COALESCE(NEW.province, '') || ' ' ||
                COALESCE(NEW.location, '')
            ),
            'B'
        ) ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'C');
    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_listings_search_update
BEFORE INSERT OR UPDATE ON public.listings
FOR EACH ROW EXECUTE FUNCTION public.listings_search_trigger();

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_listings_search_vector ON public.listings USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_listings_status ON public.listings (status);
CREATE INDEX IF NOT EXISTS idx_listings_barangay ON public.listings (barangay);
CREATE INDEX IF NOT EXISTS idx_listings_city ON public.listings (city);
CREATE INDEX IF NOT EXISTS idx_listings_breed ON public.listings (breed);
CREATE INDEX IF NOT EXISTS idx_listings_category ON public.listings (category);
CREATE INDEX IF NOT EXISTS idx_listings_price ON public.listings (price);
CREATE INDEX IF NOT EXISTS idx_listings_created_at ON public.listings (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_seller_id ON public.listings (seller_id);

-- 3. LISTING IMAGES TABLE (Restricts URL protocol)
CREATE TABLE IF NOT EXISTS public.listing_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL CHECK (image_url ~ '^(https://|/|data:image/(jpeg|png|webp);base64,)'),
    sort_order INTEGER DEFAULT 0 CHECK (sort_order >= 0 AND sort_order <= 10),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_listing_images_listing_id ON public.listing_images (listing_id);

-- 4. MESSAGES TABLE (Immutable content for dispute safety)
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID REFERENCES public.listings(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL CHECK (char_length(trim(content)) BETWEEN 1 AND 2000),
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (sender_id <> receiver_id)
);

CREATE OR REPLACE FUNCTION public.protect_message_content()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    IF NEW.content IS DISTINCT FROM OLD.content
       OR NEW.sender_id IS DISTINCT FROM OLD.sender_id
       OR NEW.receiver_id IS DISTINCT FROM OLD.receiver_id THEN
        RAISE EXCEPTION 'Permission denied: message content and participants are immutable';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_message_content ON public.messages;
CREATE TRIGGER trg_protect_message_content
BEFORE UPDATE ON public.messages
FOR EACH ROW EXECUTE FUNCTION public.protect_message_content();

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages (listing_id, sender_id, receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages (created_at);

-- 5. REPORTS TABLE
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    reported_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reason TEXT NOT NULL CHECK (char_length(trim(reason)) BETWEEN 3 AND 200),
    details TEXT CHECK (details IS NULL OR char_length(details) <= 1500),
    resolved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_listing_id ON public.reports (listing_id);
CREATE INDEX IF NOT EXISTS idx_reports_resolved ON public.reports (resolved);

-- 6. SAFE AUTOMATIC PROFILE CREATION ON SUPABASE AUTH SIGNUP
-- SECURITY CRITICAL: Never allow 'admin' role from client signup metadata!
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    requested_role TEXT;
    safe_role TEXT;
BEGIN
    requested_role := COALESCE(NEW.raw_user_meta_data->>'role', 'seller');
    IF requested_role IN ('buyer', 'seller') THEN
        safe_role := requested_role;
    ELSE
        safe_role := 'seller';
    END IF;

    INSERT INTO public.profiles (id, full_name, phone, role, farm_name, location, avatar_url, is_verified)
    VALUES (
        NEW.id,
        COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
        NULLIF(trim(NEW.raw_user_meta_data->>'phone'), ''),
        safe_role,
        NULLIF(trim(NEW.raw_user_meta_data->>'farm_name'), ''),
        COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'location'), ''), 'Villareal, Samar'),
        CASE
            WHEN NEW.raw_user_meta_data->>'avatar_url' ~ '^https://' THEN NEW.raw_user_meta_data->>'avatar_url'
            ELSE NULL
        END,
        FALSE
    );
    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Public can view profiles" ON public.profiles;
CREATE POLICY "Public can view profiles" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id AND role IN ('buyer', 'seller') AND is_verified = FALSE);

DROP POLICY IF EXISTS "Users can update own profile or admin can update" ON public.profiles;
CREATE POLICY "Users can update own profile or admin can update" ON public.profiles FOR UPDATE
USING (auth.uid() = id OR public.is_admin())
WITH CHECK (auth.uid() = id OR public.is_admin());

-- Listings Policies
DROP POLICY IF EXISTS "Public read available listings, sellers and admins read all" ON public.listings;
CREATE POLICY "Public read available listings, sellers and admins read all" ON public.listings FOR SELECT
USING (status = 'available' OR auth.uid() = seller_id OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can create listings" ON public.listings;
CREATE POLICY "Authenticated users can create listings" ON public.listings FOR INSERT
WITH CHECK (auth.role() = 'authenticated' AND auth.uid() = seller_id);

DROP POLICY IF EXISTS "Sellers can update own listings, admin can moderate" ON public.listings;
CREATE POLICY "Sellers can update own listings, admin can moderate" ON public.listings FOR UPDATE
USING (auth.uid() = seller_id OR public.is_admin())
WITH CHECK (auth.uid() = seller_id OR public.is_admin());

DROP POLICY IF EXISTS "Sellers can delete own listings, admin can delete" ON public.listings;
CREATE POLICY "Sellers can delete own listings, admin can delete" ON public.listings FOR DELETE
USING (auth.uid() = seller_id OR public.is_admin());

-- Listing Images Policies
DROP POLICY IF EXISTS "Public can view listing images" ON public.listing_images;
CREATE POLICY "Public can view listing images" ON public.listing_images FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.listings
        WHERE listings.id = listing_images.listing_id
          AND (listings.status = 'available' OR listings.seller_id = auth.uid() OR public.is_admin())
    )
);

DROP POLICY IF EXISTS "Listing owner can insert images" ON public.listing_images;
CREATE POLICY "Listing owner can insert images" ON public.listing_images FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.listings
        WHERE listings.id = listing_images.listing_id
          AND (listings.seller_id = auth.uid() OR public.is_admin())
    )
);

DROP POLICY IF EXISTS "Listing owner can delete images" ON public.listing_images;
CREATE POLICY "Listing owner can delete images" ON public.listing_images FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM public.listings
        WHERE listings.id = listing_images.listing_id
          AND (listings.seller_id = auth.uid() OR public.is_admin())
    )
);

-- Messages Policies
DROP POLICY IF EXISTS "Users can view their own messages" ON public.messages;
CREATE POLICY "Users can view their own messages" ON public.messages FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can send messages" ON public.messages;
CREATE POLICY "Users can send messages" ON public.messages FOR INSERT
WITH CHECK (auth.uid() = sender_id AND sender_id <> receiver_id);

DROP POLICY IF EXISTS "Receiver can mark message as read" ON public.messages;
CREATE POLICY "Receiver can mark message as read" ON public.messages FOR UPDATE
USING (auth.uid() = receiver_id)
WITH CHECK (auth.uid() = receiver_id);

-- Reports Policies
DROP POLICY IF EXISTS "Authenticated users can submit reports" ON public.reports;
CREATE POLICY "Authenticated users can submit reports" ON public.reports FOR INSERT
WITH CHECK (auth.uid() = reported_by);

DROP POLICY IF EXISTS "Admins and reporters can view reports" ON public.reports;
CREATE POLICY "Admins and reporters can view reports" ON public.reports FOR SELECT
USING (auth.uid() = reported_by OR public.is_admin());

DROP POLICY IF EXISTS "Only admins can update reports" ON public.reports;
CREATE POLICY "Only admins can update reports" ON public.reports FOR UPDATE
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Only admins can delete reports" ON public.reports;
CREATE POLICY "Only admins can delete reports" ON public.reports FOR DELETE
USING (public.is_admin());
