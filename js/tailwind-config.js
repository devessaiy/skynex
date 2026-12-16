// Tailwind CDN theme (shared by every page; must load right after the Tailwind CDN script)
tailwind.config = {
  darkMode: 'class',   // the site is light only (soft green design); dark: utilities never apply
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        head: ['Sora', 'Inter', 'sans-serif'],
      },
      colors: {
        skynex: {
          blue: '#0E4A3E',        // brand blue for BACKGROUNDS and large accents
          bluetext: '#1F6B57',    // brand blue for TEXT on light surfaces (5.3:1 or better)
          bluelight: '#8FE3B8',   // brand blue for TEXT on dark surfaces (7:1 or better)
          teal: '#1F8A5B',
          dark: '#0E4A3E',     // True premium black
          gray: '#EEF3F0',     // Apple/Samsung style surface gray
          border: '#DCE2DF'    // Crisp, subtle structural border
        }
      },
      letterSpacing: {
        tightest: '-.04em',
        tighter: '-.02em',
      }
    }
  }
}
