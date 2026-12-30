// @vitest-environment node
// Checks one artist's page and its link preview, on the pretend API.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import ArtistPage, { generateMetadata } from '../app/artists/[id]/page'
import { startFakeApi } from './fakeApi'

// Made-up artists: one with every field filled in, one with only a name.
const FULL = {
  id: 'A1',
  name: 'Test Artist',
  nationality: 'Testland',
  birthYear: 1911,
  deathYear: 1999,
  bio: 'b'.repeat(151),
  about: 'About text.',
  artworks: [
    { id: 'T1', title: 'Work One', year: 1980, medium: 'Ink', imageUrl: 'https://example.com/1.jpg' },
    { id: 'T2', title: 'Work Two', isFeatured: true, imageUrl: 'https://example.com/2.jpg' },
    { id: 'T3', title: 'Work Three', imageUrl: null },
  ],
  mediaArticles: [
    {
      id: 'M1',
      title: 'Article One',
      url: 'https://example.com/article',
      imageUrl: 'https://example.com/m1.jpg',
      content: 'Article text.',
      date: '2024-03-04T17:00:00.000Z', // already 5 March in Singapore
    },
    { id: 'M2', title: null, url: null, imageUrl: null, content: null, date: null },
  ],
}
const BARE = { id: 'A2', name: 'Bare Artist', artworks: [], mediaArticles: [] }

// Next.js hands a page its address parts as a promise.
const visit = (id) => ({ params: Promise.resolve({ id }) })
const pageHtml = async (id) => renderToStaticMarkup(await ArtistPage(visit(id)))
// The words between the tags, in the order they appear on the page.
const wordsIn = (html) =>
  html
    .replace(/<noscript>.*?<\/noscript>/, '')
    .split(/<[^>]*>/)
    .filter(Boolean)

let stopApi
beforeEach(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  stopApi = await startFakeApi({
    '/artists/A1': { status: 200, body: FULL },
    '/artists/A2': { status: 200, body: BARE },
    '/artists/featured': { status: 200, body: { id: 'A4', name: 'Featured Artist' } },
    '/artists/A3': { status: 500, body: { error: 'secret detail' } },
    '/artists/a%2F..%20b': { status: 200, body: { ...BARE, name: 'Odd Id' } },
    '/health': { status: 200, body: { ...BARE, name: 'Not an artist' } },
    '/': { status: 200, body: { ...BARE, name: 'Not an artist' } },
  })
})
afterEach(async () => {
  await stopApi()
  vi.restoreAllMocks()
})

describe('one artist’s page', () => {
  test('the server sends the words of all three tabs', async () => {
    expect(wordsIn(await pageHtml('A1'))).toEqual([
      ...['Test Artist', 'Testland, 1911 - 1999', '← Back to Artists'],
      ...['About', 'Artworks', '3', 'Press &amp; Media', '2'],
      ...['Biography', FULL.bio, 'About the Artist', 'About text.'],
      ...['Artworks by Test Artist', 'Work One', '1980, Ink', 'Work Two', 'n.d.'],
      ...['No image', 'Work Three', 'n.d.'],
      ...['Press &amp; Media', 'Article One', '05/03/2024', 'Article text.'],
      ...['No image available', 'Media article'],
    ])
  })

  test('links to the list, each work and each article, and pictures the featured work', async () => {
    const html = await pageHtml('A1')
    const links = [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((match) => match[1])
    const works = ['/artworks/T1', '/artworks/T2', '/artworks/T3']
    expect(links).toEqual(['/artists', ...works, 'https://example.com/article'])
    expect(html).toContain(
      'src="https://example.com/2.jpg" alt="Featured artwork by Test Artist"',
    )
    expect(html.match(/<img/g)).toHaveLength(4) // that one, two works, one article
  })

  test('leaves out whatever is unknown, and says when there is nothing to show', async () => {
    expect(wordsIn(await pageHtml('A2'))).toEqual([
      ...['Bare Artist', '← Back to Artists', 'About', 'Artworks', 'Press &amp; Media'],
      'No artwork available',
      ...['Artworks by Bare Artist', 'No artworks available.', 'Press &amp; Media'],
      'No press or media content available for this artist.',
      'Media content including press articles, videos, interviews, and exhibitions will be displayed here once available.',
    ])
  })

  test('a list the API leaves out counts as empty, as for /artists/featured', async () => {
    const words = wordsIn(await pageHtml('featured'))
    expect(words).toContain('Featured Artist')
    expect(words).toContain('No artworks available.')
    expect(words).toContain('No press or media content available for this artist.')
    expect((await generateMetadata(visit('featured'))).openGraph.images).toEqual([])
  })

  test('an artist the API does not have shows "Page Not Found"', async () => {
    // notFound() works by throwing a special error that Next.js catches.
    await expect(pageHtml('nope')).rejects.toThrow('404')
    await expect(generateMetadata(visit('nope'))).rejects.toThrow('404')
    expect(console.error).not.toHaveBeenCalled()
  })

  test('an odd id can never reach another part of the API', async () => {
    // Next.js gives the id encoded to the page, but decoded to the link preview.
    for (const id of ['..%2Fhealth', '../health', '..', '%2E%2E', '.', 'A1?x=1', '%']) {
      await expect(pageHtml(id), id).rejects.toThrow('404')
    }
    expect(await pageHtml('a%2F..%20b')).toContain('Odd Id')
    expect(await pageHtml('a/.. b')).toContain('Odd Id')
  })

  test('shows a plain message, and logs the reason, when the API fails', async () => {
    expect(wordsIn(await pageHtml('A3'))).toEqual([
      'Failed to load artist details. Please try again later.',
    ])
    expect(console.error).toHaveBeenCalledOnce()
    expect((await generateMetadata(visit('A3'))).title).toBe('Artists | Duo')
  })
})

test('the link preview has the artist’s name, the start of the bio and a picture', async () => {
  const title = 'Test Artist | Duo'
  const description = `${'b'.repeat(150)}...`
  const images = [{ url: 'https://example.com/2.jpg', alt: 'Artwork by Test Artist' }]
  expect(await generateMetadata(visit('A1'))).toEqual({
    title,
    description,
    openGraph: { title, description, images },
  })
  expect((await generateMetadata(visit('A2'))).openGraph.images).toEqual([])
})
