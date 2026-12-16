// Duo's shared design tokens: the colours and fonts every Duo front end uses.
// The values are copied from the current site (src/index.css and index.html)
// so the new Next.js marketplace looks the same. tokens.css holds the same
// values as CSS variables; test/tokens.test.js checks the two files agree.

export const colors = {
  black: '#101010',
  white: '#ffffff',
  gray: '#e8e6e1',
  red: '#96272D', // primary
  green: '#9ED3C6',
  gold: '#D6B84D',
}

// The three font families the current site loads from Google Fonts.
// Barlow is the one the current site uses for body text and headings.
export const fonts = {
  barlow: '"Barlow", sans-serif',
  pontanoSans: '"Pontano Sans", sans-serif',
  tinos: '"Tinos", serif',
}

export const bodyFont = fonts.barlow

// The same Google Fonts address the current site's index.html uses.
export const googleFontsHref =
  'https://fonts.googleapis.com/css2?family=Barlow:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Pontano+Sans:wght@300..700&family=Tinos:ital,wght@0,400;0,700;1,400;1,700&display=swap'
