import Link from 'next/link'
import { getOneFromApi } from '../../../lib/api'
import { dateInSingapore } from '../../../lib/date'

// Build this page afresh for every visit, so a change in the database shows at once.
export const dynamic = 'force-dynamic'

const PAGE_STYLE = 'max-w-screen-xl mx-auto px-6 pt-24 pb-16'

// An editorial that does not exist shows "Page Not Found".
const getEditorial = (id) => getOneFromApi('/editorials', id)

// Breaks a long text into short paragraphs, as the current site does: 2 sentences,
// then 3, then 2, and so on. A sentence ends at a ".", "!" or "?" with a space (or
// new line) after it.
function paragraphsOf(content) {
  const sentences = (content ?? '').trim().split(/(?<=[.!?])\s+/).filter(Boolean)
  const paragraphs = []
  while (sentences.length > 0) {
    const howMany = paragraphs.length % 2 === 0 ? 2 : 3
    // splice() takes that many sentences off the front of the list.
    paragraphs.push(sentences.splice(0, howMany).join(' '))
  }
  return paragraphs
}

// Next.js calls this to fill in the browser tab's title and the link preview:
// the title, words and picture shown when someone shares the page's address.
export async function generateMetadata({ params }) {
  const { id } = await params
  const editorial = await getEditorial(id)
  if (!editorial) return { title: 'Editorials | Duo', description: null }

  const title = `${editorial.title} | Duo`
  const description = paragraphsOf(editorial.content)[0] ?? null
  const images = editorial.imageUrl
    ? [{ url: editorial.imageUrl, alt: editorial.title }]
    : []
  return { title, description, openGraph: { title, description, images } }
}

// One editorial's page, with the current site's words and look.
export default async function EditorialPage({ params }) {
  const { id } = await params
  const editorial = await getEditorial(id)

  if (!editorial) {
    return (
      <div className={PAGE_STYLE}>
        <div className="p-4 bg-red-50 text-red-700">
          Failed to load editorial. Please try again later.
        </div>
      </div>
    )
  }

  return (
    <div className={PAGE_STYLE}>
      <div className="max-w-3xl mx-auto">
        {/* On wide screens the title is on the left and the picture on the right */}
        <div className="flex flex-col md:flex-row gap-8 mb-8">
          <div className="md:w-1/2 flex flex-col justify-center">
            <h1 className="text-3xl font-bold mb-4">{editorial.title}</h1>
            <div className="flex items-center text-sm text-gray-600 mb-4">
              <span>By {editorial.author}</span>
              <span className="mx-2">•</span>
              <span>{dateInSingapore(editorial.publishedAt)}</span>
            </div>
            <Tags tags={editorial.tags ?? []} />
          </div>

          {editorial.imageUrl && (
            <div className="md:w-1/2">
              <div className="bg-white p-2">
                <img
                  src={editorial.imageUrl}
                  alt={editorial.title}
                  className="w-full h-auto object-contain max-h-[300px] mx-auto"
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 text-gray-800 leading-relaxed space-y-6">
          {paragraphsOf(editorial.content).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-gray-200">
          <Link
            href="/editorials"
            className="inline-block text-black hover:text-[var(--color-gold)] transition-colors"
          >
            ← Back to Editorials
          </Link>
        </div>
      </div>
    </div>
  )
}

function Tags({ tags }) {
  if (tags.length === 0) return null
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {tags.map((tag, index) => (
        <span key={index} className="px-2 py-1 text-xs bg-gray-100 text-gray-600">
          {tag}
        </span>
      ))}
    </div>
  )
}
