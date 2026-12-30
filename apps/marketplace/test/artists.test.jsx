// @vitest-environment node
// Checks the artists list page, on the pretend API.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import ArtistsPage, { dynamic } from '../app/artists/page'
import { startFakeApi } from './fakeApi'

// Made-up artists, with only the fields this page reads.
const ARTISTS = [
  {
    id: 'A1',
    name: 'Test Artist One',
    nationality: 'Testland',
    birthYear: 1911,
    deathYear: 1999,
    bio: 'A short bio.',
    artworks: [{ id: 'T1', imageUrl: 'https://example.com/one.jpg' }],
  },
  {
    id: 'A2',
    name: 'Test Artist Two',
    nationality: 'Testland',
    birthYear: 1950,
    deathYear: null,
    bio: `${'a'.repeat(150)}bcd`, // 153 letters
    artworks: [{ id: 'T2', imageUrl: null }],
  },
  // Only a name is known, and no work is featured.
  { id: 'A3', name: 'Test Artist Three', artworks: [] },
]

let stopApi = null
const fakeApi = async (answer) => {
  stopApi = await startFakeApi({ '/artists': answer })
}
const pageHtml = async () => renderToStaticMarkup(await ArtistsPage())
// The words between the tags, in the order they appear on the page.
const wordsIn = (html) => html.split(/<[^>]*>/).filter(Boolean)

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(async () => {
  await stopApi?.()
  stopApi = null
  vi.restoreAllMocks()
})

describe('artists list page', () => {
  test('shows every artist in the API’s order, with what is known about each', async () => {
    await fakeApi({ status: 200, body: ARTISTS })
    expect(wordsIn(await pageHtml())).toEqual([
      'Artists',
      'Explore our collection of renowned artists in Chinese calligraphy and painting.',
      ...['Test Artist One', 'Testland, 1911 - 1999', 'A short bio.'],
      // No picture; no year of death; a long bio is cut off after 150 letters.
      ...['No image available', 'Test Artist Two', 'Testland, 1950 - Present'],
      `${'a'.repeat(150)}...`,
      // Nothing but a name: no stray comma, dash or "Present".
      ...['No image available', 'Test Artist Three'],
    ])
  })

  test('each artist links to their own page, and only real pictures are shown', async () => {
    await fakeApi({ status: 200, body: ARTISTS })
    const html = await pageHtml()
    const links = [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((match) => match[1])
    expect(links).toEqual(['/artists/A1', '/artists/A2', '/artists/A3'])
    expect(html.match(/<img/g)).toHaveLength(1)
    expect(html).toContain('src="https://example.com/one.jpg" alt="Artwork by Test Artist One"')
  })

  test('says so when there are no artists', async () => {
    await fakeApi({ status: 200, body: [] })
    expect(wordsIn(await pageHtml())).toEqual(['No artists found.'])
  })

  test('shows a plain message, and logs the reason, when the API fails', async () => {
    await fakeApi({ status: 500, body: { error: 'secret detail' } })
    expect(wordsIn(await pageHtml())).toEqual([
      'Failed to load artists. Please try again later.',
    ])
    expect(console.error).toHaveBeenCalledOnce()
  })

  test('is built afresh for every visit', () => {
    expect(dynamic).toBe('force-dynamic')
  })
})
