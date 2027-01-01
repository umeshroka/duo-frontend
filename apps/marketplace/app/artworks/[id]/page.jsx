import Link from 'next/link'
import EnquireButton from '../../../components/EnquireButton'
import { getOneFromApi } from '../../../lib/api'

// Build this page afresh for every visit, so a change in the database shows at once.
export const dynamic = 'force-dynamic'

const PAGE_STYLE = 'max-w-screen-xl mx-auto px-6 pt-24 pb-16'

// A work that does not exist, or is not for display, shows "Page Not Found".
const getArtwork = (id) => getOneFromApi('/artworks', id)

// Next.js calls this to fill in the browser tab's title and the link preview:
// the title, words and picture shown when someone shares the page's address.
export async function generateMetadata({ params }) {
  const { id } = await params
  const artwork = await getArtwork(id)
  if (!artwork) return { title: 'Artworks | Duo', description: null }

  const title = `${artwork.title} | Duo`
  const description = artwork.description || artwork.artist?.name || null
  const images = artwork.imageUrl ? [{ url: artwork.imageUrl, alt: artwork.title }] : []
  return { title, description, openGraph: { title, description, images } }
}

// One artwork's page, with the current site's words and look.
export default async function ArtworkPage({ params }) {
  const { id } = await params
  const artwork = await getArtwork(id)

  if (!artwork) {
    return (
      <div className={PAGE_STYLE}>
        <div className="p-4 bg-red-50 text-[var(--color-red)]">
          Failed to load artwork details. Please try again later.
        </div>
      </div>
    )
  }

  const size =
    artwork.heightCm && artwork.widthCm && `${artwork.heightCm} × ${artwork.widthCm} cm`

  return (
    <div className={PAGE_STYLE}>
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16">
          <div className="bg-gray-50 p-4 flex justify-center">
            {artwork.imageUrl && (
              <img
                src={artwork.imageUrl}
                alt={artwork.title}
                className="max-w-full max-h-[80vh] object-contain"
              />
            )}
          </div>

          <div>
            <h1 className="text-3xl font-bold mb-3">{artwork.title}</h1>
            {artwork.artist && (
              <Link
                href={`/artists/${artwork.artist.id}`}
                className="text-lg block mb-4 hover:text-[var(--color-gold)] transition-colors"
              >
                {artwork.artist.name}
              </Link>
            )}

            <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-8">
              <Fact label="Year" value={artwork.year || 'n.d.'} />
              <Fact label="Medium" value={artwork.medium} />
              <Fact label="Category" value={artwork.category} />
              <Fact label="Mounting" value={artwork.mounting} />
              <Fact label="Dimensions" value={size} />
            </div>

            <div className="mb-8 border-t border-b border-gray-200 py-6">
              <EnquireButton
                about={{
                  kind: 'artwork',
                  id: artwork.id,
                  title: artwork.title,
                  line: artwork.artist?.name,
                  imageUrl: artwork.imageUrl,
                }}
                className="px-8 py-3 bg-[var(--color-black)]"
              >
                Enquire
              </EnquireButton>
            </div>

            <About artwork={artwork} />
            <Tags tags={artwork.additionalTags} />
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-gray-200">
          <Link
            href="/artworks"
            className="inline-flex items-center text-[var(--color-gold)] hover:underline transition-colors"
          >
            ← Back to Artworks
          </Link>
        </div>
      </div>
    </div>
  )
}

// One labelled fact, such as "Year" above "1990". Left out when it is unknown.
function Fact({ label, value }) {
  if (!value) return null
  return (
    <div>
      <p className="text-sm text-gray-500 uppercase tracking-wider">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  )
}

function About({ artwork }) {
  if (!artwork.description && !artwork.longDescription) return null
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">About this Artwork</h2>
      {artwork.description && (
        <p className="mb-4 text-gray-700 leading-relaxed">{artwork.description}</p>
      )}
      {artwork.longDescription && (
        <p className="text-gray-700 leading-relaxed">{artwork.longDescription}</p>
      )}
    </div>
  )
}

function Tags({ tags }) {
  if (!tags?.length) return null
  return (
    <div className="mt-8 flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className="px-3 py-1 bg-gray-100 text-gray-600 text-sm hover:bg-[var(--color-gold)] hover:text-white transition-colors cursor-pointer"
        >
          {tag}
        </span>
      ))}
    </div>
  )
}
