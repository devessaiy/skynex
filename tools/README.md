# Rebuilding css/tailwind.css

The site no longer loads Tailwind from its CDN. After adding or changing Tailwind classes in any
page or script, rebuild the stylesheet and commit it:

    npx tailwindcss@3 -c tools/tailwind.config.cjs -i tools/tailwind.in.css -o css/tailwind.css --minify

The theme (colours, fonts) is in js/tailwind-config.js.
