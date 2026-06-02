-- Plan Karo clean Supabase handoff schema
-- Run this file in the Supabase SQL Editor on a new project.
-- It consolidates the current app schema, including structured decor management
-- and booking-scoped customer/owner chat.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT FALSE;
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Core users, subscriptions, venues, halls
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE,
  role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('super_admin', 'owner')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  phone_number TEXT,
  business_name TEXT,
  business_address TEXT,
  city TEXT,
  company_registration TEXT,
  subscription_plan_id UUID,
  subscription_status TEXT NOT NULL DEFAULT 'inactive'
    CHECK (subscription_status IN ('inactive', 'pending', 'active', 'expired')),
  subscription_started_at TIMESTAMPTZ,
  subscription_expires_at TIMESTAMPTZ,
  subscription_last_submission_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  amount NUMERIC(15, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'PKR',
  billing_interval_months INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  easypaisa_instructions TEXT,
  jazzcash_instructions TEXT,
  bank_transfer_instructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscription_payment_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_subscription_plan_id_fkey'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_subscription_plan_id_fkey
      FOREIGN KEY (subscription_plan_id) REFERENCES public.subscription_plans(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_subscription_last_submission_id_fkey'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_subscription_last_submission_id_fkey
      FOREIGN KEY (subscription_last_submission_id) REFERENCES public.subscription_payment_submissions(id);
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = 'super_admin'
      AND profiles.is_active = TRUE
  );
$$;

CREATE UNIQUE INDEX IF NOT EXISTS subscription_payment_submissions_one_pending_per_owner_idx
ON public.subscription_payment_submissions(owner_id)
WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS public.venues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  city TEXT,
  address TEXT,
  description TEXT,
  cover_image TEXT,
  gallery TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.halls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  capacity INTEGER,
  hall_rent NUMERIC(15, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Menu and services
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.menu_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.menu_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.menu_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_per_head NUMERIC(15, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.package_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES public.menu_packages(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.menu_categories(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(package_id, category_id)
);

CREATE TABLE IF NOT EXISTS public.extra_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price NUMERIC(15, 2) NOT NULL DEFAULT 0,
  pricing_model TEXT NOT NULL DEFAULT 'flat'
    CHECK (pricing_model IN ('flat', 'per_guest', 'fixed', 'per_head')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Structured decor
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.decor_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(15, 2) NOT NULL DEFAULT 0,
  image_url TEXT,
  theme_type TEXT,
  suitable_event_type TEXT,
  base_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
  cover_image_url TEXT,
  short_description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  gallery_images TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.decor_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.decor_package_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES public.decor_packages(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES public.decor_items(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  included_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(package_id, item_id)
);

CREATE TABLE IF NOT EXISTS public.decor_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  extra_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.decor_package_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES public.decor_packages(id) ON DELETE CASCADE,
  addon_id UUID NOT NULL REFERENCES public.decor_addons(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(package_id, addon_id)
);

CREATE TABLE IF NOT EXISTS public.decor_customization_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES public.decor_packages(id) ON DELETE CASCADE,
  option_name TEXT NOT NULL,
  option_type TEXT NOT NULL CHECK (option_type IN ('select', 'radio', 'text')),
  is_required BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.decor_customization_values (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  option_id UUID NOT NULL REFERENCES public.decor_customization_options(id) ON DELETE CASCADE,
  value_label TEXT NOT NULL,
  price_delta NUMERIC(15, 2) NOT NULL DEFAULT 0,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Bookings, payments, invoices, reviews
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hall_id UUID NOT NULL REFERENCES public.halls(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  event_type TEXT,
  guest_count INTEGER NOT NULL DEFAULT 0,
  date DATE NOT NULL,
  slot TEXT NOT NULL CHECK (slot IN ('lunch', 'dinner')),
  total_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
  deposit_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
  menu_package_id UUID REFERENCES public.menu_packages(id) ON DELETE SET NULL,
  decor_package_id UUID REFERENCES public.decor_packages(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled', 'completed')),
  payment_status TEXT NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid', 'pending', 'pending_verification', 'verified', 'partially_paid', 'paid', 'failed', 'refunded', 'rejected')),
  reviewed_by UUID REFERENCES public.profiles(id),
  reviewed_at TIMESTAMPTZ,
  review_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.bookings
  DROP CONSTRAINT IF EXISTS bookings_payment_status_check;

ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_payment_status_check
  CHECK (payment_status IN (
    'unpaid',
    'pending',
    'pending_verification',
    'verified',
    'partially_paid',
    'paid',
    'failed',
    'refunded',
    'rejected'
  ));

CREATE TABLE IF NOT EXISTS public.hall_slots (
  id TEXT PRIMARY KEY,
  hall_id UUID NOT NULL REFERENCES public.halls(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  slot TEXT NOT NULL CHECK (slot IN ('lunch', 'dinner')),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'available', 'blocked')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(hall_id, date, slot)
);

CREATE TABLE IF NOT EXISTS public.booking_menu_selections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  menu_item_id UUID REFERENCES public.menu_items(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.booking_decor_selections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  decor_package_id UUID REFERENCES public.decor_packages(id) ON DELETE SET NULL,
  package_name TEXT NOT NULL,
  base_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
  addons_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
  customization_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
  final_decor_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.booking_decor_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_decor_selection_id UUID NOT NULL REFERENCES public.booking_decor_selections(id) ON DELETE CASCADE,
  decor_addon_id UUID REFERENCES public.decor_addons(id) ON DELETE SET NULL,
  addon_name TEXT NOT NULL,
  category TEXT,
  price NUMERIC(15, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.booking_decor_customizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_decor_selection_id UUID NOT NULL REFERENCES public.booking_decor_selections(id) ON DELETE CASCADE,
  customization_option_id UUID REFERENCES public.decor_customization_options(id) ON DELETE SET NULL,
  customization_value_id UUID REFERENCES public.decor_customization_values(id) ON DELETE SET NULL,
  option_name TEXT NOT NULL,
  selected_value TEXT NOT NULL,
  price_delta NUMERIC(15, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
  method TEXT NOT NULL DEFAULT 'manual',
  status TEXT NOT NULL DEFAULT 'paid'
    CHECK (status IN ('pending', 'pending_verification', 'verified', 'paid', 'failed', 'refunded', 'rejected')),
  reference TEXT,
  payment_note TEXT,
  receipt_url TEXT,
  receipt_path TEXT,
  verified_by UUID REFERENCES public.profiles(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS receipt_path TEXT;

CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL UNIQUE,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'cancelled')),
  total_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT,
  type TEXT,
  link_url TEXT,
  metadata JSONB NOT NULL DEFAULT '{}',
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS link_url TEXT,
  ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS public.booking_chat_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  last_message_at TIMESTAMPTZ,
  last_message_body TEXT,
  last_message_sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_last_read_at TIMESTAMPTZ,
  owner_last_read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.booking_chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES public.booking_chat_threads(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(trim(body)) BETWEEN 1 AND 2000),
  read_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id),
  action TEXT NOT NULL,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  hall_id UUID REFERENCES public.halls(id) ON DELETE SET NULL,
  amount NUMERIC(15, 2),
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS venues_owner_id_idx ON public.venues(owner_id);
CREATE INDEX IF NOT EXISTS halls_venue_id_idx ON public.halls(venue_id);
CREATE INDEX IF NOT EXISTS menu_items_venue_id_idx ON public.menu_items(venue_id);
CREATE INDEX IF NOT EXISTS menu_items_category_id_idx ON public.menu_items(category_id);
CREATE INDEX IF NOT EXISTS menu_packages_venue_id_idx ON public.menu_packages(venue_id);
CREATE INDEX IF NOT EXISTS package_slots_package_id_idx ON public.package_slots(package_id);
CREATE INDEX IF NOT EXISTS extra_services_venue_id_idx ON public.extra_services(venue_id);
CREATE INDEX IF NOT EXISTS decor_packages_venue_id_idx ON public.decor_packages(venue_id);
CREATE INDEX IF NOT EXISTS decor_items_venue_id_idx ON public.decor_items(venue_id);
CREATE INDEX IF NOT EXISTS decor_package_items_package_id_idx ON public.decor_package_items(package_id);
CREATE INDEX IF NOT EXISTS decor_package_items_item_id_idx ON public.decor_package_items(item_id);
CREATE INDEX IF NOT EXISTS decor_addons_venue_id_idx ON public.decor_addons(venue_id);
CREATE INDEX IF NOT EXISTS decor_package_addons_package_id_idx ON public.decor_package_addons(package_id);
CREATE INDEX IF NOT EXISTS decor_package_addons_addon_id_idx ON public.decor_package_addons(addon_id);
CREATE INDEX IF NOT EXISTS decor_customization_options_package_id_idx ON public.decor_customization_options(package_id);
CREATE INDEX IF NOT EXISTS decor_customization_values_option_id_idx ON public.decor_customization_values(option_id);
CREATE INDEX IF NOT EXISTS bookings_hall_id_idx ON public.bookings(hall_id);
CREATE INDEX IF NOT EXISTS bookings_user_id_idx ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS bookings_date_slot_idx ON public.bookings(date, slot);
CREATE INDEX IF NOT EXISTS hall_slots_hall_date_slot_idx ON public.hall_slots(hall_id, date, slot);
CREATE INDEX IF NOT EXISTS booking_menu_selections_booking_id_idx ON public.booking_menu_selections(booking_id);
CREATE INDEX IF NOT EXISTS booking_decor_selections_booking_id_idx ON public.booking_decor_selections(booking_id);
CREATE INDEX IF NOT EXISTS booking_decor_addons_selection_id_idx ON public.booking_decor_addons(booking_decor_selection_id);
CREATE INDEX IF NOT EXISTS booking_decor_customizations_selection_id_idx ON public.booking_decor_customizations(booking_decor_selection_id);
CREATE INDEX IF NOT EXISTS payments_booking_id_idx ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS booking_chat_threads_booking_id_idx ON public.booking_chat_threads(booking_id);
CREATE INDEX IF NOT EXISTS booking_chat_threads_customer_id_idx ON public.booking_chat_threads(customer_id);
CREATE INDEX IF NOT EXISTS booking_chat_threads_owner_id_idx ON public.booking_chat_threads(owner_id);
CREATE INDEX IF NOT EXISTS booking_chat_threads_last_message_at_idx ON public.booking_chat_threads(last_message_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS booking_chat_messages_thread_created_idx ON public.booking_chat_messages(thread_id, created_at);
CREATE INDEX IF NOT EXISTS booking_chat_messages_sender_id_idx ON public.booking_chat_messages(sender_id);
CREATE INDEX IF NOT EXISTS reviews_venue_id_idx ON public.reviews(venue_id);

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_subscription_plans_updated_at ON public.subscription_plans;
CREATE TRIGGER set_subscription_plans_updated_at
BEFORE UPDATE ON public.subscription_plans
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_subscription_submissions_updated_at ON public.subscription_payment_submissions;
CREATE TRIGGER set_subscription_submissions_updated_at
BEFORE UPDATE ON public.subscription_payment_submissions
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_venues_updated_at ON public.venues;
CREATE TRIGGER set_venues_updated_at
BEFORE UPDATE ON public.venues
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_halls_updated_at ON public.halls;
CREATE TRIGGER set_halls_updated_at
BEFORE UPDATE ON public.halls
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_menu_items_updated_at ON public.menu_items;
CREATE TRIGGER set_menu_items_updated_at
BEFORE UPDATE ON public.menu_items
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_menu_packages_updated_at ON public.menu_packages;
CREATE TRIGGER set_menu_packages_updated_at
BEFORE UPDATE ON public.menu_packages
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_extra_services_updated_at ON public.extra_services;
CREATE TRIGGER set_extra_services_updated_at
BEFORE UPDATE ON public.extra_services
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_decor_packages_updated_at ON public.decor_packages;
CREATE TRIGGER set_decor_packages_updated_at
BEFORE UPDATE ON public.decor_packages
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_decor_items_updated_at ON public.decor_items;
CREATE TRIGGER set_decor_items_updated_at
BEFORE UPDATE ON public.decor_items
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_decor_addons_updated_at ON public.decor_addons;
CREATE TRIGGER set_decor_addons_updated_at
BEFORE UPDATE ON public.decor_addons
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_decor_customization_options_updated_at ON public.decor_customization_options;
CREATE TRIGGER set_decor_customization_options_updated_at
BEFORE UPDATE ON public.decor_customization_options
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_bookings_updated_at ON public.bookings;
CREATE TRIGGER set_bookings_updated_at
BEFORE UPDATE ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_booking_chat_threads_updated_at ON public.booking_chat_threads;
CREATE TRIGGER set_booking_chat_threads_updated_at
BEFORE UPDATE ON public.booking_chat_threads
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.sync_booking_payment_status_from_payment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'pending_verification'
     AND (
       NULLIF(NEW.receipt_url, '') IS NOT NULL
       OR NULLIF(NEW.receipt_path, '') IS NOT NULL
     ) THEN
    UPDATE public.bookings
    SET payment_status = 'pending_verification'
    WHERE id = NEW.booking_id
      AND payment_status <> 'paid';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sync_booking_payment_status_from_payment ON public.payments;
CREATE TRIGGER sync_booking_payment_status_from_payment
AFTER INSERT ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.sync_booking_payment_status_from_payment();

DROP TRIGGER IF EXISTS set_invoices_updated_at ON public.invoices;
CREATE TRIGGER set_invoices_updated_at
BEFORE UPDATE ON public.invoices
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'owner')
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    full_name = COALESCE(public.profiles.full_name, EXCLUDED.full_name),
    role = COALESCE(public.profiles.role, EXCLUDED.role),
    updated_at = NOW();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.create_owner_account(
  owner_email TEXT,
  owner_password TEXT,
  owner_full_name TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  new_user_id UUID := gen_random_uuid();
  requester_is_admin BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = 'super_admin'
      AND profiles.is_active = TRUE
  )
  INTO requester_is_admin;

  IF NOT requester_is_admin THEN
    RAISE EXCEPTION 'Only active super admins can provision owner accounts.';
  END IF;

  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = lower(owner_email)) THEN
    RAISE EXCEPTION 'User with email % already exists', owner_email;
  END IF;

  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  )
  VALUES (
    '00000000-0000-0000-0000-000000000000',
    new_user_id,
    'authenticated',
    'authenticated',
    owner_email,
    crypt(owner_password, gen_salt('bf')),
    NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('role', 'owner', 'full_name', owner_full_name),
    NOW(),
    NOW(),
    '',
    '',
    '',
    ''
  );

  INSERT INTO auth.identities (
    id,
    provider_id,
    user_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  )
  VALUES (
    gen_random_uuid(),
    new_user_id::text,
    new_user_id,
    jsonb_build_object('sub', new_user_id::text, 'email', owner_email, 'email_verified', TRUE),
    'email',
    NOW(),
    NOW(),
    NOW()
  );

  INSERT INTO public.profiles (id, email, full_name, role, is_active)
  VALUES (new_user_id, owner_email, owner_full_name, 'owner', TRUE)
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    role = 'owner',
    is_active = TRUE,
    updated_at = NOW();

  RETURN jsonb_build_object(
    'id', new_user_id,
    'email', owner_email,
    'full_name', owner_full_name,
    'role', 'owner'
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_owner_account(TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_owner_account(TEXT, TEXT, TEXT) TO authenticated;

-- First admin handoff note:
-- Create the first admin user from Supabase Auth, then promote that profile:
-- UPDATE public.profiles SET role = 'super_admin', is_active = TRUE WHERE email = 'admin@example.com';

-- ---------------------------------------------------------------------------
-- Seed reference rows
-- ---------------------------------------------------------------------------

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
ON CONFLICT (code) DO UPDATE
SET
  amount = EXCLUDED.amount,
  currency = EXCLUDED.currency,
  billing_interval_months = EXCLUDED.billing_interval_months,
  easypaisa_instructions = EXCLUDED.easypaisa_instructions,
  jazzcash_instructions = EXCLUDED.jazzcash_instructions,
  bank_transfer_instructions = EXCLUDED.bank_transfer_instructions,
  updated_at = NOW();

INSERT INTO public.menu_categories (name, display_order)
VALUES
  ('Starter', 10),
  ('Main Course', 20),
  ('Rice', 30),
  ('Dessert', 40),
  ('Drink', 50),
  ('Salad', 60)
ON CONFLICT (name) DO UPDATE
SET display_order = EXCLUDED.display_order;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_payment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.halls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extra_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_package_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_package_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_customization_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_customization_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hall_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_menu_selections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_decor_selections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_decor_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_decor_customizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_chat_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles are visible to self and super admins" ON public.profiles;
CREATE POLICY "Profiles are visible to self and super admins" ON public.profiles
FOR SELECT TO authenticated
USING (id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile" ON public.profiles
FOR UPDATE TO authenticated
USING (id = auth.uid() OR public.is_super_admin())
WITH CHECK (id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Subscription plans are readable" ON public.subscription_plans;
CREATE POLICY "Subscription plans are readable" ON public.subscription_plans
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Super admins manage subscription plans" ON public.subscription_plans;
CREATE POLICY "Super admins manage subscription plans" ON public.subscription_plans
FOR ALL TO authenticated
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Owners and admins read subscription submissions" ON public.subscription_payment_submissions;
CREATE POLICY "Owners and admins read subscription submissions" ON public.subscription_payment_submissions
FOR SELECT TO authenticated
USING (owner_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Owners create subscription submissions" ON public.subscription_payment_submissions;
CREATE POLICY "Owners create subscription submissions" ON public.subscription_payment_submissions
FOR INSERT TO authenticated
WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "Super admins review subscription submissions" ON public.subscription_payment_submissions;
CREATE POLICY "Super admins review subscription submissions" ON public.subscription_payment_submissions
FOR UPDATE TO authenticated
USING (owner_id = auth.uid() OR public.is_super_admin())
WITH CHECK (owner_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Venues are publicly readable" ON public.venues;
CREATE POLICY "Venues are publicly readable" ON public.venues
FOR SELECT USING (status = 'active' OR owner_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Owners manage own venues" ON public.venues;
CREATE POLICY "Owners manage own venues" ON public.venues
FOR ALL TO authenticated
USING (owner_id = auth.uid() OR public.is_super_admin())
WITH CHECK (owner_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Halls are publicly readable" ON public.halls;
CREATE POLICY "Halls are publicly readable" ON public.halls
FOR SELECT USING (
  status = 'active'
  OR EXISTS (
    SELECT 1 FROM public.venues
    WHERE venues.id = halls.venue_id
      AND (venues.owner_id = auth.uid() OR public.is_super_admin())
  )
);

DROP POLICY IF EXISTS "Owners manage own halls" ON public.halls;
CREATE POLICY "Owners manage own halls" ON public.halls
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = halls.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = halls.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Menu categories are readable" ON public.menu_categories;
CREATE POLICY "Menu categories are readable" ON public.menu_categories
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Super admins manage menu categories" ON public.menu_categories;
CREATE POLICY "Super admins manage menu categories" ON public.menu_categories
FOR ALL TO authenticated
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Menu items are publicly readable" ON public.menu_items;
CREATE POLICY "Menu items are publicly readable" ON public.menu_items
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage menu items" ON public.menu_items;
CREATE POLICY "Owners manage menu items" ON public.menu_items
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = menu_items.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = menu_items.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Menu packages are publicly readable" ON public.menu_packages;
CREATE POLICY "Menu packages are publicly readable" ON public.menu_packages
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage menu packages" ON public.menu_packages;
CREATE POLICY "Owners manage menu packages" ON public.menu_packages
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = menu_packages.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = menu_packages.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Package slots are publicly readable" ON public.package_slots;
CREATE POLICY "Package slots are publicly readable" ON public.package_slots
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage package slots" ON public.package_slots;
CREATE POLICY "Owners manage package slots" ON public.package_slots
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.menu_packages
  JOIN public.venues ON venues.id = menu_packages.venue_id
  WHERE menu_packages.id = package_slots.package_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1
  FROM public.menu_packages
  JOIN public.venues ON venues.id = menu_packages.venue_id
  WHERE menu_packages.id = package_slots.package_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Extra services are publicly readable" ON public.extra_services;
CREATE POLICY "Extra services are publicly readable" ON public.extra_services
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage extra services" ON public.extra_services;
CREATE POLICY "Owners manage extra services" ON public.extra_services
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = extra_services.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = extra_services.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Decor packages are publicly readable" ON public.decor_packages;
CREATE POLICY "Decor packages are publicly readable" ON public.decor_packages
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage decor packages" ON public.decor_packages;
CREATE POLICY "Owners manage decor packages" ON public.decor_packages
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = decor_packages.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = decor_packages.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Decor items are publicly readable" ON public.decor_items;
CREATE POLICY "Decor items are publicly readable" ON public.decor_items
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage decor items" ON public.decor_items;
CREATE POLICY "Owners manage decor items" ON public.decor_items
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = decor_items.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = decor_items.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Decor package items are publicly readable" ON public.decor_package_items;
CREATE POLICY "Decor package items are publicly readable" ON public.decor_package_items
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage decor package items" ON public.decor_package_items;
CREATE POLICY "Owners manage decor package items" ON public.decor_package_items
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.decor_packages
  JOIN public.venues ON venues.id = decor_packages.venue_id
  WHERE decor_packages.id = decor_package_items.package_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1
  FROM public.decor_packages
  JOIN public.venues ON venues.id = decor_packages.venue_id
  WHERE decor_packages.id = decor_package_items.package_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Decor addons are publicly readable" ON public.decor_addons;
CREATE POLICY "Decor addons are publicly readable" ON public.decor_addons
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage decor addons" ON public.decor_addons;
CREATE POLICY "Owners manage decor addons" ON public.decor_addons
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = decor_addons.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.venues
  WHERE venues.id = decor_addons.venue_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Decor package addons are publicly readable" ON public.decor_package_addons;
CREATE POLICY "Decor package addons are publicly readable" ON public.decor_package_addons
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage decor package addons" ON public.decor_package_addons;
CREATE POLICY "Owners manage decor package addons" ON public.decor_package_addons
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.decor_packages
  JOIN public.venues ON venues.id = decor_packages.venue_id
  WHERE decor_packages.id = decor_package_addons.package_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1
  FROM public.decor_packages
  JOIN public.venues ON venues.id = decor_packages.venue_id
  WHERE decor_packages.id = decor_package_addons.package_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Decor customization options are publicly readable" ON public.decor_customization_options;
CREATE POLICY "Decor customization options are publicly readable" ON public.decor_customization_options
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage decor customization options" ON public.decor_customization_options;
CREATE POLICY "Owners manage decor customization options" ON public.decor_customization_options
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.decor_packages
  JOIN public.venues ON venues.id = decor_packages.venue_id
  WHERE decor_packages.id = decor_customization_options.package_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1
  FROM public.decor_packages
  JOIN public.venues ON venues.id = decor_packages.venue_id
  WHERE decor_packages.id = decor_customization_options.package_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Decor customization values are publicly readable" ON public.decor_customization_values;
CREATE POLICY "Decor customization values are publicly readable" ON public.decor_customization_values
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage decor customization values" ON public.decor_customization_values;
CREATE POLICY "Owners manage decor customization values" ON public.decor_customization_values
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.decor_customization_options
  JOIN public.decor_packages ON decor_packages.id = decor_customization_options.package_id
  JOIN public.venues ON venues.id = decor_packages.venue_id
  WHERE decor_customization_options.id = decor_customization_values.option_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1
  FROM public.decor_customization_options
  JOIN public.decor_packages ON decor_packages.id = decor_customization_options.package_id
  JOIN public.venues ON venues.id = decor_packages.venue_id
  WHERE decor_customization_options.id = decor_customization_values.option_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Customers and owners read bookings" ON public.bookings;
CREATE POLICY "Customers and owners read bookings" ON public.bookings
FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR public.is_super_admin()
  OR EXISTS (
    SELECT 1
    FROM public.halls
    JOIN public.venues ON venues.id = halls.venue_id
    WHERE halls.id = bookings.hall_id
      AND venues.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Customers create own bookings" ON public.bookings;
CREATE POLICY "Customers create own bookings" ON public.bookings
FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Owners update venue bookings" ON public.bookings;
CREATE POLICY "Owners update venue bookings" ON public.bookings
FOR UPDATE TO authenticated
USING (
  public.is_super_admin()
  OR EXISTS (
    SELECT 1
    FROM public.halls
    JOIN public.venues ON venues.id = halls.venue_id
    WHERE halls.id = bookings.hall_id
      AND venues.owner_id = auth.uid()
  )
)
WITH CHECK (
  public.is_super_admin()
  OR EXISTS (
    SELECT 1
    FROM public.halls
    JOIN public.venues ON venues.id = halls.venue_id
    WHERE halls.id = bookings.hall_id
      AND venues.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Hall slots are readable" ON public.hall_slots;
CREATE POLICY "Hall slots are readable" ON public.hall_slots
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Owners manage hall slots" ON public.hall_slots;
CREATE POLICY "Owners manage hall slots" ON public.hall_slots
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.halls
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE halls.id = hall_slots.hall_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1
  FROM public.halls
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE halls.id = hall_slots.hall_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Customers and owners read booking menu selections" ON public.booking_menu_selections;
CREATE POLICY "Customers and owners read booking menu selections" ON public.booking_menu_selections
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.bookings
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE bookings.id = booking_menu_selections.booking_id
    AND (bookings.user_id = auth.uid() OR venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Customers insert own booking menu selections" ON public.booking_menu_selections;
CREATE POLICY "Customers insert own booking menu selections" ON public.booking_menu_selections
FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.bookings
  WHERE bookings.id = booking_menu_selections.booking_id
    AND bookings.user_id = auth.uid()
));

DROP POLICY IF EXISTS "Customers and owners read booking decor selections" ON public.booking_decor_selections;
CREATE POLICY "Customers and owners read booking decor selections" ON public.booking_decor_selections
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.bookings
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE bookings.id = booking_decor_selections.booking_id
    AND (bookings.user_id = auth.uid() OR venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Customers insert own booking decor selections" ON public.booking_decor_selections;
CREATE POLICY "Customers insert own booking decor selections" ON public.booking_decor_selections
FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.bookings
  WHERE bookings.id = booking_decor_selections.booking_id
    AND bookings.user_id = auth.uid()
));

DROP POLICY IF EXISTS "Customers and owners read booking decor addons" ON public.booking_decor_addons;
CREATE POLICY "Customers and owners read booking decor addons" ON public.booking_decor_addons
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.booking_decor_selections
  JOIN public.bookings ON bookings.id = booking_decor_selections.booking_id
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE booking_decor_selections.id = booking_decor_addons.booking_decor_selection_id
    AND (bookings.user_id = auth.uid() OR venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Customers insert own booking decor addons" ON public.booking_decor_addons;
CREATE POLICY "Customers insert own booking decor addons" ON public.booking_decor_addons
FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1
  FROM public.booking_decor_selections
  JOIN public.bookings ON bookings.id = booking_decor_selections.booking_id
  WHERE booking_decor_selections.id = booking_decor_addons.booking_decor_selection_id
    AND bookings.user_id = auth.uid()
));

DROP POLICY IF EXISTS "Customers and owners read booking decor customizations" ON public.booking_decor_customizations;
CREATE POLICY "Customers and owners read booking decor customizations" ON public.booking_decor_customizations
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.booking_decor_selections
  JOIN public.bookings ON bookings.id = booking_decor_selections.booking_id
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE booking_decor_selections.id = booking_decor_customizations.booking_decor_selection_id
    AND (bookings.user_id = auth.uid() OR venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Customers insert own booking decor customizations" ON public.booking_decor_customizations;
CREATE POLICY "Customers insert own booking decor customizations" ON public.booking_decor_customizations
FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1
  FROM public.booking_decor_selections
  JOIN public.bookings ON bookings.id = booking_decor_selections.booking_id
  WHERE booking_decor_selections.id = booking_decor_customizations.booking_decor_selection_id
    AND bookings.user_id = auth.uid()
));

DROP POLICY IF EXISTS "Customers and owners read payments" ON public.payments;
CREATE POLICY "Customers and owners read payments" ON public.payments
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.bookings
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE bookings.id = payments.booking_id
    AND (bookings.user_id = auth.uid() OR venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Customers create own payments" ON public.payments;
CREATE POLICY "Customers create own payments" ON public.payments
FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.bookings
  WHERE bookings.id = payments.booking_id
    AND bookings.user_id = auth.uid()
));

DROP POLICY IF EXISTS "Owners update booking payments" ON public.payments;
CREATE POLICY "Owners update booking payments" ON public.payments
FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.bookings
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE bookings.id = payments.booking_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1
  FROM public.bookings
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE bookings.id = payments.booking_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Participants read booking chat threads" ON public.booking_chat_threads;
CREATE POLICY "Participants read booking chat threads" ON public.booking_chat_threads
FOR SELECT TO authenticated
USING (
  customer_id = auth.uid()
  OR owner_id = auth.uid()
  OR public.is_super_admin()
);

DROP POLICY IF EXISTS "Participants read booking chat messages" ON public.booking_chat_messages;
CREATE POLICY "Participants read booking chat messages" ON public.booking_chat_messages
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.booking_chat_threads
  WHERE booking_chat_threads.id = booking_chat_messages.thread_id
    AND (
      booking_chat_threads.customer_id = auth.uid()
      OR booking_chat_threads.owner_id = auth.uid()
      OR public.is_super_admin()
    )
));

DROP POLICY IF EXISTS "Customers and owners read invoices" ON public.invoices;
CREATE POLICY "Customers and owners read invoices" ON public.invoices
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.bookings
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE bookings.id = invoices.booking_id
    AND (bookings.user_id = auth.uid() OR venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Owners manage invoices" ON public.invoices;
CREATE POLICY "Owners manage invoices" ON public.invoices
FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1
  FROM public.bookings
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE bookings.id = invoices.booking_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
))
WITH CHECK (EXISTS (
  SELECT 1
  FROM public.bookings
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE bookings.id = invoices.booking_id
    AND (venues.owner_id = auth.uid() OR public.is_super_admin())
));

DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
CREATE POLICY "Users read own notifications" ON public.notifications
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
CREATE POLICY "Users update own notifications" ON public.notifications
FOR UPDATE TO authenticated
USING (user_id = auth.uid() OR public.is_super_admin())
WITH CHECK (user_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Authenticated users create notifications" ON public.notifications;
CREATE POLICY "Authenticated users create notifications" ON public.notifications
FOR INSERT TO authenticated
WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Audit logs visible to actor and super admin" ON public.audit_logs;
CREATE POLICY "Audit logs visible to actor and super admin" ON public.audit_logs
FOR SELECT TO authenticated
USING (actor_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Authenticated users create audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated users create audit logs" ON public.audit_logs
FOR INSERT TO authenticated
WITH CHECK (actor_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Reviews are publicly readable" ON public.reviews;
CREATE POLICY "Reviews are publicly readable" ON public.reviews
FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Customers create own reviews" ON public.reviews;
CREATE POLICY "Customers create own reviews" ON public.reviews
FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.start_booking_chat(target_booking_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_user_id UUID := auth.uid();
  booking_record RECORD;
  thread_id UUID;
BEGIN
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT
    bookings.id AS booking_id,
    bookings.user_id AS customer_id,
    bookings.status AS booking_status,
    venues.id AS venue_id,
    venues.owner_id AS owner_id
  INTO booking_record
  FROM public.bookings
  JOIN public.halls ON halls.id = bookings.hall_id
  JOIN public.venues ON venues.id = halls.venue_id
  WHERE bookings.id = target_booking_id;

  IF booking_record.booking_id IS NULL THEN
    RAISE EXCEPTION 'Booking not found';
  END IF;

  IF booking_record.customer_id IS NULL THEN
    RAISE EXCEPTION 'Booking must belong to an authenticated customer';
  END IF;

  IF current_user_id <> booking_record.customer_id
     AND current_user_id <> booking_record.owner_id
     AND NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  IF booking_record.booking_status <> 'approved' THEN
    RAISE EXCEPTION 'Chat is available only after booking approval';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.payments
    WHERE payments.booking_id = target_booking_id
      AND payments.status <> 'rejected'
      AND (
        NULLIF(payments.receipt_url, '') IS NOT NULL
        OR NULLIF(payments.receipt_path, '') IS NOT NULL
      )
  ) THEN
    RAISE EXCEPTION 'Upload payment proof before starting chat';
  END IF;

  INSERT INTO public.booking_chat_threads (
    booking_id,
    customer_id,
    owner_id,
    venue_id,
    customer_last_read_at,
    owner_last_read_at
  )
  VALUES (
    booking_record.booking_id,
    booking_record.customer_id,
    booking_record.owner_id,
    booking_record.venue_id,
    CASE WHEN current_user_id = booking_record.customer_id THEN NOW() ELSE NULL END,
    CASE WHEN current_user_id = booking_record.owner_id THEN NOW() ELSE NULL END
  )
  ON CONFLICT (booking_id) DO UPDATE
    SET updated_at = NOW()
  RETURNING id INTO thread_id;

  IF current_user_id = booking_record.customer_id THEN
    INSERT INTO public.notifications (user_id, title, body, type, link_url, metadata)
    VALUES (
      booking_record.owner_id,
      'New customer chat',
      'A customer opened a booking chat after uploading payment proof.',
      'chat',
      '/messages/' || thread_id::TEXT,
      jsonb_build_object('threadId', thread_id, 'bookingId', booking_record.booking_id)
    );
  END IF;

  RETURN thread_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.send_booking_chat_message(target_thread_id UUID, message_body TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_user_id UUID := auth.uid();
  trimmed_body TEXT := trim(message_body);
  thread_record RECORD;
  message_id UUID;
  recipient_id UUID;
  sender_is_customer BOOLEAN;
BEGIN
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF trimmed_body IS NULL OR char_length(trimmed_body) = 0 OR char_length(trimmed_body) > 2000 THEN
    RAISE EXCEPTION 'Message must be between 1 and 2000 characters';
  END IF;

  SELECT *
  INTO thread_record
  FROM public.booking_chat_threads
  WHERE id = target_thread_id;

  IF thread_record.id IS NULL THEN
    RAISE EXCEPTION 'Thread not found';
  END IF;

  IF current_user_id = thread_record.customer_id THEN
    recipient_id := thread_record.owner_id;
    sender_is_customer := TRUE;
  ELSIF current_user_id = thread_record.owner_id THEN
    recipient_id := thread_record.customer_id;
    sender_is_customer := FALSE;
  ELSE
    RAISE EXCEPTION 'Forbidden';
  END IF;

  INSERT INTO public.booking_chat_messages (thread_id, sender_id, body)
  VALUES (target_thread_id, current_user_id, trimmed_body)
  RETURNING id INTO message_id;

  UPDATE public.booking_chat_threads
  SET
    last_message_at = NOW(),
    last_message_body = trimmed_body,
    last_message_sender_id = current_user_id,
    customer_last_read_at = CASE WHEN sender_is_customer THEN NOW() ELSE customer_last_read_at END,
    owner_last_read_at = CASE WHEN sender_is_customer THEN owner_last_read_at ELSE NOW() END
  WHERE id = target_thread_id;

  INSERT INTO public.notifications (user_id, title, body, type, link_url, metadata)
  VALUES (
    recipient_id,
    'New booking message',
    CASE WHEN char_length(trimmed_body) > 120 THEN left(trimmed_body, 117) || '...' ELSE trimmed_body END,
    'chat',
    CASE WHEN sender_is_customer THEN '/messages/' || target_thread_id::TEXT ELSE '/history/' || thread_record.booking_id::TEXT || '/chat' END,
    jsonb_build_object('threadId', target_thread_id, 'bookingId', thread_record.booking_id, 'messageId', message_id)
  );

  RETURN message_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.mark_booking_chat_read(target_thread_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_user_id UUID := auth.uid();
  thread_record RECORD;
BEGIN
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT *
  INTO thread_record
  FROM public.booking_chat_threads
  WHERE id = target_thread_id;

  IF thread_record.id IS NULL THEN
    RAISE EXCEPTION 'Thread not found';
  END IF;

  IF current_user_id = thread_record.customer_id THEN
    UPDATE public.booking_chat_threads
    SET customer_last_read_at = NOW()
    WHERE id = target_thread_id;

    UPDATE public.booking_chat_messages
    SET read_at = COALESCE(read_at, NOW())
    WHERE thread_id = target_thread_id
      AND sender_id <> current_user_id;
  ELSIF current_user_id = thread_record.owner_id THEN
    UPDATE public.booking_chat_threads
    SET owner_last_read_at = NOW()
    WHERE id = target_thread_id;

    UPDATE public.booking_chat_messages
    SET read_at = COALESCE(read_at, NOW())
    WHERE thread_id = target_thread_id
      AND sender_id <> current_user_id;
  ELSE
    RAISE EXCEPTION 'Forbidden';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.start_booking_chat(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.send_booking_chat_message(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_booking_chat_read(UUID) TO authenticated;

-- ---------------------------------------------------------------------------
-- Storage buckets and policies
-- ---------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('venues', 'venues', TRUE),
  ('dishes', 'dishes', TRUE),
  ('decor', 'decor', TRUE),
  ('subscription-receipts', 'subscription-receipts', FALSE),
  ('payment-receipts', 'payment-receipts', FALSE)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public;

DROP POLICY IF EXISTS "Public read venue media" ON storage.objects;
CREATE POLICY "Public read venue media" ON storage.objects
FOR SELECT USING (bucket_id IN ('venues', 'dishes', 'decor'));

DROP POLICY IF EXISTS "Owners upload venue media" ON storage.objects;
CREATE POLICY "Owners upload venue media" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  (bucket_id = 'venues' AND auth.uid()::text = (storage.foldername(storage.objects.name))[1])
  OR (bucket_id = 'decor' AND auth.uid()::text = (storage.foldername(storage.objects.name))[1])
  OR (
    bucket_id = 'dishes'
    AND EXISTS (
      SELECT 1 FROM public.venues
      WHERE venues.id::text = (storage.foldername(storage.objects.name))[1]
        AND venues.owner_id = auth.uid()
    )
  )
);

DROP POLICY IF EXISTS "Owners update venue media" ON storage.objects;
CREATE POLICY "Owners update venue media" ON storage.objects
FOR UPDATE TO authenticated
USING (
  (bucket_id = 'venues' AND auth.uid()::text = (storage.foldername(storage.objects.name))[1])
  OR (bucket_id = 'decor' AND auth.uid()::text = (storage.foldername(storage.objects.name))[1])
  OR (
    bucket_id = 'dishes'
    AND EXISTS (
      SELECT 1 FROM public.venues
      WHERE venues.id::text = (storage.foldername(storage.objects.name))[1]
        AND venues.owner_id = auth.uid()
    )
  )
)
WITH CHECK (
  (bucket_id = 'venues' AND auth.uid()::text = (storage.foldername(storage.objects.name))[1])
  OR (bucket_id = 'decor' AND auth.uid()::text = (storage.foldername(storage.objects.name))[1])
  OR (
    bucket_id = 'dishes'
    AND EXISTS (
      SELECT 1 FROM public.venues
      WHERE venues.id::text = (storage.foldername(storage.objects.name))[1]
        AND venues.owner_id = auth.uid()
    )
  )
);

DROP POLICY IF EXISTS "Owners delete venue media" ON storage.objects;
CREATE POLICY "Owners delete venue media" ON storage.objects
FOR DELETE TO authenticated
USING (
  (bucket_id = 'venues' AND auth.uid()::text = (storage.foldername(storage.objects.name))[1])
  OR (bucket_id = 'decor' AND auth.uid()::text = (storage.foldername(storage.objects.name))[1])
  OR (
    bucket_id = 'dishes'
    AND EXISTS (
      SELECT 1 FROM public.venues
      WHERE venues.id::text = (storage.foldername(storage.objects.name))[1]
        AND venues.owner_id = auth.uid()
    )
  )
);

DROP POLICY IF EXISTS "Users upload subscription receipts" ON storage.objects;
CREATE POLICY "Users upload subscription receipts" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'subscription-receipts'
  AND auth.uid()::text = (storage.foldername(storage.objects.name))[1]
);

DROP POLICY IF EXISTS "Users and admins read subscription receipts" ON storage.objects;
CREATE POLICY "Users and admins read subscription receipts" ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'subscription-receipts'
  AND (auth.uid()::text = (storage.foldername(storage.objects.name))[1] OR public.is_super_admin())
);

DROP POLICY IF EXISTS "Customers upload payment receipts" ON storage.objects;
CREATE POLICY "Customers upload payment receipts" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'payment-receipts'
  AND auth.uid()::text = (storage.foldername(storage.objects.name))[1]
);

DROP POLICY IF EXISTS "Customers and owners read payment receipts" ON storage.objects;
CREATE POLICY "Customers and owners read payment receipts" ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'payment-receipts'
  AND (
    auth.uid()::text = (storage.foldername(storage.objects.name))[1]
    OR public.is_super_admin()
    OR EXISTS (
      SELECT 1
      FROM public.bookings
      JOIN public.halls ON halls.id = bookings.hall_id
      JOIN public.venues ON venues.id = halls.venue_id
      WHERE bookings.id::text = (storage.foldername(storage.objects.name))[2]
        AND venues.owner_id = auth.uid()
    )
  )
);

ALTER TABLE public.booking_chat_threads REPLICA IDENTITY FULL;
ALTER TABLE public.booking_chat_messages REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'booking_chat_threads'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.booking_chat_threads;
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'booking_chat_messages'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.booking_chat_messages;
    END IF;
  END IF;
END;
$$;

NOTIFY pgrst, 'reload schema';
