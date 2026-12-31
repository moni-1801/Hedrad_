import { supabase, CONTENT_TABLE, BUCKETS, publicUrl, noCacheFetch } from './admin/supabase-client.js';
import { tagline } from './tagline.js';

const gallery = document.getElementById('built-projects-gallery');

function parseDescription(value) {
  const text = value || '';
  const match = text.match(/^Location:\s*(.*?)\n\n([\s\S]*)$/);
  return match ? { location: match[1], description: match[2] } : { location: '', description: text };
}

async function loadPublishedProjects() {
  if (!gallery) return;
  const result = await supabase.from(CONTENT_TABLE, { fetch: noCacheFetch })
    .select('id,title,description,category,storage_path,display_order')
    .eq('content_type', 'image').eq('is_published', true)
    .order('display_order', { ascending: true }).order('created_at', { ascending: true });
  if (result.error) throw result.error;
  result.data.forEach(row => {
    const parsed = parseDescription(row.description);
    const figure = document.createElement('figure');
    figure.className = 'card';
    figure.dataset.cat = row.category;
    figure.dataset.supabaseProject = row.id;
    const image = document.createElement('img');
    image.src = publicUrl(BUCKETS.image, row.storage_path);
    image.alt = row.title || 'Hedrad project';
    image.loading = 'lazy';
    const title = document.createElement('h2');
    title.textContent = row.title || 'Hedrad project';
    const detail = document.createElement('p');
    const location = document.createElement('i');
    location.textContent = parsed.location || 'Hedrad project';
    detail.append(location);
    if (parsed.description) detail.append(document.createTextNode(` · ${tagline(parsed.description)}`));
    figure.append(image, title, detail);
    gallery.append(figure);
  });
}

loadPublishedProjects().catch(error => console.error('Published project images could not be loaded.', error));
