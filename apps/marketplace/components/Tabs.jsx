// "use client": this part also runs in the visitor's browser, because clicking a
// tab swaps what is shown. The server still sends the words of every tab, so
// search engines can read them all.
'use client'

import { useState } from 'react'

const TAB_STYLE = 'mr-8 py-4 text-sm font-medium border-b-2'
const OPEN_STYLE = 'border-[var(--color-gold)] text-[var(--color-gold)]'
const CLOSED_STYLE =
  'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'

// tabs: [{ label: 'Artworks', count: 3, content: <Something /> }, ...]. The first
// one starts open. The count is a small number beside the label, left out at 0.
export default function Tabs({ tabs }) {
  const [openLabel, setOpenLabel] = useState(tabs[0].label)

  return (
    <>
      <div className="mb-8 border-b border-gray-200">
        <nav className="flex -mb-px">
          {tabs.map(({ label, count }) => (
            <button
              key={label}
              type="button"
              onClick={() => setOpenLabel(label)}
              aria-current={label === openLabel}
              className={`${TAB_STYLE} ${label === openLabel ? OPEN_STYLE : CLOSED_STYLE}`}
            >
              {label}
              {count > 0 && (
                <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-gray-100">
                  {count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* With JavaScript off the tabs cannot be clicked, so show them all. */}
      <noscript>
        <style>{'.tab-content { display: block; margin-bottom: 3rem }'}</style>
      </noscript>
      {tabs.map(({ label, content }) => (
        <div key={label} className={`tab-content ${label === openLabel ? '' : 'hidden'}`}>
          {content}
        </div>
      ))}
    </>
  )
}
