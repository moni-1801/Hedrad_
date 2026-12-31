// Refreshing the Home page starts at the top. Links to a section and the Back button keep their place.
if (document.body.classList.contains('p-index') && !location.hash && performance.getEntriesByType('navigation')[0]?.type === 'reload') {
  history.scrollRestoration = 'manual';
  scrollTo({ top: 0, behavior: 'instant' });
  addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
}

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

// One enquiry form: show the fields for the chosen type. Links can open it with ?type=technical or ?application=<solution id>.
document.querySelectorAll('.enquiry-form').forEach(form => {
  const type = form.querySelector('.enquiry-type select'), params = new URLSearchParams(location.search);
  const update = () => {
    form.dataset.subject = type.selectedOptions[0].dataset.subject;
    form.querySelectorAll('.enquiry-fields').forEach(group => {
      group.hidden = group.dataset.type !== type.value;
      group.querySelectorAll('input,select,textarea').forEach(field => { field.disabled = group.hidden; });
    });
  };
  if (params.get('type') === 'technical') type.value = 'Technical';
  const chosen = [...form.querySelectorAll('option[data-id]')].find(option => option.dataset.id === params.get('application'));
  if (chosen) chosen.selected = true;
  type.addEventListener('change', update);
  update();
});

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

// Reusable video lightbox for existing project video cards.
const lightbox = document.createElement('div');
lightbox.className = 'video-lightbox';
lightbox.hidden = true;
lightbox.innerHTML = '<div class="video-lightbox-backdrop" data-lightbox-close></div><section class="video-lightbox-dialog" role="dialog" aria-modal="true" aria-labelledby="video-lightbox-title"><button class="video-lightbox-close" type="button" aria-label="Close video" data-lightbox-close>&times;</button><h2 id="video-lightbox-title">Hedrad video</h2><div class="video-lightbox-player"></div><a class="video-lightbox-fallback" target="_blank" rel="noopener">Open original video</a></section>';
document.body.append(lightbox);
const lightboxDialog = lightbox.querySelector('.video-lightbox-dialog');
const lightboxPlayer = lightbox.querySelector('.video-lightbox-player');
const lightboxTitle = lightbox.querySelector('#video-lightbox-title');
const lightboxFallback = lightbox.querySelector('.video-lightbox-fallback');
let lightboxReturnFocus = null;
let lightboxOnClose = null;
let lightboxOpenTimer = null;

function lightboxCloseClick() {
  closeLightbox();
}

function attachLightboxCloseListeners() {
  lightbox.querySelectorAll('[data-lightbox-close]').forEach(el => el.addEventListener('click', lightboxCloseClick));
}

function removeLightboxCloseListeners() {
  lightbox.querySelectorAll('[data-lightbox-close]').forEach(el => el.removeEventListener('click', lightboxCloseClick));
}

function stopLightboxVideo() {
  lightboxPlayer.querySelectorAll('iframe,video').forEach(player => {
    if (player.tagName === 'VIDEO') player.pause();
    player.removeAttribute('src');
    player.remove();
  });
  lightboxFallback.hidden = true;
  lightboxFallback.removeAttribute('href');
}

function closeLightbox() {
  if (lightbox.hidden) return;
  stopLightboxVideo();
  document.removeEventListener('keydown', lightboxKeydown);
  removeLightboxCloseListeners();
  document.body.style.overflow = '';
  lightbox.classList.remove('open');
  clearTimeout(lightboxOpenTimer);
  lightboxOpenTimer = setTimeout(() => {
    lightbox.hidden = true;
    if (lightboxOnClose) lightboxOnClose();
    lightboxOnClose = null;
    if (lightboxReturnFocus) lightboxReturnFocus.focus();
  }, 180);
}

function lightboxKeydown(event) {
  if (event.key === 'Escape') closeLightbox();
  if (event.key !== 'Tab') return;
  const focusable = [...lightboxDialog.querySelectorAll('button,a[href],iframe,video,[tabindex]:not([tabindex="-1"])')].filter(el => !el.hidden);
  if (!focusable.length) return;
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault(); last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault(); first.focus();
  }
}

function openLightbox({ source, url, title, originalUrl, onClose }) {
  clearTimeout(lightboxOpenTimer);
  stopLightboxVideo();
  lightboxReturnFocus = document.activeElement;
  lightboxOnClose = onClose || null;
  lightboxTitle.textContent = title || 'Hedrad video';
  lightboxDialog.style.width = '';
  lightboxDialog.style.maxHeight = '';
  lightboxPlayer.style.maxHeight = '';
  lightboxFallback.hidden = true;
  lightboxFallback.removeAttribute('href');
  if (originalUrl) {
    lightboxFallback.href = originalUrl;
    lightboxFallback.hidden = false;
  }
  if (source === 'youtube') {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(url)}?autoplay=1&rel=0`;
    iframe.title = title || 'Hedrad video';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    lightboxPlayer.append(iframe);
  } else if (source === 'drive') {
    const iframe = document.createElement('iframe');
    iframe.src = `https://drive.google.com/file/d/${encodeURIComponent(url)}/preview`;
    iframe.title = title || 'Hedrad video';
    iframe.allow = 'autoplay; fullscreen';
    iframe.allowFullscreen = true;
    lightboxPlayer.append(iframe);
  } else if (source === 'mp4') {
    const video = document.createElement('video');
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    const sourceElement = document.createElement('source');
    sourceElement.src = url;
    sourceElement.type = 'video/mp4';
    video.append(sourceElement);
    lightboxPlayer.append(video);
    video.play().catch(() => {});
  }
  lightbox.hidden = false;
  requestAnimationFrame(() => {
    const availableHeight = Math.max(160, window.innerHeight - 24);
    const availableWidth = Math.min(1000, window.innerWidth - 24);
    const playerWidth = Math.min(availableWidth, availableHeight * 16 / 9);
    lightboxDialog.style.width = `${playerWidth}px`;
    lightboxDialog.style.maxHeight = `${availableHeight}px`;
    lightboxPlayer.style.maxHeight = `${availableHeight}px`;
  });
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => lightbox.classList.add('open'));
  lightbox.querySelector('.video-lightbox-close').focus();
  document.addEventListener('keydown', lightboxKeydown);
  attachLightboxCloseListeners();
}

window.hedradVideoLightbox = { open: openLightbox, close: closeLightbox };
