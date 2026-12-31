import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../content-api.js';

export { SUPABASE_URL, SUPABASE_ANON_KEY, CONTENT_TABLE, BUCKETS, publicUrl } from '../content-api.js';

// The first admin account. Only used until supabase/setup.sql has been run.
export const FIRST_ADMIN_ID = 'c0115cf4-aa37-4c2b-9b4f-42377119b996';

export function noCacheFetch(input, init = {}) {
  const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
  headers.set('Cache-Control', 'no-cache');
  headers.set('Pragma', 'no-cache');
  return fetch(input, { ...init, cache: 'no-store', headers });
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: window.localStorage,
    storageKey: 'hedrad-admin-auth-v2'
  }
});
