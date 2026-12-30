import Link from 'next/link'
import { getFromApi } from '../../lib/api'

const INTRO = 'Explore our collection of traditional Chinese calligraphy and paintings.'

export const metadata = { title: 'Artworks | Duo', description: INTRO }

// Build this page afresh for every visit. Otherwise Next.js would fill it in
// once, when the site is built, and new artworks would not appear.
export const dynamic = 'force-dynamic'

const PAGE_STYLE = 'max-w-screen-xl mx-auto px-6 pt-24 pb-16'

// The artworks list, with the current site's words and look.
export default async function ArtworksPage() {
  let artworks
  try {
    artworks = await getFromApi('/artworks')
  } catch (error) {
    // The real reason goes to the server's log; visitors see a plain message.
    console.error('Error fetching artworks:', error)
    return (
      <div className={PAGE_STYLE}>
        <div className="p-4 bg-red-50 text-red-700">
          Failed to load artworks. Please try again later.
        </div>
      </div>
    )
  }

  if (artworks.length === 0) {
    return (
      <div className={`${PAGE_STYLE} text-center`}>
        <p className="text-gray-600">No artworks found.</p>
      </div>
    )
  }

  return (
    <div className={PAGE_STYLE}>
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 text-center">Artworks</h1>
        <p className="text-gray-600 mb-12 text-center max-w-2xl mx-auto">{INTRO}</p>

        {/* One, two or three columns, depending on the screen's width */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-12 space-y-12">
          {artworks.map((artwork) => (
            <ArtworkCard key={artwork.id} artwork={artwork} />
          ))}
        </div>
      </div>
    </div>
  )
}

// One work in the list: picture, title, artist and year, all linking to its page.
function ArtworkCard({ artwork }) {
  return (
    <div className="break-inside-avoid mb-12 pb-8 border-b border-gray-200">
      <Link href={`/artworks/${artwork.id}`} className="block group">
        <div className="mb-4 overflow-hidden bg-gray-50 p-2">
          {artwork.imageUrl && (
            <img
              src={artwork.imageUrl}
              alt={artwork.title}
              className="w-full h-auto object-contain transition-all duration-500 group-hover:scale-105"
            />
          )}
        </div>
        <h2 className="text-lg font-medium group-hover:text-[var(--color-gold)] transition-colors mb-1">
          {artwork.title}
        </h2>
        <p className="text-sm text-gray-600 italic mb-1">{artwork.artist?.name}</p>
        <p className="text-sm text-gray-500">{artwork.year || 'n.d.'}</p>
      </Link>
    </div>
  )
}
