import { SUPABASE_URL, SUPABASE_ANON_KEY, fetchPublishedFaqs } from './content-api.js';
import { tidyText } from './tidy-text.js';
import { faqEntry, searchFaqs } from './faq-search.js';

// Answers are plain text. Email addresses become links, and so does [words](address).
const LINK = /\[([^\]]+)\]\((https:\/\/[^\s)]+|[\w-]+\.html[^\s)]*)\)|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;
function addText(parent, text) {
  let end = 0;
  for (const match of text.matchAll(LINK)) {
    const link = document.createElement('a');
    link.href = match[3] ? `mailto:${match[3]}` : match[2];
    link.textContent = match[3] || match[1];
    parent.append(text.slice(end, match.index), link);
    end = match.index + match[0].length;
  }
  parent.append(text.slice(end));
}

// The question list, its search and its updates.
const search = document.getElementById('faq-search');
if (search) {
  const list = search.closest('.faq').querySelector('.faq-list');
  const none = list.querySelector('.faq-none');
  const items = [];

  const filter = () => {
    const matches = searchFaqs(search.value, items.map(item => item.entry)) || items.map((_, index) => index);
    items.forEach((item, index) => {
      item.element.hidden = !matches.includes(index);
      if (item.element.hidden) item.element.open = false;
    });
    // Best match first, and the normal order again when the search is cleared.
    none.parentElement.before(...matches.map(index => items[index].element));
    none.hidden = matches.length > 0;
  };
  search.addEventListener('input', () => {
    filter();
    list.scrollTop = 0;
  });

  // Only one answer is open at a time, and it stays in view inside the scrolling list.
  const addItem = element => {
    items.push({ element, entry: faqEntry(element.firstElementChild.textContent, element.lastElementChild.textContent) });
    element.addEventListener('toggle', () => keepInView(element));
  };
  const keepInView = element => {
    if (!element.open) return;
    items.forEach(item => { if (item.element !== element) item.element.open = false; });
    const box = list.getBoundingClientRect();
    const item = element.getBoundingClientRect();
    if (item.top < box.top || item.height > box.height) list.scrollTop += item.top - box.top;
    else if (item.bottom > box.bottom) list.scrollTop += item.bottom - box.bottom;
  };
  list.querySelectorAll('details').forEach(addItem);

  // The questions are managed in the admin panel. The ones in the page are only a backup for when the database cannot be reached.
  let shown = '';
  const showRows = rows => {
    const open = items.find(item => item.element.open)?.element.firstElementChild.textContent;
    const focused = list.contains(document.activeElement) && document.activeElement.textContent;
    const { scrollTop } = list;
    items.splice(0).forEach(item => item.element.remove());
    rows.forEach(row => {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = tidyText(row.question);
      const answer = document.createElement('div');
      row.answer.split(/\n\s*\n/).forEach(text => {
        const paragraph = document.createElement('p');
        paragraph.className = 'faq-answer-text';
        addText(paragraph, tidyText(text));
        answer.append(paragraph);
      });
      details.append(summary, answer);
      details.open = summary.textContent === open;
      none.parentElement.before(details);
      addItem(details);
      if (summary.textContent === focused) summary.focus({ preventScroll: true });
    });
    if (search.value) filter();
    list.scrollTop = scrollTop;
  };

  // Changes made in the admin panel appear without a page refresh. The list is redrawn only when something changed.
  let checking = false;
  const checkForChanges = async () => {
    if (checking) return;
    checking = true;
    try {
      const rows = await fetchPublishedFaqs();
      const current = JSON.stringify(rows);
      if (current !== shown) showRows(rows);
      shown = current;
    } catch (error) {
      console.error('Published FAQs could not be loaded.', error);
    } finally {
      checking = false;
    }
  };
  checkForChanges();

  // Check only while the visitor can see the FAQ section.
  let inView = false;
  const checkIfSeen = () => { if (inView && !document.hidden) checkForChanges(); };
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    checkIfSeen();
  }).observe(search.closest('.faq'));
  document.addEventListener('visibilitychange', checkIfSeen);
  addEventListener('focus', checkIfSeen);
  setInterval(checkIfSeen, 10000);
}

// Visitor questions are stored as "pending" (supabase/setup.sql). They are never shown on the website.
const form = document.getElementById('faq-form');
if (form) {
  const button = form.querySelector('button');
  const status = form.querySelector('.faq-form-status');
  const { question, website } = form.elements;

  const setError = (field, message) => {
    const error = document.getElementById(`${field.id}-error`);
    error.textContent = message;
    error.hidden = !message;
    field.toggleAttribute('aria-invalid', Boolean(message));
    if (message) field.setAttribute('aria-invalid', 'true');
  };
  const checkQuestion = () => setError(question, question.value.trim().length < 3 ? 'Please type your question.' : '');
  let hideTimer;
  const showStatus = (message, kind = '') => {
    clearTimeout(hideTimer);
    status.textContent = message;
    status.className = `faq-form-status ${kind}`;
  };

  question.addEventListener('input', () => { if (question.hasAttribute('aria-invalid')) checkQuestion(); });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    showStatus('');
    checkQuestion();
    if (question.hasAttribute('aria-invalid')) return question.focus();
    button.disabled = true;
    button.firstChild.textContent = 'Submitting… ';
    try {
      if (website.value) throw new Error('Blocked as spam.');
      const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_faq_question`, {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_question: question.value.trim() }),
        signal: AbortSignal.timeout(20000)
      });
      if (!response.ok) throw new Error(`Question request failed (${response.status}).`);
      form.reset();
      showStatus('Thank you for your question! You will find the answer here soon.', 'is-success');
      hideTimer = setTimeout(() => showStatus(''), 10000);
    } catch (error) {
      console.error('The question could not be submitted.', error);
      showStatus(`Sorry, your question could not be submitted. Please try again later or write to ${form.dataset.email}.`, 'is-error');
    } finally {
      button.disabled = false;
      button.firstChild.textContent = 'Submit Question ';
    }
  });
}
