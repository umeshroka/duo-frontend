// Checks that the shared tokens agree with each other and with the current
// site, so the new marketplace keeps today's look. Uses Node's built-in test
// runner (node --test), so no test library needs installing.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { colors, fonts, bodyFont, googleFontsHref } from '../tokens.js'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const tokensCss = read('../tokens.css')
const spaCss = read('../../../src/index.css')
const spaHtml = read('../../../index.html')

// Finds "--name: value;" in a CSS file and returns the value.
function cssVariable(css, name) {
  const match = css.match(new RegExp(`--${name}:\\s*([^;]+);`))
  return match ? match[1].trim() : undefined
}

test('every colour in tokens.js matches tokens.css', () => {
  for (const [name, value] of Object.entries(colors)) {
    assert.equal(cssVariable(tokensCss, `color-${name}`), value, name)
  }
})

test('every colour matches the current site (src/index.css)', () => {
  for (const [name, value] of Object.entries(colors)) {
    const spaValue = cssVariable(spaCss, `color-${name}`)
    assert.equal(spaValue?.toLowerCase(), value.toLowerCase(), name)
  }
})

test('the colour list is exactly the six colours of the current site', () => {
  assert.deepEqual(Object.keys(colors).sort(), [
    'black',
    'gold',
    'gray',
    'green',
    'red',
    'white',
  ])
})

test('every font in tokens.js matches tokens.css', () => {
  assert.equal(cssVariable(tokensCss, 'font-barlow'), fonts.barlow)
  assert.equal(cssVariable(tokensCss, 'font-pontano-sans'), fonts.pontanoSans)
  assert.equal(cssVariable(tokensCss, 'font-tinos'), fonts.tinos)
  assert.equal(cssVariable(tokensCss, 'font-body'), 'var(--font-barlow)')
  assert.equal(bodyFont, fonts.barlow)
})

test('the Google Fonts address is the one the current site loads', () => {
  assert.ok(spaHtml.includes(`href="${googleFontsHref}"`))
})
