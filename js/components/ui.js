// ==========================================
// 2. REUSABLE UI COMPONENTS
// ==========================================
const UI = {
  // Escape text that came from the database before putting it into HTML.
  esc: (value) => String(value ?? '').replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  )),

  DesktopNavLinks: () => AppConfig.navLinks.filter(link => !link.mobileOnly).map(link => 
    /*html*/`<a href="${link.href}" class="nav-link relative">${link.label}${link.label === 'Trideta' ? '<span class="nav-badge" aria-hidden="true">App</span>' : ''}</a>`
  ).join(''),
  
  MobileNavLinks: () => AppConfig.navLinks.map(link => 
    /*html*/`<a href="${link.href}" class="mobile-link text-skynex-dark dark:text-white">${link.label}</a>`
  ).join(''),
  
  // Flat, divider-separated profile grid (mentor-listing style): portrait photo, name/role,
  // description, socials. No card box/shadow — the grid's own divider lines do the separating.
  //
  // Placeholder photo (used until a member has an uploaded photo): a self-contained inline SVG silhouette (data URI), not remote/hotlinked.
  // It renders instantly with zero network requests, so a full roster never adds any load time.
  // Swap it out by giving a member a real `photo: 'assets/team/jane.jpg'` field — TeamCard uses
  // that automatically once it's present.
  _PLACEHOLDER_AVATAR: 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">' +
    '<rect width="400" height="500" fill="#f5f5f7"/>' +
    '<circle cx="200" cy="200" r="70" fill="#d4d4d8"/>' +
    '<path d="M60 460c0-90 63-150 140-150s140 60 140 150" fill="#d4d4d8"/>' +
    '</svg>'
  ),

  // member: { name, role, description, photo, linkedin, instagram } -- all text is escaped, and
  // the description / social icons are simply omitted when a member has none.
  TeamCard: (member, i = 0) => {
    const social = (href, icon, label) => href ? /*html*/`
      <a href="${UI.esc(href)}" target="_blank" rel="noopener noreferrer" aria-label="${UI.esc(member.name)} on ${label}"><i aria-hidden="true" class="fa-brands ${icon} text-xs"></i></a>` : "";
    const links = social(member.linkedin, "fa-linkedin-in", "LinkedIn") + social(member.instagram, "fa-instagram", "Instagram");
    return /*html*/`
    <article class="sx-member" data-reveal style="--d:${(i % 3) * 0.08}s">
      <div class="sx-member__photo">
        <img src="${UI.esc(member.photo || UI._PLACEHOLDER_AVATAR)}" alt="${UI.esc(member.name)}" loading="lazy" decoding="async" width="400" height="500">
      </div>
      <div class="sx-member__body">
        <h2 class="sx-h3">${UI.esc(member.name)}</h2>
        <p class="sx-member__role">${UI.esc(member.role)}</p>
        ${member.description ? `<p class="sx-member__bio">${UI.esc(member.description)}</p>` : ""}
        ${links ? `<div class="sx-member__social">${links}</div>` : ""}
      </div>
    </article>`;
  },

  ServiceListItem: (item) => /*html*/`
    <div class="grid grid-cols-1 md:grid-cols-12 gap-8 py-10 group">
      <div class="md:col-span-4">
        <h3 class="text-2xl font-bold text-skynex-dark dark:text-white">${item.title}</h3>
      </div>
      <div class="md:col-span-8">
        <p class="text-lg text-slate-600 dark:text-slate-400 font-light leading-relaxed">${item.desc}</p>
      </div>
    </div>
  `,

  // One footer accordion column (heading + list of links).
  // Mobile: heading and links are left-aligned. Desktop (md+) layout is unchanged.
  FooterColumn: (column) => {
    const id = 'footer-panel-' + String(column.title).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return /*html*/`
    <div class="border-b md:border-none" style="border-color:var(--sx-line)">
      <h2 class="m-0">
        <button type="button" class="footer-btn relative w-full flex justify-start items-center md:pointer-events-none py-4 md:py-0" aria-expanded="false" aria-controls="${id}">
          <span class="text-xs font-semibold uppercase tracking-[.16em] md:mb-6" style="color:var(--sx-ink-soft)">${column.title}</span>
          <i class="fa-solid fa-plus absolute right-0 md:hidden transition-transform duration-300" aria-hidden="true"></i>
        </button>
      </h2>
      <div id="${id}" data-footer-panel class="grid grid-rows-[0fr] md:grid-rows-[1fr] transition-[grid-template-rows] duration-300">
        <div class="overflow-hidden">
          <ul class="space-y-4 pb-6 md:pb-0 text-left">
            ${column.links.map(link => UI.FooterLink(link)).join('')}
          </ul>
        </div>
      </div>
    </div>
  `;
  },

  // Numbered section for a legal document (Privacy Policy / Terms / Legal Information).
  // bodyHtml is raw HTML — wrap paragraphs in <p class="..."> and lists in <ul class="...">
  // using the same utility classes as the rest of the section for a consistent look.
  LegalSection: (n, title, bodyHtml) => /*html*/`
    <div class="pb-12 border-b border-skynex-border dark:border-neutral-800 last:border-none last:pb-0">
      <h2 class="text-xl font-bold uppercase tracking-widest text-skynex-dark dark:text-white mb-6 border-b-2 border-skynex-dark inline-block pb-2">${n}. ${title}</h2>
      <div class="mt-6 space-y-4">
        ${bodyHtml}
      </div>
    </div>
  `,

  // One column of links for the Sitemap page: heading + list of page links (with optional
  // one-line description and an "external link" icon for links that leave the SPA router).
  SitemapColumn: (col) => /*html*/`
    <div>
      <h2 class="text-sm font-bold text-skynex-dark dark:text-white uppercase tracking-widest mb-6 pb-2 border-b-2 border-skynex-dark inline-block">${col.title}</h2>
      <ul class="space-y-5 mt-6">
        ${col.links.map(l => /*html*/`
          <li>
            <a href="${l.href}"${l.newTab ? ' target="_blank" rel="noopener noreferrer"' : ''} class="text-base font-medium text-skynex-dark dark:text-white hover:text-skynex-blue hover:underline transition-colors inline-flex items-center gap-2">
              ${l.label}
              ${l.newTab ? '<i aria-hidden="true" class="fa-solid fa-arrow-up-right-from-square text-[10px] opacity-50"></i>' : ''}
            </a>
            ${l.desc ? `<p class="text-sm text-slate-600 dark:text-slate-400 font-light mt-1">${l.desc}</p>` : ''}
          </li>
        `).join('')}
      </ul>
    </div>
  `,

  FooterLink: (link) => {
    const cls = link.accent
      ? 'text-sm font-semibold text-skynex-bluetext dark:text-skynex-bluelight hover:underline transition-all'
      : 'footer-link text-sm';
    const target = link.newTab ? ' target="_blank" rel="noopener noreferrer"' : '';
    const icon = link.icon ? ' <i aria-hidden="true" class="fa-solid fa-arrow-up-right-from-square text-[10px] ml-1 opacity-50"></i>' : '';
    return /*html*/`<li><a href="${link.href}"${target} class="${cls}">${link.label}${icon}</a></li>`;
  }
};
