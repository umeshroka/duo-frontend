// Checks the about page: its parts, its contact links, and that the wording about
// AI art generation, removed on 30 Dec 2026, stays out.
import { expect, test } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import AboutPage from '../app/about/page'

// The page exactly as the server sends it, turned into elements we can search.
const page = document.createElement('div')
page.innerHTML = renderToStaticMarkup(<AboutPage />)
const words = page.textContent.replace(/\s+/g, ' ')

test('has today’s headings, in today’s order', () => {
  const headings = [...page.querySelectorAll('h1, h2')].map((h) => h.textContent)
  expect(headings).toEqual([
    'About Duo',
    'Our Vision & Mission',
    'Our Plans',
    'Partner With Us',
    'Collaborate With Us',
    'Join Our Community',
    'Contact Us',
  ])
})

test('does not say Duo makes art with AI', () => {
  expect(words).not.toMatch(/art generation|analysis and generation|even create/i)
  expect(words).toContain(
    'AI technologies that can analyze and understand traditional Chinese artworks.',
  )
  expect(words).toContain('help us develop our AI models for art analysis.')
})

test('has a space before each contact link', () => {
  expect(words).toContain('please contact us to discuss potential partnerships.')
  expect(words).toContain("this field, we'd love to hear from you.")
})

test('both contact links jump to the contact details on the same page', () => {
  const links = [...page.querySelectorAll('a')].map((a) => [
    a.textContent,
    a.getAttribute('href'),
  ])
  expect(links).toEqual([
    ['contact us', '#contact'],
    ["we'd love to hear from you", '#contact'],
  ])
  const contact = page.querySelector('#contact').textContent
  for (const detail of [
    'info@duo.art',
    '317 Outram Rd, #01-59 Concord Shopping Center, Singapore 169075',
    '+65 62350306',
  ]) {
    expect(contact).toContain(detail)
  }
})
