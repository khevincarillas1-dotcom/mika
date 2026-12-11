import { createClient } from '@supabase/supabase-js'

// Use service role key on the server only — never expose to client
export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
