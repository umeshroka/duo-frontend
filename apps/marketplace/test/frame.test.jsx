// Checks the frame every page shares: menu bar, footer and "Page Not Found".
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import RootLayout from '../app/layout'
import NotFound from '../app/not-found'
import Footer from '../components/Footer'
import NavBar from '../components/NavBar'
import WindowProvider from '../components/WindowProvider'

afterEach(cleanup)

const MENU = [
  ['Artists', '/artists'],
  ['Artworks', '/artworks'],
  ['Masterclasses', '/masterclasses'],
  ['Services', '/services'],
  ['Editorials', '/editorials'],
]

// The words and address of every link inside an element, in order.
const linksIn = (element) =>
  within(element)
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')])

describe('menu bar', () => {
  test('shows the logo link, then today’s pages, and nothing else', () => {
    render(<NavBar />, { wrapper: WindowProvider })
    expect(linksIn(screen.getByRole('navigation'))).toEqual([['DUO', '/'], ...MENU])
  })

  test('the phone menu opens and closes with its button', () => {
    render(<NavBar />, { wrapper: WindowProvider })
    const button = screen.getByRole('button', { name: 'Toggle menu' })
    expect(screen.queryByTestId('phone-menu')).toBeNull()

    fireEvent.click(button)
    expect(linksIn(screen.getByTestId('phone-menu'))).toEqual(MENU)
    expect(button.getAttribute('aria-expanded')).toBe('true')

    fireEvent.click(button)
    expect(screen.queryByTestId('phone-menu')).toBeNull()
  })

  test('the phone menu closes when a link in it is tapped', () => {
    render(<NavBar />, { wrapper: WindowProvider })
    fireEvent.click(screen.getByRole('button', { name: 'Toggle menu' }))
    const link = within(screen.getByTestId('phone-menu')).getByText('Artworks')
    link.addEventListener('click', (event) => event.preventDefault())
    fireEvent.click(link)
    expect(screen.queryByTestId('phone-menu')).toBeNull()
  })
})

test('the footer has today’s links and contact details', () => {
  const { container } = render(<Footer />)
  expect(linksIn(container).map(([, href]) => href)).toEqual([
    '/',
    '/about',
    '/about',
    '/about',
    '/about',
    '#',
    '#',
    'https://github.com/umeshroka/duo-frontend',
  ])
  for (const words of ['317 Outram Rd', 'Singapore 169075', '+65 62350306', 'info@duo.art']) {
    expect(container.textContent).toContain(words)
  }
})

test('the HTML the server sends has the menu, then the page, then the footer', () => {
  const html = renderToStaticMarkup(
    <RootLayout>
      <NotFound />
    </RootLayout>,
  )
  const places = ['href="/artworks"', 'Page Not Found', 'CONTACT US'].map((text) =>
    html.indexOf(text),
  )
  expect(places).not.toContain(-1)
  expect(places).toEqual([...places].sort((a, b) => a - b))
})
