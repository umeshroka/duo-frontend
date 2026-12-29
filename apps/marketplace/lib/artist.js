// How facts about an artist are written, shared by the artists list and each
// artist's own page.

const BIO_LENGTH = 150 // letters of the bio shown before it is cut off with "..."

// "Singaporean, 1911 - 1999", leaving out whatever is not known. As on the
// current site, an artist with no year of death is shown as "1950 - Present".
export function originAndYears({ nationality, birthYear, deathYear }) {
  const years = birthYear && `${birthYear} - ${deathYear || 'Present'}`
  return [nationality, years].filter(Boolean).join(', ')
}

// The start of a long bio, or the whole of a short one.
export function shortBio(bio) {
  return bio.length > BIO_LENGTH ? `${bio.substring(0, BIO_LENGTH)}...` : bio
}
