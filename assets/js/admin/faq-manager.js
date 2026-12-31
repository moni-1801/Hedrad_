import { supabase } from './supabase-client.js';
import { PAGE_SIZE, EDIT_ICON, DELETE_ICON, escapeHtml, notify, paginationHtml } from './content-manager.js';

// Home page questions and the questions visitors send. Statuses: pending (new), published (on the website), hidden (not on the website).
const TABLE = 'faq_questions';
const STATUS_LABELS = { pending: 'New', published: 'On website', hidden: 'Hidden' };
const element = id => document.getElementById(id);
let rows = [];
let page = 1;
let total = 0;
let editing = null;
let busy = false;
let loadId = 0;
let loading = false;
let shown = '';

function errorText(error) {
  return error.code === 'PGRST205' || ['42P01', '42501', '42703'].includes(error.code)
    ? 'The FAQ table is not ready yet. Run supabase/setup.sql in the Supabase SQL Editor.'
    : error.message;
}

function originText(row) {
  if (row.source === 'website') return 'Original website question';
  const date = new Date(row.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return row.source === 'admin' ? `Added by admin on ${date}` : `Asked by a visitor on ${date}`;
}

function rowHtml(row) {
  const edit = row.answer
    ? `<button type="button" class="admin-icon-button" data-faq-action="edit" title="Edit" aria-label="Edit ${escapeHtml(row.question)}">${EDIT_ICON}</button>`
    : '<button type="button" class="admin-toggle-button" data-faq-action="edit">Write Answer</button>';
  const main = row.status === 'published'
    ? '<button type="button" class="admin-toggle-button" data-faq-action="hide">Remove from Website</button>'
    : row.answer
      ? '<button type="button" class="admin-toggle-button" data-faq-action="publish">Add to Website</button>'
      : '';
  return `<article class="admin-item admin-faq-item" data-id="${escapeHtml(row.id)}"><div class="admin-item-content"><h4>${escapeHtml(row.question)}</h4>${row.answer ? `<p>${escapeHtml(row.answer)}</p>` : ''}<p class="admin-item-meta">${STATUS_LABELS[row.status]} · ${originText(row)}</p></div><div class="admin-item-actions">${edit}${main}<button type="button" class="admin-icon-button admin-danger" data-faq-action="delete" title="Delete" aria-label="Delete ${escapeHtml(row.question)}">${DELETE_ICON}</button></div></article>`;
}

function render() {
  element('faq-list').innerHTML = rows.length ? rows.map(rowHtml).join('') : '<div class="admin-empty">No questions here.</div>';
  element('faq-pagination').innerHTML = paginationHtml(page, total);
}

async function showNewCount() {
  const result = await supabase.from(TABLE).select('id', { count: 'exact' }).eq('status', 'pending').limit(1);
  element('tab-faqs').textContent = result.count ? `FAQs (${result.count} new)` : 'FAQs';
}

// A quiet load checks for new questions in the background: no loading text, and the list is redrawn only if it changed.
export async function loadFaqs({ quiet = false } = {}) {
  if (quiet && (loading || busy)) return;
  const id = ++loadId;
  const filter = element('faq-filter').value;
  if (!quiet) {
    loading = true;
    shown = '';
    element('faq-list').innerHTML = '<div class="admin-loading" role="status">Loading…</div>';
    element('faq-pagination').innerHTML = '';
  }
  const from = (page - 1) * PAGE_SIZE;
  let query = supabase.from(TABLE).select('id,question,answer,status,source,created_at', { count: 'exact' });
  if (filter) query = query.eq('status', filter);
  const result = await query.order('created_at', { ascending: false }).range(from, from + PAGE_SIZE - 1);
  if (id !== loadId) return;
  loading = false;
  if (result.error) {
    if (quiet) return;
    // An empty page past the end (after a delete) is reported as an error.
    if (page > 1 && result.error.code === 'PGRST103') { page -= 1; return loadFaqs(); }
    element('faq-list').innerHTML = `<div class="admin-load-error" role="alert"><p>Could not load the questions: ${escapeHtml(errorText(result.error))}</p><button type="button" class="admin-btn admin-btn-secondary" data-faq-retry>Retry</button></div>`;
    return;
  }
  if (!result.data.length && page > 1) { page -= 1; return loadFaqs(); }
  rows = result.data;
  total = result.count || 0;
  const current = JSON.stringify([page, total, rows]);
  if (current !== shown) render();
  shown = current;
  await showNewCount();
}

export function showFaqList() {
  editing = null;
  element('faq-list-view').hidden = false;
  element('faq-form-view').hidden = true;
}

// Without a row, the form adds a new question.
function openForm(row = null) {
  editing = row;
  element('faq-form-heading').textContent = !row ? 'Add FAQ' : row.answer ? 'Edit FAQ' : 'Answer Question';
  element('faq-edit-question').value = row?.question || '';
  element('faq-edit-answer').value = row?.answer || '';
  element('faq-list-view').hidden = true;
  element('faq-form-view').hidden = false;
  element(row ? 'faq-edit-answer' : 'faq-edit-question').focus();
}

// One change at a time. The database returns the changed row, so a refused change is never reported as saved.
async function run(change, message, showStatus) {
  if (busy) return;
  busy = true;
  document.querySelectorAll('#panel-faqs button').forEach(button => { button.disabled = true; });
  try {
    const result = await change().select('id');
    if (result.error && showStatus && ['42501', '23514'].includes(result.error.code)) throw new Error('Adding questions is not set up yet. Run supabase/faq-add-by-admin.sql in the Supabase SQL Editor.');
    if (result.error) throw result.error;
    if (!result.data.length) throw new Error('Nothing was changed. The question may have been deleted already, or this account is not allowed to change it.');
    showFaqList();
    notify(message);
    // Show a newly added question in the list.
    if (showStatus) {
      element('faq-filter').value = showStatus;
      page = 1;
    }
    await loadFaqs();
  } catch (error) {
    notify(errorText(error), true);
  } finally {
    busy = false;
    document.querySelectorAll('#panel-faqs .admin-list-heading button, #panel-faqs .admin-form button, #panel-faqs .admin-form-heading button, #panel-faqs .admin-item button').forEach(button => { button.disabled = false; });
  }
}

const update = (row, values) => () => supabase.from(TABLE).update(values).eq('id', row.id);

function save(publish) {
  const question = element('faq-edit-question').value.trim();
  const answer = element('faq-edit-answer').value.trim();
  if (question.length < 3) return notify('Type the question.', true);
  if (publish && !answer) return notify('Write an answer before adding this question to the website.', true);
  if (!editing) {
    const status = publish ? 'published' : 'hidden';
    return run(() => supabase.from(TABLE).insert({ question, answer: answer || null, status, source: 'admin' }), publish ? 'The question is now on the website.' : 'Saved under Hidden. The question is not on the website.', status);
  }
  const status = publish ? 'published' : editing.status === 'published' ? 'hidden' : editing.status;
  run(update(editing, { question, answer: answer || null, status }), publish ? 'The question is now on the website.' : 'Saved. The question is not on the website.');
}

export function initFaqManager() {
  element('faq-filter').addEventListener('change', () => { page = 1; loadFaqs(); });
  element('faq-add-new').addEventListener('click', () => openForm());
  element('faq-back').addEventListener('click', showFaqList);
  element('faq-save').addEventListener('click', () => save(false));
  element('faq-edit-form').addEventListener('submit', event => { event.preventDefault(); save(true); });
  element('panel-faqs').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-faq-retry')) return loadFaqs();
    const target = button.dataset.page;
    if (target) {
      page = target === 'prev' ? page - 1 : target === 'next' ? page + 1 : Number(target);
      return loadFaqs();
    }
    const action = button.dataset.faqAction;
    if (!action) return;
    const row = rows.find(item => item.id === button.closest('.admin-item').dataset.id);
    if (action === 'edit') openForm(row);
    if (action === 'publish') run(update(row, { status: 'published' }), 'The question is now on the website.');
    if (action === 'hide') run(update(row, { status: 'hidden' }), 'The question was removed from the website. It is still saved here.');
    if (action === 'delete' && confirm(`Delete "${row.question}"?`)) run(() => supabase.from(TABLE).delete().eq('id', row.id), 'Question deleted.');
  });
  loadFaqs();

  // Show new visitor questions without a page refresh: when this browser tab is opened again, and every 30 seconds.
  const checkForNew = () => {
    if (!document.hidden && !element('admin-app').hidden) loadFaqs({ quiet: true });
  };
  document.addEventListener('visibilitychange', checkForNew);
  addEventListener('focus', checkForNew);
  setInterval(checkForNew, 30000);
}
