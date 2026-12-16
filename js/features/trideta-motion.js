// ==========================================
// FEATURE: TRIDETA SHOWCASE
// ==========================================
// Real Trideta app screens (assets/trideta/*.webp, rendered from the app's own screen code with a
// made-up demo school, so no real pupil appears) floating in a green blob, with a notification card
// that changes every few seconds along with the screens.
// Put  <div data-trideta-stage="full"></div>  (bigger phones, for wide spots) or
//      <div data-trideta-stage="compact"></div> (smaller phones, for cards) anywhere; this fills it in.
// Add data-on-dark to the host when it sits on the deep green. app.js pauses the loops off-screen
// (data-loop, sx:visible / sx:hidden). Visitors who ask for reduced motion get one still picture.
const TridetaMotion = {
  base: '/assets/trideta/',
  alt: {
    'admin-home': 'Trideta school office home screen', students: 'Trideta student list', broadsheet: 'Trideta broadsheet with published results',
    'report-cards': 'Trideta report cards screen', alerts: 'Trideta alerts screen', 'parent-home': 'Trideta parent app home screen',
    children: 'Trideta parent app list of children', results: "Trideta parent app showing a child's results", fees: 'Trideta fees screen',
    receipt: 'Trideta fee receipt', quiz: 'Trideta quiz screen', 'quiz-result': 'Trideta quiz result'
  },
  // [left phone, centre phone, right phone, notification]
  scenes: [
    ['broadsheet', 'admin-home', 'results', { tone: 'mint', icon: 'fa-check', title: 'Results published', sub: 'Basic 2 · 30 report cards' }],
    ['fees', 'parent-home', 'receipt', { tone: 'yellow', icon: 'fa-receipt', title: 'Fee receipt sent', sub: 'Parent notified in the app' }],
    ['alerts', 'children', 'report-cards', { tone: 'blue', icon: 'fa-bell', title: 'Notice delivered', sub: 'Every parent, in one tap' }],
    ['quiz', 'quiz-result', 'students', { tone: 'purple', icon: 'fa-star', title: 'Weekly stars', sub: 'Top quiz scores announced' }]
  ],

  phone(n, id) {
    return `<div class="tdx__phone tdx__phone--${n}"><img src="${TridetaMotion.base}${id}.webp" alt="${TridetaMotion.alt[id]}" width="460" height="918" loading="lazy" decoding="async"></div>`;
  },
  toast(t) {
    return `<span class="sx-toast__ic"><i class="fa-solid ${t.icon}" aria-hidden="true"></i></span><span><strong>${t.title}</strong><small>${t.sub}</small></span>`;
  },

  html(variant, onDark) {
    const [a, b, c, t] = TridetaMotion.scenes[0];
    return /*html*/`
      <div class="tdx tdx--${variant === 'compact' ? 'compact' : 'full'}${onDark ? ' tdx--on-dark' : ''}" data-loop>
        <div class="tdx__blob" aria-hidden="true"></div><div class="tdx__ring" aria-hidden="true"></div>
        ${TridetaMotion.phone(1, a)}${TridetaMotion.phone(2, b)}${TridetaMotion.phone(3, c)}
        <span class="tdx__tag" aria-hidden="true">Live in schools</span>
        <div class="sx-toast sx-toast--${t.tone}" aria-hidden="true">${TridetaMotion.toast(t)}</div>
      </div>`;
  },

  mount(root = document) {
    root.querySelectorAll('[data-trideta-stage]:not([data-td-ready])').forEach(host => {
      host.setAttribute('data-td-ready', '');
      host.innerHTML = TridetaMotion.html(host.getAttribute('data-trideta-stage'), host.hasAttribute('data-on-dark'));
      const stage = host.firstElementChild;
      const phones = [...stage.querySelectorAll('.tdx__phone')];
      const toast = stage.querySelector('.sx-toast');
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let n = 0, timer = null, warmed = false;
      const next = () => {
        const s = TridetaMotion.scenes[++n % TridetaMotion.scenes.length];
        phones.forEach(p => p.classList.add('is-swap'));
        toast.classList.add('is-out');
        setTimeout(() => {
          phones.forEach((p, i) => { const img = p.firstElementChild; img.src = TridetaMotion.base + s[i] + '.webp'; img.alt = TridetaMotion.alt[s[i]]; p.classList.remove('is-swap'); });
          toast.className = 'sx-toast sx-toast--' + s[3].tone + ' is-out';
          toast.innerHTML = TridetaMotion.toast(s[3]);
          void toast.offsetWidth;          // restart the enter transition
          toast.classList.remove('is-out');
        }, 600);
      };
      stage.addEventListener('sx:visible', () => {
        if (!warmed) {                     // fetch the other screens only once the card is seen
          warmed = true;
          TridetaMotion.scenes.forEach(s => s.slice(0, 3).forEach(id => { const i = new Image(); i.src = TridetaMotion.base + id + '.webp'; }));
        }
        if (!timer) timer = setInterval(next, 4200);
      });
      stage.addEventListener('sx:hidden', () => { clearInterval(timer); timer = null; });
    });
  }
};
document.addEventListener('DOMContentLoaded', () => TridetaMotion.mount());
