// ==========================================
// FEATURE: TRIDETA MOTION CARD
// ==========================================
// A coded motion graphic of the Trideta app (no video file, so it is light and stays sharp at any size).
// Put  <div data-trideta-stage="full"></div>  (dashboard + parent-app phone + notifications) or
//      <div data-trideta-stage="compact"></div> (dashboard + notifications) anywhere; this fills it in.
// The figures are an illustration of the product, not real school data.
// Looping parts use CSS animations (css/site.css, ".td-" block); app.js pauses them while off-screen
// (data-loop). Visitors who ask for reduced motion get the finished, still picture.
const TridetaMotion = {
  toasts: [
    { tone: 'mint',   icon: 'fa-check',      title: 'Results published',  sub: 'JSS 2A · 32 report cards' },
    { tone: 'yellow', icon: 'fa-receipt',    title: 'Fee receipt sent',   sub: 'Parent notified in the app' },
    { tone: 'blue',   icon: 'fa-user-check', title: 'Attendance marked',  sub: 'Primary 4 · 28 of 29 present' },
    { tone: 'purple', icon: 'fa-star',       title: 'Weekly stars',       sub: 'Top quiz scores announced' }
  ],
  bars: [62, 78, 70, 88, 74, 92, 81],
  barLabels: ['JSS1', 'JSS2', 'JSS3', 'SS1', 'SS2', 'SS3', 'Avg'],
  subjects: [['Mathematics', 'A'], ['English', 'B'], ['Basic Science', 'A'], ['Civic Education', 'A']],

  html(variant) {
    const full = variant !== 'compact';
    const bars = TridetaMotion.bars.map((h, i) => `<span class="td-bar" style="--h:${h}%;--i:${i}"><i></i><em>${TridetaMotion.barLabels[i]}</em></span>`).join('');
    const rows = TridetaMotion.subjects.map(([s, g], i) => `<li style="--i:${i}"><span>${s}</span><b class="td-g td-g--${g}">${g}</b></li>`).join('');
    return /*html*/`
      <div class="td-stage td-stage--${full ? 'full' : 'compact'}" data-loop aria-hidden="true">
        <div class="td-stage__grid"></div><div class="td-stage__glow"></div>
        <div class="td-win">
          <div class="td-win__bar"><i></i><i></i><i></i><span>trideta.skynex.com.ng</span></div>
          <div class="td-win__body">
            <nav class="td-side"><b>T</b><i class="is-on"></i><i></i><i></i><i></i><i></i></nav>
            <div class="td-main">
              <div class="td-hello"><div><small>Dashboard &middot; First term</small><strong>Good morning, Admin</strong></div><span class="td-live">Live</span></div>
              <div class="td-kpis">
                <div class="td-kpi"><small>Students</small><strong data-count="1248">1,248</strong><span class="td-kpi__trend">+36 this term</span></div>
                <div class="td-kpi td-kpi--ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5"/><circle class="td-ring" cx="18" cy="18" r="15.5" pathLength="100"/></svg><div><small>Attendance</small><strong>96%</strong></div></div>
                <div class="td-kpi"><small>Fees collected</small><strong>&#8358;4.2m</strong><span class="td-meter"><i></i></span></div>
              </div>
              <div class="td-chart"><div class="td-chart__head"><small>Class averages</small><span>Term 1</span></div><div class="td-bars">${bars}</div></div>
            </div>
          </div>
        </div>
        ${full ? /*html*/`
        <div class="td-phone">
          <div class="td-phone__notch"></div>
          <div class="td-phone__screen">
            <div class="td-rc__top"><span class="td-ava">AM</span><div><strong>Report card</strong><small>JSS 2A &middot; Term 1</small></div></div>
            <ul class="td-rc__rows">${rows}</ul>
            <div class="td-rc__avg"><small>Average</small><strong>84.6%</strong></div>
            <span class="td-stamp">Published</span>
          </div>
        </div>` : ''}
        <div class="td-toasts"><div class="td-toast" data-td-toast></div></div>
        <span class="td-float td-float--a">Results</span><span class="td-float td-float--b">Fees</span><span class="td-float td-float--c">Quiz</span>
      </div>`;
  },

  mount(root = document) {
    root.querySelectorAll('[data-trideta-stage]:not([data-td-ready])').forEach(host => {
      host.setAttribute('data-td-ready', '');
      host.innerHTML = TridetaMotion.html(host.getAttribute('data-trideta-stage'));
      const stage = host.firstElementChild;
      const toast = stage.querySelector('[data-td-toast]');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let n = 0, timer = null;
      const show = () => {
        const t = TridetaMotion.toasts[n++ % TridetaMotion.toasts.length];
        toast.className = 'td-toast td-toast--' + t.tone;
        toast.innerHTML = `<span class="td-toast__ic"><i class="fa-solid ${t.icon}"></i></span><span><strong>${t.title}</strong><small>${t.sub}</small></span>`;
        void toast.offsetWidth;                // restart the enter animation
        toast.classList.add('is-in');
      };
      show();
      if (reduce) return;
      // Cycle the notifications only while the card is on screen (app.js sends sx:visible / sx:hidden).
      stage.addEventListener('sx:visible', () => { if (!timer) timer = setInterval(show, 3200); });
      stage.addEventListener('sx:hidden', () => { clearInterval(timer); timer = null; });
    });
  }
};
document.addEventListener('DOMContentLoaded', () => TridetaMotion.mount());
