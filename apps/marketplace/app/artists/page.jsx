import Link from 'next/link'
import { getFromApi } from '../../lib/api'

const INTRO =
  'Explore our collection of renowned artists in Chinese calligraphy and painting.'

export const metadata = { title: 'Artists | Duo', description: INTRO }

// Build this page afresh for every visit, so a change in the database shows at once.
export const dynamic = 'force-dynamic'

const PAGE_STYLE = 'max-w-screen-xl mx-auto px-6 pt-24 pb-16'
const PICTURE_STYLE = 'w-full h-60 md:h-48 flex items-center justify-center'
const BIO_LENGTH = 150 // letters of the bio shown before it is cut off with "..."

// The artists list, with the current site's words and look. The API decides who
// is on it: only artists with at least one work on display.
export default async function ArtistsPage() {
  let artists
  try {
    artists = await getFromApi('/artists')
  } catch (error) {
    // The real reason goes to the server's log; visitors see a plain message.
    console.error('Error fetching artists:', error)
    return (
      <div className={PAGE_STYLE}>
        <div className="p-4 bg-red-50 text-red-700">
          Failed to load artists. Please try again later.
        </div>
      </div>
    )
  }

  if (artists.length === 0) {
    return (
      <div className={`${PAGE_STYLE} text-center`}>
        <p className="text-gray-600">No artists found.</p>
      </div>
    )
  }

  return (
    <div className={PAGE_STYLE}>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 text-center">Artists</h1>
        <p className="text-gray-600 mb-12 text-center max-w-2xl mx-auto">{INTRO}</p>

        <div className="space-y-8">
          {artists.map((artist) => (
            <ArtistCard key={artist.id} artist={artist} />
          ))}
        </div>
      </div>
    </div>
  )
}

// "Singaporean, 1911 - 1999", leaving out whatever is not known. As on the
// current site, an artist with no year of death is shown as "1950 - Present".
function originAndYears({ nationality, birthYear, deathYear }) {
  const years = birthYear && `${birthYear} - ${deathYear || 'Present'}`
  return [nationality, years].filter(Boolean).join(', ')
}

// One artist in the list: a picture of one of their works on the left (on top on
// phones), and their name, years and short bio beside it, all linking to their page.
function ArtistCard({ artist }) {
  // The API sends at most one work here: the artist's featured one.
  const imageUrl = artist.artworks?.[0]?.imageUrl
  const facts = originAndYears(artist)

  return (
    <div className="border border-gray-100 hover:border-gray-300 rounded-lg overflow-hidden transition-all duration-300">
      <Link href={`/artists/${artist.id}`} className="flex flex-col md:flex-row">
        <div className="md:w-1/3">
          {imageUrl ? (
            <div className={`${PICTURE_STYLE} p-4`}>
              <img
                src={imageUrl}
                alt={`Artwork by ${artist.name}`}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          ) : (
            <div className={`${PICTURE_STYLE} bg-gray-100`}>
              <span className="text-gray-400">No image available</span>
            </div>
          )}
        </div>

        <div className="md:w-2/3 p-6 flex flex-col justify-center">
          <h2 className="text-xl font-medium text-black hover:text-[var(--color-gold)] transition-colors">
            {artist.name}
          </h2>
          {facts && <p className="text-sm text-gray-600 mt-1 mb-3">{facts}</p>}
          {artist.bio && (
            <p className="text-gray-700 line-clamp-2">
              {artist.bio.substring(0, BIO_LENGTH)}
              {artist.bio.length > BIO_LENGTH ? '...' : ''}
            </p>
          )}
        </div>
      </Link>
    </div>
  )
}
