// @vitest-environment node
// Checks one artwork's page and its link preview, on the pretend API.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import ArtworkPage, { generateMetadata } from '../app/artworks/[id]/page'
import WindowProvider from '../components/WindowProvider'
import { startFakeApi } from './fakeApi'

// Made-up works: one with every field filled in, one with only a title.
const FULL = {
  id: 'T1',
  title: 'Test Work One',
  description: 'A short text.',
  longDescription: 'A longer text.',
  imageUrl: 'https://example.com/one.jpg',
  medium: 'Test medium',
  category: 'Test category',
  mounting: 'Test mounting',
  heightCm: 137.5,
  widthCm: 34,
  year: 1990,
  price: 1234,
  additionalTags: ['tag-one', 'tag-two'],
  artist: { id: 'A1', name: 'Test Artist' },
}
const BARE = { id: 'T2', title: 'Test Work Two', heightCm: 50, additionalTags: [], artist: null }

// Next.js hands a page its address parts as a promise.
const visit = (id) => ({ params: Promise.resolve({ id }) })
const pageHtml = async (id) =>
  renderToStaticMarkup(<WindowProvider>{await ArtworkPage(visit(id))}</WindowProvider>)

let stopApi
beforeEach(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  stopApi = await startFakeApi({
    '/artworks/T1': { status: 200, body: FULL },
    '/artworks/T2': { status: 200, body: BARE },
    '/artworks/T3': { status: 500, body: { error: 'secret detail' } },
  })
})
afterEach(async () => {
  await stopApi()
  vi.restoreAllMocks()
})

describe('one artwork’s page', () => {
  test('shows every known fact, the picture, and links to the artist and the list', async () => {
    const html = await pageHtml('T1')
    const words = [
      'Test Work One',
      'Test Artist',
      ...['Year', '1990', 'Medium', 'Test medium', 'Category', 'Test category'],
      ...['Mounting', 'Test mounting', 'Dimensions', '137.5 × 34 cm', 'Enquire'],
      ...['About this Artwork', 'A short text.', 'A longer text.', 'tag-one', 'tag-two'],
    ]
    // The words between the tags, in the order they appear on the page.
    const shown = html.split(/<[^>]*>/).filter(Boolean)
    expect(shown).toEqual([...words, '← Back to Artworks'])
    expect(html).toContain('src="https://example.com/one.jpg" alt="Test Work One"')
    expect(html).toContain('href="/artists/A1"')
    expect(html).toContain('href="/artworks"')
  })

  test('leaves out whatever is unknown', async () => {
    const html = await pageHtml('T2')
    const shown = html.split(/<[^>]*>/).filter(Boolean)
    expect(shown).toEqual(['Test Work Two', 'Year', 'n.d.', 'Enquire', '← Back to Artworks'])
    expect(html).not.toContain('<img')
  })

  test('a work the API does not have shows "Page Not Found"', async () => {
    // notFound() works by throwing a special error that Next.js catches.
    await expect(pageHtml('nope')).rejects.toThrow('404')
    await expect(generateMetadata(visit('nope'))).rejects.toThrow('404')
    expect(console.error).not.toHaveBeenCalled()
  })

  test('shows a plain message, and logs the reason, when the API fails', async () => {
    const html = await pageHtml('T3')
    expect(html).toContain('Failed to load artwork details. Please try again later.')
    expect(html).not.toContain('secret detail')
    expect(console.error).toHaveBeenCalledOnce()
    expect((await generateMetadata(visit('T3'))).title).toBe('Artworks | Duo')
  })
})

describe('link preview', () => {
  test('has the work’s title, description and picture', async () => {
    const title = 'Test Work One | Duo'
    const description = 'A short text.'
    expect(await generateMetadata(visit('T1'))).toEqual({
      title,
      description,
      openGraph: {
        title,
        description,
        images: [{ url: 'https://example.com/one.jpg', alt: 'Test Work One' }],
      },
    })
  })

  test('has no picture when the work has none', async () => {
    const preview = await generateMetadata(visit('T2'))
    expect(preview.title).toBe('Test Work Two | Duo')
    expect(preview.openGraph.images).toEqual([])
  })
})
