ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS daily_earnings_percent numeric(7,2);
