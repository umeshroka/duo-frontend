// Checks signing in and out: the window, the form, and what the menu then shows.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import NavBar from '../components/NavBar'
import WindowProvider from '../components/WindowProvider'
import { startFakeApi } from './fakeApi'

const HOUR = 3600
const inSeconds = (seconds) => Math.floor(Date.now() / 1000) + seconds
const MEI = { userId: 'u1', email: 'mei@example.com', firstName: '美玲', lastName: 'Tan' }

// A login token in the API's shape. The signature is made up: only the API checks it.
const tokenFor = (payload, exp = inSeconds(HOUR)) =>
  ['x', Buffer.from(JSON.stringify({ payload, exp })).toString('base64url'), 'x'].join('.')

const button = (name) => screen.queryByRole('button', { name })
const signInWindow = () => screen.queryByRole('dialog', { name: 'Sign In' })
const showSite = () => render(<NavBar />, { wrapper: WindowProvider })

function fillInAndSend() {
  const form = within(signInWindow())
  const type = (label, value) =>
    fireEvent.change(form.getByLabelText(label), { target: { value } })
  type('Email', 'mei@example.com')
  type('Password', 'made-up password')
  fireEvent.click(form.getByRole('button', { name: 'Sign In' }))
}

let stopApi
beforeEach(() => localStorage.clear())
afterEach(async () => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  await stopApi?.()
  stopApi = undefined
})

describe('the sign-in window', () => {
  test('opens with Sign In and closes with ×', () => {
    showSite()
    expect(signInWindow()).toBeNull()
    fireEvent.click(button('Sign In'))
    expect(signInWindow()).not.toBeNull()
    fireEvent.click(button('Close'))
    expect(signInWindow()).toBeNull()
  })

  test('the right password signs the visitor in, and Sign Out signs them out', async () => {
    const received = []
    const token = tokenFor(MEI)
    stopApi = await startFakeApi({
      '/auth/sign-in': (request) => {
        received.push(request)
        return { status: 200, body: { token, user: {} } }
      },
    })
    showSite()
    fireEvent.click(button('Sign In'))
    fillInAndSend()

    const name = await screen.findByRole('link', { name: '美玲' })
    expect(name.getAttribute('href')).toBe('/profile')
    expect(received).toEqual([
      { method: 'POST', body: { email: 'mei@example.com', password: 'made-up password' } },
    ])
    expect(signInWindow()).toBeNull()
    expect(button('Sign In')).toBeNull()
    expect(localStorage.getItem('token')).toBe(token)

    fireEvent.click(button('Sign Out'))
    expect(button('Sign In')).not.toBeNull()
    expect(screen.queryByText('美玲')).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
  })

  test('a wrong password shows the API’s message and lets the visitor try again', async () => {
    stopApi = await startFakeApi({
      '/auth/sign-in': { status: 401, body: { error: 'Invalid credentials' } },
    })
    showSite()
    fireEvent.click(button('Sign In'))
    fillInAndSend()
    expect((await screen.findByRole('alert')).textContent).toBe('Invalid credentials')
    expect(within(signInWindow()).getByRole('button', { name: 'Sign In' }).disabled).toBe(false)
    expect(localStorage.getItem('token')).toBeNull()
  })

  test('with no API address set, the visitor sees a plain message', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    showSite()
    fireEvent.click(button('Sign In'))
    fillInAndSend()
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Failed to sign in. Please try again.',
    )
    expect(String(log.mock.calls)).toContain('NEXT_PUBLIC_API_URL is not set')
  })
})

describe('a returning visitor', () => {
  test('is still signed in, and an email stands in for a missing name', () => {
    localStorage.setItem('token', tokenFor({ ...MEI, firstName: null }))
    showSite()
    expect(screen.queryByText('mei@example.com')).not.toBeNull()
  })

  test.each([
    ['has run out', tokenFor(MEI, inSeconds(-1))],
    ['is broken', 'not a token'],
  ])('is signed out when their token %s', (_, token) => {
    localStorage.setItem('token', token)
    showSite()
    expect(button('Sign In')).not.toBeNull()
  })

  test('is signed out here when they sign out in another tab', () => {
    localStorage.setItem('token', tokenFor(MEI))
    showSite()
    localStorage.removeItem('token')
    act(() => window.dispatchEvent(new Event('storage')))
    expect(button('Sign In')).not.toBeNull()
  })
})

test('the phone menu has Sign In too, and closes when it is tapped', () => {
  showSite()
  fireEvent.click(button('Toggle menu'))
  fireEvent.click(within(screen.getByTestId('phone-menu')).getByText('Sign In'))
  expect(signInWindow()).not.toBeNull()
  expect(screen.queryByTestId('phone-menu')).toBeNull()
})

test('the server, which cannot see the browser’s store, sends the Sign In button', () => {
  localStorage.setItem('token', tokenFor(MEI))
  const html = renderToString(<WindowProvider><NavBar /></WindowProvider>)
  expect(html).toContain('Sign In')
  expect(html).not.toContain('美玲')
})
