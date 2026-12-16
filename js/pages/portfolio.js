// Portfolio list. Only rows with status = 'published' are returned (enforced by RLS, not just this query).
(async () => {
  const list = document.getElementById('portfolio-grid');
  const filters = document.getElementById('portfolio-filters');
  const count = document.getElementById('portfolio-count');
  list.innerHTML = Array.from({ length: 2 }, () => '<div class="pf-row animate-pulse"><div class="pf-row__media"><div class="pf-media" style="aspect-ratio:16/11"></div></div><div class="pf-row__text space-y-4"><div class="h-4 w-1/4 rounded bg-[var(--sx-line)]"></div><div class="h-10 w-3/4 rounded bg-[var(--sx-line)]"></div><div class="h-4 w-full rounded bg-[var(--sx-line)]"></div></div></div>').join('');
  let rows;
  try {
    rows = await PublicAPI.select('portfolio_projects',
      'select=id,title,slug,short_description,category,featured_image_path,is_featured,completed_on,client_name,technologies,live_url&status=eq.published&order=is_featured.desc,display_order.asc,completed_on.desc.nullslast');
  } catch (e) {
    console.error('Portfolio load failed:', e);
    list.innerHTML = '<p class="sx-body py-12">We could not load our projects right now. Please refresh in a moment.</p>';
    return;
  }
  if (!rows.length) {
    list.innerHTML = '<p class="sx-body py-12">Our project showcase will be published here soon.</p>';
    return;
  }
  const cats = [...new Set(rows.map(r => r.category).filter(Boolean))].sort();
  let active = 'All';
  const draw = () => {
    const shown = active === 'All' ? rows : rows.filter(r => r.category === active);
    list.innerHTML = shown.map((p, i) => PortfolioView.row(p, i, shown.length)).join('');
    if (typeof TridetaMotion !== 'undefined') TridetaMotion.mount(list);
    if (count) count.textContent = `${shown.length} project${shown.length === 1 ? '' : 's'}`;
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === active)));
  };
  if (cats.length > 1) {
    filters.innerHTML = ['All', ...cats].map(c => `<button type="button" data-cat="${UI.esc(c)}" aria-pressed="false" class="pf-filter">${UI.esc(c)}</button>`).join('');
    filters.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { active = b.dataset.cat; draw(); } });
  }
  draw();
})();
