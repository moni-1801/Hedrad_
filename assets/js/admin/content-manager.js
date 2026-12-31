import { supabase, CONTENT_TABLE, BUCKETS, publicUrl, SUPABASE_URL, SUPABASE_ANON_KEY, noCacheFetch } from './supabase-client.js';
import { SECTORS, SITE_BROCHURES, sectorOf, sectorCategory } from '../brochure-places.js';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const PDF_TYPE = 'application/pdf';
const MAX_IMAGE = 10 * 1024 * 1024;
const MAX_PDF = 20 * 1024 * 1024;
const MAX_THUMBNAIL = 5 * 1024 * 1024;
const tabRows = { image: [], video: [], brochure: [], technical_report: [] };
const loadRequestIds = { image: 0, video: 0, brochure: 0, technical_report: 0 };
let notice;
let busy = false;
let removeBrochureThumbnail = false;
let removeVideoThumbnail = false;
export const PAGE_SIZE = 10;
const tabState = {
  image: { page: 1, total: 0 },
  video: { page: 1, total: 0 },
  brochure: { page: 1, total: 0 },
  technical_report: { page: 1, total: 0 }
};
const tabConfig = {
  image: { list: 'project-list', pagination: 'project-pagination', listView: 'project-list-view', formView: 'project-form-view', form: 'project-form', editId: 'project-edit-id', cancel: 'project-cancel', heading: 'project-form-heading', add: 'project-add-new', back: 'project-back' },
  video: { list: 'video-list', pagination: 'video-pagination', listView: 'video-list-view', formView: 'video-form-view', form: 'video-form', editId: 'video-edit-id', cancel: 'video-cancel', heading: 'video-form-heading', add: 'video-add-new', back: 'video-back' },
  brochure: { list: 'brochure-list', pagination: 'brochure-pagination', listView: 'brochure-list-view', formView: 'brochure-form-view', form: 'brochure-form', editId: 'brochure-edit-id', cancel: 'brochure-cancel', heading: 'brochure-form-heading', add: 'brochure-add-new', back: 'brochure-back' },
  technical_report: { list: 'technical-report-list', pagination: 'technical-report-pagination', listView: 'technical-report-list-view', formView: 'technical-report-form-view', form: 'technical-report-form', editId: 'technical-report-edit-id', cancel: 'technical-report-cancel', heading: 'technical-report-form-heading', add: 'technical-report-add-new', back: 'technical-report-back' }
};

export function escapeHtml(value) {
  const element = document.createElement('span');
  element.textContent = value || '';
  return element.innerHTML.replace(/"/g, '&quot;');
}

export function notify(message, error = false) {
  notice.textContent = message;
  notice.className = error ? 'admin-notice admin-notice-error' : 'admin-notice';
}

function parseDescription(value) {
  const text = value || '';
  const match = text.match(/^Location:\s*(.*?)\n\n([\s\S]*)$/);
  return match ? { location: match[1], description: match[2] } : { location: '', description: text };
}

function formatDescription(description, location) {
  const cleanDescription = description.trim();
  const cleanLocation = location.trim();
  return cleanLocation ? `Location: ${cleanLocation}\n\n${cleanDescription}` : cleanDescription;
}

function validateImage(file) {
  if (!file) return;
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Project images must be JPG, PNG or WebP.');
  if (file.size > MAX_IMAGE) throw new Error('Project images must be 10 MB or smaller.');
}

function validateThumbnail(file) {
  if (!file) return;
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Brochure thumbnails must be JPG, PNG or WebP.');
  if (file.size > MAX_THUMBNAIL) throw new Error('Brochure thumbnails must be 5 MB or smaller.');
}

function validateVideoThumbnail(file) {
  if (!file) return;
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Video thumbnails must be JPG, PNG or WebP.');
  if (file.size > MAX_THUMBNAIL) throw new Error('Video thumbnails must be 5 MB or smaller.');
}

function validatePdf(file) {
  if (!file) return;
  if (file.type !== PDF_TYPE && !file.name.toLowerCase().endsWith('.pdf')) throw new Error('Brochures and reports must be PDF files.');
  if (file.size > MAX_PDF) throw new Error('PDF files must be 20 MB or smaller.');
}

function validateYouTube(value) {
  try {
    const url = new URL(value);
    return url.hostname === 'youtu.be' || url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com' || url.hostname.endsWith('.youtube.com');
  } catch {
    return false;
  }
}

function extractDriveId(value) {
    try {
      const url = new URL(value);
      if (url.hostname !== 'drive.google.com') return null;
      const fileMatch = url.pathname.match(/\/file\/d\/([^/]+)/);
      if (fileMatch) return fileMatch[1];
      const id = url.searchParams.get('id');
      return id || null;
    } catch {
      return null;
}
  }

function validateDrive(value) {
    return Boolean(extractDriveId(value));
  }

function inferVideoSource(value) {
    return extractDriveId(value) ? 'drive' : 'youtube';
  }

function setVideoSource(source) {
    const select = document.getElementById('video-source');
    const label = document.getElementById('video-url-label');
    const input = document.getElementById('video-youtube');
    select.value = source;
    label.firstChild.textContent = source === 'drive' ? 'Google Drive URL' : 'YouTube URL';
    input.placeholder = source === 'drive'
      ? 'https://drive.google.com/file/d/FILE_ID/view?usp=sharing'
      : 'https://www.youtube.com/watch?v=...';
}

function safeName(name) {
  return name.replace(/[^a-zA-Z0-9.-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'file';
}

function storagePath(type, file) {
  const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${type}/${id}-${safeName(file.name)}`;
}

function thumbnailStoragePath(file) {
  const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `brochure-thumbnails/${id}-${safeName(file.name)}`;
}

function videoThumbnailStoragePath(file) {
  const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `video-thumbnails/${id}-${safeName(file.name)}`;
}

function setProgress(id, percent) {
  const container = document.getElementById(id);
  if (!container) return;
  container.hidden = false;
  container.querySelector('span').style.width = `${percent}%`;
}

function hideProgress(id) {
  const container = document.getElementById(id);
  if (container) {
    container.hidden = true;
    container.querySelector('span').style.width = '0';
  }
}

async function uploadFile(bucket, path, file, progressId) {
  const sessionResult = await supabase.auth.getSession();
  const token = sessionResult.data.session?.access_token;
  if (!token) throw new Error('Your session expired. Sign in again.');
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${bucket}/${encodedPath}`);
    xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.setRequestHeader('x-upsert', 'false');
    xhr.upload.addEventListener('progress', event => {
      if (event.lengthComputable) setProgress(progressId, Math.round((event.loaded / event.total) * 100));
    });
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload failed (${xhr.status}). ${xhr.responseText || ''}`));
    });
    xhr.addEventListener('error', () => reject(new Error('Upload network error.')));
    xhr.send(file);
  });
}

async function removeFile(bucket, path) {
  if (!path) return;
  const result = await supabase.storage.from(bucket).remove([path]);
  if (result.error) throw result.error;
}

async function loadTab(type, resetPage = false, requestedPage = null) {
  const state = tabState[type];
  if (resetPage) state.page = 1;
  if (requestedPage) state.page = requestedPage;
  const from = (state.page - 1) * PAGE_SIZE;
  const list = document.getElementById(tabConfig[type].list);
  list.innerHTML = '<div class="admin-loading" role="status">Loading…</div>';
  document.getElementById(tabConfig[type].pagination).innerHTML = '';
  let result;
  const requestId = ++loadRequestIds[type];
  try {
    result = await supabase.from(CONTENT_TABLE, { fetch: noCacheFetch })
      .select('*', { count: 'exact' })
      .eq('content_type', type)
      .order('created_at', { ascending: false })
      .range(from, from + PAGE_SIZE - 1);
  } catch (error) {
    if (requestId !== loadRequestIds[type]) return;
    renderLoadError(type, error);
    throw error;
  }
  if (result.error) {
    if (requestId !== loadRequestIds[type]) return;
    renderLoadError(type, result.error);
    throw result.error;
  }
  if (requestId !== loadRequestIds[type]) return;
  state.total = result.count || 0;
  const totalPages = Math.max(1, Math.ceil(state.total / PAGE_SIZE));
  if (state.page > totalPages) {
    state.page = totalPages;
    return loadTab(type, false, state.page);
  }
  tabRows[type] = result.data || [];
  renderList(type);
  renderPagination(type);
}

export const EDIT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16zM13 7l4 4"/></svg>';
export const DELETE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/></svg>';

function rowHtml(row) {
  const isImage = row.content_type === 'image';
  const isVideo = row.content_type === 'video';
  const isPdf = row.content_type === 'brochure' || row.content_type === 'technical_report';
  const thumb = isImage
    ? `<img class="admin-item-thumb" src="${escapeHtml(publicUrl(BUCKETS.image, row.storage_path))}" alt="">`
    : `<span class="admin-item-thumb admin-item-document" aria-hidden="true">${isVideo ? 'YT' : 'PDF'}</span>`;
  const link = isPdf ? `<a href="${escapeHtml(publicUrl(BUCKETS[row.content_type === 'brochure' ? 'brochure' : 'technical_report'], row.storage_path))}" target="_blank" rel="noopener">Open PDF</a>` : '';
  const videoSource = isVideo ? inferVideoSource(row.youtube_url) : '';
  const youtube = isVideo ? `<a href="${escapeHtml(row.youtube_url)}" target="_blank" rel="noopener">Open ${videoSource === 'drive' ? 'Google Drive' : 'YouTube'}</a>` : '';
  const sector = sectorOf(row.category);
  const category = sector ? `${SECTORS[sector] || sector} button` : row.category;
  const status = row.is_published ? 'Published' : 'Unpublished';
  const details = isImage ? `${status} · ${escapeHtml(row.category || '')}` : isVideo ? `${status} · ${escapeHtml(row.youtube_url || '')}` : `${status} · ${isPdf ? 'PDF document' : ''}${category ? ` · ${escapeHtml(category)}` : ''}`;
  return `<article class="admin-item" data-id="${row.id}">${thumb}<div class="admin-item-content"><h4>${escapeHtml(row.title)}</h4><p>${escapeHtml(row.description)}</p><p class="admin-item-meta">${details} ${link} ${youtube}</p></div><div class="admin-item-actions"><button type="button" class="admin-icon-button" data-action="edit" title="Edit" aria-label="Edit ${escapeHtml(row.title)}">${EDIT_ICON}</button><button type="button" class="admin-toggle-button" data-action="toggle">${row.is_published ? 'Unpublish' : 'Publish'}</button><button type="button" class="admin-icon-button admin-danger" data-action="delete" title="Delete" aria-label="Delete ${escapeHtml(row.title)}">${DELETE_ICON}</button></div></article>`;
}

function renderList(type) {
  const list = document.getElementById(tabConfig[type].list);
  const addLabel = type === 'image' ? 'Add New Project' : type === 'video' ? 'Add New Video' : type === 'brochure' ? 'Add New Brochure' : 'Add New Report';
  list.innerHTML = tabRows[type].length ? tabRows[type].map(rowHtml).join('') : `<div class="admin-empty">No content added yet.<button type="button" class="admin-btn admin-btn-primary" data-empty-add="${type}">${addLabel}</button></div>`;
}

function renderLoadError(type, error) {
  const list = document.getElementById(tabConfig[type].list);
  list.innerHTML = `<div class="admin-load-error" role="alert"><p>Could not load records: ${escapeHtml(error.message)}</p><button type="button" class="admin-btn admin-btn-secondary" data-retry-load="${type}">Retry</button></div>`;
  document.getElementById(tabConfig[type].pagination).innerHTML = '';
}

export function paginationHtml(page, total) {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const start = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const end = Math.min(page * PAGE_SIZE, total);
  const numbers = Array.from({ length: totalPages }, (_, index) => index + 1)
    .map(number => `<button type="button" data-page="${number}" ${number === page ? 'aria-current="page"' : ''}>${number}</button>`).join('');
  return `<div class="admin-pagination-count">Showing ${start}–${end} of ${total}</div><div class="admin-pagination-controls"><button type="button" data-page="prev" ${page === 1 ? 'disabled' : ''}>Previous</button>${numbers}<button type="button" data-page="next" ${page === totalPages ? 'disabled' : ''}>Next</button></div><div class="admin-pagination-status">Page ${page} of ${totalPages}</div>`;
}

function renderPagination(type) {
  const state = tabState[type];
  document.getElementById(tabConfig[type].pagination).innerHTML = paginationHtml(state.page, state.total);
}

function resetForm(formId, editIdId, cancelId) {
  const form = document.getElementById(formId);
  form.reset();
  document.getElementById(editIdId).value = '';
  document.getElementById(cancelId).hidden = true;
  form.querySelector('button[type=submit]').textContent = formId === 'project-form' ? 'Save Project' : formId === 'video-form' ? 'Save Video' : formId === 'brochure-form' ? 'Save Brochure' : 'Save Report';
  if (formId === 'project-form') {
    document.getElementById('project-preview').hidden = true;
    document.getElementById('project-preview').innerHTML = '';
    document.getElementById('project-published').checked = false;
  }
  if (formId === 'brochure-form') {
    syncBrochurePlace();
    removeBrochureThumbnail = false;
    document.getElementById('brochure-thumbnail-preview').hidden = true;
    document.getElementById('brochure-thumbnail-preview').innerHTML = '';
    document.getElementById('brochure-thumbnail-remove').hidden = true;
    hideProgress('brochure-thumbnail-progress');
  }
  if (formId === 'video-form') setVideoSource('youtube');
  if (formId === 'video-form') {
    removeVideoThumbnail = false;
    document.getElementById('video-thumbnail-preview').hidden = true;
    document.getElementById('video-thumbnail-preview').innerHTML = '';
    document.getElementById('video-thumbnail-remove').hidden = true;
    hideProgress('video-thumbnail-progress');
  }
}

  function showList(type) {
    const config = tabConfig[type];
    document.getElementById(config.listView).hidden = false;
    document.getElementById(config.formView).hidden = true;
  }

  function showForm(type, editing = false) {
    const config = tabConfig[type];
    if (!editing) {
      resetForm(config.form, config.editId, config.cancel);
      document.getElementById(config.heading).textContent = type === 'image' ? 'Add Project' : type === 'video' ? 'Add Video' : type === 'brochure' ? 'Add Brochure' : 'Add Technical Report';
    }
    document.getElementById(config.listView).hidden = true;
    document.getElementById(config.formView).hidden = false;
  }

export function showListForType(type) {
    showList(type);
  }

function populateEdit(row) {
  if (row.content_type === 'image') {
    const parsed = parseDescription(row.description);
    document.getElementById('project-edit-id').value = row.id;
    document.getElementById('project-title').value = row.title || '';
    document.getElementById('project-description').value = parsed.description;
    document.getElementById('project-location').value = parsed.location;
    document.getElementById('project-category').value = row.category || '';
    document.getElementById('project-published').checked = row.is_published;
    document.getElementById('project-cancel').hidden = false;
    document.querySelector('#project-form button[type=submit]').textContent = 'Update Project';
    document.getElementById('project-preview').hidden = false;
    document.getElementById('project-preview').innerHTML = `<img src="${escapeHtml(publicUrl(BUCKETS.image, row.storage_path))}" alt="">`;
  } else if (row.content_type === 'video') {
    document.getElementById('video-edit-id').value = row.id;
    document.getElementById('video-title').value = row.title || '';
    document.getElementById('video-description').value = row.description || '';
    document.getElementById('video-youtube').value = row.youtube_url || '';
    setOrder('video-order', row);
    setVideoSource(inferVideoSource(row.youtube_url));
    removeVideoThumbnail = false;
    const thumbnailPreview = document.getElementById('video-thumbnail-preview');
    const thumbnailRemove = document.getElementById('video-thumbnail-remove');
    if (row.thumbnail_path) {
      thumbnailPreview.hidden = false;
      thumbnailPreview.innerHTML = `<img src="${escapeHtml(publicUrl(BUCKETS.brochure_thumbnail, row.thumbnail_path))}" alt="">`;
      thumbnailRemove.hidden = false;
    } else {
      thumbnailPreview.hidden = true;
      thumbnailPreview.innerHTML = '';
      thumbnailRemove.hidden = true;
    }
    document.getElementById('video-published').checked = row.is_published;
    document.getElementById('video-cancel').hidden = false;
    document.querySelector('#video-form button[type=submit]').textContent = 'Update Video';
  } else if (row.content_type === 'brochure') {
    document.getElementById('brochure-edit-id').value = row.id;
    document.getElementById('brochure-title').value = row.title || '';
    document.getElementById('brochure-description').value = row.description || '';
    const sector = sectorOf(row.category);
    document.getElementById('brochure-place').value = sector;
    document.getElementById('brochure-category').value = sector ? '' : row.category || '';
    syncBrochurePlace();
    setOrder('brochure-order', row);
    document.getElementById('brochure-published').checked = row.is_published;
    removeBrochureThumbnail = false;
    const thumbnailPreview = document.getElementById('brochure-thumbnail-preview');
    const thumbnailRemove = document.getElementById('brochure-thumbnail-remove');
    if (row.thumbnail_path) {
      thumbnailPreview.hidden = false;
      thumbnailPreview.innerHTML = `<img src="${escapeHtml(publicUrl(BUCKETS.brochure_thumbnail, row.thumbnail_path))}" alt="">`;
      thumbnailRemove.hidden = false;
    } else {
      thumbnailPreview.hidden = true;
      thumbnailPreview.innerHTML = '';
      thumbnailRemove.hidden = true;
    }
    document.getElementById('brochure-cancel').hidden = false;
    document.querySelector('#brochure-form button[type=submit]').textContent = 'Update Brochure';
  } else {
    document.getElementById('technical-report-edit-id').value = row.id;
    document.getElementById('technical-report-title').value = row.title || '';
    document.getElementById('technical-report-description').value = row.description || '';
    setOrder('technical-report-order', row);
    document.getElementById('technical-report-published').checked = row.is_published;
    document.getElementById('technical-report-cancel').hidden = false;
    document.querySelector('#technical-report-form button[type=submit]').textContent = 'Update Report';
  }
}

async function togglePublish(row) {
  const result = await supabase.from(CONTENT_TABLE).update({ is_published: !row.is_published }).eq('id', row.id);
  if (result.error) throw result.error;
  await loadTab(row.content_type);
  notify(`${row.title} is now ${row.is_published ? 'unpublished' : 'published'}.`);
}

async function deleteRow(row) {
  if (!confirm(`Delete "${row.title}"?`)) return;
  const result = await supabase.from(CONTENT_TABLE).delete().eq('id', row.id);
  if (result.error) throw result.error;
  let cleanupWarning = '';
  const files = [
    [BUCKETS[row.content_type], row.storage_path, 'File'],
    [BUCKETS.brochure_thumbnail, row.thumbnail_path, 'Thumbnail']
  ];
  for (const [bucket, path, name] of files) {
    if (!path) continue;
    try {
      await removeFile(bucket, path);
    } catch (error) {
      cleanupWarning += ` ${name} cleanup failed: ${error.message}`;
    }
  }
  await loadTab(row.content_type, true);
  notify(`Deleted ${row.title}.${cleanupWarning}`, Boolean(cleanupWarning));
}

function setOrder(id, row) {
  document.getElementById(id).value = row.display_order ?? '';
}

// An empty order field puts the item last.
async function readOrder(id, type) {
  const value = document.getElementById(id).value;
  if (value !== '') return Number(value);
  const result = await supabase.from(CONTENT_TABLE).select('display_order').eq('content_type', type)
    .not('display_order', 'is', null).order('display_order', { ascending: false }).limit(1);
  if (result.error) throw result.error;
  return (result.data[0]?.display_order || 0) + 1;
}

function syncBrochurePlace() {
  const inSector = Boolean(document.getElementById('brochure-place').value);
  document.getElementById('brochure-category').closest('label').hidden = inSector;
}

async function showImportButton() {
  const result = await supabase.from(CONTENT_TABLE).select('id').in('id', SITE_BROCHURES.map(item => item.id));
  document.getElementById('brochure-import').hidden = Boolean(result.error) || result.data.length > 0;
}

// Copies the brochures that were fixed in the page code into the CMS, so they can be edited here.
async function importSiteBrochures(event) {
  if (busy) return;
  const button = event.currentTarget;
  const uploaded = [];
  const copyFile = async (url, bucket, path, type) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not read ${url} (${response.status}).`);
    await uploadFile(bucket, path, new File([await response.blob()], url.split('/').pop(), { type }), 'brochure-import-progress');
    uploaded.push([bucket, path]);
    return path;
  };
  busy = true;
  button.disabled = true;
  notify('Copying the website brochures. Please wait…');
  try {
    const rows = [];
    for (const item of SITE_BROCHURES) {
      const storage_path = await copyFile(`assets/docs/${item.file}`, BUCKETS.brochure, storagePath('brochure', { name: item.file }), PDF_TYPE);
      const thumbnail_path = item.cover
        ? await copyFile(item.cover, BUCKETS.brochure_thumbnail, thumbnailStoragePath({ name: item.cover.split('/').pop() }), 'image/jpeg')
        : null;
      rows.push({ id: item.id, content_type: 'brochure', title: item.title, description: '', category: item.category, storage_path, thumbnail_path, is_published: true, display_order: item.order });
    }
    const result = await supabase.from(CONTENT_TABLE).insert(rows);
    if (result.error) throw result.error;
    button.hidden = true;
    notify('The website brochures can now be edited here.');
    await loadTab('brochure', true);
  } catch (error) {
    // Nothing was saved, so remove the copied files. If the save did work, keep them.
    const saved = await supabase.from(CONTENT_TABLE).select('id').eq('id', SITE_BROCHURES[0].id);
    if (!saved.error && !saved.data.length) {
      for (const [bucket, path] of uploaded) await removeFile(bucket, path).catch(() => {});
    }
    notify(error.message, true);
  } finally {
    busy = false;
    button.disabled = false;
    hideProgress('brochure-import-progress');
  }
}

async function saveProject(event) {
  event.preventDefault();
  if (busy) return;
  const submit = event.currentTarget.querySelector('button[type=submit]');
  const editId = document.getElementById('project-edit-id').value;
  const file = document.getElementById('project-image').files[0];
  try {
    validateImage(file);
    if (!editId && !file) throw new Error('Select a project image.');
    busy = true;
    submit.disabled = true;
    const oldRow = editId ? tabRows.image.find(row => row.id === editId) : null;
    let storagePath = oldRow?.storage_path || null;
    let uploadedPath = null;
    if (file) {
      uploadedPath = storagePathFor('image', file);
      await uploadFile(BUCKETS.image, uploadedPath, file, 'project-progress');
      storagePath = uploadedPath;
    }
    const payload = {
      content_type: 'image',
      title: document.getElementById('project-title').value.trim(),
      description: formatDescription(document.getElementById('project-description').value, document.getElementById('project-location').value),
      category: document.getElementById('project-category').value,
      storage_path: storagePath,
      is_published: document.getElementById('project-published').checked,
      display_order: oldRow?.display_order || Math.max(0, ...tabRows.image.map(row => row.display_order || 0)) + 1
    };
    let result;
    if (editId) result = await supabase.from(CONTENT_TABLE).update(payload).eq('id', editId);
    else result = await supabase.from(CONTENT_TABLE).insert(payload);
    if (result.error) {
      if (uploadedPath) await removeFile(BUCKETS.image, uploadedPath);
      throw result.error;
    }
    if (uploadedPath && oldRow?.storage_path && oldRow.storage_path !== uploadedPath) {
      try { await removeFile(BUCKETS.image, oldRow.storage_path); } catch (error) { notify(`Saved, but old image cleanup failed: ${error.message}`, true); }
    }
    resetForm('project-form', 'project-edit-id', 'project-cancel');
    hideProgress('project-progress');
    showList('image');
    notify(editId ? 'Project updated.' : 'Project added.');
    await loadTab('image', !editId);
  } catch (error) {
    notify(error.message, true);
  } finally {
    busy = false;
    submit.disabled = false;
  }
}

function storagePathFor(type, file) {
  return storagePath(type, file);
}

async function saveVideo(event) {
  event.preventDefault();
  if (busy) return;
  const submit = event.currentTarget.querySelector('button[type=submit]');
  const url = document.getElementById('video-youtube').value.trim();
  const source = document.getElementById('video-source').value;
  if (source === 'drive' && !validateDrive(url)) return notify('Enter a valid Google Drive sharing URL.', true);
  if (source === 'youtube' && !validateYouTube(url)) return notify('Enter a valid YouTube URL.', true);
  const editId = document.getElementById('video-edit-id').value;
  const thumbnailFile = document.getElementById('video-thumbnail').files[0];
  const oldRow = editId ? tabRows.video.find(row => row.id === editId) : null;
  let thumbnailPath = oldRow?.thumbnail_path || null;
  let uploadedThumbnailPath = null;
  try {
    validateVideoThumbnail(thumbnailFile);
    busy = true;
    submit.disabled = true;
    const displayOrder = await readOrder('video-order', 'video');
    if (thumbnailFile) {
      uploadedThumbnailPath = videoThumbnailStoragePath(thumbnailFile);
      await uploadFile(BUCKETS.brochure_thumbnail, uploadedThumbnailPath, thumbnailFile, 'video-thumbnail-progress');
      thumbnailPath = uploadedThumbnailPath;
    } else if (removeVideoThumbnail) {
      thumbnailPath = null;
    }
  const payload = {
    content_type: 'video',
    title: document.getElementById('video-title').value.trim(),
    description: document.getElementById('video-description').value.trim(),
    youtube_url: url,
    thumbnail_path: thumbnailPath,
    is_published: document.getElementById('video-published').checked,
    display_order: displayOrder
  };
    const result = editId ? await supabase.from(CONTENT_TABLE).update(payload).eq('id', editId) : await supabase.from(CONTENT_TABLE).insert(payload);
    if (result.error) {
      if (uploadedThumbnailPath) await removeFile(BUCKETS.brochure_thumbnail, uploadedThumbnailPath);
      throw result.error;
    }
    if (uploadedThumbnailPath && oldRow?.thumbnail_path && oldRow.thumbnail_path !== uploadedThumbnailPath) {
      try { await removeFile(BUCKETS.brochure_thumbnail, oldRow.thumbnail_path); } catch (error) { notify(`Saved, but old thumbnail cleanup failed: ${error.message}`, true); }
    }
    if (removeVideoThumbnail && oldRow?.thumbnail_path && !uploadedThumbnailPath) {
      try { await removeFile(BUCKETS.brochure_thumbnail, oldRow.thumbnail_path); } catch (error) { notify(`Saved, but thumbnail cleanup failed: ${error.message}`, true); }
    }
    resetForm('video-form', 'video-edit-id', 'video-cancel');
    showList('video');
    notify(editId ? 'Video updated.' : 'Video added.');
    await loadTab('video', !editId);
  } catch (error) {
    notify(error.message, true);
  } finally {
    busy = false;
    submit.disabled = false;
  }
}

async function savePdf(event, type) {
  event.preventDefault();
  if (busy) return;
  const submit = event.currentTarget.querySelector('button[type=submit]');
  const prefix = type === 'brochure' ? 'brochure' : 'technical-report';
  const editId = document.getElementById(`${prefix}-edit-id`).value;
  const file = document.getElementById(`${prefix}-file`).files[0];
  try {
    validatePdf(file);
    if (!editId && !file) throw new Error('Select a PDF file.');
    busy = true;
    submit.disabled = true;
    const oldRow = editId ? tabRows[type].find(row => row.id === editId) : null;
    let storagePathValue = oldRow?.storage_path || null;
    let uploadedPath = null;
    let thumbnailPathValue = oldRow?.thumbnail_path || null;
    let uploadedThumbnailPath = null;
    const thumbnailFile = type === 'brochure' ? document.getElementById('brochure-thumbnail').files[0] : null;
    if (type === 'brochure') validateThumbnail(thumbnailFile);
    const displayOrder = await readOrder(`${prefix}-order`, type);
    const sector = type === 'brochure' ? document.getElementById('brochure-place').value : '';
    if (file) {
      uploadedPath = storagePath(type, file);
      await uploadFile(BUCKETS[type], uploadedPath, file, `${prefix}-progress`);
      storagePathValue = uploadedPath;
    }
    if (type === 'brochure' && thumbnailFile) {
      uploadedThumbnailPath = thumbnailStoragePath(thumbnailFile);
      await uploadFile(BUCKETS.brochure_thumbnail, uploadedThumbnailPath, thumbnailFile, 'brochure-thumbnail-progress');
      thumbnailPathValue = uploadedThumbnailPath;
    } else if (type === 'brochure' && removeBrochureThumbnail) {
      thumbnailPathValue = null;
    }
    const payload = {
      content_type: type,
      title: document.getElementById(`${prefix}-title`).value.trim(),
      description: document.getElementById(`${prefix}-description`).value.trim(),
      category: sector ? sectorCategory(sector) : type === 'brochure' ? document.getElementById('brochure-category').value.trim() || null : null,
      storage_path: storagePathValue,
      thumbnail_path: type === 'brochure' ? thumbnailPathValue : undefined,
      is_published: document.getElementById(`${prefix}-published`).checked,
      display_order: displayOrder
    };
    const result = editId ? await supabase.from(CONTENT_TABLE).update(payload).eq('id', editId) : await supabase.from(CONTENT_TABLE).insert(payload);
    if (result.error) {
      if (uploadedPath) await removeFile(BUCKETS[type], uploadedPath);
      if (uploadedThumbnailPath) await removeFile(BUCKETS.brochure_thumbnail, uploadedThumbnailPath);
      throw result.error;
    }
    if (uploadedPath && oldRow?.storage_path) {
      try { await removeFile(BUCKETS[type], oldRow.storage_path); } catch (error) { notify(`Saved, but old PDF cleanup failed: ${error.message}`, true); }
    }
    if (type === 'brochure' && uploadedThumbnailPath && oldRow?.thumbnail_path && oldRow.thumbnail_path !== uploadedThumbnailPath) {
      try { await removeFile(BUCKETS.brochure_thumbnail, oldRow.thumbnail_path); } catch (error) { notify(`Saved, but old thumbnail cleanup failed: ${error.message}`, true); }
    }
    if (type === 'brochure' && removeBrochureThumbnail && oldRow?.thumbnail_path && !uploadedThumbnailPath) {
      try { await removeFile(BUCKETS.brochure_thumbnail, oldRow.thumbnail_path); } catch (error) { notify(`Saved, but thumbnail cleanup failed: ${error.message}`, true); }
    }
    resetForm(`${prefix}-form`, `${prefix}-edit-id`, `${prefix}-cancel`);
    hideProgress(`${prefix}-progress`);
    showList(type);
    notify(editId ? 'Content updated.' : 'Content added.');
    await loadTab(type, !editId);
  } catch (error) {
    notify(error.message, true);
  } finally {
    busy = false;
    submit.disabled = false;
  }
}

function bindList(id, type) {
  document.getElementById(id).addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const row = tabRows[type].find(item => item.id === button.closest('.admin-item').dataset.id);
    if (!row) return;
    try {
      if (button.dataset.action === 'edit') {
        populateEdit(row);
        showForm(row.content_type, true);
        document.getElementById(tabConfig[row.content_type].heading).textContent = row.content_type === 'image' ? 'Edit Project' : row.content_type === 'video' ? 'Edit Video' : row.content_type === 'brochure' ? 'Edit Brochure' : 'Edit Technical Report';
      }
      if (button.dataset.action === 'toggle') await togglePublish(row);
      if (button.dataset.action === 'delete') await deleteRow(row);
    } catch (error) {
      notify(error.message, true);
    }

  });
}

function bindPagination(type) {
  document.getElementById(tabConfig[type].pagination).addEventListener('click', event => {
    const button = event.target.closest('button[data-page]');
    if (!button || button.disabled) return;
    const value = button.dataset.page;
    const state = tabState[type];
    const totalPages = Math.max(1, Math.ceil(state.total / PAGE_SIZE));
    const page = value === 'prev' ? state.page - 1 : value === 'next' ? state.page + 1 : Number(value);
    if (page >= 1 && page <= totalPages) loadTab(type, false, page).catch(error => notify(error.message, true));
  });
}

export function initContentManager({ notice: noticeElement }) {
  notice = noticeElement;
  document.getElementById('project-published').checked = false;
  document.getElementById('project-form').addEventListener('submit', saveProject);
  document.getElementById('video-form').addEventListener('submit', saveVideo);
  document.getElementById('brochure-form').addEventListener('submit', event => savePdf(event, 'brochure'));
  document.getElementById('technical-report-form').addEventListener('submit', event => savePdf(event, 'technical_report'));
  document.getElementById('brochure-place').addEventListener('change', syncBrochurePlace);
  document.getElementById('brochure-import').addEventListener('click', importSiteBrochures);
  showImportButton().catch(() => {});
  document.getElementById('video-source').addEventListener('change', event => setVideoSource(event.target.value));
  document.getElementById('video-thumbnail').addEventListener('change', event => {
    const file = event.target.files[0];
    const preview = document.getElementById('video-thumbnail-preview');
    if (!file) return;
    try {
      validateVideoThumbnail(file);
      removeVideoThumbnail = false;
      preview.hidden = false;
      preview.innerHTML = `<img src="${URL.createObjectURL(file)}" alt="">`;
      document.getElementById('video-thumbnail-remove').hidden = false;
    } catch (error) {
      event.target.value = '';
      notify(error.message, true);
    }
  });
  document.getElementById('video-thumbnail-remove').addEventListener('click', () => {
    removeVideoThumbnail = true;
    document.getElementById('video-thumbnail').value = '';
    document.getElementById('video-thumbnail-preview').hidden = true;
    document.getElementById('video-thumbnail-preview').innerHTML = '';
    document.getElementById('video-thumbnail-remove').hidden = true;
  });
  document.getElementById('brochure-thumbnail').addEventListener('change', event => {
    const file = event.target.files[0];
    const preview = document.getElementById('brochure-thumbnail-preview');
    if (!file) return;
    try {
      validateThumbnail(file);
      removeBrochureThumbnail = false;
      preview.hidden = false;
      preview.innerHTML = `<img src="${URL.createObjectURL(file)}" alt="">`;
      document.getElementById('brochure-thumbnail-remove').hidden = false;
    } catch (error) {
      event.target.value = '';
      notify(error.message, true);
    }
  });
  document.getElementById('brochure-thumbnail-remove').addEventListener('click', () => {
    removeBrochureThumbnail = true;
    document.getElementById('brochure-thumbnail').value = '';
    document.getElementById('brochure-thumbnail-preview').hidden = true;
    document.getElementById('brochure-thumbnail-preview').innerHTML = '';
    document.getElementById('brochure-thumbnail-remove').hidden = true;
  });
  ['image', 'video', 'brochure', 'technical_report'].forEach(type => {
    const config = tabConfig[type];
    document.getElementById(config.add).addEventListener('click', () => showForm(type));
    document.getElementById(config.back).addEventListener('click', () => {
      resetForm(config.form, config.editId, config.cancel);
      showList(type);
    });
  });
  document.getElementById('project-image').addEventListener('change', event => {
    const file = event.target.files[0];
    const preview = document.getElementById('project-preview');
    if (!file) return preview.hidden = true;
    try {
      validateImage(file);
      preview.hidden = false;
      preview.innerHTML = `<img src="${URL.createObjectURL(file)}" alt="">`;
    } catch (error) {
      event.target.value = '';
      notify(error.message, true);
    }
  });
  ['project-cancel', 'video-cancel', 'brochure-cancel', 'technical-report-cancel'].forEach(id => {
    document.getElementById(id).addEventListener('click', () => {
      const map = {
        'project-cancel': ['project-form', 'project-edit-id', 'project-cancel'],
        'video-cancel': ['video-form', 'video-edit-id', 'video-cancel'],
        'brochure-cancel': ['brochure-form', 'brochure-edit-id', 'brochure-cancel'],
        'technical-report-cancel': ['technical-report-form', 'technical-report-edit-id', 'technical-report-cancel']
      };
      resetForm(...map[id]);
    });
  });
  bindList('project-list', 'image');
  bindList('video-list', 'video');
  bindList('brochure-list', 'brochure');
  bindList('technical-report-list', 'technical_report');
  document.querySelectorAll('.admin-list').forEach(list => list.addEventListener('click', event => {
    const button = event.target.closest('button[data-empty-add]');
    if (button) showForm(button.dataset.emptyAdd);
  }));
  document.querySelectorAll('.admin-list').forEach(list => list.addEventListener('click', event => {
    const button = event.target.closest('button[data-retry-load]');
    if (button) loadTab(button.dataset.retryLoad).catch(error => notify(error.message, true));
  }));
  ['image', 'video', 'brochure', 'technical_report'].forEach(type => bindPagination(type));
  Promise.all(['image', 'video', 'brochure', 'technical_report'].map(type => loadTab(type)))
    .catch(error => notify(`Could not load content: ${error.message}`, true));
  showList('image');
}