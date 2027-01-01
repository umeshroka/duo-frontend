import './globals.css'
import '@duo/ui/tokens.css'
import { googleFontsHref } from '@duo/ui'
import NavBar from '../components/NavBar'
import Footer from '../components/Footer'
import WindowProvider from '../components/WindowProvider'

export const metadata = {
  title: 'Duo',
  description: 'Duo marketplace (new version in progress)',
}

// The frame around every page: menu bar on top, the page itself, then the footer.
// The menu bar floats over the page, so each page starts with "pt-24" (space on
// top) to stay clear of it, as on the current site. WindowProvider lets any part
// open a window, such as Sign In, over the page.
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={googleFontsHref} />
      </head>
      <body>
        <WindowProvider>
          <NavBar />
          <main>{children}</main>
          <Footer />
        </WindowProvider>
      </body>
    </html>
  )
}
