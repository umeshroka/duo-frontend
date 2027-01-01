// @vitest-environment node
// Checks the masterclasses and services pages, on the pretend API.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import MasterclassesPage, {
  metadata as masterclassesMetadata,
} from '../app/masterclasses/page'
import ServicesPage, { metadata as servicesMetadata } from '../app/services/page'
import WindowProvider from '../components/WindowProvider'
import { startFakeApi } from './fakeApi'

let stopApi = null
const fakeApi = async (answers) => {
  stopApi = await startFakeApi(answers)
}
// The words between the tags, in the order they appear on the page.
const wordsIn = (html) => html.split(/<[^>]*>/).filter(Boolean)
const htmlOf = async (Page) =>
  renderToStaticMarkup(<WindowProvider>{await Page()}</WindowProvider>)

// Pages log the real reason for a failure; keep that out of the test output.
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(async () => {
  await stopApi?.()
  stopApi = null
  vi.restoreAllMocks()
})

// Made-up entries, one with a picture and one without. The two pages get the same
// ones; only the services page shows the type.
const ENTRIES = [
  {
    id: 'X1',
    title: 'First Test',
    description: 'All about the first.',
    imageUrl: 'https://example.com/x1.jpg',
    type: 'Consultation',
  },
  {
    id: 'X2',
    title: 'Second Test',
    description: 'All about the second.',
    imageUrl: null,
    type: 'Commission',
  },
]

describe('masterclasses page', () => {
  test('shows every masterclass in the API’s order, with its picture', async () => {
    await fakeApi({ '/masterclasses': { status: 200, body: ENTRIES } })
    const html = await htmlOf(MasterclassesPage)
    expect(wordsIn(html)).toEqual([
      'Masterclasses',
      'Learn from experts through our specialized masterclasses in traditional Chinese calligraphy and painting.',
      ...['First Test', 'All about the first.', 'Enquire About This Masterclass'],
      ...['No image available', 'Second Test', 'All about the second.'],
      'Enquire About This Masterclass',
    ])
    expect(html.match(/<img/g)).toHaveLength(1)
    expect(html).toContain('src="https://example.com/x1.jpg" alt="First Test"')
  })
})

describe('services page', () => {
  test('shows every service in the API’s order, with its type and picture', async () => {
    await fakeApi({ '/services': { status: 200, body: ENTRIES } })
    const html = await htmlOf(ServicesPage)
    expect(wordsIn(html)).toEqual([
      'Professional Services',
      'Explore our range of professional services in Chinese calligraphy and art.',
      ...['First Test', 'Type: Consultation', 'All about the first.'],
      'Enquire About This Service',
      ...['Second Test', 'Type: Commission', 'All about the second.'],
      'Enquire About This Service',
    ])
    expect(html.match(/<img/g)).toHaveLength(1)
    expect(html).toContain('src="https://example.com/x1.jpg" alt="First Test"')
  })
})

// The rest works the same way on both pages, so each test here runs twice.
describe.each([
  ['masterclasses', MasterclassesPage, masterclassesMetadata, 'Masterclasses | Duo'],
  ['services', ServicesPage, servicesMetadata, 'Services | Duo'],
])('%s page: empty list, failure and tab title', (name, Page, metadata, title) => {
  test('says so when the list is empty', async () => {
    await fakeApi({ [`/${name}`]: { status: 200, body: [] } })
    expect(wordsIn(await htmlOf(Page))).toEqual([`No ${name} available at the moment.`])
  })

  test('shows a plain message, and logs the reason, when the API fails', async () => {
    await fakeApi({ [`/${name}`]: { status: 500, body: { error: 'secret detail' } } })
    expect(wordsIn(await htmlOf(Page))).toEqual([
      `Failed to load ${name}. Please try again later.`,
    ])
    expect(console.error).toHaveBeenCalledOnce()
  })

  test('has its own title in the browser tab', () => {
    expect(metadata.title).toBe(title)
  })
})
