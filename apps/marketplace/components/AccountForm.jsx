'use client'

import { useState } from 'react'
import { sendToApi } from '../lib/browserApi'
import { saveToken } from '../lib/login'

// What the sign-in and sign-up forms share: send the boxes to the API, keep the login
// token it answers with, and show a message when that fails.
//   path       where to send the form, such as '/auth/sign-in'
//   failure    the plain message for when something goes wrong
//   button, sendingButton   the button's words, before and while sending
//   question, otherForm     the line below, such as "Don't have an account?" "Sign Up"
//   onSwitch   called when the visitor asks for the other form
//   onDone     called once the visitor is signed in
//   children   the form's boxes
export default function AccountForm({
  path,
  failure,
  button,
  sendingButton,
  question,
  otherForm,
  onSwitch,
  onDone,
  children,
}) {
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault() // stop the browser's own way of sending a form
    // Every box in the form, by name: { email: '...', password: '...' }
    const details = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setSending(true)
    try {
      const answer = await sendToApi(path, details, failure)
      // Without a saved token nobody is signed in, so that is a failure too.
      if (!answer?.token || !saveToken(answer.token)) throw new Error(failure)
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
        {children}
        <button
          type="submit"
          disabled={sending}
          className="w-full p-2 bg-black text-white hover:bg-[var(--color-green)] transition-colors"
        >
          {sending ? sendingButton : button}
        </button>
      </form>
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          {question}{' '}
          <button
            type="button"
            onClick={onSwitch}
            className="text-black hover:text-[var(--color-green)] transition-colors focus:outline-none"
          >
            {otherForm}
          </button>
        </p>
      </div>
    </>
  )
}
