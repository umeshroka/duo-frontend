// Checks the profile page: seeing and changing your details, and deleting your account.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import ProfilePage from '../app/profile/page'
import NavBar from '../components/NavBar'
import WindowProvider from '../components/WindowProvider'
import { saveToken, signOut } from '../lib/login'
import { startFakeApi } from './fakeApi'
import { MEI, inSeconds, tokenFor } from './visitor'

// A stand-in for Next.js's way of moving to another page, so a test can see where to.
const goTo = vi.hoisted(() => vi.fn())
vi.mock('next/navigation', () => {
  const router = { replace: goTo }
  return { useRouter: () => router }
})

// What the API has saved: newer than the login token, which still says 美玲.
const SAVED = {
  id: 'u1',
  email: 'mei@example.com',
  firstName: '美玉',
  lastName: null,
  phoneNumber: '+65 0000 0000',
}

const box = (label) => screen.getByLabelText(label)
const click = (name) => fireEvent.click(screen.getByRole('button', { name }))
const showPage = () =>
  render(
    <>
      <NavBar />
      <ProfilePage />
    </>,
    { wrapper: WindowProvider },
  )

// Starts the pretend API and signs in. "answers" holds one answer for each method,
// such as { PUT: { status: 200, body: {...} } }. Returns a list of what was asked.
let stopApi
async function signInWith(answers) {
  const received = []
  const all = { GET: { status: 200, body: SAVED }, ...answers }
  stopApi = await startFakeApi({
    '/users/profile': (request) => {
      received.push(request)
      return all[request.method]
    },
  })
  saveToken(tokenFor(MEI))
  return received
}

beforeEach(() => {
  localStorage.clear()
  goTo.mockClear()
})
afterEach(async () => {
  cleanup()
  vi.restoreAllMocks()
  await stopApi?.()
  stopApi = undefined
})

describe('who may see the page', () => {
  test('a visitor who is not signed in is sent to the home page', () => {
    showPage()
    expect(goTo).toHaveBeenCalledWith('/')
    expect(screen.queryByText('Loading...')).toBeNull()
  })

  test('so is one whose login has run out', () => {
    localStorage.setItem('token', tokenFor(MEI, inSeconds(-1)))
    showPage()
    expect(goTo).toHaveBeenCalledWith('/')
  })

  test('so is one who signs out while on the page', async () => {
    await signInWith()
    showPage()
    await screen.findByLabelText('Email')
    expect(goTo).not.toHaveBeenCalled()
    act(signOut)
    expect(goTo).toHaveBeenCalledWith('/')
    expect(screen.queryByLabelText('Email')).toBeNull()
  })
})

describe('the details', () => {
  test('come from the API, asked with the login token, not from the token itself', async () => {
    const received = await signInWith()
    showPage()
    screen.getByText('Loading...')
    await screen.findByLabelText('Email')
    expect(screen.queryByText('Loading...')).toBeNull()
    expect(received).toEqual([
      { method: 'GET', authorization: `Bearer ${localStorage.getItem('token')}` },
    ])
    expect(box('First Name').value).toBe('美玉')
    expect(box('Last Name').value).toBe('')
    expect(box('Phone Number').value).toBe('+65 0000 0000')
    expect(box('Email').value).toBe('mei@example.com')
    expect(box('Email').disabled).toBe(true)
  })

  test.each([
    ['cannot be read', { status: 200, body: null }, 'Failed to load your profile. Please try again.'],
    ['are refused', { status: 404, body: { error: 'User not found' } }, 'User not found'],
  ])('show a message instead of the form when they %s', async (_, GET, message) => {
    await signInWith({ GET })
    showPage()
    expect((await screen.findByRole('alert')).textContent).toBe(message)
    expect(screen.queryByText('Loading...')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Save Changes' })).toBeNull()
  })
})

describe('saving changes', () => {
  test('sends the boxes, says so, and the menu shows the new name', async () => {
    const received = await signInWith({
      PUT: { status: 200, body: { ...SAVED, firstName: '小美', phoneNumber: '' } },
    })
    showPage()
    await screen.findByLabelText('Email')
    fireEvent.change(box('First Name'), { target: { value: '小美' } })
    fireEvent.change(box('Phone Number'), { target: { value: '' } })
    click('Save Changes')
    // While it waits for the answer, the button is off, so nothing is sent twice.
    expect(screen.getByRole('button', { name: 'Saving...' }).disabled).toBe(true)

    expect((await screen.findByRole('status')).textContent).toBe('Profile updated successfully')
    expect(received[1]).toEqual({
      method: 'PUT',
      authorization: `Bearer ${localStorage.getItem('token')}`,
      body: { firstName: '小美', lastName: '', phoneNumber: '' }, // never the email
    })
    screen.getByRole('link', { name: '小美' })
    expect(box('First Name').value).toBe('小美')
    expect(screen.getByRole('button', { name: 'Save Changes' }).disabled).toBe(false)

    // Someone else signing in on this browser must not get the changed name.
    act(() => saveToken(tokenFor({ userId: 'u2', email: 'lin@example.com', firstName: 'Lin' })))
    screen.getByRole('link', { name: 'Lin' })
    await screen.findByLabelText('Email')
  })

  test('a failure shows the message and keeps what was typed', async () => {
    await signInWith({
      PUT: { status: 500, body: { error: 'Failed to update user profile' } },
    })
    showPage()
    await screen.findByLabelText('Email')
    fireEvent.change(box('First Name'), { target: { value: '小美' } })
    click('Save Changes')
    expect((await screen.findByRole('alert')).textContent).toBe('Failed to update user profile')
    expect(box('First Name').value).toBe('小美')
    expect(screen.queryByRole('status')).toBeNull()
  })
})

describe('deleting the account', () => {
  test('asks first, and Cancel deletes nothing', async () => {
    const received = await signInWith()
    showPage()
    await screen.findByLabelText('Email')
    click('Delete Account')
    screen.getByText(/Are you sure/)
    click('Cancel')
    expect(screen.queryByText(/Are you sure/)).toBeNull()
    expect(received.map((request) => request.method)).toEqual(['GET'])
  })

  test('after "Yes", deletes it, signs out and goes to the home page', async () => {
    const received = await signInWith({ DELETE: { status: 200, body: { message: 'Deleted' } } })
    const token = localStorage.getItem('token')
    showPage()
    await screen.findByLabelText('Email')
    click('Delete Account')
    click('Yes, Delete My Account')
    expect(screen.getByRole('button', { name: 'Processing...' }).disabled).toBe(true)
    await waitFor(() => expect(goTo).toHaveBeenCalledWith('/'))
    expect(received[1]).toEqual({ method: 'DELETE', authorization: `Bearer ${token}` })
    expect(localStorage.getItem('token')).toBeNull()
  })

  test('a failure shows the message and the visitor stays signed in', async () => {
    await signInWith({
      DELETE: { status: 500, body: { error: 'Failed to delete user account' } },
    })
    showPage()
    await screen.findByLabelText('Email')
    click('Delete Account')
    click('Yes, Delete My Account')
    expect((await screen.findByRole('alert')).textContent).toBe('Failed to delete user account')
    expect(localStorage.getItem('token')).not.toBeNull()
    expect(goTo).not.toHaveBeenCalled()
  })
})
