import { supabase, CONTENT_TABLE, BUCKETS, publicUrl, noCacheFetch } from './admin/supabase-client.js';
import { tagline } from './tagline.js';

const grid = document.getElementById('brochure-resource-grid');

function createBrochureCard(row) {
  const article = document.createElement('article');
  article.className = 'resource-card resource-card-supabase';
  article.dataset.supabaseBrochure = row.id;

  let cover;
  if (row.thumbnail_path) {
    cover = document.createElement('img');
    cover.className = 'resource-cover';
    cover.src = publicUrl(BUCKETS.brochure_thumbnail, row.thumbnail_path);
    cover.alt = row.title || 'Hedrad brochure';
  } else {
    cover = document.createElement('div');
    cover.className = 'resource-cover resource-cover-document';
    cover.setAttribute('aria-hidden', 'true');
    cover.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/></svg>';
  }

  const content = document.createElement('div');
  content.className = 'resource-content';
  const category = document.createElement('span');
  category.className = 'resource-category';
  category.textContent = row.category || 'Brochure';
  const title = document.createElement('h3');
  title.textContent = row.title || 'Hedrad brochure';
  const description = document.createElement('p');
  description.className = 'resource-description';
  description.textContent = tagline(row.description);
  const link = document.createElement('a');
  link.className = 'resource-action';
  link.href = publicUrl(BUCKETS.brochure, row.storage_path);
  link.target = '_blank';
  link.rel = 'noopener';
  link.download = '';
  link.textContent = 'Download PDF ';
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↓';
  link.append(arrow);

  content.append(category, title);
  if (row.description) content.append(description);
  content.append(link);
  article.append(cover, content);
  return article;
}

async function loadPublishedBrochures() {
  if (!grid || grid.dataset.supabaseLoaded === 'true') return;
  grid.dataset.supabaseLoaded = 'true';
  const result = await supabase.from(CONTENT_TABLE, { fetch: noCacheFetch })
    .select('id,title,description,category,storage_path,thumbnail_path')
    .eq('content_type', 'brochure')
    .eq('is_published', true)
    .order('created_at', { ascending: false });
  if (result.error) throw result.error;
  result.data.forEach(row => {
    if (!row.storage_path) return;
    grid.append(createBrochureCard(row));
  });
}

loadPublishedBrochures().catch(error => {
  console.error('Published brochures could not be loaded.', error);
});
