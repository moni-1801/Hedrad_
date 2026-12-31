// Where a brochure appears. A sector brochure is saved with the category "sector:<key>";
// any other brochure appears in Technology > Downloads.
const PREFIX = 'sector:';

export const SECTORS = {
  education: 'Education & Schools',
  healthcare: 'Healthcare',
  defence: 'Defence & Security',
  commercial: 'Commercial & Corporate Spaces',
  residential: 'Residential & Housing',
  architecture: 'Architecture & Construction',
  government: 'Government, NGOs & Social Infrastructure'
};

export function sectorOf(category) {
  return category?.startsWith(PREFIX) ? category.slice(PREFIX.length) : '';
}

export function sectorCategory(sector) {
  return PREFIX + sector;
}

// The brochures that were fixed in the page code. The admin page copies them into the CMS with these ids.
// Once any of them is published from the CMS, the fixed copies in the pages are no longer used.
export const SITE_BROCHURES = [
  { id: '5d0c7a10-6b1e-4c52-9a37-0e4f1b2c3d01', title: 'EcoWasp Terrace Homes', category: 'Homes & Construction', file: 'hedrad-terrace-homes-flyer.pdf', cover: 'assets/img/flyer-cover.jpg', order: 0 },
  { id: '5d0c7a10-6b1e-4c52-9a37-0e4f1b2c3d02', title: 'Education & Schools brochure', category: sectorCategory('education'), file: 'hedrad-education-schools.pdf', order: 101 },
  { id: '5d0c7a10-6b1e-4c52-9a37-0e4f1b2c3d03', title: 'Residential & Housing brochure', category: sectorCategory('residential'), file: 'hedrad-terrace-homes-flyer.pdf', order: 102 },
  { id: '5d0c7a10-6b1e-4c52-9a37-0e4f1b2c3d04', title: 'Government, NGOs & Social Infrastructure brochure', category: sectorCategory('government'), file: 'hedrad-government-low-cost-buildings.pdf', order: 103 }
];

export function siteBrochuresInCms(rows) {
  return rows.some(row => SITE_BROCHURES.some(item => item.id === row.id));
}
