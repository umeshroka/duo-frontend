// "use client": this part also runs in the visitor's browser, because the phone
// menu opens and closes on a tap, and only the browser knows who is signed in. Its
// links are still in the HTML the server sends.
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FaBars, FaTimes, FaUserCircle } from 'react-icons/fa'
import { signOut, useUser } from '../lib/login'
import Logo from './Logo'
import { useWindows } from './WindowProvider'

// One list for both menus (desktop and phone), so they always match.
const LINKS = [
  { href: '/artists', label: 'Artists' },
  { href: '/artworks', label: 'Artworks' },
  { href: '/masterclasses', label: 'Masterclasses' },
  { href: '/services', label: 'Services' },
  { href: '/editorials', label: 'Editorials' },
]

const LINK_STYLE = 'text-sm hover:text-[var(--color-gold)] transition-colors'

export default function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="fixed w-full z-50">
      <nav className="py-4 px-6 border-b border-gray-200 bg-white">
        <div className="max-w-screen-xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center" onClick={closeMenu}>
            <Logo className="h-10" />
            <span className="text-xl font-bold text-[var(--color-red)] ml-2">DUO</span>
          </Link>

          {/* Phone menu button, hidden on large screens */}
          <button
            className="lg:hidden text-black focus:outline-none"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center space-x-8">
            {LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className={LINK_STYLE}>
                {label}
              </Link>
            ))}
          </div>
          <div className="hidden lg:flex items-center space-x-4">
            <Account />
          </div>
        </div>
      </nav>

      {menuOpen && (
        <div
          data-testid="phone-menu"
          className="lg:hidden bg-white border-b border-gray-200 shadow-lg"
        >
          <div className="flex flex-col py-4 px-6">
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`py-2 ${LINK_STYLE}`}
                onClick={closeMenu}
              >
                {label}
              </Link>
            ))}
            <div className="mt-4 pt-4 border-t border-gray-200 flex flex-col space-y-3">
              <Account inPhoneMenu onChoose={closeMenu} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const BUTTON_STYLE =
  'text-sm px-3 py-2 border border-black rounded hover:text-white transition-colors'
const SIGN_UP_STYLE =
  'text-sm px-3 py-2 bg-black text-white rounded hover:bg-[var(--color-green)] transition-colors'

// The visitor's name and Sign Out, or Sign In and Sign Up when nobody is signed in.
// Used in both menus; onChoose is called on every click, so the phone menu can close
// itself.
function Account({ inPhoneMenu = false, onChoose = () => {} }) {
  const user = useUser()
  const { openSignIn, openSignUp } = useWindows()
  const width = inPhoneMenu ? 'w-32' : ''
  // Runs one thing, then tells the menu that something was chosen.
  const choose = (action) => () => {
    action()
    onChoose()
  }

  if (!user) {
    return (
      <div className={`flex ${inPhoneMenu ? 'flex-col space-y-3' : 'items-center space-x-3'}`}>
        <button
          type="button"
          onClick={choose(openSignIn)}
          className={`${BUTTON_STYLE} ${width} hover:bg-[var(--color-green)] ${
            inPhoneMenu ? '' : 'hover:border-[var(--color-green)]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={choose(openSignUp)}
          className={`${SIGN_UP_STYLE} ${width}`}
        >
          Sign Up
        </button>
      </div>
    )
  }
  return (
    <>
      <Link
        href="/profile"
        onClick={onChoose}
        className={`flex items-center space-x-2 hover:text-[var(--color-gold)] transition-colors ${
          inPhoneMenu ? 'py-2' : ''
        }`}
      >
        <FaUserCircle className="text-[var(--color-gold)] text-xl" />
        <span className="text-sm font-medium">{user.firstName || user.email}</span>
      </Link>
      <button
        type="button"
        onClick={choose(signOut)}
        className={`${BUTTON_STYLE} ${width} ${
          inPhoneMenu
            ? 'hover:bg-[var(--color-green)]'
            : 'hover:bg-[var(--color-black)] hover:border-[var(--color-white)]'
        }`}
      >
        Sign Out
      </button>
    </>
  )
}
