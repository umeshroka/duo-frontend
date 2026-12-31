// Checks the home page's slides by clicking and waiting on a pretend browser page.
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import Carousel from '../components/Carousel'

// A pretend clock, so the tests need not really wait 10 seconds.
beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const click = (name) => fireEvent.click(screen.getByRole('button', { name }))
const wait = (seconds) => act(() => vi.advanceTimersByTime(seconds * 1000))
// The words of the slide that can be seen; the hidden ones are "inert".
const shown = () =>
  [...document.querySelectorAll('.slide:not([inert])')].map((slide) => slide.textContent)

test('the arrows move one slide, going round at both ends', () => {
  render(<Carousel slides={['One', 'Two', 'Three']} />)
  expect(shown()).toEqual(['One'])
  click('Next slide')
  expect(shown()).toEqual(['Two'])
  click('Previous slide')
  click('Previous slide')
  expect(shown()).toEqual(['Three'])
  click('Next slide')
  expect(shown()).toEqual(['One'])
})

test('clicking a line jumps to its slide', () => {
  render(<Carousel slides={['One', 'Two', 'Three']} />)
  click('Go to slide 3')
  expect(shown()).toEqual(['Three'])
})

test('moves on by itself every 10 seconds', () => {
  render(<Carousel slides={['One', 'Two']} />)
  wait(9)
  expect(shown()).toEqual(['One'])
  wait(1)
  expect(shown()).toEqual(['Two'])
  wait(10)
  expect(shown()).toEqual(['One'])
})

test('a single slide has no arrows and stays put', () => {
  render(<Carousel slides={['One']} />)
  expect(screen.queryAllByRole('button')).toEqual([])
  wait(30)
  expect(shown()).toEqual(['One'])
})
