import { useState } from 'react'
import { HiCheck } from 'react-icons/hi'
import { sendToApi } from '../lib/browserApi'
import { getToken } from '../lib/login'
import Field from './Field'
import Window from './Window'

// What differs between the kinds of enquiry. Words are the current site's.
//   path, idName   where the API takes the enquiry, and its name for the thing's id
//   subject        the subject filled in to start with
//   thanks         the last line once it is sent
//   types          the choices in the "Masterclass Type" box; only masterclasses have one
const KINDS = {
  artwork: {
    path: '/artwork-enquiries',
    idName: 'artworkId',
    heading: 'Enquire About This Artwork',
    placeholder:
      "Please provide details about your interest in this artwork, any questions you have, or if you'd like to arrange a viewing.",
    subject: (title) => `Enquiry about "${title}"`,
    thanks: (title) => `We'll get back to you shortly regarding "${title}".`,
  },
  masterclass: {
    path: '/masterclass-enquiries',
    idName: 'masterclassId',
    heading: 'Enquire About This Masterclass',
    placeholder:
      'Please provide details about your interest in this masterclass, any questions you have, or specific requirements.',
    subject: (title) => `Enquiry about "${title}" masterclass`,
    thanks: (title) => `We'll get back to you shortly regarding the "${title}" masterclass.`,
    types: ['Individual', 'Group', 'Corporate'], // the only ones the API takes
  },
  service: {
    path: '/service-enquiries',
    idName: 'serviceId',
    heading: 'Enquire About This Service',
    placeholder:
      'Please provide details about your requirements, any questions you have, or specific needs for this service.',
    subject: (title) => `Enquiry about "${title}" service`,
    thanks: (title) => `We'll get back to you shortly regarding the "${title}" service.`,
  },
}

// The enquiry form, and the thank-you message after it is sent.
//   about           what the visitor asks about (see EnquireButton.jsx)
//   words           what they typed before signing in, by box name, if anything:
//                   { subject, message }, and selectedType for a masterclass
//   onNotSignedIn   called with their words when they must sign in before sending
export default function EnquiryWindow({ about, words, onClose, onNotSignedIn }) {
  const kind = KINDS[about.kind]
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault() // stop the browser's own way of sending a form
    // Every box in the form, by name: { subject: '...', message: '...' }
    const typed = Object.fromEntries(new FormData(event.currentTarget))
    // Checked at this moment, because a login can run out while the form is open.
    if (!getToken()) return onNotSignedIn(typed)

    setError('')
    setSending(true)
    try {
      await sendToApi(
        kind.path,
        { ...typed, [kind.idName]: about.id },
        'Failed to submit enquiry. Please try again.',
        { signedIn: true },
      )
      setSent(true)
    } catch (problem) {
      setError(problem.message)
      setSending(false)
    }
  }

  if (sent) {
    return (
      <Window title="Enquiry Sent" onClose={onClose} wide>
        <Thanks lastLine={kind.thanks(about.title)} onClose={onClose} />
      </Window>
    )
  }
  return (
    <Window title={kind.heading} onClose={onClose} wide>
      <About about={about} />
      <form onSubmit={handleSubmit}>
        {error && (
          <div role="alert" className="mb-4 p-3 bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}
        <div className="mb-4">
          <Field
            label="Subject"
            name="subject"
            type="text"
            defaultValue={words?.subject ?? kind.subject(about.title)}
            required
          />
        </div>
        {kind.types && (
          <div className="mb-4">
            <Field
              as="select"
              label="Masterclass Type"
              name="selectedType"
              defaultValue={words?.selectedType ?? kind.types[0]}
              required
            >
              {kind.types.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </Field>
          </div>
        )}
        <div className="mb-6">
          <Field
            as="textarea"
            label="Message"
            name="message"
            rows="5"
            placeholder={kind.placeholder}
            defaultValue={words?.message}
            required
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="w-full p-2 bg-black text-white hover:bg-[var(--color-green)] transition-colors"
        >
          {sending ? 'Sending...' : 'Send Enquiry'}
        </button>
      </form>
    </Window>
  )
}

// The thing the enquiry is about: its picture, title and one small line.
function About({ about }) {
  return (
    <div className="flex mb-6 border-b pb-6">
      {about.imageUrl && (
        <div className="w-24 h-24 flex-shrink-0 mr-4">
          <img src={about.imageUrl} alt={about.title} className="w-full h-full object-cover" />
        </div>
      )}
      <div>
        <h3 className="font-bold">{about.title}</h3>
        {about.line && <p className="text-sm text-gray-600">{about.line}</p>}
      </div>
    </div>
  )
}

function Thanks({ lastLine, onClose }) {
  return (
    <div role="status" className="text-center py-6">
      <div className="w-16 h-16 bg-[var(--color-green)] rounded-full flex items-center justify-center mx-auto mb-4">
        <HiCheck className="h-8 w-8 text-white" aria-hidden="true" />
      </div>
      <p className="mb-4">
        Thank you for your interest! Your enquiry has been sent successfully.
      </p>
      <p className="mb-8">{lastLine}</p>
      <button
        type="button"
        onClick={onClose}
        className="px-6 py-2 bg-black text-white hover:bg-[var(--color-green)] transition-colors"
      >
        Close
      </button>
    </div>
  )
}
