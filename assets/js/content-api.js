// Shared settings and a small reader for published content.
// Public pages use this file only, so they do not load the full Supabase library.
export const SUPABASE_URL = 'https://ldckzizmxuptstdmcgvh.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_voI8lwNWaLGSDrI3ukUX8A_yzFuTdNY';
export const CONTENT_TABLE = 'website_content';
export const BUCKETS = {
  image: 'project-images',
  brochure: 'brochures',
  brochure_thumbnail: 'project-images',
  technical_report: 'technical-reports'
};

export function publicUrl(bucket, path) {
  return encodeURI(`${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`);
}

export async function fetchPublishedFaqs() {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/faq_questions?select=question,answer&status=eq.published&order=created_at.asc`, {
    headers: { apikey: SUPABASE_ANON_KEY },
    cache: 'no-store'
  });
  if (!response.ok) throw new Error(`FAQ request failed (${response.status}).`);
  return response.json();
}

export async function fetchPublished(type, columns) {
  const query = new URLSearchParams({
    select: columns,
    content_type: `eq.${type}`,
    is_published: 'eq.true',
    order: 'display_order.asc,created_at.asc'
  });
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${CONTENT_TABLE}?${query}`, {
    headers: { apikey: SUPABASE_ANON_KEY },
    cache: 'no-store'
  });
  if (!response.ok) throw new Error(`Content request failed (${response.status}).`);
  return response.json();
}
