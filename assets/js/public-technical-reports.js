import { supabase, CONTENT_TABLE, BUCKETS, publicUrl, noCacheFetch } from './admin/supabase-client.js';
import { tagline } from './tagline.js';

const grid = document.getElementById('technical-report-grid');

function createReportCard(row) {
  const article = document.createElement('article');
  article.className = 'technical-report-card technical-report-card-supabase';
  article.dataset.supabaseTechnicalReport = row.id;

  const icon = document.createElement('div');
  icon.className = 'technical-report-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<svg class="ico" viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/></svg>';

  const content = document.createElement('div');
  content.className = 'technical-report-content';
  const category = document.createElement('span');
  category.className = 'technical-report-category';
  category.textContent = 'Technical report';
  const title = document.createElement('h3');
  title.textContent = row.title || 'Hedrad technical report';
  const description = document.createElement('p');
  description.textContent = tagline(row.description);
  const actions = document.createElement('div');
  actions.className = 'technical-report-actions';
  const url = publicUrl(BUCKETS.technical_report, row.storage_path);
  const download = document.createElement('a');
  download.className = 'resource-action';
  download.href = url;
  download.download = '';
  download.textContent = 'Download ';
  download.setAttribute('aria-label', `Download ${row.title || 'Hedrad technical report'} (PDF)`);
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↓';
  download.append(arrow);
  const view = document.createElement('a');
  view.className = 'technical-report-view';
  view.href = url;
  view.target = '_blank';
  view.rel = 'noopener';
  view.textContent = 'View';
  view.setAttribute('aria-label', `View ${row.title || 'Hedrad technical report'} (PDF)`);
  view.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" style="margin-left:6px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>');
  actions.append(download, view);
  content.append(category, title);
  if (row.description) content.append(description);
  content.append(actions);
  article.append(icon, content);
  return article;
}

async function loadPublishedTechnicalReports() {
  if (!grid || grid.dataset.supabaseLoaded === 'true') return;
  grid.dataset.supabaseLoaded = 'true';
  const result = await supabase.from(CONTENT_TABLE, { fetch: noCacheFetch })
    .select('id,title,description,storage_path')
    .eq('content_type', 'technical_report')
    .eq('is_published', true)
    .order('created_at', { ascending: false });
  if (result.error) throw result.error;
  result.data.forEach(row => {
    if (!row.storage_path) return;
    grid.append(createReportCard(row));
  });
}

loadPublishedTechnicalReports().catch(error => {
  console.error('Published technical reports could not be loaded.', error);
});
