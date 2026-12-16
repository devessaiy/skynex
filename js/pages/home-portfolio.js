// Homepage "Selected work": shows up to 4 published projects marked as featured. The whole section stays
// hidden if there are none (or if loading fails), so an empty portfolio never leaves a blank block.
(async () => {
  const sec = document.getElementById('featured-work');
  if (!sec) return;
  try {
    const rows = await PublicAPI.select('portfolio_projects',
      'select=id,title,slug,short_description,category,featured_image_path,is_featured,completed_on,live_url&status=eq.published&is_featured=eq.true&order=display_order.asc,completed_on.desc.nullslast&limit=4');
    if (!rows.length) return;
    const grid = document.getElementById('featured-work-grid');
    grid.innerHTML = rows.map((p, i) => PortfolioView.card(p, 3, i)).join('');
    if (typeof TridetaMotion !== 'undefined') TridetaMotion.mount(grid);
    sec.hidden = false;
  } catch (e) { console.error('Featured work failed to load:', e); }
})();
