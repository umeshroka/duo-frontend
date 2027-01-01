// A pretend Python API for the tests: a tiny web server on this computer that
// gives the answers a test chooses, so no real API or database is needed.
import { createServer } from 'node:http'

// answers: { '/artworks': { status: 200, body: [...] } }. Other addresses get 404.
// An answer can also be a function: it is given what was sent, and returns the
// status and body. Points both API settings at itself, and returns a function that
// stops it again.
export async function startFakeApi(answers) {
  const server = createServer(async (request, response) => {
    let sent = ''
    for await (const piece of request) sent += piece
    let answer = answers[request.url] ?? { status: 404, body: { error: 'Not found' } }
    if (typeof answer === 'function') {
      answer = answer({
        method: request.method,
        authorization: request.headers.authorization,
        body: sent ? JSON.parse(sent) : undefined,
      })
    }
    const { status, body } = answer
    response.writeHead(status, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify(body))
  })
  // Port 0 means "any free port".
  await new Promise((ready) => server.listen(0, '127.0.0.1', ready))
  const address = `http://127.0.0.1:${server.address().port}`
  const settings = ['API_URL', 'NEXT_PUBLIC_API_URL']
  const before = settings.map((name) => process.env[name])
  for (const name of settings) process.env[name] = address

  return async () => {
    settings.forEach((name, index) => {
      if (before[index] === undefined) delete process.env[name]
      else process.env[name] = before[index]
    })
    server.closeAllConnections()
    await new Promise((done) => server.close(done))
  }
}
