// @vitest-environment node
// Checks the API reader (lib/api.js) and the artworks list page. Runs without the
// pretend browser, because this code runs on the server.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import ArtworksPage from '../app/artworks/page'
import { getFromApi } from '../lib/api'
import { startFakeApi } from './fakeApi'

// Made-up works, with only the fields this page reads.
const WORKS = [
  {
    id: 'T1',
    title: 'Test Work One',
    imageUrl: 'https://example.com/one.jpg',
    year: 1990,
    artist: { id: 'A1', name: 'Test Artist' },
  },
  { id: 'T2', title: 'Test Work Two', imageUrl: null, year: null, artist: null },
]

let stopApi = null
const fakeApi = async (answers) => {
  stopApi = await startFakeApi(answers)
}
// The HTML the server would send for the page.
const pageHtml = async () => renderToStaticMarkup(await ArtworksPage())

// Pages log the real reason for a failure; keep that out of the test output.
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(async () => {
  await stopApi?.()
  stopApi = null
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('reading from the API', () => {
  test('returns the API’s answer, also when API_URL ends in a slash', async () => {
    await fakeApi({ '/artworks': { status: 200, body: WORKS } })
    expect(await getFromApi('/artworks')).toEqual(WORKS)
    vi.stubEnv('API_URL', `${process.env.API_URL}/`)
    expect(await getFromApi('/artworks')).toEqual(WORKS)
  })

  test('an error answer becomes an error, not data', async () => {
    await fakeApi({ '/artworks': { status: 500, body: { error: 'Failed' } } })
    await expect(getFromApi('/artworks')).rejects.toThrow('answered 500 for /artworks')
  })

  test('says so when API_URL is not set', async () => {
    vi.stubEnv('API_URL', '')
    await expect(getFromApi('/artworks')).rejects.toThrow('API_URL is not set')
  })
})

describe('artworks list page', () => {
  test('shows every work in the API’s order, linked to its own page', async () => {
    await fakeApi({ '/artworks': { status: 200, body: WORKS } })
    const html = await pageHtml()
    const links = [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((match) => match[1])
    expect(links).toEqual(['/artworks/T1', '/artworks/T2'])

    const [, first, second] = html.split('<a ')
    for (const words of ['Test Work One', 'Test Artist', '1990', 'alt="Test Work One"']) {
      expect(first).toContain(words)
    }
    expect(first).toContain('src="https://example.com/one.jpg"')

    // No picture, artist or year: no broken image, and "n.d." (no date).
    expect(second).toContain('Test Work Two')
    expect(second).toContain('n.d.')
    expect(second).not.toContain('<img')
  })

  test('says so when there are no works', async () => {
    await fakeApi({ '/artworks': { status: 200, body: [] } })
    expect(await pageHtml()).toContain('No artworks found.')
  })

  test('shows a plain message, and logs the reason, when the API fails', async () => {
    await fakeApi({ '/artworks': { status: 500, body: { error: 'secret detail' } } })
    const html = await pageHtml()
    expect(html).toContain('Failed to load artworks. Please try again later.')
    expect(html).not.toContain('secret detail')
    expect(console.error).toHaveBeenCalledOnce()
  })
})
