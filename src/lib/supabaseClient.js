import { createClient } from '@supabase/supabase-js'

/* One place for the database connection.

   The two values come from the .env file in the project root:
     VITE_SUPABASE_URL       -> Project Settings -> API -> Project URL
     VITE_SUPABASE_ANON_KEY  -> Project Settings -> API -> anon public

   Vite only exposes variables that start with VITE_, and it only reads
   ".env" (not ".env.example"). Copy .env.example to .env and fill it in. */

const url = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

const looksFilled = url.startsWith('http') && anonKey.length > 20

export const isSupabaseConfigured = looksFilled

export const supabase = looksFilled ? createClient(url, anonKey) : null
