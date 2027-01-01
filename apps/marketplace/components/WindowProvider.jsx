// The windows that open on top of a page. Any part of the site can open one:
//   const { openSignIn, openSignUp, openEnquiry } = useWindows()
// "use client": this runs in the visitor's browser, because windows open on a click.
'use client'

import { createContext, useContext, useState } from 'react'
import EnquiryWindow from './EnquiryWindow'
import SignInForm from './SignInForm'
import SignUpForm from './SignUpForm'
import Window from './Window'

const WindowContext = createContext(null)
export const useWindows = () => useContext(WindowContext)

// Goes around the whole site (see app/layout.jsx). children = the site itself.
export default function WindowProvider({ children }) {
  // null = no window is open. The enquiry window also needs to know what it is
  // about, and the words to start with: { name: 'enquiry', about, words }.
  const [openWindow, setOpenWindow] = useState(null)
  // An enquiry that waits for its visitor to sign in: { about, words }, or null.
  const [waiting, setWaiting] = useState(null)

  const close = () => setOpenWindow(null)
  const openSignIn = () => setOpenWindow({ name: 'sign-in' })
  const openSignUp = () => setOpenWindow({ name: 'sign-up' })

  // about = what the visitor asks about (see EnquireButton.jsx). If an enquiry about
  // the same thing is still waiting, its words come back.
  function openEnquiry(about) {
    const same = waiting?.about.kind === about.kind && waiting.about.id === about.id
    if (same) setWaiting(null)
    setOpenWindow({ name: 'enquiry', about, words: same ? waiting.words : undefined })
  }

  // Someone who is not signed in pressed "Send Enquiry": keep their words and ask them
  // to sign in first.
  function signInToSend(words) {
    setWaiting({ about: openWindow.about, words })
    openSignIn()
  }

  // After signing in or up, a waiting enquiry opens again, ready to send.
  function signedIn() {
    setOpenWindow(waiting && { name: 'enquiry', ...waiting })
    setWaiting(null)
  }

  return (
    <WindowContext.Provider value={{ openSignIn, openSignUp, openEnquiry }}>
      {children}
      {openWindow?.name === 'sign-in' && (
        <Window title="Sign In" onClose={close}>
          <SignInForm onDone={signedIn} onSwitch={openSignUp} />
        </Window>
      )}
      {openWindow?.name === 'sign-up' && (
        <Window title="Create Account" onClose={close}>
          <SignUpForm onDone={signedIn} onSwitch={openSignIn} />
        </Window>
      )}
      {openWindow?.name === 'enquiry' && (
        <EnquiryWindow
          about={openWindow.about}
          words={openWindow.words}
          onClose={close}
          onNotSignedIn={signInToSend}
        />
      )}
    </WindowContext.Provider>
  )
}
