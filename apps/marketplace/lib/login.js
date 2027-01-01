// Remembers who is signed in. After signing in, the Python API gives the browser a
// login token: a signed text holding the visitor's details, valid for 7 days. It is
// kept in localStorage (the browser's own small store) under the same name as on
// the current site, so people already signed in there stay signed in.

import { useMemo, useSyncExternalStore } from 'react'

const KEY = 'token'

// The parts of the page that want to know when someone signs in or out.
const listeners = new Set()
const tellEveryone = () => listeners.forEach((listener) => listener())

// Returns true once the token is saved, or false when the browser refuses to keep it
// (some do when the visitor blocks site data).
export function saveToken(token) {
  try {
    localStorage.setItem(KEY, token)
  } catch (error) {
    console.error('Error saving the login:', error)
    return false
  }
  tellEveryone()
  return true
}

export function signOut() {
  localStorage.removeItem(KEY)
  tellEveryone()
}

// The token keeps the details from when the visitor signed in. After they change their
// profile, this shows the new ones, such as the name in the menu, until the page is
// loaded again (as on the current site). The token is kept beside them, so they are
// never shown for another login.
let newDetails = null // or { token, details }
export function showNewDetails(details) {
  newDetails = { token: getToken(), details }
  tellEveryone()
}

// The saved token, or null when there is none, it is broken or it has run out.
export function getToken() {
  try {
    const token = localStorage.getItem(KEY)
    return token && read(token).exp * 1000 > Date.now() ? token : null
  } catch {
    return null // a broken token, or a browser that blocks localStorage
  }
}

// const user = useUser() gives the signed-in visitor's details (userId, email,
// firstName, lastName, phoneNumber), or null. The page is redrawn when it changes.
export function useUser() {
  // The last part is the answer on the server, which cannot see the browser's
  // store: there, nobody is signed in.
  const token = useSyncExternalStore(listen, getToken, () => null)
  const newer = useSyncExternalStore(listen, () => newDetails, () => null)
  return useMemo(() => {
    if (!token) return null
    const user = read(token).payload
    return newer?.token === token ? { ...user, ...newer.details } : user
  }, [token, newer])
}

function listen(listener) {
  listeners.add(listener)
  // The browser sends "storage" when another tab of this site signs in or out.
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

// A token is three pieces with dots between; the middle one is the details, packed
// as base64 (plain letters). Going through bytes keeps names like 鄭 readable.
function read(token) {
  const base64 = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
  const bytes = Uint8Array.from(atob(base64), (letter) => letter.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}
