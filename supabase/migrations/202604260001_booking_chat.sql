-- Booking-scoped customer/owner chat.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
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

ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS link_url TEXT,
  ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}';

ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS receipt_path TEXT;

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

CREATE INDEX IF NOT EXISTS booking_chat_threads_booking_id_idx ON public.booking_chat_threads(booking_id);
CREATE INDEX IF NOT EXISTS booking_chat_threads_customer_id_idx ON public.booking_chat_threads(customer_id);
CREATE INDEX IF NOT EXISTS booking_chat_threads_owner_id_idx ON public.booking_chat_threads(owner_id);
CREATE INDEX IF NOT EXISTS booking_chat_threads_last_message_at_idx ON public.booking_chat_threads(last_message_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS booking_chat_messages_thread_created_idx ON public.booking_chat_messages(thread_id, created_at);
CREATE INDEX IF NOT EXISTS booking_chat_messages_sender_id_idx ON public.booking_chat_messages(sender_id);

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

ALTER TABLE public.booking_chat_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_chat_messages ENABLE ROW LEVEL SECURITY;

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
