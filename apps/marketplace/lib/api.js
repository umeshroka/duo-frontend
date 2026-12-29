// Reads data from the Python API (services/api in duo-backend). Every page that
// shows data goes through here. It runs on the server, never in the visitor's
// browser, so the page is already filled in when it reaches the visitor.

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
