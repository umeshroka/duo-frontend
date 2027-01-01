// The windows that open on top of a page. Any part of the site can open one:
//   const { openSignIn, openSignUp } = useWindows()
// "use client": this runs in the visitor's browser, because windows open on a click.
'use client'

import { createContext, useContext, useState } from 'react'
import SignInForm from './SignInForm'
import SignUpForm from './SignUpForm'

const WindowContext = createContext(null)
export const useWindows = () => useContext(WindowContext)

// Goes around the whole site (see app/layout.jsx). children = the site itself.
export default function WindowProvider({ children }) {
  const [openWindow, setOpenWindow] = useState(null) // null = no window is open
  const close = () => setOpenWindow(null)
  const openSignIn = () => setOpenWindow('sign-in')
  const openSignUp = () => setOpenWindow('sign-up')

  return (
    <WindowContext.Provider value={{ openSignIn, openSignUp }}>
      {children}
      {openWindow === 'sign-in' && (
        <Window title="Sign In" onClose={close}>
          <SignInForm onDone={close} onSwitch={openSignUp} />
        </Window>
      )}
      {openWindow === 'sign-up' && (
        <Window title="Create Account" onClose={close}>
          <SignUpForm onDone={close} onSwitch={openSignIn} />
        </Window>
      )}
    </WindowContext.Provider>
  )
}

// A white box in the middle of a darkened page, with a title and a × to close it.
function Window({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-[90%] max-w-[500px] max-h-[90vh] overflow-y-auto bg-white p-5"
      >
        <div className="p-6 max-w-md w-full bg-white">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-black">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="text-black hover:text-[var(--color-green)] transition-colors"
              aria-label="Close"
            >
              ×
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
