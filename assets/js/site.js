// Mobile menu
const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); } });

// Solutions dropdown
document.querySelectorAll('.nav-dd').forEach(dd => {
  const btn = dd.querySelector('.dd-toggle');
  if (!btn) return;
  const setOpen = open => { dd.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', e => { e.stopPropagation(); setOpen(!dd.classList.contains('open')); });
  dd.addEventListener('click', e => { if (e.target.closest('.dd-menu a')) setOpen(false); });
  document.addEventListener('click', e => { if (!dd.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
});

// Forms open the visitor's email app. Replace with a form backend once one is chosen.
document.querySelectorAll('.mailform').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(form);
  const body = [...new Set(data.keys())].map(k => `${k}: ${data.getAll(k).join(', ')}`).join('\n');
  location.href = `mailto:connect@hedrad.in?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(body)}`;
}));

// Technology tabs
const tabs = [...document.querySelectorAll('[role=tab]')];
function select(id) {
  tabs.forEach(t => {
    const on = t.getAttribute('aria-controls') === id;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
}
if (tabs.length) {
  const ids = tabs.map(t => t.getAttribute('aria-controls'));
  const fromHash = () => ids.includes(location.hash.slice(1)) && select(location.hash.slice(1));
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(ids[i]));
    t.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const n = (i + step + tabs.length) % tabs.length;
      select(ids[n]); tabs[n].focus();
    });
  });
  select(ids[0]);
  fromHash();
  addEventListener('hashchange', fromHash);
}

// Project filters
const filters = document.querySelectorAll('[data-filter]');
filters.forEach(b => b.addEventListener('click', () => {
  filters.forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('[data-cat]').forEach(c => { c.hidden = b.dataset.filter !== 'all' && c.dataset.cat !== b.dataset.filter; });
}));

// Keep FAQ answers exclusive while leaving the "More questions" disclosure independent.
document.querySelectorAll('.faq').forEach(section => {
  const questions = section.querySelectorAll('details:not(.more)');
  questions.forEach(question => question.addEventListener('toggle', () => {
    if (question.open) questions.forEach(other => { if (other !== question) other.open = false; });
  }));
});
