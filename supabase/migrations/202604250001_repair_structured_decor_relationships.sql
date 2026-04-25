-- Repair structured decor relationships for Supabase/PostgREST embedding.
-- This is intentionally additive and preserves existing decor data.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

ALTER TABLE public.decor_packages
    ADD COLUMN IF NOT EXISTS theme_type TEXT,
    ADD COLUMN IF NOT EXISTS suitable_event_type TEXT,
    ADD COLUMN IF NOT EXISTS base_price NUMERIC(15, 2),
    ADD COLUMN IF NOT EXISTS cover_image_url TEXT,
    ADD COLUMN IF NOT EXISTS short_description TEXT,
    ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    ADD COLUMN IF NOT EXISTS gallery_images TEXT[] DEFAULT '{}';

UPDATE public.decor_packages
SET
    base_price = COALESCE(base_price, price, 0),
    cover_image_url = COALESCE(cover_image_url, image_url),
    short_description = COALESCE(short_description, description)
WHERE base_price IS NULL
   OR cover_image_url IS NULL
   OR short_description IS NULL;

ALTER TABLE public.decor_packages
    ALTER COLUMN base_price SET DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.decor_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    venue_id UUID NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.decor_package_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    package_id UUID NOT NULL,
    item_id UUID NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    included_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(package_id, item_id)
);

CREATE TABLE IF NOT EXISTS public.decor_addons (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    venue_id UUID NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    extra_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.decor_package_addons (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    package_id UUID NOT NULL,
    addon_id UUID NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(package_id, addon_id)
);

CREATE TABLE IF NOT EXISTS public.decor_customization_options (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    package_id UUID NOT NULL,
    option_name TEXT NOT NULL,
    option_type TEXT NOT NULL CHECK (option_type IN ('select', 'radio', 'text')),
    is_required BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.decor_customization_values (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    option_id UUID NOT NULL,
    value_label TEXT NOT NULL,
    price_delta NUMERIC(15, 2) NOT NULL DEFAULT 0,
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.bookings
    ADD COLUMN IF NOT EXISTS decor_package_id UUID;

CREATE TABLE IF NOT EXISTS public.booking_decor_selections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    booking_id UUID NOT NULL UNIQUE,
    decor_package_id UUID,
    package_name TEXT NOT NULL,
    base_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    addons_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
    customization_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
    final_decor_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.booking_decor_addons (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    booking_decor_selection_id UUID NOT NULL,
    decor_addon_id UUID,
    addon_name TEXT NOT NULL,
    category TEXT,
    price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.booking_decor_customizations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    booking_decor_selection_id UUID NOT NULL,
    customization_option_id UUID,
    customization_value_id UUID,
    option_name TEXT NOT NULL,
    selected_value TEXT NOT NULL,
    price_delta NUMERIC(15, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS decor_items_venue_id_idx ON public.decor_items(venue_id);
CREATE INDEX IF NOT EXISTS decor_package_items_package_id_idx ON public.decor_package_items(package_id);
CREATE INDEX IF NOT EXISTS decor_package_items_item_id_idx ON public.decor_package_items(item_id);
CREATE INDEX IF NOT EXISTS decor_addons_venue_id_idx ON public.decor_addons(venue_id);
CREATE INDEX IF NOT EXISTS decor_package_addons_package_id_idx ON public.decor_package_addons(package_id);
CREATE INDEX IF NOT EXISTS decor_package_addons_addon_id_idx ON public.decor_package_addons(addon_id);
CREATE INDEX IF NOT EXISTS decor_customization_options_package_id_idx ON public.decor_customization_options(package_id);
CREATE INDEX IF NOT EXISTS decor_customization_values_option_id_idx ON public.decor_customization_values(option_id);
CREATE INDEX IF NOT EXISTS booking_decor_selections_booking_id_idx ON public.booking_decor_selections(booking_id);
CREATE INDEX IF NOT EXISTS booking_decor_addons_selection_id_idx ON public.booking_decor_addons(booking_decor_selection_id);
CREATE INDEX IF NOT EXISTS booking_decor_customizations_selection_id_idx ON public.booking_decor_customizations(booking_decor_selection_id);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'decor_items_venue_id_fkey') THEN
        ALTER TABLE public.decor_items
            ADD CONSTRAINT decor_items_venue_id_fkey
            FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'decor_package_items_package_id_fkey') THEN
        ALTER TABLE public.decor_package_items
            ADD CONSTRAINT decor_package_items_package_id_fkey
            FOREIGN KEY (package_id) REFERENCES public.decor_packages(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'decor_package_items_item_id_fkey') THEN
        ALTER TABLE public.decor_package_items
            ADD CONSTRAINT decor_package_items_item_id_fkey
            FOREIGN KEY (item_id) REFERENCES public.decor_items(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'decor_addons_venue_id_fkey') THEN
        ALTER TABLE public.decor_addons
            ADD CONSTRAINT decor_addons_venue_id_fkey
            FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'decor_package_addons_package_id_fkey') THEN
        ALTER TABLE public.decor_package_addons
            ADD CONSTRAINT decor_package_addons_package_id_fkey
            FOREIGN KEY (package_id) REFERENCES public.decor_packages(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'decor_package_addons_addon_id_fkey') THEN
        ALTER TABLE public.decor_package_addons
            ADD CONSTRAINT decor_package_addons_addon_id_fkey
            FOREIGN KEY (addon_id) REFERENCES public.decor_addons(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'decor_customization_options_package_id_fkey') THEN
        ALTER TABLE public.decor_customization_options
            ADD CONSTRAINT decor_customization_options_package_id_fkey
            FOREIGN KEY (package_id) REFERENCES public.decor_packages(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'decor_customization_values_option_id_fkey') THEN
        ALTER TABLE public.decor_customization_values
            ADD CONSTRAINT decor_customization_values_option_id_fkey
            FOREIGN KEY (option_id) REFERENCES public.decor_customization_options(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_decor_package_id_fkey') THEN
        ALTER TABLE public.bookings
            ADD CONSTRAINT bookings_decor_package_id_fkey
            FOREIGN KEY (decor_package_id) REFERENCES public.decor_packages(id) ON DELETE SET NULL NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'booking_decor_selections_booking_id_fkey') THEN
        ALTER TABLE public.booking_decor_selections
            ADD CONSTRAINT booking_decor_selections_booking_id_fkey
            FOREIGN KEY (booking_id) REFERENCES public.bookings(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'booking_decor_selections_decor_package_id_fkey') THEN
        ALTER TABLE public.booking_decor_selections
            ADD CONSTRAINT booking_decor_selections_decor_package_id_fkey
            FOREIGN KEY (decor_package_id) REFERENCES public.decor_packages(id) ON DELETE SET NULL NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'booking_decor_addons_booking_decor_selection_id_fkey') THEN
        ALTER TABLE public.booking_decor_addons
            ADD CONSTRAINT booking_decor_addons_booking_decor_selection_id_fkey
            FOREIGN KEY (booking_decor_selection_id) REFERENCES public.booking_decor_selections(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'booking_decor_addons_decor_addon_id_fkey') THEN
        ALTER TABLE public.booking_decor_addons
            ADD CONSTRAINT booking_decor_addons_decor_addon_id_fkey
            FOREIGN KEY (decor_addon_id) REFERENCES public.decor_addons(id) ON DELETE SET NULL NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'booking_decor_customizations_booking_decor_selection_id_fkey') THEN
        ALTER TABLE public.booking_decor_customizations
            ADD CONSTRAINT booking_decor_customizations_booking_decor_selection_id_fkey
            FOREIGN KEY (booking_decor_selection_id) REFERENCES public.booking_decor_selections(id) ON DELETE CASCADE NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'booking_decor_customizations_customization_option_id_fkey') THEN
        ALTER TABLE public.booking_decor_customizations
            ADD CONSTRAINT booking_decor_customizations_customization_option_id_fkey
            FOREIGN KEY (customization_option_id) REFERENCES public.decor_customization_options(id) ON DELETE SET NULL NOT VALID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'booking_decor_customizations_customization_value_id_fkey') THEN
        ALTER TABLE public.booking_decor_customizations
            ADD CONSTRAINT booking_decor_customizations_customization_value_id_fkey
            FOREIGN KEY (customization_value_id) REFERENCES public.decor_customization_values(id) ON DELETE SET NULL NOT VALID;
    END IF;
END $$;

ALTER TABLE public.decor_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_package_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_package_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_customization_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_customization_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_decor_selections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_decor_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_decor_customizations ENABLE ROW LEVEL SECURITY;

NOTIFY pgrst, 'reload schema';
