import { supabase, CONTENT_TABLE, BUCKETS, publicUrl, noCacheFetch } from './admin/supabase-client.js';
import { tagline } from './tagline.js';

const gallery = document.getElementById('project-video-gallery');

function extractDriveId(value) {
  try {
    const url = new URL(value);
    if (url.hostname !== 'drive.google.com') return null;
    const fileMatch = url.pathname.match(/\/file\/d\/([^/]+)/);
    if (fileMatch) return fileMatch[1];
    return url.searchParams.get('id') || null;
  } catch {
    return null;
  }
}

function youtubeId(value) {
  try {
    const url = new URL(value);
    if (url.hostname === 'youtu.be') return url.pathname.slice(1).split('/')[0];
    if (url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com' || url.hostname.endsWith('.youtube.com')) {
      if (url.pathname === '/watch') return url.searchParams.get('v');
      if (url.pathname.startsWith('/embed/') || url.pathname.startsWith('/shorts/')) return url.pathname.split('/')[2];
    }
  } catch {}
  return null;
}

function createVideoCard(row) {
  const driveId = extractDriveId(row.youtube_url);
  const ytId = driveId ? null : youtubeId(row.youtube_url);
  if (!driveId && !ytId) return null;
  const figure = document.createElement('figure');
  figure.className = 'video-placeholder';
  figure.dataset.supabaseVideo = row.id;
  const media = document.createElement('div');
  media.className = 'video-placeholder-media';
  const thumbnail = document.createElement('div');
  thumbnail.className = 'video-card-thumbnail';
  thumbnail.setAttribute('aria-hidden', 'true');
  if (row.thumbnail_path) {
    const image = document.createElement('img');
    image.src = publicUrl(BUCKETS.brochure_thumbnail, row.thumbnail_path);
    image.alt = '';
    thumbnail.append(image);
  }
  const play = document.createElement('span');
  play.className = 'video-play';
  thumbnail.append(play);
  media.append(thumbnail);
  const openButton = document.createElement('button');
  openButton.type = 'button';
  openButton.className = 'video-card-open';
  openButton.setAttribute('aria-label', `Play ${row.title || 'Hedrad video'}`);
  openButton.dataset.videoSource = driveId ? 'drive' : 'youtube';
  openButton.dataset.videoUrl = driveId || ytId;
  openButton.dataset.videoTitle = row.title || 'Hedrad video';
  openButton.dataset.originalUrl = row.youtube_url;
  media.append(openButton);
  const caption = document.createElement('figcaption');
  const title = document.createElement('h3');
  title.textContent = row.title || 'Hedrad video';
  const description = document.createElement('p');
  description.textContent = tagline(row.description);
  caption.append(title, description);
  figure.append(media, caption);
  const openVideo = event => {
    if (event.target.closest('.video-fallback')) return;
    window.hedradVideoLightbox.open({
      source: openButton.dataset.videoSource,
      url: openButton.dataset.videoUrl,
      title: openButton.dataset.videoTitle,
      originalUrl: openButton.dataset.originalUrl,
      onClose: () => {}
    });
  };
  figure.addEventListener('click', openVideo);
  return figure;
}

async function loadPublishedVideos() {
  if (!gallery || gallery.dataset.supabaseLoaded === 'true') return;
  gallery.dataset.supabaseLoaded = 'true';
  const result = await supabase.from(CONTENT_TABLE, { fetch: noCacheFetch })
    .select('id,title,description,youtube_url,thumbnail_path')
    .eq('content_type', 'video')
    .eq('is_published', true)
    .order('created_at', { ascending: false });
  if (result.error) throw result.error;
  result.data.forEach(row => {
    const card = createVideoCard(row);
    if (card) gallery.append(card);
  });
}

loadPublishedVideos().catch(error => console.error('Published videos could not be loaded.', error));
