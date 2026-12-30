// Checks the tabs by clicking them on a pretend browser page.
import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Tabs from '../components/Tabs'

afterEach(cleanup)

test('the first tab starts open, and clicking another shows only that one', () => {
  render(
    <Tabs
      tabs={[
        { label: 'One', content: 'First words' },
        { label: 'Two', count: 3, content: 'Second words' },
        { label: 'Three', count: 0, content: 'Third words' },
      ]}
    />,
  )
  const words = ['First words', 'Second words', 'Third words']
  const shown = () => words.filter((text) => !screen.getByText(text).matches('.hidden'))
  const openTab = () => document.querySelector('button[aria-current="true"]').textContent

  expect(shown()).toEqual(['First words'])
  expect(openTab()).toBe('One')

  fireEvent.click(screen.getByText('Two'))
  expect(shown()).toEqual(['Second words'])
  expect(openTab()).toBe('Two3') // the label and its count

  // A count of 0 is not shown.
  expect(screen.getByText('Three').textContent).toBe('Three')
})
