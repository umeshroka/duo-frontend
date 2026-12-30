// The pages are written on the server, which does not know the visitor's country,
// so every date is written the Singapore way: 31/12/2026.
export const dateInSingapore = (date) =>
  new Date(date).toLocaleDateString('en-SG', { timeZone: 'Asia/Singapore' })
