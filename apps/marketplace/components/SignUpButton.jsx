// "use client": a click must be handled in the visitor's browser. This small part is
// on its own so that the home page around it can still be made on the server.
'use client'

import { useWindows } from './WindowProvider'

// The red "Sign Up" button on the home page's first slide.
export default function SignUpButton() {
  const { openSignUp } = useWindows()
  return (
    <button
      type="button"
      onClick={openSignUp}
      className="px-6 sm:px-8 py-2 sm:py-3 bg-[var(--color-red)] text-white hover:bg-[var(--color-green)] transition-colors font-medium"
    >
      Sign Up
    </button>
  )
}
