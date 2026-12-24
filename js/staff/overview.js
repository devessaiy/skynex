// Staff dashboard overview: a few live counts, scoped to what this role can see.
(async () => {
  const ctx = await Staff.init({ active: 'overview' });
  if (!ctx) return;
  const { main, perms, roleName, displayName, db } = ctx;

  main.innerHTML = Staff.pageHeader(`Welcome back, ${Staff.esc(displayName.split(' ')[0])}.`, `Signed in as ${Staff.esc(roleName)}.`);

  const cards = document.createElement('div');
  cards.className = 'sx-staff-stats';
  main.appendChild(cards);

  // Pastel cards like the website's Capabilities cards; the tint follows the card's kind, not its position.
  const TINT = { '/staff/messages': 'mint', '/staff/news': 'yellow', '/staff/leadership': 'purple', '/staff/account': 'blue' };
  const card = (label, value, href, icon) => /*html*/`
    <a href="${href}" class="sx-card sx-card--hover sx-card--${TINT[href] || 'mint'} sx-staff-stat">
      <span class="sx-card__icon"><i aria-hidden="true" class="fa-solid ${icon}"></i></span>
      <p class="sx-staff-stat__num${typeof value === 'number' ? '' : ' sx-staff-stat__num--text'}">${typeof value === 'number' ? value : Staff.esc(value)}</p>
      <p class="sx-staff-stat__label">${Staff.esc(label)}</p>
      <span class="sx-staff-stat__go">Open <span class="sx-arrow" aria-hidden="true">&rarr;</span></span>
    </a>`;

  const jobs = [];
  if (perms.has('view_contact_submissions')) {
    jobs.push(db.from('contact_submissions').select('id', { count: 'exact', head: true }).eq('status', 'new')
      .then(r => cards.insertAdjacentHTML('beforeend', card('New messages', r.count ?? 0, '/staff/messages', 'fa-envelope'))));
  }
  if (perms.has('manage_news')) {
    jobs.push(db.from('news_posts').select('id', { count: 'exact', head: true }).gt('expires_at', new Date().toISOString())
      .then(r => cards.insertAdjacentHTML('beforeend', card('Live news posts', r.count ?? 0, '/staff/news', 'fa-newspaper'))));
  }
  if (perms.has('manage_leadership')) {
    jobs.push(db.from('leadership_members').select('id', { count: 'exact', head: true }).eq('is_active', true)
      .then(r => cards.insertAdjacentHTML('beforeend', card('Leadership members', r.count ?? 0, '/staff/leadership', 'fa-users'))));
  }
  cards.insertAdjacentHTML('beforeend', card('Your account', roleName, '/staff/account', 'fa-user-gear'));
  await Promise.all(jobs);
  if (!cards.children.length) cards.remove();
})();
