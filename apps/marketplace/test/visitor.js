// A made-up visitor and login token, for the tests about signing in and up.

export const MEI = {
  userId: 'u1',
  email: 'mei@example.com',
  firstName: '美玲',
  lastName: 'Tan',
}

const HOUR = 3600
export const inSeconds = (seconds) => Math.floor(Date.now() / 1000) + seconds

// A login token in the API's shape. The signature is made up: only the API checks it.
export const tokenFor = (payload, exp = inSeconds(HOUR)) =>
  ['x', Buffer.from(JSON.stringify({ payload, exp })).toString('base64url'), 'x'].join('.')
