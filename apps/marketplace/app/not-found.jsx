import Link from 'next/link'

// Next.js shows this, inside the usual frame and with status 404, for any
// address that has no page.
export default function NotFound() {
  return (
    <div className="max-w-screen-xl mx-auto px-6 pt-24 pb-16">
      <h1 className="text-3xl mb-4">Page Not Found</h1>
      <Link href="/" className="hover:text-[var(--color-gold)] transition-colors">
        Back to the home page
      </Link>
    </div>
  )
}
