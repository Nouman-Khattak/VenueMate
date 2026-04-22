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

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.halls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extra_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hall_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Reset baseline policies before recreating them for the super-admin workspace split
DROP POLICY IF EXISTS "Profiles are viewable by owner" ON public.profiles;
DROP POLICY IF EXISTS "Super admins review owner profiles" ON public.profiles;
DROP POLICY IF EXISTS "Super admins manage owner activation" ON public.profiles;
DROP POLICY IF EXISTS "Owners manage own halls" ON public.halls;
DROP POLICY IF EXISTS "Owners see hall bookings" ON public.bookings;
DROP POLICY IF EXISTS "Owners update hall bookings" ON public.bookings;

-- Profiles: users manage themselves, while super admins can review owner accounts
CREATE POLICY "Profiles are viewable by owner" ON public.profiles
FOR SELECT USING (
    auth.uid() = id OR (
      (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super_admin'
      AND role = 'owner'
    )
);

CREATE POLICY "Super admins manage owner activation" ON public.profiles
FOR UPDATE USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super_admin'
    AND role = 'owner'
)
WITH CHECK (role = 'owner');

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
