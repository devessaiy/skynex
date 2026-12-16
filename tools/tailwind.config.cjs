// Build config for css/tailwind.css (replaces the Tailwind Play CDN, which built the CSS in every
// visitor's browser). The theme lives in js/tailwind-config.js so there is one copy of it.
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'tailwind-config.js'), 'utf8');
const tailwind = {};
new Function('tailwind', src)(tailwind);
module.exports = {
  ...tailwind.config,
  content: [
    path.join(__dirname, '..', '*.html'),
    path.join(__dirname, '..', 'staff', '**', '*.html'),
    path.join(__dirname, '..', 'js', '**', '*.js'),
  ],
};
