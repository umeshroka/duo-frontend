// "use client": this part also runs in the visitor's browser, because the phone
// menu opens and closes on a tap. Its links are still in the HTML the server sends.
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FaBars, FaTimes } from 'react-icons/fa'
import Logo from './Logo'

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

          {/* Desktop links. The Sign In and Sign Up buttons join them in P1-3. */}
          <div className="hidden lg:flex items-center space-x-8">
            {LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className={LINK_STYLE}>
                {label}
              </Link>
            ))}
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
          </div>
        </div>
      )}
    </div>
  )
}
