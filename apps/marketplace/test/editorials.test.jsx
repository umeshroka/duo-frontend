// @vitest-environment node
// Checks the editorials list, one editorial's page and its link preview, on the
// pretend API.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import EditorialsPage from '../app/editorials/page'
import EditorialPage, { generateMetadata } from '../app/editorials/[id]/page'
import { startFakeApi } from './fakeApi'

// Made-up editorials: one with everything, one with no picture and no tags.
const FULL = {
  id: 'E1',
  title: 'Test Editorial',
  author: 'Test Writer',
  imageUrl: 'https://example.com/e1.jpg',
  publishedAt: '2024-03-04T17:00:00.000Z', // already 5 March in Singapore
  tags: ['ink', 'brush', 'paper', 'seal', 'silk'],
  content: 'One. Two!  Three?\nFour. Five. Six. Seven at 3.5 cm. Eight',
}
const BARE = {
  id: 'E2',
  title: 'Bare Editorial',
  author: 'Test Writer',
  imageUrl: '',
  publishedAt: '2024-01-02T00:00:00.000Z',
  tags: [],
  content: 'Only one.',
}

let stopApi = null
const fakeApi = async (answers) => {
  stopApi = await startFakeApi(answers)
}
// Next.js hands a page its address parts as a promise.
const visit = (id) => ({ params: Promise.resolve({ id }) })
const listHtml = async () => renderToStaticMarkup(await EditorialsPage())
const pageHtml = async (id) => renderToStaticMarkup(await EditorialPage(visit(id)))
// The words between the tags, in the order they appear on the page.
const wordsIn = (html) => html.split(/<[^>]*>/).filter(Boolean)
const linksIn = (html) =>
  [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((match) => match[1])

// Pages log the real reason for a failure; keep that out of the test output.
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(async () => {
  await stopApi?.()
  stopApi = null
  vi.restoreAllMocks()
})

describe('editorials list page', () => {
  test('shows every editorial in the API’s order, linked to its own page', async () => {
    await fakeApi({ '/editorials': { status: 200, body: [FULL, BARE] } })
    const html = await listHtml()
    expect(wordsIn(html)).toEqual([
      'Editorials',
      'Explore our collection of articles and stories about Chinese art and calligraphy.',
      ...['Test Editorial', 'By Test Writer', '•', '05/03/2024'],
      ...['ink', 'brush', 'paper', '+2'],
      ...['Bare Editorial', 'By Test Writer', '•', '02/01/2024'],
    ])
    expect(linksIn(html)).toEqual(['/editorials/E1', '/editorials/E2'])
    expect(html.match(/<img/g)).toHaveLength(1)
    expect(html).toContain('src="https://example.com/e1.jpg" alt="Test Editorial"')
  })

  test('says so when there are no editorials', async () => {
    await fakeApi({ '/editorials': { status: 200, body: [] } })
    expect(wordsIn(await listHtml())).toEqual(['No editorials available at the moment.'])
  })

  test('shows a plain message, and logs the reason, when the API fails', async () => {
    await fakeApi({ '/editorials': { status: 500, body: { error: 'secret detail' } } })
    expect(wordsIn(await listHtml())).toEqual([
      'Failed to load editorials. Please try again later.',
    ])
    expect(console.error).toHaveBeenCalledOnce()
  })
})

describe('one editorial’s page', () => {
  beforeEach(() =>
    fakeApi({
      '/editorials/E1': { status: 200, body: FULL },
      '/editorials/E2': { status: 200, body: BARE },
      '/editorials/E3': { status: 500, body: { error: 'secret detail' } },
    }),
  )

  test('shows every tag, and the text in paragraphs of 2, 3, 2... sentences', async () => {
    const html = await pageHtml('E1')
    expect(wordsIn(html)).toEqual([
      ...['Test Editorial', 'By Test Writer', '•', '05/03/2024', ...FULL.tags],
      ...['One. Two!', 'Three? Four. Five.', 'Six. Seven at 3.5 cm.', 'Eight'],
      '← Back to Editorials',
    ])
    expect(linksIn(html)).toEqual(['/editorials'])
    expect(html).toContain('src="https://example.com/e1.jpg" alt="Test Editorial"')
  })

  test('leaves out the picture and tags when there are none', async () => {
    const html = await pageHtml('E2')
    expect(html).not.toContain('<img')
    expect(wordsIn(html)).toEqual([
      ...['Bare Editorial', 'By Test Writer', '•', '02/01/2024'],
      ...['Only one.', '← Back to Editorials'],
    ])
  })

  test('an editorial the API does not have shows "Page Not Found"', async () => {
    // notFound() works by throwing a special error that Next.js catches.
    await expect(pageHtml('nope')).rejects.toThrow('404')
    await expect(generateMetadata(visit('nope'))).rejects.toThrow('404')
  })

  test('shows a plain message, and logs the reason, when the API fails', async () => {
    expect(wordsIn(await pageHtml('E3'))).toEqual([
      'Failed to load editorial. Please try again later.',
    ])
    expect(console.error).toHaveBeenCalledOnce()
    expect((await generateMetadata(visit('E3'))).title).toBe('Editorials | Duo')
  })

  test('the link preview has the title, the first paragraph and the picture', async () => {
    const title = 'Test Editorial | Duo'
    const description = 'One. Two!'
    const images = [{ url: 'https://example.com/e1.jpg', alt: 'Test Editorial' }]
    expect(await generateMetadata(visit('E1'))).toEqual({
      title,
      description,
      openGraph: { title, description, images },
    })
    expect((await generateMetadata(visit('E2'))).openGraph.images).toEqual([])
  })
})
