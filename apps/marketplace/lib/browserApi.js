// Sends things to the Python API from the visitor's browser, such as the sign-in
// form. (Pages that only show data use lib/api.js, which runs on the server.)

// Give up after this long, so a stuck API cannot keep a visitor waiting for ever.
const TIMEOUT_MS = 10_000

// sendToApi('/auth/sign-in', { email, password }) returns the API's answer. When
// the API refuses, it throws an error whose message is safe to show to the visitor:
// the API's own words, or else the plain message given as "failure".
export async function sendToApi(path, details, failure) {
  let response, answer
  try {
    // Next.js copies this setting into the page when the site is built, so its
    // whole name must be written out here.
    const address = process.env.NEXT_PUBLIC_API_URL
    if (!address) throw new Error('NEXT_PUBLIC_API_URL is not set (see README)')

    response = await fetch(`${address.replace(/\/+$/, '')}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    answer = await response.json()
  } catch (error) {
    // No answer, or not a readable one: the real reason goes to the browser's log.
    console.error(`Error sending to ${path}:`, error)
    throw new Error(failure)
  }
  if (!response.ok) throw new Error(answer?.error || failure)
  return answer
}
