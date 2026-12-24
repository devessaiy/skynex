# Rebuilding css/tailwind.css

The site no longer loads Tailwind from its CDN. After adding or changing Tailwind classes in any
page or script, rebuild the stylesheet and commit it:

    npx tailwindcss@3 -c tools/tailwind.config.cjs -i tools/tailwind.in.css -o css/tailwind.css --minify

The theme (colours, fonts) is in js/tailwind-config.js.

# Pre-rendering the Leadership and Portfolio pages

`tools/prerender.mjs` runs on GitHub just before every deploy (both workflows in `.github/workflows`).
It reads the public Leadership and Portfolio rows from Supabase and writes the finished cards into
`team.html` and `portfolio.html`, between the `<!-- prerender:... -->` comments, so visitors and
search engines see them at once instead of an empty page while the browser fetches them.

The browser still fetches fresh rows and redraws only if something changed, so edits made in the
Staff Portal show up straight away; the copy baked into the HTML refreshes on the next deploy.
If Supabase can't be reached during the deploy, the script leaves the HTML as it was and the pages
load the old way. It never fails a deploy.

Leave the comment markers empty in the committed HTML. To test it offline without touching Supabase:

    node tools/prerender.mjs --fixture rows.json    # {"team":[...],"portfolio":[...]}

then `git checkout team.html portfolio.html` before committing.
