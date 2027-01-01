// @vitest-environment node
// Checks the home page, on the pretend API. The slides' movement is checked in
// carousel.test.jsx.
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import HomePage, { metadata } from '../app/page'
import WindowProvider from '../components/WindowProvider'
import { startFakeApi } from './fakeApi'

const ok = (body) => ({ status: 200, body })
const picture = (name) => `https://example.com/${name}.jpg`

// Made-up entries: five featured works and one that is not, five editorials.
const ARTIST = { id: 'A1', name: 'Test Artist', artworks: [{ imageUrl: picture('a1') }] }
const ARTWORKS = [
  { id: 'W0', title: 'Not Featured', isFeatured: false },
  { id: 'W1', title: 'Work 1', isFeatured: true, artist: { name: 'Test Artist' } },
  { id: 'W2', title: 'Work 2', isFeatured: true, imageUrl: picture('w2'), artist: null },
  ...['3', '4', '5'].map((n) => ({ id: `W${n}`, title: `Work ${n}`, isFeatured: true })),
]
const EDITORIALS = ['1', '2', '3', '4', '5'].map((n) => ({
  id: `E${n}`,
  title: `Editorial ${n}`,
  author: 'Test Author',
  publishedAt: '2026-12-30T17:00:00.000Z', // already the 31st in Singapore
  imageUrl: n === '1' ? picture('e1') : null,
}))
const EVERYTHING = {
  '/artists/featured': ok(ARTIST),
  '/artworks': ok(ARTWORKS),
  '/editorials': ok(EDITORIALS),
}

let stopApi = null
// The page exactly as the server sends it, when the API gives these answers.
async function homePage(answers) {
  stopApi = await startFakeApi({ ...EVERYTHING, ...answers })
  return renderToStaticMarkup(<WindowProvider>{await HomePage()}</WindowProvider>)
}
const linksIn = (html) => [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => m[1])
const picturesIn = (html) => [...html.matchAll(/<img [^>]*src="([^"]*)"/g)].map((m) => m[1])

// The page logs the real reason for a failure; keep that out of the test output.
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(async () => {
  await stopApi?.()
  stopApi = null
  vi.restoreAllMocks()
})

test('has both slides, then four featured artworks and the four newest editorials', async () => {
  const html = await homePage()
  expect(linksIn(html)).toEqual([
    '/artists/A1',
    ...['/artworks', '/artworks/W1', '/artworks/W2', '/artworks/W3', '/artworks/W4'],
    ...['/editorials', '/editorials/E1', '/editorials/E2', '/editorials/E3', '/editorials/E4'],
  ])
  for (const words of [
    'Duo: Art × Tech',
    'Re-discover a lost art: Chinese art and calligraphy',
    'Featured Artist',
    'Test Artist',
    'Work 1',
    'Editorial 1',
    'Test Author',
    '31/12/2026',
  ]) {
    expect(html).toContain(words)
  }
  // Only what has a picture gets one: no broken pictures.
  expect(picturesIn(html)).toEqual([picture('a1'), picture('w2'), picture('e1')])
})

test('has a Sign Up button on the first slide', async () => {
  expect(await homePage()).toContain('Sign Up</button>')
})

test('leaves out the artist slide when no artist is featured', async () => {
  const html = await homePage({ '/artists/featured': { status: 404, body: {} } })
  expect(html).toContain('Duo: Art × Tech')
  expect(html).not.toContain('Featured Artist')
  expect(html).not.toContain('Next slide')
  expect(html).toContain('Work 1')
  expect(console.error).not.toHaveBeenCalled()
})

test('copes with a featured artist who has no featured work', async () => {
  const html = await homePage({ '/artists/featured': ok({ ...ARTIST, artworks: [] }) })
  expect(html).toContain('Test Artist')
  expect(picturesIn(html)).not.toContain(picture('a1'))
})

test('leaves out a row that has nothing to show', async () => {
  const html = await homePage({ '/artworks': ok([ARTWORKS[0]]), '/editorials': ok([]) })
  expect(linksIn(html)).toEqual(['/artists/A1'])
})

test.each(['/artists/featured', '/artworks', '/editorials'])(
  'shows a plain message, and logs the reason, when the API fails at %s',
  async (path) => {
    const html = await homePage({ [path]: { status: 500, body: { error: 'secret detail' } } })
    expect(html.replace(/<[^>]*>/g, '')).toBe(
      'Failed to load content. Please try again later.',
    )
    expect(console.error).toHaveBeenCalledOnce()
  },
)

test('has today’s title in the browser tab', () => {
  expect(metadata.title).toBe('Duo')
})
