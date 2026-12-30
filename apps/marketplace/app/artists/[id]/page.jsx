import Link from 'next/link'
import Tabs from '../../../components/Tabs'
import { getOneFromApi } from '../../../lib/api'
import { originAndYears, shortBio } from '../../../lib/artist'
import { dateInSingapore } from '../../../lib/date'

// Build this page afresh for every visit, so a change in the database shows at once.
export const dynamic = 'force-dynamic'

const PAGE_STYLE = 'max-w-screen-xl mx-auto px-6 pt-24 pb-16'

// An artist who does not exist shows "Page Not Found". The API sends only the
// artist's works that are for display. /artists/featured is the API's own address
// for the featured artist, and its answer has no press articles; a list the API
// leaves out counts as empty.
async function getArtist(id) {
  const artist = await getOneFromApi('/artists', id)
  if (!artist) return null
  const { artworks, mediaArticles } = artist
  return { ...artist, artworks: artworks ?? [], mediaArticles: mediaArticles ?? [] }
}

// The work pictured on the About tab: the featured one, or else the first, among
// those that have a picture.
function pictureOf({ artworks }) {
  const withPicture = artworks.filter((artwork) => artwork.imageUrl)
  return withPicture.find((artwork) => artwork.isFeatured) ?? withPicture[0]
}

// Next.js calls this to fill in the browser tab's title and the link preview:
// the title, words and picture shown when someone shares the page's address.
export async function generateMetadata({ params }) {
  const { id } = await params
  const artist = await getArtist(id)
  if (!artist) return { title: 'Artists | Duo', description: null }

  const title = `${artist.name} | Duo`
  const description = artist.bio ? shortBio(artist.bio) : null
  const work = pictureOf(artist)
  const images = work ? [{ url: work.imageUrl, alt: `Artwork by ${artist.name}` }] : []
  return { title, description, openGraph: { title, description, images } }
}

// One artist's page, with the current site's words, look and three tabs.
export default async function ArtistPage({ params }) {
  const { id } = await params
  const artist = await getArtist(id)

  if (!artist) {
    return (
      <div className={PAGE_STYLE}>
        <div className="p-4 bg-red-50 text-red-700">
          Failed to load artist details. Please try again later.
        </div>
      </div>
    )
  }

  const { artworks, mediaArticles } = artist
  const facts = originAndYears(artist)

  return (
    <div className={PAGE_STYLE}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{artist.name}</h1>
              {facts && <p className="text-lg text-gray-600">{facts}</p>}
            </div>
            <Link
              href="/artists"
              className="text-[var(--color-gold)] hover:underline mt-4 md:mt-0"
            >
              ← Back to Artists
            </Link>
          </div>
          <hr className="border-gray-200" />
        </div>

        <Tabs
          tabs={[
            { label: 'About', content: <About artist={artist} /> },
            {
              label: 'Artworks',
              count: artworks.length,
              content: <Artworks name={artist.name} artworks={artworks} />,
            },
            {
              label: 'Press & Media',
              count: mediaArticles.length,
              content: <PressAndMedia articles={mediaArticles} />,
            },
          ]}
        />
      </div>
    </div>
  )
}

// The About tab: one picture on the left, the artist's texts on the right.
function About({ artist }) {
  const work = pictureOf(artist)
  return (
    <div className="grid md:grid-cols-2 gap-12">
      <div>
        <div className="bg-gray-50 p-4">
          {work ? (
            <div className="aspect-square flex items-center justify-center">
              <img
                src={work.imageUrl}
                alt={`${work.isFeatured ? 'Featured artwork' : 'Artwork'} by ${artist.name}`}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          ) : (
            <div className="aspect-square flex items-center justify-center bg-gray-200">
              <span className="text-gray-400">No artwork available</span>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-8">
        <Text heading="Biography" text={artist.bio} />
        <Text heading="About the Artist" text={artist.about} />
      </div>
    </div>
  )
}

// A heading with its text, keeping the text's own line breaks. Left out when
// there is no text.
function Text({ heading, text }) {
  if (!text) return null
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">{heading}</h2>
      <p className="whitespace-pre-line text-gray-700">{text}</p>
    </div>
  )
}

// The Artworks tab. loading="lazy": the browser fetches these pictures only once
// the tab is opened and they are about to be seen.
function Artworks({ name, artworks }) {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold mb-6">Artworks by {name}</h2>
      {artworks.length === 0 ? (
        <p className="text-gray-500">No artworks available.</p>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-8 space-y-8">
          {artworks.map((artwork) => (
            <div
              key={artwork.id}
              className="break-inside-avoid mb-8 pb-6 border-b border-gray-200 group"
            >
              <Link href={`/artworks/${artwork.id}`}>
                <div className="mb-4 bg-gray-50 p-2 overflow-hidden">
                  {artwork.imageUrl ? (
                    <img
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      loading="lazy"
                      className="w-full h-auto object-contain transition-all duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-32 flex items-center justify-center bg-gray-200">
                      <span className="text-gray-400">No image</span>
                    </div>
                  )}
                </div>
                <h3 className="text-lg font-medium group-hover:text-[var(--color-gold)] transition-colors">
                  {artwork.title}
                </h3>
                <p className="text-sm text-gray-500">
                  {[artwork.year || 'n.d.', artwork.medium].filter(Boolean).join(', ')}
                </p>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// The Press & Media tab: articles about the artist.
function PressAndMedia({ articles }) {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold mb-6">Press & Media</h2>
      {articles.length > 0 ? (
        <div className="space-y-8">
          {articles.map((article) => (
            <Article key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div>
          <p className="text-gray-500 mb-6">
            No press or media content available for this artist.
          </p>
          <div className="bg-gray-50 p-6 rounded-lg">
            <p className="text-center text-gray-600 italic">
              Media content including press articles, videos, interviews, and exhibitions
              will be displayed here once available.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

// One article: its picture, its title (a link that opens the article in a new
// browser tab, when its address is known), its date and its text.
function Article({ article }) {
  const title = article.title || 'Media article'
  return (
    <div className="border-b border-gray-100 pb-8 last:border-0">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          {article.imageUrl ? (
            <div className="bg-gray-50 p-2">
              <img
                src={article.imageUrl}
                alt={title}
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </div>
          ) : (
            <div className="bg-gray-100 h-40 flex items-center justify-center">
              <span className="text-gray-400">No image available</span>
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          <h3 className="text-xl font-medium mb-2">
            {article.url ? (
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-[var(--color-gold)] transition-colors"
              >
                {title}
              </a>
            ) : (
              title
            )}
          </h3>
          <div className="flex items-center text-sm text-gray-500 mb-3">
            {article.date && <span>{dateInSingapore(article.date)}</span>}
          </div>
          {article.content && <p className="text-gray-700">{article.content}</p>}
        </div>
      </div>
    </div>
  )
}
