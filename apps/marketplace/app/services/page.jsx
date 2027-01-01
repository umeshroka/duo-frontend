import EnquireButton from '../../components/EnquireButton'
import { getFromApi } from '../../lib/api'

const INTRO =
  'Explore our range of professional services in Chinese calligraphy and art.'

export const metadata = { title: 'Services | Duo', description: INTRO }

// Build this page afresh for every visit, so a change in the database shows at once.
export const dynamic = 'force-dynamic'

const PAGE_STYLE = 'max-w-screen-xl mx-auto px-6 pt-24 pb-16'

// The services page, with the current site's words and look. The API sends the
// oldest first.
export default async function ServicesPage() {
  let services
  try {
    services = await getFromApi('/services')
  } catch (error) {
    // The real reason goes to the server's log; visitors see a plain message.
    console.error('Error fetching services:', error)
    return (
      <div className={PAGE_STYLE}>
        <div className="p-4 bg-red-50 text-red-700">
          Failed to load services. Please try again later.
        </div>
      </div>
    )
  }

  if (services.length === 0) {
    return (
      <div className={`${PAGE_STYLE} text-center`}>
        <p className="text-gray-600">No services available at the moment.</p>
      </div>
    )
  }

  return (
    <div className={PAGE_STYLE}>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Professional Services</h1>
        <p className="text-gray-600 mb-12">{INTRO}</p>

        <div className="grid gap-16">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </div>
    </div>
  )
}

// One service: on wide screens the picture is on the left, the words on the right, with
// the "Enquire" button at the bottom. Without a picture, the words move to the left half,
// as on the current site.
function ServiceCard({ service }) {
  return (
    <div className="grid md:grid-cols-2 gap-8">
      {service.imageUrl && (
        <img
          src={service.imageUrl}
          alt={service.title}
          className="w-full h-auto object-cover"
        />
      )}
      <div className="flex flex-col">
        <h2 className="text-2xl font-bold mb-2">{service.title}</h2>
        <p className="text-sm text-gray-600 mb-4">Type: {service.type}</p>
        <p className="text-gray-800 mb-6 flex-grow">{service.description}</p>
        <div>
          <EnquireButton
            about={{
              kind: 'service',
              id: service.id,
              title: service.title,
              line: `Service Type: ${service.type}`,
              imageUrl: service.imageUrl,
            }}
            className="px-6 py-2 bg-black"
          >
            Enquire About This Service
          </EnquireButton>
        </div>
      </div>
    </div>
  )
}
