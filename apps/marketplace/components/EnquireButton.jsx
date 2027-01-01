// "use client": a click must be handled in the visitor's browser. This small part is
// on its own so that the page around it can still be made on the server.
'use client'

import { useWindows } from './WindowProvider'

// A button that opens the enquiry form. children = its words.
//   about   what the visitor asks about: { kind, id, title, line, imageUrl }.
//           kind is a name from KINDS in EnquiryWindow.jsx; line is the small text
//           under the title, such as the artist's name. line and imageUrl may be empty.
export default function EnquireButton({ about, className, children }) {
  const { openEnquiry } = useWindows()
  return (
    <button
      type="button"
      onClick={() => openEnquiry(about)}
      className={`${className} text-white hover:bg-[var(--color-green)] transition-colors`}
    >
      {children}
    </button>
  )
}
