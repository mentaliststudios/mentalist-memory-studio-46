-- Language, country and display-currency preferences on the profile (additive).
-- The app never wrote profiles.locale before, so every existing 'en' is just the old default:
-- clear it so "never chose" can be told apart from "chose English".
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_locale_not_blank;
ALTER TABLE public.profiles ALTER COLUMN locale DROP NOT NULL;
ALTER TABLE public.profiles ALTER COLUMN locale DROP DEFAULT;
UPDATE public.profiles SET locale = NULL WHERE locale = 'en';

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS currency text;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_locale_supported CHECK (locale IS NULL OR locale IN ('en', 'es', 'pt')),
  ADD CONSTRAINT profiles_country_format CHECK (country IS NULL OR country ~ '^[A-Z]{2}$'),
  ADD CONSTRAINT profiles_currency_supported CHECK (currency IS NULL OR currency IN ('USD', 'GBP', 'EUR', 'BRL'));

GRANT UPDATE (country, currency) ON public.profiles TO authenticated;
