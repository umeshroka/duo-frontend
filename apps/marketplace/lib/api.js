// Reads data from the Python API (services/api in duo-backend). Every page that
// shows data goes through here. It runs on the server, never in the visitor's
// browser, so the page is already filled in when it reaches the visitor.

import { cache } from 'react'
import { notFound } from 'next/navigation'

// Give up after this long, so a stuck API cannot keep a visitor waiting for ever.
const TIMEOUT_MS = 10_000

// getFromApi('/artworks') returns the API's answer, or throws an error saying
// what went wrong. When the API itself answered with an error, error.status holds
// its number, such as 404 for "no such thing". The API's address comes from the
// API_URL setting (see README).
export async function getFromApi(path) {
  const address = process.env.API_URL
  if (!address) {
    throw new Error('API_URL is not set: it must hold the address of the Python API')
  }

  const response = await fetch(`${address.replace(/\/+$/, '')}${path}`, {
    cache: 'no-store', // always ask the API, so a change shows at once
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) {
    const error = new Error(`The API answered ${response.status} for ${path}`)
    error.status = response.status
    throw error
  }
  return response.json()
}

// getOneFromApi('/artworks', 'CC09') returns one thing by its id, for a page about
// just that thing. If the API has no such thing, the visitor sees "Page Not
// Found". Any other failure is logged and gives null.
// cache() remembers the answer during one visit: the link preview and the page
// both need it, but the API is asked only once.
export const getOneFromApi = cache(async (list, id) => {
  const safeId = idForAddress(id)
  if (!safeId) notFound()
  try {
    return await getFromApi(`${list}/${safeId}`)
  } catch (error) {
    if (error.status === 404) notFound()
    console.error(`Error fetching ${list}/${safeId}:`, error)
    return null
  }
})

// The id comes from the web address, so a visitor can type anything there. This
// makes it safe to put in the API's address: "../health" becomes "..%2Fhealth",
// which can only ever be read as an id. Gives null for what cannot be an id.
function idForAddress(id) {
  let plain = id
  try {
    // Next.js gives the id to pages still encoded, but to link previews decoded.
    plain = decodeURIComponent(id)
  } catch {
    // A stray "%" that is not a code: use the id as it is.
  }
  // "." and ".." mean "this folder" and "the folder above" in an address.
  return ['', '.', '..'].includes(plain) ? null : encodeURIComponent(plain)
}
