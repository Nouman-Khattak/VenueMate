-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Profiles Table (Public metadata)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT,
    email TEXT UNIQUE,
    role TEXT CHECK (role IN ('super_admin', 'owner')) DEFAULT 'owner',
    is_active BOOLEAN DEFAULT TRUE,
    phone_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Halls Table
CREATE TABLE IF NOT EXISTS public.halls (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    owner_id UUID REFERENCES public.profiles(id),
    name TEXT NOT NULL,
    city TEXT,
    address TEXT,
    capacity INTEGER,
    hall_rent NUMERIC(15, 2),
    price_range TEXT,
    description TEXT,
    facilities TEXT[], -- Array of strings
    parking_available BOOLEAN DEFAULT FALSE,
    cover_image TEXT,
    gallery TEXT[],
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Menu Packages Table
CREATE TABLE IF NOT EXISTS public.menu_packages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    hall_id UUID REFERENCES public.halls(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price_per_head NUMERIC(15, 2),
    items TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create Extra Services Table
CREATE TABLE IF NOT EXISTS public.extra_services (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    hall_id UUID REFERENCES public.halls(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price NUMERIC(15, 2),
    pricing_model TEXT, -- e.g., 'per_head', 'fixed'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    hall_id UUID REFERENCES public.halls(id) ON DELETE CASCADE,
    user_id UUID, -- Optional: links to public customer if exists
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    event_type TEXT,
    guest_count INTEGER,
    date DATE NOT NULL,
    slot TEXT NOT NULL,
    total_price NUMERIC(15, 2),
    deposit_amount NUMERIC(15, 2),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    payment_status TEXT DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'partially_paid', 'paid')),
    reviewed_by UUID REFERENCES public.profiles(id),
    reviewed_at TIMESTAMPTZ,
    review_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Create Hall Slots (Double Booking Protection)
CREATE TABLE IF NOT EXISTS public.hall_slots (
    id TEXT PRIMARY KEY, -- format: hallId_date_slot
    hall_id UUID REFERENCES public.halls(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    slot TEXT NOT NULL,
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'locked',
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(hall_id, date, slot)
);

-- 8. Create Payments Table
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    amount NUMERIC(15, 2) NOT NULL,
    method TEXT DEFAULT 'manual',
    status TEXT DEFAULT 'paid',
    reference TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Create Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT,
    type TEXT,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Audit Logs Table
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    actor_id UUID REFERENCES public.profiles(id),
    action TEXT NOT NULL,
    booking_id UUID,
    hall_id UUID,
    amount NUMERIC(15, 2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Subscription Plans Table
CREATE TABLE IF NOT EXISTS public.subscription_plans (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'PKR',
    billing_interval_months INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    easypaisa_instructions TEXT,
    jazzcash_instructions TEXT,
    bank_transfer_instructions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Subscription Payment Submissions Table
CREATE TABLE IF NOT EXISTS public.subscription_payment_submissions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),
    amount NUMERIC(15, 2) NOT NULL,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('easypaisa', 'jazzcash', 'bank_transfer')),
    transaction_id TEXT NOT NULL,
    receipt_path TEXT NOT NULL,
    note TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    rejection_reason TEXT,
    reviewed_by UUID REFERENCES public.profiles(id),
    reviewed_at TIMESTAMPTZ,
    effective_period_start TIMESTAMPTZ,
    effective_period_end TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS subscription_payment_submissions_one_pending_per_owner_idx
ON public.subscription_payment_submissions (owner_id)
WHERE status = 'pending';

-- Extend profiles for owner business settings and subscription access.
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS business_name TEXT,
    ADD COLUMN IF NOT EXISTS business_address TEXT,
    ADD COLUMN IF NOT EXISTS city TEXT,
    ADD COLUMN IF NOT EXISTS company_registration TEXT,
    ADD COLUMN IF NOT EXISTS subscription_plan_id UUID REFERENCES public.subscription_plans(id),
    ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'inactive',
    ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS subscription_last_submission_id UUID REFERENCES public.subscription_payment_submissions(id);

INSERT INTO public.subscription_plans (
    code,
    name,
    amount,
    currency,
    billing_interval_months,
    is_active,
    easypaisa_instructions,
    jazzcash_instructions,
    bank_transfer_instructions
)
VALUES (
    'standard',
    'Standard',
    15000,
    'PKR',
    1,
    TRUE,
    'Send the monthly subscription amount to the configured Easypaisa account and upload the receipt.',
    'Send the monthly subscription amount to the configured JazzCash account and upload the receipt.',
    'Transfer the monthly subscription amount to the configured bank account and upload the receipt.'
)
ON CONFLICT (code) DO NOTHING;

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.halls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extra_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hall_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_payment_submissions ENABLE ROW LEVEL SECURITY;

-- Reset baseline policies before recreating them for the super-admin workspace split
DROP POLICY IF EXISTS "Profiles are viewable by owner" ON public.profiles;
DROP POLICY IF EXISTS "Super admins review owner profiles" ON public.profiles;
DROP POLICY IF EXISTS "Super admins manage owner activation" ON public.profiles;
DROP POLICY IF EXISTS "Subscription plans are visible to admins and owners" ON public.subscription_plans;
DROP POLICY IF EXISTS "Super admins manage subscription plans" ON public.subscription_plans;
DROP POLICY IF EXISTS "Subscription submissions are visible to owner and super admin" ON public.subscription_payment_submissions;
DROP POLICY IF EXISTS "Owners create subscription submissions" ON public.subscription_payment_submissions;
DROP POLICY IF EXISTS "Super admins review subscription submissions" ON public.subscription_payment_submissions;
DROP POLICY IF EXISTS "Owners manage own halls" ON public.halls;
DROP POLICY IF EXISTS "Owners see hall bookings" ON public.bookings;
DROP POLICY IF EXISTS "Owners update hall bookings" ON public.bookings;

-- Profiles: users manage themselves, while super admins can review owner accounts
CREATE POLICY "Profiles are viewable by owner" ON public.profiles
FOR SELECT USING (
    auth.uid() = id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin'
);

CREATE POLICY "Super admins manage owner activation" ON public.profiles
FOR UPDATE USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin'
    AND role = 'owner'
)
WITH CHECK (role = 'owner');

CREATE POLICY "Subscription plans are visible to admins and owners" ON public.subscription_plans
FOR SELECT USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') IN ('super_admin', 'owner')
);

CREATE POLICY "Super admins manage subscription plans" ON public.subscription_plans
FOR ALL USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin'
)
WITH CHECK (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin'
);

CREATE POLICY "Subscription submissions are visible to owner and super admin" ON public.subscription_payment_submissions
FOR SELECT USING (
    auth.uid() = owner_id OR
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin'
);

CREATE POLICY "Owners create subscription submissions" ON public.subscription_payment_submissions
FOR INSERT WITH CHECK (
    auth.uid() = owner_id
);

CREATE POLICY "Super admins review subscription submissions" ON public.subscription_payment_submissions
FOR UPDATE USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin'
)
WITH CHECK (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin'
);

-- Owner-operated data stays owner-only. Super admins no longer browse operational records.
CREATE POLICY "Owners manage own halls" ON public.halls FOR ALL USING (
    auth.uid() = owner_id
) WITH CHECK (auth.uid() = owner_id);

-- Bookings: only owners of the specific hall can review or update them
CREATE POLICY "Owners see hall bookings" ON public.bookings FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.halls WHERE id = hall_id AND owner_id = auth.uid())
);

CREATE POLICY "Owners update hall bookings" ON public.bookings FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.halls WHERE id = hall_id AND owner_id = auth.uid())
);

-- Triggers for User Profiles
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''), 
    COALESCE(NEW.raw_user_meta_data->>'role', 'owner')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

INSERT INTO storage.buckets (id, name, public)
VALUES ('subscription-receipts', 'subscription-receipts', FALSE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Owners upload own subscription receipts" ON storage.objects;
DROP POLICY IF EXISTS "Owners and super admins read subscription receipts" ON storage.objects;

CREATE POLICY "Owners upload own subscription receipts" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'subscription-receipts'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Owners and super admins read subscription receipts" ON storage.objects
FOR SELECT TO authenticated
USING (
    bucket_id = 'subscription-receipts'
    AND (
        auth.uid()::text = (storage.foldername(name))[1]
        OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin'
    )
);

CREATE TABLE IF NOT EXISTS public.decor_packages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    venue_id UUID REFERENCES public.venues(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(15, 2) NOT NULL,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.bookings
    ADD COLUMN IF NOT EXISTS decor_package_id UUID REFERENCES public.decor_packages(id) ON DELETE SET NULL;

ALTER TABLE public.decor_packages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Decor packages are publicly viewable" ON public.decor_packages;
DROP POLICY IF EXISTS "Owners manage own decor packages" ON public.decor_packages;
DROP POLICY IF EXISTS "Owners insert own decor packages" ON public.decor_packages;
DROP POLICY IF EXISTS "Owners update own decor packages" ON public.decor_packages;
DROP POLICY IF EXISTS "Owners delete own decor packages" ON public.decor_packages;

CREATE POLICY "Decor packages are publicly viewable" ON public.decor_packages
FOR SELECT USING (TRUE);

CREATE POLICY "Owners insert own decor packages" ON public.decor_packages
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.venues AS venue
        WHERE venue.id = decor_packages.venue_id
          AND venue.owner_id = auth.uid()
    )
);

CREATE POLICY "Owners update own decor packages" ON public.decor_packages
FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.venues AS venue
        WHERE venue.id = decor_packages.venue_id
          AND venue.owner_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.venues AS venue
        WHERE venue.id = decor_packages.venue_id
          AND venue.owner_id = auth.uid()
    )
);

CREATE POLICY "Owners delete own decor packages" ON public.decor_packages
FOR DELETE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.venues AS venue
        WHERE venue.id = decor_packages.venue_id
          AND venue.owner_id = auth.uid()
    )
);

INSERT INTO storage.buckets (id, name, public)
VALUES ('decor', 'decor', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Owners upload own decor images" ON storage.objects;
DROP POLICY IF EXISTS "Public reads decor images" ON storage.objects;
DROP POLICY IF EXISTS "Owners update own decor images" ON storage.objects;
DROP POLICY IF EXISTS "Owners delete own decor images" ON storage.objects;

CREATE POLICY "Owners upload own decor images" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'decor'
    AND EXISTS (
        SELECT 1
        FROM public.venues AS venue
        WHERE venue.id::text = (storage.foldername(name))[1]
          AND venue.owner_id = auth.uid()
    )
);

CREATE POLICY "Public reads decor images" ON storage.objects
FOR SELECT USING (bucket_id = 'decor');

CREATE POLICY "Owners update own decor images" ON storage.objects
FOR UPDATE TO authenticated
USING (
    bucket_id = 'decor'
    AND EXISTS (
        SELECT 1
        FROM public.venues AS venue
        WHERE venue.id::text = (storage.foldername(name))[1]
          AND venue.owner_id = auth.uid()
    )
)
WITH CHECK (
    bucket_id = 'decor'
    AND EXISTS (
        SELECT 1
        FROM public.venues AS venue
        WHERE venue.id::text = (storage.foldername(name))[1]
          AND venue.owner_id = auth.uid()
    )
);

CREATE POLICY "Owners delete own decor images" ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'decor'
    AND EXISTS (
        SELECT 1
        FROM public.venues AS venue
        WHERE venue.id::text = (storage.foldername(name))[1]
          AND venue.owner_id = auth.uid()
    )
);
