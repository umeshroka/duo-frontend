import Link from 'next/link'
import { getFromApi } from '../../lib/api'
import { dateInSingapore } from '../../lib/date'

const INTRO =
  'Explore our collection of articles and stories about Chinese art and calligraphy.'

export const metadata = { title: 'Editorials | Duo', description: INTRO }

// Build this page afresh for every visit, so a change in the database shows at once.
export const dynamic = 'force-dynamic'

const PAGE_STYLE = 'max-w-screen-xl mx-auto px-6 pt-24 pb-16'
const TAG_STYLE = 'px-2 py-0.5 text-xs bg-gray-100 text-gray-600'
const TAGS_SHOWN = 3 // the rest are counted, such as "+2"

// The editorials list, with the current site's words and look. The API sends the
// most recently published first.
export default async function EditorialsPage() {
  let editorials
  try {
    editorials = await getFromApi('/editorials')
  } catch (error) {
    // The real reason goes to the server's log; visitors see a plain message.
    console.error('Error fetching editorials:', error)
    return (
      <div className={PAGE_STYLE}>
        <div className="p-4 bg-red-50 text-red-700">
          Failed to load editorials. Please try again later.
        </div>
      </div>
    )
  }

  if (editorials.length === 0) {
    return (
      <div className={`${PAGE_STYLE} text-center`}>
        <p className="text-gray-600">No editorials available at the moment.</p>
      </div>
    )
  }

  return (
    <div className={PAGE_STYLE}>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2 text-center">Editorials</h1>
        <p className="text-gray-600 mb-12 text-center max-w-2xl mx-auto">{INTRO}</p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {editorials.map((editorial) => (
            <EditorialCard key={editorial.id} editorial={editorial} />
          ))}
        </div>
      </div>
    </div>
  )
}

// One editorial in the list: picture, title, author, date and first few tags, all
// linking to its page.
function EditorialCard({ editorial }) {
  return (
    <article className="border border-gray-100 hover:border-gray-300 rounded-lg overflow-hidden transition-all duration-300">
      <Link href={`/editorials/${editorial.id}`} className="group h-full flex flex-col">
        {editorial.imageUrl && (
          <div className="h-48 overflow-hidden bg-gray-50 flex items-center justify-center">
            <img
              src={editorial.imageUrl}
              alt={editorial.title}
              className="max-w-full max-h-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}
        <div className="p-4 flex flex-col flex-grow">
          <h2 className="text-lg font-bold mb-2 group-hover:text-[var(--color-gold)] transition-colors line-clamp-2">
            {editorial.title}
          </h2>
          <div className="flex items-center text-xs text-gray-600 mb-3">
            <span>By {editorial.author}</span>
            <span className="mx-2">•</span>
            <span>{dateInSingapore(editorial.publishedAt)}</span>
          </div>
          <FirstTags tags={editorial.tags ?? []} />
        </div>
      </Link>
    </article>
  )
}

function FirstTags({ tags }) {
  if (tags.length === 0) return null
  return (
    <div className="flex flex-wrap gap-1 mt-auto">
      {tags.slice(0, TAGS_SHOWN).map((tag, index) => (
        <span key={index} className={TAG_STYLE}>
          {tag}
        </span>
      ))}
      {tags.length > TAGS_SHOWN && (
        <span className={TAG_STYLE}>+{tags.length - TAGS_SHOWN}</span>
      )}
    </div>
  )
}
