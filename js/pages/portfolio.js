// Portfolio list. Only rows with status = 'published' are returned (enforced by RLS, not just this query).
// On deploy, tools/prerender.mjs writes the current projects into portfolio.html, so they show at once.
// This script then fetches fresh rows, only redraws if something changed, and wires up the filters.
(async () => {
  const list = document.getElementById('portfolio-grid');
  const filters = document.getElementById('portfolio-filters');
  const count = document.getElementById('portfolio-count');
  const baked = document.getElementById('portfolio-data');
  let bakedRows = null;
  if (baked && list.querySelector('.pf-row')) {
    try { bakedRows = JSON.parse(baked.textContent); } catch (e) { bakedRows = null; }
  }
  if (!bakedRows) {
    list.innerHTML = Array.from({ length: 2 }, () => '<div class="pf-row animate-pulse"><div class="pf-row__media"><div class="pf-media" style="aspect-ratio:16/11"></div></div><div class="pf-row__text space-y-4"><div class="h-4 w-1/4 rounded bg-[var(--sx-line)]"></div><div class="h-10 w-3/4 rounded bg-[var(--sx-line)]"></div><div class="h-4 w-full rounded bg-[var(--sx-line)]"></div></div></div>').join('');
  }

  let active = 'All';
  let rows = bakedRows || [];
  const draw = () => {
    const shown = active === 'All' ? rows : rows.filter(r => r.category === active);
    list.innerHTML = shown.map((p, i) => PortfolioView.row(p, i, shown.length)).join('');
    if (typeof TridetaMotion !== 'undefined') TridetaMotion.mount(list);
    if (count) count.textContent = `${shown.length} project${shown.length === 1 ? '' : 's'}`;
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === active)));
  };
  const buildFilters = () => {
    const cats = [...new Set(rows.map(r => r.category).filter(Boolean))].sort();
    filters.innerHTML = cats.length > 1
      ? ['All', ...cats].map(c => `<button type="button" data-cat="${UI.esc(c)}" aria-pressed="${c === active}" class="pf-filter">${UI.esc(c)}</button>`).join('')
      : '';
  };
  // One listener for the filter buttons, whether they were pre-rendered or drawn here.
  filters.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { active = b.dataset.cat; draw(); } });

  let fresh;
  try {
    fresh = await PublicAPI.select('portfolio_projects',
      'select=id,title,slug,short_description,category,featured_image_path,is_featured,completed_on,client_name,technologies,live_url&status=eq.published&order=is_featured.desc,display_order.asc,completed_on.desc.nullslast');
  } catch (e) {
    console.error('Portfolio load failed:', e);
    if (bakedRows) return;   // keep the pre-rendered projects rather than show an error
    list.innerHTML = '<p class="sx-body py-12">We could not load our projects right now. Please refresh in a moment.</p>';
    return;
  }
  if (bakedRows && JSON.stringify(fresh) === JSON.stringify(bakedRows)) return;   // nothing changed since the deploy
  rows = fresh;
  if (!rows.length) {
    filters.innerHTML = '';
    if (count) count.textContent = '';
    list.innerHTML = '<p class="sx-body py-12">Our project showcase will be published here soon.</p>';
    return;
  }
  if (!rows.some(r => r.category === active)) active = 'All';
  buildFilters();
  draw();
})();
