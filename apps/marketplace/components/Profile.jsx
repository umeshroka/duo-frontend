// "use client": only the visitor's browser knows who is signed in.
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { sendToApi } from '../lib/browserApi'
import { getToken, showNewDetails, signOut, useUser } from '../lib/login'
import DeleteAccount from './DeleteAccount'
import Field from './Field'

const PATH = '/users/profile'

// The signed-in visitor's details. Anyone else is sent to the home page, and so is
// a visitor who signs out, or deletes their account, while on this page.
export default function Profile() {
  const user = useUser()
  const router = useRouter()

  useEffect(() => {
    // Ask getToken() too: for a moment while the page starts up, "user" is still
    // empty for everyone, as it was on the server.
    if (!user && !getToken()) router.replace('/')
  }, [user, router])

  // key: if another account signs in (in another tab), start again with its details.
  return user && <Details key={user.userId} />
}

function Details() {
  const [details, setDetails] = useState(null) // null = not here yet
  const [message, setMessage] = useState(null) // { error: '...' } or { success: '...' }
  const [busy, setBusy] = useState(null) // 'saving', 'deleting' or null

  // Ask the API once, when the page opens. The login token also holds these details,
  // but as they were when the visitor signed in, not as they were last saved.
  useEffect(() => {
    sendToApi(PATH, null, 'Failed to load your profile. Please try again.', {
      method: 'GET',
      signedIn: true,
    }).then(setDetails, (problem) => setMessage({ error: problem.message }))
  }, [])

  async function save(event) {
    event.preventDefault() // stop the browser's own way of sending a form
    const changes = Object.fromEntries(new FormData(event.currentTarget))
    setMessage(null)
    setBusy('saving')
    try {
      const saved = await sendToApi(
        PATH,
        changes,
        'Failed to update profile. Please try again.',
        { method: 'PUT', signedIn: true },
      )
      showNewDetails(saved) // so the menu shows the new name straight away
      setMessage({ success: 'Profile updated successfully' })
    } catch (problem) {
      setMessage({ error: problem.message })
    }
    setBusy(null)
  }

  async function deleteAccount() {
    setMessage(null)
    setBusy('deleting')
    try {
      await sendToApi(PATH, null, 'Failed to delete account. Please try again.', {
        method: 'DELETE',
        signedIn: true,
      })
      signOut() // Profile, above, then sends the visitor to the home page
    } catch (problem) {
      setMessage({ error: problem.message })
      setBusy(null)
    }
  }

  return (
    <>
      {message?.error && (
        <div role="alert" className="mb-6 p-4 bg-red-50 text-red-700">
          {message.error}
        </div>
      )}
      {message?.success && (
        <div role="status" className="mb-6 p-4 bg-green-50 text-green-700">
          {message.success}
        </div>
      )}
      {!details && !message && <p className="text-gray-600">Loading...</p>}
      {details && (
        <>
          <DetailsForm details={details} busy={busy} onSubmit={save} />
          <DeleteAccount busy={busy} onDelete={deleteAccount} />
        </>
      )}
    </>
  )
}

function DetailsForm({ details, busy, onSubmit }) {
  // The API gives null for what was never filled in; a box needs '' instead.
  const box = (name) => ({ name, defaultValue: details[name] ?? '' })
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Field label="First Name" type="text" autoComplete="given-name" {...box('firstName')} />
        </div>
        <div>
          <Field label="Last Name" type="text" autoComplete="family-name" {...box('lastName')} />
        </div>
      </div>
      <div>
        {/* A box that is switched off is not sent with the form. */}
        <Field label="Email" type="email" disabled {...box('email')} />
        <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
      </div>
      <div>
        <Field label="Phone Number" type="tel" autoComplete="tel" {...box('phoneNumber')} />
      </div>
      <div>
        <button
          type="submit"
          disabled={busy !== null}
          className="w-full p-3 bg-black text-white hover:bg-[var(--color-green)] transition-colors"
        >
          {busy === 'saving' ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}
