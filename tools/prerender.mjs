#!/usr/bin/env node
// ==========================================
// PRE-RENDER THE LEADERSHIP AND PORTFOLIO PAGES
// ==========================================
// team.html and portfolio.html used to arrive empty and fill in a few seconds later, once the
// browser had fetched the rows from Supabase. Search engines, link previews and slow phones saw a
// blank page in the meantime.
//
// This script runs on GitHub (see .github/workflows) just before each deploy. It reads the same
// public rows the pages read (publishable key, Row Level Security decides what is visible) and
// writes the finished cards straight into the HTML, between the "prerender" comment markers.
// The page scripts still fetch fresh rows in the browser and only redraw if something changed,
// so edits made in the Staff Portal still show up at once.
//
// It never fails a deploy: if Supabase can't be reached, the HTML is left as it was.
//
//   node tools/prerender.mjs                       # fetch from Supabase and update the HTML
//   node tools/prerender.mjs --fixture rows.json   # offline test: {"team":[...],"portfolio":[...]}
//
// No npm packages needed (Node 18+).

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');

// Same queries as js/pages/team.js and js/pages/portfolio.js. Keep them in step.
export const QUERIES = {
  team: ['leadership_members',
    'select=id,full_name,position_title,bio,photo_path,linkedin_url,instagram_url&is_active=eq.true&order=display_order.asc,created_at.asc'],
  portfolio: ['portfolio_projects',
    'select=id,title,slug,short_description,category,featured_image_path,is_featured,completed_on,client_name,technologies,live_url&status=eq.published&order=is_featured.desc,display_order.asc,completed_on.desc.nullslast']
};

// Load the site's own browser scripts so the pre-rendered cards are identical to the live ones.
function loadSiteScripts() {
  const ctx = vm.createContext({ console, URL, encodeURIComponent, TridetaMotion: {} });
  for (const f of ['js/config.js', 'js/lib/public-api.js', 'js/components/ui.js', 'js/lib/portfolio-render.js']) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  // const declarations don't become context properties, so hand them back explicitly.
  return vm.runInContext('({ AppConfig, PublicAPI, UI, PortfolioView })', ctx);
}

// JSON that is safe inside <script type="application/json">.
const jsonForHtml = (v) => JSON.stringify(v).replace(/</g, '\\u003c');

function between(html, name, inner) {
  const re = new RegExp(`(<!-- prerender:${name}:start -->)[\\s\\S]*?(<!-- prerender:${name}:end -->)`);
  if (!re.test(html)) throw new Error(`marker "prerender:${name}" not found`);
  return html.replace(re, (_, a, b) => `${a}${inner}${b}`);
}

export function renderTeam(rows, { UI, PublicAPI }) {
  const cards = rows.map((m, i) => UI.TeamCard({
    name: m.full_name,
    role: m.position_title,
    description: m.bio,
    photo: PublicAPI.mediaUrl('team-photos', m.photo_path),
    linkedin: m.linkedin_url,
    instagram: m.instagram_url
  }, i)).join('');
  return { cards, data: `<script type="application/json" id="team-data">${jsonForHtml(rows)}</script>` };
}

export function renderPortfolio(rows, { UI, PortfolioView }) {
  const cats = [...new Set(rows.map(r => r.category).filter(Boolean))].sort();
  const filters = cats.length > 1
    ? ['All', ...cats].map(c => `<button type="button" data-cat="${UI.esc(c)}" aria-pressed="${c === 'All'}" class="pf-filter">${UI.esc(c)}</button>`).join('')
    : '';
  return {
    cards: rows.map((p, i) => PortfolioView.row(p, i, rows.length)).join(''),
    filters,
    count: `${rows.length} project${rows.length === 1 ? '' : 's'}`,
    data: `<script type="application/json" id="portfolio-data">${jsonForHtml(rows)}</script>`
  };
}

async function fetchRows(AppConfig, [table, query]) {
  const res = await fetch(`${AppConfig.supabase.url}/rest/v1/${table}?${query}`, {
    headers: { apikey: AppConfig.supabase.publishableKey, Accept: 'application/json' },
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`);
  const rows = await res.json();
  if (!Array.isArray(rows)) throw new Error(`${table}: unexpected reply`);
  return rows;
}

async function main() {
  const site = loadSiteScripts();
  const fx = process.argv.indexOf('--fixture');
  const fixture = fx > -1 ? JSON.parse(readFileSync(process.argv[fx + 1], 'utf8')) : null;

  const jobs = {
    team: (rows) => {
      if (!rows.length) return;                      // keep the page's own "coming soon" message
      const t = renderTeam(rows, site);
      let html = read('team.html');
      html = between(html, 'team', t.cards);
      html = between(html, 'team-data', t.data);
      writeFileSync(join(ROOT, 'team.html'), html);
    },
    portfolio: (rows) => {
      if (!rows.length) return;
      const p = renderPortfolio(rows, site);
      let html = read('portfolio.html');
      html = between(html, 'portfolio', p.cards);
      html = between(html, 'portfolio-filters', p.filters);
      html = between(html, 'portfolio-count', p.count);
      html = between(html, 'portfolio-data', p.data);
      writeFileSync(join(ROOT, 'portfolio.html'), html);
    }
  };

  for (const [name, write] of Object.entries(jobs)) {
    try {
      const rows = fixture ? fixture[name] || [] : await fetchRows(site.AppConfig, QUERIES[name]);
      write(rows);
      console.log(`prerender: ${name} written (${rows.length} rows)`);
    } catch (e) {
      // Never block a deploy: the page still loads the rows in the browser, as before.
      console.warn(`::warning::prerender: ${name} skipped (${e.message}); the page will load it in the browser instead`);
    }
  }
}

main();
