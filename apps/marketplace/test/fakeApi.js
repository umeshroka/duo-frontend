// A pretend Python API for the tests: a tiny web server on this computer that
// gives the answers a test chooses, so no real API or database is needed.
import { createServer } from 'node:http'

// answers: { '/artworks': { status: 200, body: [...] } }. Other addresses get 404.
// Points API_URL at itself, and returns a function that stops it again.
export async function startFakeApi(answers) {
  const server = createServer((request, response) => {
    const { status, body } = answers[request.url] ?? {
      status: 404,
      body: { error: 'Not found' },
    }
    response.writeHead(status, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify(body))
  })
  // Port 0 means "any free port".
  await new Promise((ready) => server.listen(0, '127.0.0.1', ready))
  const before = process.env.API_URL
  process.env.API_URL = `http://127.0.0.1:${server.address().port}`

  return async () => {
    if (before === undefined) delete process.env.API_URL
    else process.env.API_URL = before
    server.closeAllConnections()
    await new Promise((done) => server.close(done))
  }
}
