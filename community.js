import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  'https://vrcitjefafdpigcsebiv.supabase.co',
  'sb_publishable_O_8Vafm12atS38AbjB21Eg_X0QfGOIv'
);
const byId = (id) => document.getElementById(id);
const language = () => document.documentElement.lang === 'ta' ? 'ta' : 'en';
const text = (en, ta) => language() === 'ta' ? ta : en;
const formatUpdated = value => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return text('Updated · ', 'புதுப்பிக்கப்பட்டது · ') + date.toLocaleString(language() === 'ta' ? 'ta-IN' : 'en-IN', { dateStyle: 'medium' });
};

function appendInlineFormatting(parent, value) {
  const source = String(value ?? '');
  const pattern = /\*\*([^*]{1,200})\*\*|\[([^\]]{1,100})\]\((https:\/\/[^\s)]+)\)/g;
  let cursor = 0;
  for (const match of source.matchAll(pattern)) {
    const index = match.index ?? 0;
    parent.appendChild(document.createTextNode(source.slice(cursor, index)));
    if (match[1]) {
      const strong = document.createElement('strong');
      strong.textContent = match[1];
      parent.appendChild(strong);
    } else {
      try {
        const url = new URL(match[3]);
        if (url.protocol === 'https:' && !url.username && !url.password) {
          const link = document.createElement('a');
          link.href = url.href;
          link.rel = 'noopener noreferrer';
          link.target = '_blank';
          link.textContent = match[2];
          parent.appendChild(link);
        } else {
          parent.appendChild(document.createTextNode(match[0]));
        }
      } catch (_) {
        parent.appendChild(document.createTextNode(match[0]));
      }
    }
    cursor = index + match[0].length;
  }
  parent.appendChild(document.createTextNode(source.slice(cursor)));
}

function appendFormattedText(parent, value) {
  const blocks = String(value ?? '').replace(/\r\n?/g, '\n').split(/\n\s*\n/);
  blocks.forEach(block => {
    const lines = block.split('\n');
    if (lines.length && lines.every(line => /^\s*[-*]\s+/.test(line))) {
      const list = document.createElement('ul');
      lines.forEach(line => {
        const item = document.createElement('li');
        appendInlineFormatting(item, line.replace(/^\s*[-*]\s+/, ''));
        list.appendChild(item);
      });
      parent.appendChild(list);
      return;
    }
    const paragraph = document.createElement('p');
    lines.forEach((line, index) => {
      if (index) paragraph.appendChild(document.createElement('br'));
      appendInlineFormatting(paragraph, line);
    });
    if (paragraph.textContent.trim()) parent.appendChild(paragraph);
  });
}

function card(title, body, meta, imageUrl, kind = 'community', imageAlt = '') {
  const article = document.createElement('article');
  article.className = 'community-card ' + kind;
  if (imageUrl) {
    try {
      const url = new URL(imageUrl);
      if (url.protocol === 'https:') {
        const image = document.createElement('img');
        image.src = url.href; image.alt = String(imageAlt || title || 'Village news image'); image.loading = 'lazy'; image.decoding = 'async';
        article.appendChild(image);
      }
    } catch (_) {}
  }
  const heading = document.createElement('h3'); heading.textContent = title || '';
  const bodyContent = document.createElement('div'); bodyContent.className = 'community-card-body';
  appendFormattedText(bodyContent, body || '');
  article.append(heading, bodyContent);
  if (meta) { const detail = document.createElement('p'); detail.className = 'community-meta'; detail.textContent = meta; article.appendChild(detail); }
  return article;
}

let businesses = [];
async function loadCommunityContent() {
  const newsHost = document.querySelector('.announcements-carousel');
  const eventsHost = byId('publicEvents');
  const businessHost = byId('publicBusinesses');
  try {
    const now = new Date().toISOString();
    const [newsResult, eventResult, businessResult, managedResult] = await Promise.all([
      supabase.from('news').select('id,title,title_ta,body,body_ta,image_url,image_alt,published_at,updated_at').eq('is_published', true).eq('is_archived', false).or('publish_at.is.null,publish_at.lte.' + now).or('expires_at.is.null,expires_at.gt.' + now).order('published_at', { ascending: false }).limit(20),
      supabase.from('events').select('id,title,title_ta,description,description_ta,venue,starts_at,ends_at,updated_at').eq('is_published', true).eq('is_archived', false).or('publish_at.is.null,publish_at.lte.' + now).or('expires_at.is.null,expires_at.gt.' + now).or('ends_at.gte.' + now + ',and(ends_at.is.null,starts_at.gte.' + now + ')').order('starts_at', { ascending: true }).limit(30),
      supabase.from('businesses').select('id,name,name_ta,category,description,description_ta,address,phone,updated_at').eq('is_published', true).eq('is_archived', false).order('name').limit(100),
      supabase.from('platform_content').select('*').eq('is_published',true).eq('is_archived',false).order('sort_order').order('created_at',{ascending:false}).limit(200)
    ]);
    for (const result of [newsResult, eventResult, businessResult, managedResult]) if (result.error) throw result.error;
    if (newsHost && newsResult.data?.length) {
      newsHost.replaceChildren();
      newsResult.data.forEach(item => {
        const published = item.published_at ? new Date(item.published_at).toLocaleDateString(language() === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
        newsHost.appendChild(card(
          language() === 'ta' && item.title_ta ? item.title_ta : item.title,
          language() === 'ta' && item.body_ta ? item.body_ta : item.body,
          [published ? text('Published · ', 'வெளியிடப்பட்டது · ') + published : text('Community update', 'சமூகச் செய்தி'), formatUpdated(item.updated_at)].filter(Boolean).join(' · '),
          item.image_url, 'news-card', item.image_alt
        ));
      });
    }
    if (newsHost && !newsResult.data?.length) {
      newsHost.replaceChildren(card(text('No announcements have been published yet.', 'அறிவிப்புகள் இதுவரை வெளியிடப்படவில்லை.'), '', ''));
    }
    if (eventsHost) {
      eventsHost.replaceChildren();
      if (!eventResult.data?.length) eventsHost.textContent = text('No upcoming events have been published yet.', 'வரவிருக்கும் நிகழ்வுகள் இதுவரை வெளியிடப்படவில்லை.');
      eventResult.data.forEach(item => {
        const starts = item.starts_at ? new Date(item.starts_at) : null;
        const locale = language() === 'ta' ? 'ta-IN' : 'en-IN';
        const validDate = starts && !Number.isNaN(starts.getTime());
        const date = validDate ? starts.toLocaleString(locale, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
        const article = document.createElement('article');
        article.className = 'community-card event-card';
        const dateBlock = document.createElement('div');
        dateBlock.className = 'event-date';
        const day = document.createElement('strong'); day.textContent = validDate ? starts.toLocaleDateString(locale, { day: '2-digit' }) : '—';
        const month = document.createElement('span'); month.textContent = validDate ? starts.toLocaleDateString(locale, { month: 'short' }) : text('DATE', 'தேதி');
        dateBlock.append(day, month);
        const content = document.createElement('div'); content.className = 'event-content';
        const heading = document.createElement('h3'); heading.textContent = language() === 'ta' && item.title_ta ? item.title_ta : item.title || '';
        const description = document.createElement('div'); description.className = 'community-card-body';
        appendFormattedText(description, language() === 'ta' && item.description_ta ? item.description_ta : item.description || '');
        const meta = document.createElement('p'); meta.className = 'community-meta'; meta.textContent = [date, item.venue, formatUpdated(item.updated_at)].filter(Boolean).join(' · ');
        content.append(heading, description, meta); article.append(dateBlock, content); eventsHost.appendChild(article);
      });
    }
    businesses = businessResult.data || [];
    renderBusinesses();
    renderManagedContent(managedResult.data || []);
  } catch (error) {
    console.error('Could not load community content:', error);
    if (newsHost) newsHost.textContent = text('News is temporarily unavailable.', 'செய்திகள் தற்காலிகமாக கிடைக்கவில்லை.');
    if (eventsHost) eventsHost.textContent = text('Events are temporarily unavailable.', 'நிகழ்வுகள் தற்காலிகமாக கிடைக்கவில்லை.');
    if (businessHost) businessHost.textContent = text('Business listings are temporarily unavailable.', 'வணிகப் பட்டியல் தற்காலிகமாக கிடைக்கவில்லை.');
  }
}


function safeHttpsUrl(value) {
  try {
    const url = new URL(String(value || ''));
    return url.protocol === 'https:' ? url.href : '';
  } catch (_) {
    return '';
  }
}

function renderManagedContent(items) {
  const hosts = {
    service: byId('managedServices'),
    advertisement: byId('managedAdvertisements'),
    gallery: byId('managedGallery'),
    video: byId('managedVideos'),
    project: byId('managedProjects')
  };
  Object.values(hosts).forEach(host => host?.replaceChildren());
  const counts = { service: 0, advertisement: 0, gallery: 0, video: 0, project: 0 };

  (items || []).forEach(item => {
    const host = hosts[item.content_type];
    if (!host) return;
    const title = language() === 'ta' && item.title_ta ? item.title_ta : item.title || '';
    const body = language() === 'ta' && item.description_ta ? item.description_ta : item.description || '';
    const imageUrl = safeHttpsUrl(item.image_url);
    const targetUrl = safeHttpsUrl(item.target_url);

    if (item.content_type === 'gallery') {
      if (!imageUrl) return;
      const figure = document.createElement('figure');
      const img = document.createElement('img');
      img.src = imageUrl;
      img.alt = item.image_alt || title || text('Village gallery image', 'கிராமப் புகைப்படம்');
      img.loading = 'lazy';
      figure.appendChild(img);
      if (title) {
        const caption = document.createElement('figcaption');
        caption.textContent = title;
        figure.appendChild(caption);
      }
      host.appendChild(figure);
      counts.gallery++;
      return;
    }

    const article = document.createElement('article');
    article.className = item.content_type === 'service' ? 'service-card community-card' : 'community-card';
    if (imageUrl) {
      const img = document.createElement('img');
      img.src = imageUrl;
      img.alt = item.image_alt || title || text('Village content image', 'கிராம உள்ளடக்கப் படம்');
      img.loading = 'lazy';
      article.appendChild(img);
    }
    const heading = document.createElement('h3');
    heading.textContent = title;
    const desc = document.createElement('div'); desc.className = 'community-card-body';
    appendFormattedText(desc, body);
    article.append(heading, desc);

    const meta = document.createElement('p');
    meta.className = 'community-meta';
    meta.textContent = [item.category, item.location_text, formatUpdated(item.updated_at)].filter(Boolean).join(' · ');
    if (meta.textContent) article.appendChild(meta);

    if (targetUrl) {
      const link = document.createElement('a');
      link.href = targetUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = item.content_type === 'video'
        ? text('Watch video', 'காணொளியைப் பார்க்க')
        : text('Learn more', 'மேலும் அறிய');
      article.appendChild(link);
    }
    host.appendChild(article);
    counts[item.content_type]++;
  });

  const emptyMessages = {
    service: ['Public service information will be added after review.', 'பரிசீலனைக்குப் பிறகு பொது சேவைத் தகவல்கள் சேர்க்கப்படும்.'],
    advertisement: ['No approved advertisements yet.', 'ஒப்புதல் பெற்ற விளம்பரங்கள் இன்னும் இல்லை.'],
    gallery: ['Village photos will appear here after approval.', 'ஒப்புதல் கிடைத்த பிறகு கிராமப் புகைப்படங்கள் இங்கே காட்டப்படும்.'],
    video: ['No village videos have been published yet.', 'கிராமக் காணொளிகள் இன்னும் வெளியிடப்படவில்லை.'],
    project: ['Development project updates will appear here when published.', 'வெளியிடப்படும் போது வளர்ச்சித் திட்டத் தகவல்கள் இங்கே காட்டப்படும்.']
  };
  Object.entries(hosts).forEach(([kind, host]) => {
    if (host && counts[kind] === 0) {
      host.textContent = text(emptyMessages[kind][0], emptyMessages[kind][1]);
    }
  });
}

function renderBusinesses() {
  const host = byId('publicBusinesses'); if (!host) return;
  const term = (byId('businessSearch')?.value || '').trim().toLowerCase();
  const matches = businesses.filter(item => [item.name, item.name_ta, item.category, item.description, item.address].join(' ').toLowerCase().includes(term));
  host.replaceChildren();
  if (!matches.length) { host.textContent = text('No matching businesses found.', 'பொருந்தும் வணிகங்கள் எதுவும் இல்லை.'); return; }
  matches.forEach(item => {
    const phone = item.phone && /^[+()0-9 -]{7,30}$/.test(item.phone) ? item.phone : '';
    const article = card(language() === 'ta' && item.name_ta ? item.name_ta : item.name,
      language() === 'ta' && item.description_ta ? item.description_ta : item.description,
      [item.category, item.address, phone, formatUpdated(item.updated_at)].filter(Boolean).join(' · '));
    if (phone) {
      const link = document.createElement('a'); link.href = 'tel:' + phone.replace(/[^+0-9]/g, '');
      link.textContent = text('Call business', 'தொடர்பு கொள்ள'); article.appendChild(link);
    }
    host.appendChild(article);
  });
}
byId('businessSearch')?.addEventListener('input', renderBusinesses);

const complaintForm = byId('complaintForm');
complaintForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const output = byId('complaintMessage');
  const submit = complaintForm.querySelector('button[type="submit"]');
  if (byId('complaintWebsite').value) return;
  if (!byId('complaintConsent').checked) {
    output.textContent = text('Please provide consent before submitting.', 'சமர்ப்பிக்கும் முன் ஒப்புதல் அளிக்கவும்.');
    return;
  }
  submit.disabled = true;
  output.textContent = text('Submitting securely…', 'பாதுகாப்பாகச் சமர்ப்பிக்கப்படுகிறது…');
  try {
    const { data, error } = await supabase.functions.invoke('complaint-submit', {
      body: {
        category: byId('complaintCategory').value,
        subject: byId('complaintSubject').value.trim(),
        description: byId('complaintDescription').value.trim(),
        location_text: byId('complaintLocation').value.trim(),
        contact_name: byId('complaintName').value.trim(),
        contact_phone: byId('complaintPhone').value.trim(),
        website: byId('complaintWebsite').value
      }
    });
    if (error) throw error;
    if (!data?.accepted || !data?.reference_code) throw new Error(data?.error || 'Submission was not confirmed.');
    complaintForm.reset();
    output.textContent = text('Submitted. Save your private reference: ', 'சமர்ப்பிக்கப்பட்டது. உங்கள் தனிப்பட்ட குறிப்பு எண்ணைச் சேமிக்கவும்: ') + data.reference_code +
      text('. The administrator can use it to locate your report. Do not share it publicly.', '. நிர்வாகி இதைப் பயன்படுத்தி உங்கள் புகாரைக் கண்டறியலாம். இதை பொதுவில் பகிர வேண்டாம்.');
  } catch (error) {
    console.error('Complaint submission failed:', error);
    const detail = error?.context?.status === 429
      ? text('Submission limit reached. Please try again later.', 'சமர்ப்பிப்பு வரம்பு எட்டப்பட்டுள்ளது. பின்னர் முயற்சிக்கவும்.')
      : text('Could not submit right now. Please try again later.', 'தற்போது சமர்ப்பிக்க முடியவில்லை. பின்னர் முயற்சிக்கவும்.');
    output.textContent = detail;
  } finally { submit.disabled = false; }
});

loadCommunityContent();
window.addEventListener('maramadakki:language-change', loadCommunityContent);
