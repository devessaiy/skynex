// Leadership page: reads the team from the database (table: leadership_members).
// Visitors only ever see rows where is_active = true (enforced by RLS, not just this query).
(async () => {
  const grid = document.getElementById('team-grid');
  if (!grid) return;

  const skeleton = Array.from({ length: 3 }, () => /*html*/`
    <div class="sx-member animate-pulse"><div class="sx-member__photo"></div><div class="sx-member__body space-y-3"><div class="h-5 w-2/3 rounded bg-[var(--sx-line)]"></div><div class="h-3 w-1/2 rounded bg-[var(--sx-line)]"></div></div></div>`).join('');
  grid.innerHTML = skeleton;

  try {
    const rows = await PublicAPI.select('leadership_members',
      'select=id,full_name,position_title,bio,photo_path,linkedin_url,instagram_url&is_active=eq.true&order=display_order.asc,created_at.asc');

    if (!rows.length) {
      grid.className = 'max-w-6xl mx-auto';
      grid.innerHTML = '<p class="sx-body text-center py-16">Our leadership profiles will be published here soon.</p>';
      return;
    }
    grid.innerHTML = rows.map((m, i) => UI.TeamCard({
      name: m.full_name,
      role: m.position_title,
      description: m.bio,
      photo: PublicAPI.mediaUrl('team-photos', m.photo_path),
      linkedin: m.linkedin_url,
      instagram: m.instagram_url
    }, i)).join('');
  } catch (err) {
    console.error('Leadership load failed:', err);
    grid.className = 'max-w-6xl mx-auto';
    grid.innerHTML = '<p class="sx-body text-center py-16">We could not load our leadership team right now. Please refresh in a moment.</p>';
  }
})();
