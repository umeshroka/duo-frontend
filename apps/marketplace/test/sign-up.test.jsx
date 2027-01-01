// Checks creating an account, and what the sign-in and sign-up windows share.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import NavBar from '../components/NavBar'
import SignUpButton from '../components/SignUpButton'
import WindowProvider from '../components/WindowProvider'
import { startFakeApi } from './fakeApi'
import { MEI, tokenFor } from './visitor'

const findWindow = (title) => screen.queryByRole('dialog', { name: title })
const clickIn = (place, name) => fireEvent.click(within(place).getByRole('button', { name }))
const openFromMenu = (name) => {
  render(<NavBar />, { wrapper: WindowProvider })
  clickIn(screen.getByRole('navigation'), name)
}
function fillIn(title, boxes) {
  for (const [label, value] of Object.entries(boxes)) {
    fireEvent.change(within(findWindow(title)).getByLabelText(label), { target: { value } })
  }
}
const LOGIN = { Email: 'mei@example.com', Password: 'made-up password' }

let stopApi
beforeEach(() => localStorage.clear())
afterEach(async () => {
  cleanup()
  vi.restoreAllMocks()
  await stopApi?.()
  stopApi = undefined
})

describe('creating an account', () => {
  test('sends every box, then signs the new visitor in', async () => {
    const received = []
    const token = tokenFor(MEI)
    stopApi = await startFakeApi({
      '/auth/sign-up': (request) => {
        received.push(request)
        return { status: 201, body: { token, user: {} } }
      },
    })
    openFromMenu('Sign Up')
    fillIn('Create Account', {
      ...LOGIN,
      'First Name': '美玲',
      'Last Name': 'Tan',
      'Phone Number': '+65 0000 0000',
    })
    clickIn(findWindow('Create Account'), 'Sign Up')

    await screen.findByRole('link', { name: '美玲' })
    expect(received).toEqual([
      {
        method: 'POST',
        body: {
          email: 'mei@example.com',
          password: 'made-up password',
          firstName: '美玲',
          lastName: 'Tan',
          phoneNumber: '+65 0000 0000',
        },
      },
    ])
    expect(localStorage.getItem('token')).toBe(token)
    expect(findWindow('Create Account')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Sign Up' })).toBeNull()
  })

  test('an email already in use shows the API’s message and lets the visitor try again', async () => {
    stopApi = await startFakeApi({
      '/auth/sign-up': { status: 409, body: { error: 'Email already registered' } },
    })
    openFromMenu('Sign Up')
    fillIn('Create Account', LOGIN)
    clickIn(findWindow('Create Account'), 'Sign Up')
    // While it waits for the answer, the button is off, so nothing is sent twice.
    expect(screen.getByRole('button', { name: 'Creating Account...' }).disabled).toBe(true)

    expect((await screen.findByRole('alert')).textContent).toBe('Email already registered')
    const form = within(findWindow('Create Account'))
    expect(form.getByRole('button', { name: 'Sign Up' }).disabled).toBe(false)
    expect(form.getByLabelText('Email').value).toBe('mei@example.com')
    expect(localStorage.getItem('token')).toBeNull()
  })

  test('only the email and password are required, and the password is hidden', () => {
    openFromMenu('Sign Up')
    const boxes = [...findWindow('Create Account').querySelectorAll('input')]
    expect(boxes.filter((box) => box.required).map((box) => box.name)).toEqual([
      'email',
      'password',
    ])
    expect(boxes.find((box) => box.name === 'password').type).toBe('password')
  })
})

describe('ways to the sign-up window', () => {
  test('the links below the forms swap one window for the other', () => {
    openFromMenu('Sign In')
    clickIn(findWindow('Sign In'), 'Sign Up')
    expect(findWindow('Sign In')).toBeNull()
    clickIn(findWindow('Create Account'), 'Sign In')
    expect(findWindow('Create Account')).toBeNull()
    expect(findWindow('Sign In')).not.toBeNull()
  })

  test('the phone menu has Sign Up too, and closes when it is tapped', () => {
    openFromMenu('Toggle menu')
    clickIn(screen.getByTestId('phone-menu'), 'Sign Up')
    expect(findWindow('Create Account')).not.toBeNull()
    expect(screen.queryByTestId('phone-menu')).toBeNull()
  })

  test('the home page’s button opens it', () => {
    render(<SignUpButton />, { wrapper: WindowProvider })
    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }))
    expect(findWindow('Create Account')).not.toBeNull()
  })
})

// Each form with each rare case where the API says yes but nobody ends up signed in.
describe.each([
  ['Sign In', 'Sign In', '/auth/sign-in', 'Failed to sign in. Please try again.'],
  ['Create Account', 'Sign Up', '/auth/sign-up', 'Failed to create account. Please try again.'],
])('the %s window shows its plain failure message', (title, button, path, message) => {
  test.each([
    ['the API answers with an empty “null”', null, false],
    ['the API answers without a token', { user: {} }, false],
    ['the browser refuses to save the login', { token: tokenFor(MEI) }, true],
  ])('when %s', async (_, body, storageBlocked) => {
    stopApi = await startFakeApi({ [path]: { status: 200, body } })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    if (storageBlocked) {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('technical browser message')
      })
    }
    openFromMenu(button)
    fillIn(title, LOGIN)
    clickIn(findWindow(title), button)
    expect((await screen.findByRole('alert')).textContent).toBe(message)
    expect(findWindow(title)).not.toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
  })
})
