import '@duo/ui/tokens.css'
import { googleFontsHref } from '@duo/ui'

export const metadata = {
  title: 'Duo',
  description: 'Duo marketplace (new version in progress)',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={googleFontsHref} />
      </head>
      <body>{children}</body>
    </html>
  )
}
