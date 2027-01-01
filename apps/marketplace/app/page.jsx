import Link from 'next/link'
import Carousel from '../components/Carousel'
import SignUpButton from '../components/SignUpButton'
import { getFromApi } from '../lib/api'
import { dateInSingapore } from '../lib/date'

const INTRO = 'Re-discover a lost art: Chinese art and calligraphy'

export const metadata = { title: 'Duo', description: INTRO }

// Build this page afresh for every visit, so a change in the database shows at once.
export const dynamic = 'force-dynamic'

const CARDS_SHOWN = 4 // in each row: artworks, editorials
const CARD_TITLE_STYLE =
  'text-lg group-hover:text-[var(--color-gold)] transition-colors line-clamp-2'
const PICTURE_STYLE =
  'object-contain transition-all duration-500 group-hover:scale-105'

// The home page, with the current site's words and look: two slides (Duo, and the
// featured artist), then a row of featured artworks and a row of the newest
// editorials. A row with nothing in it is left out.
export default async function HomePage() {
  let artist, artworks, editorials
  try {
    // Ask for all three at the same time, and wait until every answer is in.
    ;[artist, artworks, editorials] = await Promise.all([
      getFeaturedArtist(),
      getFromApi('/artworks'),
      getFromApi('/editorials'), // most recently published first
    ])
  } catch (error) {
    // The real reason goes to the server's log; visitors see a plain message.
    console.error('Error fetching home page data:', error)
    return (
      <div className="max-w-screen-xl mx-auto px-6 pt-24 pb-16">
        <div className="p-4 bg-red-50 text-red-700">
          Failed to load content. Please try again later.
        </div>
      </div>
    )
  }

  const featuredArtworks = artworks.filter((artwork) => artwork.isFeatured)
  const slides = [<IntroSlide key="intro" />]
  if (artist) slides.push(<ArtistSlide key="artist" artist={artist} />)

  return (
    <div className="max-w-screen-xl mx-auto">
      <section className="relative pt-24 md:pt-28 lg:pt-32 pb-16 px-6">
        <Carousel slides={slides} />
      </section>

      {featuredArtworks.length > 0 && (
        <CardRow title="Artworks" href="/artworks">
          {featuredArtworks.slice(0, CARDS_SHOWN).map((artwork) => (
            <ArtworkCard key={artwork.id} artwork={artwork} />
          ))}
        </CardRow>
      )}

      {editorials.length > 0 && (
        <CardRow title="Editorials" href="/editorials">
          {editorials.slice(0, CARDS_SHOWN).map((editorial) => (
            <EditorialCard key={editorial.id} editorial={editorial} />
          ))}
        </CardRow>
      )}
    </div>
  )
}

// The API answers 404 when no artist is marked as featured. That is not a failure:
// the page simply has no artist slide.
async function getFeaturedArtist() {
  try {
    return await getFromApi('/artists/featured')
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}

// Slide 1: Duo, with a "Sign Up" button.
function IntroSlide() {
  return (
    <div className="flex flex-col md:flex-row h-full">
      {/* A plain red block, where a picture could go */}
      <div className="h-48 md:h-full md:w-1/2 flex-shrink-0 bg-[var(--color-red)]" />
      <SlideWords>
        <h1 className="text-[var(--color-red)] text-3xl sm:text-4xl md:text-5xl font-bold mb-3 md:mb-6">
          Duo: Art × Tech
        </h1>
        <p className="text-lg sm:text-xl mb-6 md:mb-8">{INTRO}</p>
        <SignUpButton />
      </SlideWords>
    </div>
  )
}

// Slide 2: the featured artist, with a picture of one of their featured works.
function ArtistSlide({ artist }) {
  const picture = artist.artworks?.[0]?.imageUrl
  return (
    <div className="flex flex-col md:flex-row-reverse h-full">
      <div className="h-48 md:h-full md:w-1/2 flex-shrink-0">
        {picture && (
          <img
            src={picture}
            alt={`Artwork by ${artist.name}`}
            className="w-full h-full object-contain"
          />
        )}
      </div>
      <SlideWords>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 md:mb-3">
          Featured Artist
        </h2>
        <p className="text-xl sm:text-2xl mb-6 md:mb-8 text-[var(--color-gold)]">
          {artist.name}
        </p>
        <Link
          href={`/artists/${artist.id}`}
          className="inline-block px-6 sm:px-8 py-2 sm:py-3 bg-black text-white hover:bg-[var(--color-gold)] transition-colors font-medium"
        >
          View Artist Profile
        </Link>
      </SlideWords>
    </div>
  )
}

// The half of a slide that holds the words, centred.
function SlideWords({ children }) {
  return (
    <div className="flex-grow flex items-center justify-center p-4 md:p-8 bg-white">
      <div className="max-w-xl">{children}</div>
    </div>
  )
}

// A heading with a "View All" link, then up to four cards side by side.
function CardRow({ title, href, children }) {
  return (
    <section className="px-6 pb-16">
      <div className="mb-8 flex justify-between items-center">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link href={href} className="text-[var(--color-gold)] hover:underline">
          View All
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
        {children}
      </div>
    </section>
  )
}

function ArtworkCard({ artwork }) {
  return (
    <Link href={`/artworks/${artwork.id}`} className="block group">
      <div className="aspect-square mb-4 overflow-hidden bg-white p-2">
        {artwork.imageUrl && (
          <img
            src={artwork.imageUrl}
            alt={artwork.title}
            className={`w-full h-full ${PICTURE_STYLE}`}
          />
        )}
      </div>
      <h3 className={`font-medium ${CARD_TITLE_STYLE}`}>{artwork.title}</h3>
      <p className="text-sm text-gray-600 italic line-clamp-1">{artwork.artist?.name}</p>
    </Link>
  )
}

function EditorialCard({ editorial }) {
  return (
    <Link href={`/editorials/${editorial.id}`} className="block group">
      <div className="h-40 sm:h-44 md:h-48 mb-4 overflow-hidden bg-white flex items-center justify-center">
        {editorial.imageUrl && (
          <img
            src={editorial.imageUrl}
            alt={editorial.title}
            className={`max-w-full max-h-full ${PICTURE_STYLE}`}
          />
        )}
      </div>
      <h3 className={`font-bold mb-2 ${CARD_TITLE_STYLE}`}>{editorial.title}</h3>
      <div className="flex items-center text-sm text-gray-600">
        <span>{editorial.author}</span>
        <span className="mx-2">•</span>
        <span>{dateInSingapore(editorial.publishedAt)}</span>
      </div>
    </Link>
  )
}
