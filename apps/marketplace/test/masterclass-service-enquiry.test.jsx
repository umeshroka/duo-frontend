// Checks the masterclass and service enquiries: what differs from an artwork enquiry,
// and that words typed before signing in come back. What all three share (failures, an
// expired login, signing up instead) is checked in enquiry.test.jsx.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import MasterclassesPage from '../app/masterclasses/page'
import ServicesPage from '../app/services/page'
import EnquireButton from '../components/EnquireButton'
import WindowProvider from '../components/WindowProvider'
import { startFakeApi } from './fakeApi'
import { MEI, tokenFor } from './visitor'

// Two made-up entries, so a button that asks about the wrong one is noticed.
const ENTRIES = [
  { id: 'X1', title: 'First Test', description: 'One.', type: 'Consultation' },
  {
    id: 'X2',
    title: 'Second Test',
    description: 'Two.',
    type: 'Commission',
    imageUrl: 'https://example.com/x2.jpg',
  },
]
const MASTERCLASS = 'Enquire About This Masterclass'
const SERVICE = 'Enquire About This Service'
const ARTWORK = 'Enquire About This Artwork'

const findWindow = (title) => within(screen.getByRole('dialog', { name: title }))
const clickIn = (title, name) =>
  fireEvent.click(findWindow(title).getByRole('button', { name }))
function fillIn(title, boxes) {
  for (const [label, value] of Object.entries(boxes)) {
    fireEvent.change(findWindow(title).getByLabelText(label), { target: { value } })
  }
}

// Shows a real page on a pretend API, and presses the second entry's Enquire button.
// Returns the list that enquiries sent to "path" are added to.
async function enquireAboutSecond(Page, form, path) {
  const received = []
  stopApi = await startFakeApi({
    '/masterclasses': { status: 200, body: ENTRIES },
    '/services': { status: 200, body: ENTRIES },
    '/auth/sign-in': { status: 200, body: { token: tokenFor(MEI), user: {} } },
    [path]: ({ body }) => {
      received.push(body)
      return { status: 201, body: { success: true, enquiryId: 'E1' } }
    },
  })
  render(await Page(), { wrapper: WindowProvider })
  fireEvent.click(screen.getAllByRole('button', { name: form })[1])
  return received
}

let stopApi
beforeEach(() => localStorage.clear())
afterEach(async () => {
  cleanup()
  vi.restoreAllMocks()
  await stopApi?.()
  stopApi = undefined
})

test('a masterclass enquiry: choose a type, sign in, send, and be thanked', async () => {
  const received = await enquireAboutSecond(
    MasterclassesPage,
    MASTERCLASS,
    '/masterclass-enquiries',
  )
  const form = findWindow(MASTERCLASS)
  expect(form.queryByText('Second Test')).not.toBeNull()
  expect(form.getByRole('img').getAttribute('src')).toBe('https://example.com/x2.jpg')
  expect(form.getByLabelText('Subject').value).toBe('Enquiry about "Second Test" masterclass')
  const types = form.getByLabelText('Masterclass Type')
  expect(types.value).toBe('Individual')
  const choices = within(types).getAllByRole('option')
  expect(choices.map((choice) => choice.value)).toEqual(['Individual', 'Group', 'Corporate'])

  fillIn(MASTERCLASS, { 'Masterclass Type': 'Corporate', Message: 'For ten people 你好' })
  clickIn(MASTERCLASS, 'Send Enquiry')
  expect(received).toEqual([])
  fillIn('Sign In', { Email: 'mei@example.com', Password: 'made-up password' })
  clickIn('Sign In', 'Sign In')

  // The form is back, with the chosen type and the message still in it.
  await screen.findByRole('dialog', { name: MASTERCLASS })
  clickIn(MASTERCLASS, 'Send Enquiry')
  expect((await screen.findByRole('status')).textContent).toContain(
    'shortly regarding the "Second Test" masterclass.',
  )
  expect(received).toEqual([
    {
      masterclassId: 'X2',
      subject: 'Enquiry about "Second Test" masterclass',
      selectedType: 'Corporate',
      message: 'For ten people 你好',
    },
  ])
})

test('a service enquiry: sign in, send, and be thanked', async () => {
  const received = await enquireAboutSecond(ServicesPage, SERVICE, '/service-enquiries')
  const form = findWindow(SERVICE)
  expect(form.queryByText('Second Test')).not.toBeNull()
  expect(form.queryByText('Service Type: Commission')).not.toBeNull()
  expect(form.getByRole('img').getAttribute('src')).toBe('https://example.com/x2.jpg')
  expect(form.getByLabelText('Subject').value).toBe('Enquiry about "Second Test" service')
  expect(form.queryByLabelText('Masterclass Type')).toBeNull()

  fillIn(SERVICE, { Message: 'A scroll to repair' })
  clickIn(SERVICE, 'Send Enquiry')
  expect(received).toEqual([])
  fillIn('Sign In', { Email: 'mei@example.com', Password: 'made-up password' })
  clickIn('Sign In', 'Sign In')

  await screen.findByRole('dialog', { name: SERVICE })
  clickIn(SERVICE, 'Send Enquiry')
  expect((await screen.findByRole('status')).textContent).toContain(
    'shortly regarding the "Second Test" service.',
  )
  expect(received).toEqual([
    {
      serviceId: 'X2',
      subject: 'Enquiry about "Second Test" service',
      message: 'A scroll to repair',
    },
  ])
})

describe('words about one kind of thing never show up in an enquiry about another', () => {
  test.each([
    [ARTWORK, MASTERCLASS],
    [ARTWORK, SERVICE],
    [MASTERCLASS, SERVICE],
  ])('%s, then %s, with the same ID', (first, second) => {
    const kinds = { [ARTWORK]: 'artwork', [MASTERCLASS]: 'masterclass', [SERVICE]: 'service' }
    const button = (form) => (
      <EnquireButton key={form} about={{ kind: kinds[form], id: 'same', title: 'Test' }}>
        {form}
      </EnquireButton>
    )
    render([button(first), button(second)], { wrapper: WindowProvider })
    fireEvent.click(screen.getByRole('button', { name: first }))
    fillIn(first, { Subject: 'My own subject', Message: 'My own words' })
    clickIn(first, 'Send Enquiry')
    clickIn('Sign In', 'Close')

    fireEvent.click(screen.getByRole('button', { name: second }))
    const form = findWindow(second)
    expect(form.getByLabelText('Subject').value).not.toBe('My own subject')
    expect(form.getByLabelText('Message').value).toBe('')
  })
})
