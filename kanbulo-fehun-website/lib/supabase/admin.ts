import { createClient } from '@supabase/supabase-js'
import { getSupabasePublicConfig, getSupabaseSecretKey } from '@/lib/supabase/config'

export function createSupabaseAdminClient() {
  const config = getSupabasePublicConfig()
  const secretKey = getSupabaseSecretKey()
  if (!config || !secretKey) throw new Error('Supabase server environment variables are not configured')

  return createClient(config.url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
