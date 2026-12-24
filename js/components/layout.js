// ==========================================
// 3. LAYOUT COMPONENTS
// ==========================================
const Layout = {
  Header: () => /*html*/`
    <a href="#app-root" class="skip-link">Skip to main content</a>
    <nav class="fixed w-full z-50 transition-all duration-300 border-b border-transparent" id="navbar" aria-label="Main">
      <div class="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-20">
        <div class="flex justify-between items-center h-20 md:h-24">
          <div class="flex-shrink-0 flex items-center">
            <a href="/" class="flex items-center gap-3" aria-label="Skynex Solutions home">
              <img src="/skynex-online.svg" alt="" width="32" height="32" class="h-7 md:h-8 w-auto">
              <span class="nav-brand">Skynex</span>
            </a>
          </div>
          <div class="hidden lg:flex gap-x-5 xl:gap-x-7 items-center">
            ${UI.DesktopNavLinks()}
            <a href="/search" class="nav-icon-link" aria-label="Search the website">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            </a>
            <a href="/contact" class="nav-engage">Engage</a>
          </div>
          <div class="lg:hidden flex items-center gap-1">
            <a href="/search" class="nav-icon-link" aria-label="Search the website">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            </a>
            <button id="mobile-menu-btn" type="button" class="nav-icon-link" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu">
              <i class="fa-solid fa-bars text-xl" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>

      <div id="mobile-menu" inert class="fixed inset-0 z-40 bg-white dark:bg-neutral-900 transform translate-x-full transition-transform duration-500 ease-in-out lg:hidden pt-28 px-6 overflow-y-auto pb-10" style="height:100vh;height:100dvh;padding-bottom:calc(2.5rem + env(safe-area-inset-bottom,0px))">
        <div class="flex flex-col space-y-7 text-3xl text-center md:text-left">
          ${UI.MobileNavLinks()}
        </div>
        <div class="mt-16 pt-8 border-t border-skynex-border dark:border-neutral-800 text-center md:text-left">
          <p class="text-sm font-semibold uppercase tracking-widest text-slate-600 dark:text-slate-400 mb-4">Official Contact</p>
          <a href="mailto:${AppConfig.company.email}" class="text-lg text-skynex-bluetext dark:text-skynex-bluelight block mb-2">${AppConfig.company.email}</a>
          <p class="text-slate-600 dark:text-slate-400">Suleja, Niger State, Nigeria.</p>
        </div>
      </div>
    </nav>
  `,

  // Pre-footer call to action. Left out on pages whose <body> has data-no-cta (the Contact page).
  Cta: () => document.body.hasAttribute('data-no-cta') ? '' : /*html*/`
    <section class="sx-page pb-[clamp(4rem,8vw,7rem)] pt-[clamp(1rem,3vw,2rem)]" aria-labelledby="cta-title">
      <div class="sx-wrap">
        <div class="sx-cta" data-reveal data-loop>
          <p class="sx-eyebrow">Work with Skynex</p>
          <h2 id="cta-title" class="sx-h2">Have a project <span class="sx-box sx-box--light">in mind?</span></h2>
          <p class="mt-5 max-w-xl text-base md:text-lg leading-relaxed">Websites, apps, cloud, hardware and brand. Tell us what you need and we will reply with a clear plan.</p>
          <div class="sx-actions">
            <a href="/contact" class="sx-btn sx-btn--light">Start a conversation <span class="sx-arrow" aria-hidden="true">&rarr;</span></a>
            <a href="${AppConfig.company.whatsappUrl}" target="_blank" rel="noopener noreferrer" class="sx-btn sx-btn--outline-light"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp<span class="sr-only"> (opens in a new tab)</span></a>
          </div>
        </div>
      </div>
    </section>`,

  Footer: () => /*html*/`
    ${Layout.Cta()}
    <footer class="sx-footer pt-14 md:pt-20 pb-8 overflow-hidden">
      <div class="sx-wrap">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 mb-12 md:mb-16">
          <div class="lg:col-span-4">
            <a href="/" class="inline-flex items-center gap-3" aria-label="Skynex Solutions home">
              <span class="sx-footer__logo"><img src="/skynex-online.svg" alt="" width="36" height="36" class="h-8 w-auto"></span>
              <span class="sx-footer__name">Skynex Solutions</span>
            </a>
            <p class="mt-5 text-sm leading-relaxed max-w-xs" style="color:var(--sx-ink-soft)">Software, cloud, systems and creative services from Suleja, Niger State. Home of Trideta.</p>
            <a href="mailto:${AppConfig.company.email}" class="mt-5 inline-block text-sm font-medium underline underline-offset-4 break-all" style="text-decoration-color:#8FE3B8">${AppConfig.company.email}</a>
          </div>
          <div class="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-10">
            ${AppConfig.footerColumns.map(column => UI.FooterColumn(column)).join('')}
          </div>
        </div>

        <p class="sx-footer__brand" aria-hidden="true">SKYNEX</p>

        <div class="border-t mt-6 pt-8 flex flex-col gap-6" style="border-color:var(--sx-line)">
          <p class="text-xs leading-relaxed max-w-4xl text-center md:text-left mx-auto md:mx-0" style="color:var(--sx-ink-soft)">
            Copyright &copy; <span>${AppConfig.company.year}</span> ${AppConfig.company.name}. All Rights Reserved. RC: ${AppConfig.company.rc}.
            Trideta and associated product names are proprietary assets of Skynex Solutions Limited. Check our official contact pages for authentic communication.
          </p>
          <div class="flex flex-col lg:flex-row justify-center lg:justify-between items-center gap-6">
            <div class="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs font-medium">
              <span class="font-semibold uppercase tracking-wider">Nigeria/English</span>
              <a href="/privacy-policy" class="footer-link">Privacy Policy</a>
              <a href="/terms-of-service" class="footer-link">Terms of Service</a>
              <a href="/legal" class="footer-link">Legal</a>
              <a href="/sitemap" class="footer-link">Sitemap</a>
              <a href="#cookie-settings" data-cookie-settings class="footer-link">Cookie Settings</a>
            </div>
            <div class="${AppConfig.company.social && Object.keys(AppConfig.company.social).length ? 'flex' : 'hidden'} flex-col md:flex-row items-center justify-center gap-4 md:gap-6">
              <span class="text-xs font-semibold tracking-widest uppercase" style="color:var(--sx-ink-soft)">Stay Connected</span>
              <div class="flex gap-3 justify-center">
                ${[['linkedin','fa-linkedin-in','LinkedIn'],['x','fa-x-twitter','X'],['instagram','fa-instagram','Instagram']]
                  .filter(([k]) => AppConfig.company.social && k in AppConfig.company.social)
                  .map(([k, icon, label]) => {
                    const href = AppConfig.company.social[k];
                    const cls = 'w-9 h-9 rounded-full border flex items-center justify-center transition-colors hover:bg-[var(--sx-ink)] hover:text-[var(--sx-canvas)]';
                    const inner = `<i class="fa-brands ${icon} text-sm" aria-hidden="true"></i>`;
                    // No page yet: a button that shows "Please come back later" instead of a dead link.
                    return href
                      ? `<a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="Skynex on ${label}" class="${cls}" style="border-color:var(--sx-line)">${inner}</a>`
                      : `<button type="button" data-social-soon aria-label="Skynex on ${label}, coming soon" aria-describedby="social-soon-note" class="${cls}" style="border-color:var(--sx-line)">${inner}</button>`;
                  }).join('')}
              </div>
              <span id="social-soon-note" role="status" aria-live="polite" class="text-xs" style="color:var(--sx-ink-soft);min-height:1em"></span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  `
};
