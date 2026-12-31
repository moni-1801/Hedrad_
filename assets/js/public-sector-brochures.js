import { BUCKETS, publicUrl, fetchPublished } from './content-api.js';
import { SECTORS, sectorOf, siteBrochuresInCms } from './brochure-places.js';

const buttons = document.querySelectorAll('.sector-brochure[data-sector]');

function setLabel(button, text) {
  button.firstChild.textContent = `${text} `;
}

function showBrochure(button, name, path) {
  button.classList.remove('sector-brochure-request');
  button.href = publicUrl(BUCKETS.brochure, path);
  button.target = '_blank';
  button.rel = 'noopener';
  button.setAttribute('aria-label', `View the ${name} brochure (PDF, opens in a new tab)`);
  setLabel(button, 'View Brochure');
}

function showRequest(button, name) {
  button.classList.add('sector-brochure-request');
  button.href = 'enquire.html#enquire';
  button.removeAttribute('target');
  button.removeAttribute('rel');
  button.setAttribute('aria-label', `Request the ${name} brochure`);
  setLabel(button, 'Request Brochure');
}

async function loadSectorBrochures() {
  if (!buttons.length) return;
  const rows = (await fetchPublished('brochure', 'id,category,storage_path')).filter(row => row.storage_path);
  const inCms = siteBrochuresInCms(rows);
  buttons.forEach(button => {
    const name = SECTORS[button.dataset.sector];
    const row = rows.find(item => sectorOf(item.category) === button.dataset.sector);
    if (row) showBrochure(button, name, row.storage_path);
    else if (inCms) showRequest(button, name);
  });
}

loadSectorBrochures().catch(error => console.error('Sector brochures could not be loaded.', error));
