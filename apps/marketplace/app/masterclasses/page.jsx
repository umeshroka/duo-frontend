import EnquireButton from '../../components/EnquireButton'
import { getFromApi } from '../../lib/api'

const INTRO =
  'Learn from experts through our specialized masterclasses in traditional Chinese calligraphy and painting.'

export const metadata = { title: 'Masterclasses | Duo', description: INTRO }

// Build this page afresh for every visit, so a change in the database shows at once.
export const dynamic = 'force-dynamic'

const PAGE_STYLE = 'max-w-screen-xl mx-auto px-6 pt-24 pb-16'

// The masterclasses page, with the current site's words and look. The API sends
// the newest first.
export default async function MasterclassesPage() {
  let masterclasses
  try {
    masterclasses = await getFromApi('/masterclasses')
  } catch (error) {
    // The real reason goes to the server's log; visitors see a plain message.
    console.error('Error fetching masterclasses:', error)
    return (
      <div className={PAGE_STYLE}>
        <div className="p-4 bg-red-50 text-red-700">
          Failed to load masterclasses. Please try again later.
        </div>
      </div>
    )
  }

  if (masterclasses.length === 0) {
    return (
      <div className={`${PAGE_STYLE} text-center`}>
        <p className="text-gray-600">No masterclasses available at the moment.</p>
      </div>
    )
  }

  return (
    <div className={PAGE_STYLE}>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Masterclasses</h1>
        <p className="text-gray-600 mb-12">{INTRO}</p>

        <div className="grid gap-16">
          {masterclasses.map((masterclass) => (
            <MasterclassCard key={masterclass.id} masterclass={masterclass} />
          ))}
        </div>
      </div>
    </div>
  )
}

// One masterclass: on wide screens the picture is on the left, the words on the
// right, with the "Enquire" button at the bottom. Without a picture, a grey box says so.
function MasterclassCard({ masterclass }) {
  return (
    <div className="bg-gray-50 overflow-hidden grid md:grid-cols-2">
      {masterclass.imageUrl ? (
        <img
          src={masterclass.imageUrl}
          alt={masterclass.title}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="bg-gray-100 flex items-center justify-center h-64 md:h-full">
          <span className="text-gray-400">No image available</span>
        </div>
      )}
      <div className="p-8 flex flex-col">
        <h2 className="text-2xl font-bold mb-4">{masterclass.title}</h2>
        <p className="text-gray-800 mb-6 flex-grow">{masterclass.description}</p>
        <div>
          <EnquireButton
            about={{
              kind: 'masterclass',
              id: masterclass.id,
              title: masterclass.title,
              imageUrl: masterclass.imageUrl,
            }}
            className="px-6 py-2 bg-black"
          >
            Enquire About This Masterclass
          </EnquireButton>
        </div>
      </div>
    </div>
  )
}
