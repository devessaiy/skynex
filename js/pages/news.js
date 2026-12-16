// News page: lists live posts from the database (table: news_posts).
// RLS only returns posts that are published and not yet expired (7 days after creation).
//
// Ads (see js/config-ads.js) render only here and on an individual post page -- nowhere else on
// the site -- and only once a real AdSense Publisher ID + slot IDs have been set; until then
// Ads.unitHtml() returns '' and nothing ad-related is added to the page.
(async () => {
  const list = document.getElementById('news-list');
  Ads.loadScript();

  const topAd = document.getElementById('news-top-ad');
  if (topAd) { topAd.innerHTML = Ads.unitHtml('newsListTop', { format: 'horizontal' }); Ads.push(); }

  list.innerHTML = Array.from({ length: 3 }, () => /*html*/`
    <div class="sx-post animate-pulse"><div class="sx-post__img"></div><div class="sx-post__body space-y-3"><div class="h-3 w-1/3 rounded bg-[var(--sx-line)]"></div><div class="h-5 w-4/5 rounded bg-[var(--sx-line)]"></div></div></div>`).join('');

  const message = (text) => {
    list.className = '';
    list.innerHTML = `<p class="sx-body text-center py-16">${text}</p>`;
  };

  try {
    // Only the columns the list needs -- the full body is loaded on the post's own page.
    const posts = await PublicAPI.select('news_posts',
      'select=id,title,excerpt,image_path,published_at,author_name&order=published_at.desc&limit=30');
    if (!posts.length) { message('No news right now. Latest company news and announcements will be published here.'); return; }

    // One in-feed ad card after every 4 posts (never first, never last).
    const IN_FEED_EVERY = 4;
    const cards = posts.map((p, i) => {
      const img = PublicAPI.mediaUrl('news-media', p.image_path);
      return /*html*/`
        <a href="/news-post?id=${encodeURIComponent(p.id)}" class="sx-post${i === 0 && posts.length > 2 ? ' sx-post--lead' : ''}" data-reveal style="--d:${(i % 3) * 0.06}s">
          <div class="sx-post__img">
            ${img ? `<img src="${UI.esc(img)}" alt="" ${i < 3 ? '' : 'loading="lazy"'} decoding="async">`
                  : `<i aria-hidden="true" class="fa-regular fa-newspaper text-4xl opacity-40"></i>`}
          </div>
          <div class="sx-post__body">
            <p class="sx-post__date">${UI.esc(PublicAPI.formatDate(p.published_at))}</p>
            <h2 class="sx-post__title">${UI.esc(p.title)}</h2>
            ${p.excerpt ? `<p class="sx-body mt-3">${UI.esc(p.excerpt)}</p>` : ''}
            <span class="sx-post__more">Read more <span class="sx-arrow" aria-hidden="true">&rarr;</span></span>
          </div>
        </a>`;
    });

    const adCard = Ads.ready() ? `<div style="grid-column:1/-1">${Ads.unitHtml('newsInFeed', { format: 'fluid' })}</div>` : '';
    const out = [];
    cards.forEach((c, i) => {
      out.push(c);
      if (adCard && (i + 1) % IN_FEED_EVERY === 0 && i !== cards.length - 1) out.push(adCard);
    });
    list.innerHTML = out.join('');
    if (adCard) Ads.push();
  } catch (err) {
    console.error('News load failed:', err);
    message('We could not load the news right now. Please refresh in a moment.');
  }
})();
