import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://ldckzizmxuptstdmcgvh.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_voI8lwNWaLGSDrI3ukUX8A_yzFuTdNY';
export const ADMIN_EMAIL = 'monikamoni2k6@gmail.com';
export const ADMIN_UUID = 'c0115cf4-aa37-4c2b-9b4f-42377119b996';
export const CONTENT_TABLE = 'website_content';
export const BUCKETS = {
  image: 'project-images',
  brochure: 'brochures',
  brochure_thumbnail: 'project-images',
  technical_report: 'technical-reports'
};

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

export function publicUrl(bucket, path) {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}