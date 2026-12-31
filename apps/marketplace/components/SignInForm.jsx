'use client'

import { useState } from 'react'
import { sendToApi } from '../lib/browserApi'
import { saveToken } from '../lib/login'

const FAILURE = 'Failed to sign in. Please try again.'

// The sign-in form. onDone is called once the visitor is signed in.
export default function SignInForm({ onDone }) {
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault() // stop the browser's own way of sending a form
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setSending(true)
    try {
      const { token } = await sendToApi('/auth/sign-in', { email, password }, FAILURE)
      saveToken(token)
      onDone()
    } catch (problem) {
      setError(problem.message)
      setSending(false)
    }
  }

  return (
    <>
      {error && (
        <div role="alert" className="mb-4 p-3 bg-red-50 text-red-700 text-sm">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <Field label="Email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="mb-6">
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="w-full p-2 bg-black text-white hover:bg-[var(--color-green)] transition-colors"
        >
          {sending ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
    </>
  )
}

// A label with its box. Everything but the label goes straight to the <input>.
function Field({ label, ...input }) {
  return (
    <>
      <label htmlFor={input.name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        id={input.name}
        className="w-full p-2 border border-gray-300 focus:border-black focus:outline-none"
        {...input}
      />
    </>
  )
}
