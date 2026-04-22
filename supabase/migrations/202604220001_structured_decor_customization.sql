-- Structured decor package and booking customization support.
-- Keeps legacy decor_packages.price/image_url/decor_package_id fields intact for existing data.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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
    base_price = COALESCE(base_price, price),
    cover_image_url = COALESCE(cover_image_url, image_url),
    short_description = COALESCE(short_description, description)
WHERE base_price IS NULL
   OR cover_image_url IS NULL
   OR short_description IS NULL;

ALTER TABLE public.decor_packages
    ALTER COLUMN base_price SET DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.decor_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.decor_package_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    package_id UUID NOT NULL REFERENCES public.decor_packages(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES public.decor_items(id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL DEFAULT 0,
    included_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(package_id, item_id)
);

CREATE TABLE IF NOT EXISTS public.decor_addons (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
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
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    package_id UUID NOT NULL REFERENCES public.decor_packages(id) ON DELETE CASCADE,
    addon_id UUID NOT NULL REFERENCES public.decor_addons(id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(package_id, addon_id)
);

CREATE TABLE IF NOT EXISTS public.decor_customization_options (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    package_id UUID NOT NULL REFERENCES public.decor_packages(id) ON DELETE CASCADE,
    option_name TEXT NOT NULL,
    option_type TEXT NOT NULL CHECK (option_type IN ('select', 'radio', 'text')),
    is_required BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.decor_customization_values (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    option_id UUID NOT NULL REFERENCES public.decor_customization_options(id) ON DELETE CASCADE,
    value_label TEXT NOT NULL,
    price_delta NUMERIC(15, 2) NOT NULL DEFAULT 0,
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.bookings
    ADD COLUMN IF NOT EXISTS decor_package_id UUID REFERENCES public.decor_packages(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.booking_decor_selections (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
    decor_package_id UUID REFERENCES public.decor_packages(id) ON DELETE SET NULL,
    package_name TEXT NOT NULL,
    base_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    addons_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
    customization_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
    final_decor_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.booking_decor_addons (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    booking_decor_selection_id UUID NOT NULL REFERENCES public.booking_decor_selections(id) ON DELETE CASCADE,
    decor_addon_id UUID REFERENCES public.decor_addons(id) ON DELETE SET NULL,
    addon_name TEXT NOT NULL,
    category TEXT,
    price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.booking_decor_customizations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    booking_decor_selection_id UUID NOT NULL REFERENCES public.booking_decor_selections(id) ON DELETE CASCADE,
    customization_option_id UUID REFERENCES public.decor_customization_options(id) ON DELETE SET NULL,
    customization_value_id UUID REFERENCES public.decor_customization_values(id) ON DELETE SET NULL,
    option_name TEXT NOT NULL,
    selected_value TEXT NOT NULL,
    price_delta NUMERIC(15, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS decor_items_venue_id_idx ON public.decor_items(venue_id);
CREATE INDEX IF NOT EXISTS decor_package_items_package_id_idx ON public.decor_package_items(package_id);
CREATE INDEX IF NOT EXISTS decor_addons_venue_id_idx ON public.decor_addons(venue_id);
CREATE INDEX IF NOT EXISTS decor_package_addons_package_id_idx ON public.decor_package_addons(package_id);
CREATE INDEX IF NOT EXISTS decor_customization_options_package_id_idx ON public.decor_customization_options(package_id);
CREATE INDEX IF NOT EXISTS decor_customization_values_option_id_idx ON public.decor_customization_values(option_id);

ALTER TABLE public.decor_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_package_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_package_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_customization_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decor_customization_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_decor_selections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_decor_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_decor_customizations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Decor items are publicly viewable" ON public.decor_items;
DROP POLICY IF EXISTS "Owners manage own decor items" ON public.decor_items;
CREATE POLICY "Decor items are publicly viewable" ON public.decor_items
FOR SELECT USING (TRUE);
CREATE POLICY "Owners manage own decor items" ON public.decor_items
FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.venues WHERE venues.id = decor_items.venue_id AND venues.owner_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.venues WHERE venues.id = decor_items.venue_id AND venues.owner_id = auth.uid()));

DROP POLICY IF EXISTS "Decor package items are publicly viewable" ON public.decor_package_items;
DROP POLICY IF EXISTS "Owners manage own decor package items" ON public.decor_package_items;
CREATE POLICY "Decor package items are publicly viewable" ON public.decor_package_items
FOR SELECT USING (TRUE);
CREATE POLICY "Owners manage own decor package items" ON public.decor_package_items
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.decor_packages
        JOIN public.venues ON venues.id = decor_packages.venue_id
        WHERE decor_packages.id = decor_package_items.package_id
          AND venues.owner_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.decor_packages
        JOIN public.venues ON venues.id = decor_packages.venue_id
        WHERE decor_packages.id = decor_package_items.package_id
          AND venues.owner_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Decor addons are publicly viewable" ON public.decor_addons;
DROP POLICY IF EXISTS "Owners manage own decor addons" ON public.decor_addons;
CREATE POLICY "Decor addons are publicly viewable" ON public.decor_addons
FOR SELECT USING (TRUE);
CREATE POLICY "Owners manage own decor addons" ON public.decor_addons
FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.venues WHERE venues.id = decor_addons.venue_id AND venues.owner_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.venues WHERE venues.id = decor_addons.venue_id AND venues.owner_id = auth.uid()));

DROP POLICY IF EXISTS "Decor package addons are publicly viewable" ON public.decor_package_addons;
DROP POLICY IF EXISTS "Owners manage own decor package addons" ON public.decor_package_addons;
CREATE POLICY "Decor package addons are publicly viewable" ON public.decor_package_addons
FOR SELECT USING (TRUE);
CREATE POLICY "Owners manage own decor package addons" ON public.decor_package_addons
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.decor_packages
        JOIN public.venues ON venues.id = decor_packages.venue_id
        WHERE decor_packages.id = decor_package_addons.package_id
          AND venues.owner_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.decor_packages
        JOIN public.venues ON venues.id = decor_packages.venue_id
        WHERE decor_packages.id = decor_package_addons.package_id
          AND venues.owner_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Decor customization options are publicly viewable" ON public.decor_customization_options;
DROP POLICY IF EXISTS "Owners manage own decor customization options" ON public.decor_customization_options;
CREATE POLICY "Decor customization options are publicly viewable" ON public.decor_customization_options
FOR SELECT USING (TRUE);
CREATE POLICY "Owners manage own decor customization options" ON public.decor_customization_options
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.decor_packages
        JOIN public.venues ON venues.id = decor_packages.venue_id
        WHERE decor_packages.id = decor_customization_options.package_id
          AND venues.owner_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.decor_packages
        JOIN public.venues ON venues.id = decor_packages.venue_id
        WHERE decor_packages.id = decor_customization_options.package_id
          AND venues.owner_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Decor customization values are publicly viewable" ON public.decor_customization_values;
DROP POLICY IF EXISTS "Owners manage own decor customization values" ON public.decor_customization_values;
CREATE POLICY "Decor customization values are publicly viewable" ON public.decor_customization_values
FOR SELECT USING (TRUE);
CREATE POLICY "Owners manage own decor customization values" ON public.decor_customization_values
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.decor_customization_options
        JOIN public.decor_packages ON decor_packages.id = decor_customization_options.package_id
        JOIN public.venues ON venues.id = decor_packages.venue_id
        WHERE decor_customization_options.id = decor_customization_values.option_id
          AND venues.owner_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.decor_customization_options
        JOIN public.decor_packages ON decor_packages.id = decor_customization_options.package_id
        JOIN public.venues ON venues.id = decor_packages.venue_id
        WHERE decor_customization_options.id = decor_customization_values.option_id
          AND venues.owner_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Customers and owners read booking decor selections" ON public.booking_decor_selections;
DROP POLICY IF EXISTS "Customers insert own booking decor selections" ON public.booking_decor_selections;
CREATE POLICY "Customers and owners read booking decor selections" ON public.booking_decor_selections
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.bookings
        JOIN public.halls ON halls.id = bookings.hall_id
        JOIN public.venues ON venues.id = halls.venue_id
        WHERE bookings.id = booking_decor_selections.booking_id
          AND (bookings.user_id = auth.uid() OR venues.owner_id = auth.uid())
    )
);
CREATE POLICY "Customers insert own booking decor selections" ON public.booking_decor_selections
FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.bookings WHERE bookings.id = booking_decor_selections.booking_id AND bookings.user_id = auth.uid()));

DROP POLICY IF EXISTS "Customers and owners read booking decor addons" ON public.booking_decor_addons;
DROP POLICY IF EXISTS "Customers insert own booking decor addons" ON public.booking_decor_addons;
CREATE POLICY "Customers and owners read booking decor addons" ON public.booking_decor_addons
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.booking_decor_selections
        JOIN public.bookings ON bookings.id = booking_decor_selections.booking_id
        JOIN public.halls ON halls.id = bookings.hall_id
        JOIN public.venues ON venues.id = halls.venue_id
        WHERE booking_decor_selections.id = booking_decor_addons.booking_decor_selection_id
          AND (bookings.user_id = auth.uid() OR venues.owner_id = auth.uid())
    )
);
CREATE POLICY "Customers insert own booking decor addons" ON public.booking_decor_addons
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.booking_decor_selections
        JOIN public.bookings ON bookings.id = booking_decor_selections.booking_id
        WHERE booking_decor_selections.id = booking_decor_addons.booking_decor_selection_id
          AND bookings.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Customers and owners read booking decor customizations" ON public.booking_decor_customizations;
DROP POLICY IF EXISTS "Customers insert own booking decor customizations" ON public.booking_decor_customizations;
CREATE POLICY "Customers and owners read booking decor customizations" ON public.booking_decor_customizations
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.booking_decor_selections
        JOIN public.bookings ON bookings.id = booking_decor_selections.booking_id
        JOIN public.halls ON halls.id = bookings.hall_id
        JOIN public.venues ON venues.id = halls.venue_id
        WHERE booking_decor_selections.id = booking_decor_customizations.booking_decor_selection_id
          AND (bookings.user_id = auth.uid() OR venues.owner_id = auth.uid())
    )
);
CREATE POLICY "Customers insert own booking decor customizations" ON public.booking_decor_customizations
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.booking_decor_selections
        JOIN public.bookings ON bookings.id = booking_decor_selections.booking_id
        WHERE booking_decor_selections.id = booking_decor_customizations.booking_decor_selection_id
          AND bookings.user_id = auth.uid()
    )
);
