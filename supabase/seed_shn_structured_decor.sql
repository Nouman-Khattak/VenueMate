-- Demo structured decor data for SHN event complex.
-- Run after 202604250001_repair_structured_decor_relationships.sql.

DO $$
DECLARE
    target_venue_id UUID;
    royal_package_id UUID;
    mehndi_package_id UUID;
    walima_package_id UUID;
    option_id UUID;
BEGIN
    SELECT id
    INTO target_venue_id
    FROM public.venues
    WHERE lower(name) = lower('SHN event complex')
    LIMIT 1;

    IF target_venue_id IS NULL THEN
        RAISE EXCEPTION 'Venue not found: SHN event complex';
    END IF;

    DELETE FROM public.decor_packages
    WHERE venue_id = target_venue_id
      AND name IN ('Royal Barat Grandeur', 'Mehndi Garden Luxe', 'Walima Modern Elegance');

    DELETE FROM public.decor_items
    WHERE venue_id = target_venue_id
      AND name IN (
          'Royal Couple Stage',
          'Floral Aisle Walkway',
          'Statement Entrance Arch',
          'Premium Portrait Backdrop',
          'Colorful Mehndi Stage',
          'Dholki Corner',
          'Marigold Entrance',
          'Floor Seating Lounge',
          'Minimalist Reception Stage',
          'White Floral Runners',
          'Ambient Warm Lighting',
          'Reception Backdrop'
      );

    DELETE FROM public.decor_addons
    WHERE venue_id = target_venue_id
      AND name IN (
          'Extended Floral Canopy',
          'Cold Spark Entry Moment',
          'VIP Sofa Upgrade',
          'Mehndi Photo Booth',
          'Live Floral Jhoola',
          'Extra Fairy Lights',
          'LED Wall Upgrade',
          'Premium Centerpiece Set',
          'Welcome Signage'
      );

    INSERT INTO public.decor_packages (
        venue_id,
        name,
        description,
        price,
        image_url,
        theme_type,
        suitable_event_type,
        base_price,
        cover_image_url,
        short_description,
        status,
        gallery_images
    )
    VALUES (
        target_venue_id,
        'Royal Barat Grandeur',
        'A formal Barat setting with a premium stage, layered floral aisle, statement entrance arch, and portrait-ready backdrop.',
        325000,
        NULL,
        'Barat',
        'Wedding',
        325000,
        NULL,
        'Regal Barat decor with floral aisle, entrance arch, and premium stage.',
        'active',
        '{}'
    )
    RETURNING id INTO royal_package_id;

    INSERT INTO public.decor_items (venue_id, name, category, description, is_active)
    VALUES
        (target_venue_id, 'Royal Couple Stage', 'Stage Decor', 'Layered stage with gold accents, sofa seating, and floral framing.', TRUE),
        (target_venue_id, 'Floral Aisle Walkway', 'Floral Decor', 'Premium aisle runner with dense side florals and candle-style accents.', TRUE),
        (target_venue_id, 'Statement Entrance Arch', 'Entrance Decor', 'Grand floral welcome arch for guest arrival and portraits.', TRUE),
        (target_venue_id, 'Premium Portrait Backdrop', 'Backdrop/Photo Booth', 'Coordinated backdrop wall for couple portraits and family photos.', TRUE);

    INSERT INTO public.decor_package_items (package_id, item_id, display_order, included_note)
    SELECT royal_package_id, id, row_number() OVER (ORDER BY created_at) - 1, 'Included in Royal Barat Grandeur'
    FROM public.decor_items
    WHERE venue_id = target_venue_id
      AND name IN ('Royal Couple Stage', 'Floral Aisle Walkway', 'Statement Entrance Arch', 'Premium Portrait Backdrop');

    INSERT INTO public.decor_addons (venue_id, name, category, description, extra_price, is_active)
    VALUES
        (target_venue_id, 'Extended Floral Canopy', 'Floral', 'Adds overhead floral coverage for a more immersive entry or stage zone.', 65000, TRUE),
        (target_venue_id, 'Cold Spark Entry Moment', 'Lighting', 'Cold spark machines for couple entrance coordination.', 45000, TRUE),
        (target_venue_id, 'VIP Sofa Upgrade', 'Seating', 'Premium sofa set with side tables for the couple and immediate family.', 35000, TRUE);

    INSERT INTO public.decor_package_addons (package_id, addon_id, display_order)
    SELECT royal_package_id, id, row_number() OVER (ORDER BY created_at) - 1
    FROM public.decor_addons
    WHERE venue_id = target_venue_id
      AND name IN ('Extended Floral Canopy', 'Cold Spark Entry Moment', 'VIP Sofa Upgrade');

    INSERT INTO public.decor_customization_options (package_id, option_name, option_type, is_required, display_order)
    VALUES (royal_package_id, 'Color Palette', 'select', TRUE, 0)
    RETURNING id INTO option_id;

    INSERT INTO public.decor_customization_values (option_id, value_label, price_delta, display_order, is_active)
    VALUES
        (option_id, 'Ivory and Gold', 0, 0, TRUE),
        (option_id, 'Maroon and Antique Gold', 18000, 1, TRUE),
        (option_id, 'Blush and Champagne', 12000, 2, TRUE);

    INSERT INTO public.decor_customization_options (package_id, option_name, option_type, is_required, display_order)
    VALUES (royal_package_id, 'Couple Initials', 'text', FALSE, 1);

    INSERT INTO public.decor_packages (
        venue_id,
        name,
        description,
        price,
        image_url,
        theme_type,
        suitable_event_type,
        base_price,
        cover_image_url,
        short_description,
        status,
        gallery_images
    )
    VALUES (
        target_venue_id,
        'Mehndi Garden Luxe',
        'A colorful Mehndi environment with festive stage styling, dholki corner, marigold entrance, and comfortable floor seating.',
        245000,
        NULL,
        'Mehndi',
        'Mehndi',
        245000,
        NULL,
        'Vibrant Mehndi decor with marigold accents, dholki corner, and festive seating.',
        'active',
        '{}'
    )
    RETURNING id INTO mehndi_package_id;

    INSERT INTO public.decor_items (venue_id, name, category, description, is_active)
    VALUES
        (target_venue_id, 'Colorful Mehndi Stage', 'Stage Decor', 'Bright stage with traditional fabric, florals, and seating.', TRUE),
        (target_venue_id, 'Dholki Corner', 'Seating/Table Decor', 'Styled floor seating corner for family dholki moments.', TRUE),
        (target_venue_id, 'Marigold Entrance', 'Entrance Decor', 'Yellow-orange floral entrance with festive drapes.', TRUE),
        (target_venue_id, 'Floor Seating Lounge', 'Seating/Table Decor', 'Low seating setup with cushions and accent tables.', TRUE);

    INSERT INTO public.decor_package_items (package_id, item_id, display_order, included_note)
    SELECT mehndi_package_id, id, row_number() OVER (ORDER BY created_at) - 1, 'Included in Mehndi Garden Luxe'
    FROM public.decor_items
    WHERE venue_id = target_venue_id
      AND name IN ('Colorful Mehndi Stage', 'Dholki Corner', 'Marigold Entrance', 'Floor Seating Lounge');

    INSERT INTO public.decor_addons (venue_id, name, category, description, extra_price, is_active)
    VALUES
        (target_venue_id, 'Mehndi Photo Booth', 'Photo Booth', 'Dedicated photo corner with props and floral frame.', 30000, TRUE),
        (target_venue_id, 'Live Floral Jhoola', 'Stage Upgrade', 'Decorative swing setup for bride entry and portraits.', 55000, TRUE),
        (target_venue_id, 'Extra Fairy Lights', 'Lighting', 'Additional warm lighting for garden-style ambience.', 22000, TRUE);

    INSERT INTO public.decor_package_addons (package_id, addon_id, display_order)
    SELECT mehndi_package_id, id, row_number() OVER (ORDER BY created_at) - 1
    FROM public.decor_addons
    WHERE venue_id = target_venue_id
      AND name IN ('Mehndi Photo Booth', 'Live Floral Jhoola', 'Extra Fairy Lights');

    INSERT INTO public.decor_customization_options (package_id, option_name, option_type, is_required, display_order)
    VALUES (mehndi_package_id, 'Theme Colors', 'select', TRUE, 0)
    RETURNING id INTO option_id;

    INSERT INTO public.decor_customization_values (option_id, value_label, price_delta, display_order, is_active)
    VALUES
        (option_id, 'Yellow, Green, and Orange', 0, 0, TRUE),
        (option_id, 'Fuchsia, Orange, and Gold', 10000, 1, TRUE),
        (option_id, 'Emerald, Mustard, and Pink', 15000, 2, TRUE);

    INSERT INTO public.decor_customization_options (package_id, option_name, option_type, is_required, display_order)
    VALUES (mehndi_package_id, 'Signage Text', 'text', FALSE, 1);

    INSERT INTO public.decor_packages (
        venue_id,
        name,
        description,
        price,
        image_url,
        theme_type,
        suitable_event_type,
        base_price,
        cover_image_url,
        short_description,
        status,
        gallery_images
    )
    VALUES (
        target_venue_id,
        'Walima Modern Elegance',
        'A polished Walima setup with minimalist stage styling, white floral runners, ambient lighting, and reception backdrop.',
        285000,
        NULL,
        'Walima',
        'Walima',
        285000,
        NULL,
        'Modern Walima decor with white florals, ambient lights, and reception backdrop.',
        'active',
        '{}'
    )
    RETURNING id INTO walima_package_id;

    INSERT INTO public.decor_items (venue_id, name, category, description, is_active)
    VALUES
        (target_venue_id, 'Minimalist Reception Stage', 'Stage Decor', 'Clean white stage with modern lines and soft floral details.', TRUE),
        (target_venue_id, 'White Floral Runners', 'Floral Decor', 'Elegant table and aisle floral runners in white tones.', TRUE),
        (target_venue_id, 'Ambient Warm Lighting', 'Lighting Decor', 'Soft warm lighting for a refined dinner atmosphere.', TRUE),
        (target_venue_id, 'Reception Backdrop', 'Backdrop/Photo Booth', 'Neutral backdrop designed for couple and family portraits.', TRUE);

    INSERT INTO public.decor_package_items (package_id, item_id, display_order, included_note)
    SELECT walima_package_id, id, row_number() OVER (ORDER BY created_at) - 1, 'Included in Walima Modern Elegance'
    FROM public.decor_items
    WHERE venue_id = target_venue_id
      AND name IN ('Minimalist Reception Stage', 'White Floral Runners', 'Ambient Warm Lighting', 'Reception Backdrop');

    INSERT INTO public.decor_addons (venue_id, name, category, description, extra_price, is_active)
    VALUES
        (target_venue_id, 'LED Wall Upgrade', 'Lighting', 'Large LED screen for couple visuals and event branding.', 80000, TRUE),
        (target_venue_id, 'Premium Centerpiece Set', 'Floral', 'Upgraded guest table centerpieces with premium florals.', 42000, TRUE),
        (target_venue_id, 'Welcome Signage', 'Signage', 'Personalized welcome board at reception entrance.', 18000, TRUE);

    INSERT INTO public.decor_package_addons (package_id, addon_id, display_order)
    SELECT walima_package_id, id, row_number() OVER (ORDER BY created_at) - 1
    FROM public.decor_addons
    WHERE venue_id = target_venue_id
      AND name IN ('LED Wall Upgrade', 'Premium Centerpiece Set', 'Welcome Signage');

    INSERT INTO public.decor_customization_options (package_id, option_name, option_type, is_required, display_order)
    VALUES (walima_package_id, 'Floral Tone', 'select', TRUE, 0)
    RETURNING id INTO option_id;

    INSERT INTO public.decor_customization_values (option_id, value_label, price_delta, display_order, is_active)
    VALUES
        (option_id, 'White and Green', 0, 0, TRUE),
        (option_id, 'White and Blush', 12000, 1, TRUE),
        (option_id, 'White and Champagne', 16000, 2, TRUE);

    INSERT INTO public.decor_customization_options (package_id, option_name, option_type, is_required, display_order)
    VALUES (walima_package_id, 'Backdrop Wording', 'text', FALSE, 1);
END $$;
