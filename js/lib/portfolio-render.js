// ==========================================
// PORTFOLIO RENDERING (shared by the public pages and the staff preview)
// ==========================================
// Every value is escaped; descriptions are plain text (blank line = new paragraph), never raw HTML.
// External links must be https:// and open with rel="noopener noreferrer".
// Screenshots sit in a browser-window frame on a soft gradient (styles: ".pf-" block in css/site.css).
// The Trideta project shows the live Trideta motion card instead, when js/features/trideta-motion.js is on the page.
const PortfolioView = {
  BUCKET: 'portfolio-media',
  TONES: ['blue', 'green', 'violet', 'amber'],
  esc: (v) => UI.esc(v),

  mediaUrl(path) {
    if (!path) return null;
    if (/^blob:/.test(path)) return path;            // staff preview of a not-yet-uploaded image
    const safe = String(path).split('/').map(encodeURIComponent).join('/');
    return `${AppConfig.supabase.url}/storage/v1/object/public/${PortfolioView.BUCKET}/${safe}`;
  },

  // Returns the URL only if it is a well-formed https:// URL, otherwise null.
  safeUrl(u) {
    try { const x = new URL(String(u || '')); return x.protocol === 'https:' ? x.href : null; } catch (e) { return null; }
  },

  monthYear: (d) => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '',
  year: (d) => d ? String(new Date(d + 'T00:00:00').getFullYear()) : '',

  slugify: (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80),

  href: (p) => '/portfolio/' + encodeURIComponent(p.slug),

  isTrideta: (p) => /^trideta$/i.test(String(p.slug || '')) && typeof TridetaMotion !== 'undefined',

  host(u) { try { return new URL(u).host.replace(/^www\./, ''); } catch (e) { return ''; } },

  // Framed media: a browser window around the screenshot, on a tinted backdrop. eager: first image on the page.
  media(p, i = 0, { eager = false, frame = true } = {}) {
    const E = PortfolioView.esc;
    const tone = PortfolioView.TONES[i % PortfolioView.TONES.length];
    if (PortfolioView.isTrideta(p)) return `<div class="pf-media pf-media--trideta"><div data-trideta-stage="compact"></div></div>`;
    const img = PortfolioView.mediaUrl(p.featured_image_path);
    const host = PortfolioView.host(PortfolioView.safeUrl(p.live_url) || '') || 'skynex.com.ng';
    const pic = img
      ? `<img src="${E(img)}" alt="${E(p.title)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="1600" height="1000" onerror="this.remove()">`
      : `<span class="pf-frame__empty">${E(p.title)}</span>`;
    return /*html*/`
      <div class="pf-media pf-media--${tone}">
        ${frame ? `<div class="pf-frame"><div class="pf-frame__bar"><i></i><i></i><i></i><span>${E(host)}</span></div><div class="pf-frame__shot">${pic}</div></div>` : pic}
      </div>`;
  },

  // Card used by the home page "Selected work" grid and the staff preview.
  card(p, level = 3, i = 0) {  // level: 2 on pages whose only parent heading is the page title (h1), 3 under a section heading
    const E = PortfolioView.esc;
    const meta = [p.category, PortfolioView.year(p.completed_on)].filter(Boolean).map(E).join(' &middot; ');
    return /*html*/`
      <a href="${E(PortfolioView.href(p))}" class="pf-card group" data-reveal style="--d:${(i % 2) * 0.1}s">
        ${PortfolioView.media(p, i)}
        <div class="pf-card__body">
          <div>
            ${meta || p.is_featured ? `<p class="pf-kicker">${meta}${p.is_featured ? `<span class="pf-badge">Featured</span>` : ''}</p>` : ''}
            <h${level} class="pf-title">${E(p.title)}</h${level}>
            <p class="sx-body mt-3">${E(p.short_description)}</p>
          </div>
          <span class="pf-go" aria-hidden="true">&rarr;</span>
        </div>
      </a>`;
  },

  // Case-study row for the Portfolio page: big framed media, alternating sides on wide screens.
  row(p, i = 0, total = 1) {
    const E = PortfolioView.esc;
    const live = PortfolioView.safeUrl(p.live_url);
    const tech = (p.technologies || []).slice(0, 6).map(t => `<li class="sx-chip">${E(t)}</li>`).join('');
    const facts = [['Client', p.client_name], ['Year', PortfolioView.year(p.completed_on)], ['Category', p.category]]
      .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${E(v)}</dd></div>`).join('');
    return /*html*/`
      <article class="pf-row${i % 2 ? ' pf-row--flip' : ''}" data-reveal>
        <a href="${E(PortfolioView.href(p))}" class="pf-row__media group" tabindex="-1" aria-hidden="true">${PortfolioView.media(p, i, { eager: i === 0 })}</a>
        <div class="pf-row__text">
          <p class="pf-index"><span>${String(i + 1).padStart(2, '0')}</span> / ${String(total).padStart(2, '0')}${p.is_featured ? `<span class="pf-badge">Featured</span>` : ''}</p>
          <h2 class="pf-title pf-title--lg"><a href="${E(PortfolioView.href(p))}">${E(p.title)}</a></h2>
          <p class="sx-lede">${E(p.short_description)}</p>
          ${facts ? `<dl class="pf-facts">${facts}</dl>` : ''}
          ${tech ? `<ul class="sx-chips mt-6">${tech}</ul>` : ''}
          <div class="sx-actions">
            <a href="${E(PortfolioView.href(p))}" class="sx-btn">View case study <span class="sx-arrow" aria-hidden="true">&rarr;</span></a>
            ${live ? `<a href="${E(live)}" target="_blank" rel="noopener noreferrer" class="sx-btn sx-btn--ghost">Visit live <span aria-hidden="true">&#8599;</span><span class="sr-only"> (opens in a new tab)</span></a>` : ''}
          </div>
        </div>
      </article>`;
  },

  detail(p) {
    const E = PortfolioView.esc;
    const live = PortfolioView.safeUrl(p.live_url);
    const paras = String(p.description || '').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean)
      .map(s => `<p>${E(s).replace(/\n/g, '<br>')}</p>`).join('');
    const facts = [['Category', p.category], ['Client', p.client_name], ['Completed', PortfolioView.monthYear(p.completed_on)]]
      .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${E(v)}</dd></div>`).join('');
    const tech = (p.technologies || []).length
      ? `<div class="pf-detail__tech"><p class="sx-eyebrow sx-eyebrow--plain">Technologies</p><ul class="sx-chips">${p.technologies.map(t => `<li class="sx-chip">${E(t)}</li>`).join('')}</ul></div>` : '';
    // Trideta: the motion card leads and every screenshot (featured one first) goes in the gallery.
    const td = PortfolioView.isTrideta(p);
    const shots = [...(td && p.featured_image_path ? [p.featured_image_path] : []), ...(p.gallery_paths || [])]
      .map(g => PortfolioView.mediaUrl(g)).filter(Boolean);
    const gallery = shots.map((u, i) => `<figure class="pf-shot" data-reveal style="--d:${(i % 2) * 0.08}s"><img src="${E(u)}" alt="${E(p.title)} screenshot ${i + 1}" loading="lazy" decoding="async" onerror="this.closest('figure').remove()"></figure>`).join('');
    return /*html*/`
      <article class="pf-detail">
        <header class="pf-detail__head">
          <p class="sx-eyebrow">${p.category ? E(p.category) : 'Project'}</p>
          <h1 class="sx-h1">${E(p.title)}</h1>
          <p class="sx-lede">${E(p.short_description)}</p>
          <div class="pf-detail__bar">
            ${facts ? `<dl class="pf-facts pf-facts--inline">${facts}</dl>` : ''}
            ${live ? `<a href="${E(live)}" target="_blank" rel="noopener noreferrer" class="sx-btn">Visit live project <span aria-hidden="true">&#8599;</span><span class="sr-only"> (opens in a new tab)</span></a>` : ''}
          </div>
        </header>
        <div class="pf-detail__hero" data-reveal>${td || p.featured_image_path ? PortfolioView.media(p, 0, { eager: true }) : ''}</div>
        <div class="pf-detail__body">
          <div class="pf-prose">${paras}</div>
          <aside>${tech}</aside>
        </div>
        ${gallery ? `<section class="pf-gallery" aria-label="Screenshots">${gallery}</section>` : ''}
      </article>`;
  }
};
