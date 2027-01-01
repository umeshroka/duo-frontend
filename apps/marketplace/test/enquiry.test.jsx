// Checks sending an enquiry, and that one started before signing in is not lost.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import ArtworkPage from '../app/artworks/[id]/page'
import NavBar from '../components/NavBar'
import EnquireButton from '../components/EnquireButton'
import WindowProvider from '../components/WindowProvider'
import { startFakeApi } from './fakeApi'
import { MEI, inSeconds, tokenFor } from './visitor'

const WORK = {
  id: 'T1',
  title: 'Test Work One',
  imageUrl: 'https://example.com/one.jpg',
  artist: { id: 'A1', name: 'Test Artist' },
}
const FORM = 'Enquire About This Artwork'
const WORDS = { Subject: 'My own subject', Message: 'First line\nSecond line 你好' }

const findWindow = (title) => screen.queryByRole('dialog', { name: title })
const clickIn = (title, name) =>
  fireEvent.click(within(findWindow(title)).getByRole('button', { name }))
const box = (label) => within(findWindow(FORM)).getByLabelText(label)
function fillIn(title, boxes) {
  for (const [label, value] of Object.entries(boxes)) {
    fireEvent.change(within(findWindow(title)).getByLabelText(label), { target: { value } })
  }
}
const pressEnquire = () => fireEvent.click(screen.getByRole('button', { name: 'Enquire' }))

// Shows the real artwork page inside the site's frame, on a pretend API. Enquiries the
// API receives are added to the list this returns; "answer" is what it says to them.
const SENT = { status: 201, body: { success: true, enquiryId: 'E1' } }
async function openArtworkPage(answer = SENT) {
  const received = []
  const signedIn = { status: 200, body: { token: tokenFor(MEI), user: {} } }
  stopApi = await startFakeApi({
    '/artworks/T1': { status: 200, body: WORK },
    '/auth/sign-in': signedIn,
    '/auth/sign-up': signedIn,
    '/artwork-enquiries': (request) => {
      received.push(request)
      return answer
    },
  })
  const page = await ArtworkPage({ params: Promise.resolve({ id: 'T1' }) })
  render([<NavBar key="menu" />, <main key="page">{page}</main>], { wrapper: WindowProvider })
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

describe('a signed-in visitor', () => {
  beforeEach(() => localStorage.setItem('token', tokenFor(MEI)))

  test('sees what the enquiry is about, sends it, and is thanked', async () => {
    const received = await openArtworkPage()
    pressEnquire()
    const form = within(findWindow(FORM))
    expect(form.queryByText('Test Work One')).not.toBeNull()
    expect(form.queryByText('Test Artist')).not.toBeNull()
    expect(form.getByRole('img').getAttribute('src')).toBe('https://example.com/one.jpg')
    expect(box('Subject').value).toBe('Enquiry about "Test Work One"')
    expect(box('Subject').required && box('Message').required).toBe(true)

    fillIn(FORM, { Message: WORDS.Message })
    clickIn(FORM, 'Send Enquiry')
    // While it waits for the answer, the button is off, so nothing is sent twice.
    expect(form.getByRole('button', { name: 'Sending...' }).disabled).toBe(true)

    const thanks = await screen.findByRole('status')
    expect(thanks.textContent).toContain('shortly regarding "Test Work One".')
    expect(received).toEqual([
      {
        method: 'POST',
        authorization: `Bearer ${localStorage.getItem('token')}`,
        body: {
          artworkId: 'T1',
          subject: 'Enquiry about "Test Work One"',
          message: WORDS.Message,
        },
      },
    ])
    fireEvent.click(within(thanks).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('sees why it failed, keeps their words, and can try again', async () => {
    await openArtworkPage({ status: 404, body: { error: 'Artwork not found' } })
    pressEnquire()
    fillIn(FORM, WORDS)
    clickIn(FORM, 'Send Enquiry')
    expect((await screen.findByRole('alert')).textContent).toBe('Artwork not found')
    expect(box('Message').value).toBe(WORDS.Message)
    expect(screen.getByRole('button', { name: 'Send Enquiry' }).disabled).toBe(false)
  })
})

describe('a visitor who is not signed in', () => {
  const LOGIN = { Email: 'mei@example.com', Password: 'made-up password' }

  // Types an enquiry and presses Send, which opens the Sign In window instead.
  async function startEnquiry() {
    const received = await openArtworkPage()
    pressEnquire()
    fillIn(FORM, WORDS)
    clickIn(FORM, 'Send Enquiry')
    expect(findWindow(FORM)).toBeNull()
    expect(findWindow('Sign In')).not.toBeNull()
    expect(received).toEqual([])
    return received
  }
  function expectWordsBack() {
    expect(box('Subject').value).toBe(WORDS.Subject)
    expect(box('Message').value).toBe(WORDS.Message)
  }

  test('gets their words back after signing in, and can then send them', async () => {
    const received = await startEnquiry()
    fillIn('Sign In', LOGIN)
    clickIn('Sign In', 'Sign In')
    await screen.findByRole('dialog', { name: FORM })
    expectWordsBack()
    clickIn(FORM, 'Send Enquiry')
    const thanks = await screen.findByRole('status')
    expect(received.map((request) => request.body)).toEqual([
      { artworkId: 'T1', subject: WORDS.Subject, message: WORDS.Message },
    ])

    // It was sent, so the next enquiry starts empty.
    fireEvent.click(within(thanks).getByRole('button', { name: 'Close' }))
    pressEnquire()
    expect(box('Message').value).toBe('')
  })

  test('gets their words back after creating an account instead', async () => {
    await startEnquiry()
    clickIn('Sign In', 'Sign Up')
    fillIn('Create Account', LOGIN)
    clickIn('Create Account', 'Sign Up')
    await screen.findByRole('dialog', { name: FORM })
    expectWordsBack()
  })

  test('gets their words back on Enquire after closing the Sign In window', async () => {
    await startEnquiry()
    clickIn('Sign In', 'Close')
    expect(screen.queryByRole('dialog')).toBeNull()
    pressEnquire()
    expectWordsBack()
  })

  test('is asked to sign in when their login has run out', async () => {
    localStorage.setItem('token', tokenFor(MEI, inSeconds(-1)))
    await startEnquiry()
  })
})

test('words about one work never show up in an enquiry about another', () => {
  const button = (id) => (
    <EnquireButton key={id} about={{ kind: 'artwork', id, title: `Work ${id}` }}>
      {id}
    </EnquireButton>
  )
  render([button('one'), button('two')], { wrapper: WindowProvider })
  fireEvent.click(screen.getByRole('button', { name: 'one' }))
  fillIn(FORM, WORDS)
  clickIn(FORM, 'Send Enquiry')
  clickIn('Sign In', 'Close')
  fireEvent.click(screen.getByRole('button', { name: 'two' }))
  expect(box('Subject').value).toBe('Enquiry about "Work two"')
  expect(box('Message').value).toBe('')
})
