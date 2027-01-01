// "use client": this part also runs in the visitor's browser, because the slides
// change by themselves and when clicked. The server still sends the words of every
// slide, so search engines can read them all.
'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'

const SECONDS_PER_SLIDE = 10

const ARROW_STYLE =
  'absolute top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-black transition-colors z-10'

// Is the page running in the visitor's browser? The first function would listen for
// changes, but this never changes; the second is the browser's answer, the third the
// server's.
const nothingToListenTo = () => () => {}
const useRunning = () =>
  useSyncExternalStore(nothingToListenTo, () => true, () => false)

// slides: a list of page parts, shown one at a time in the same place. With only
// one slide there is nothing to move to, so the arrows and lines are left out.
export default function Carousel({ slides }) {
  const [current, setCurrent] = useState(0)
  const running = useRunning()
  const count = slides.length

  // Move forwards (1) or backwards (-1). The % makes it wrap round: after the last
  // slide comes the first again, and before the first comes the last.
  const move = (step) => setCurrent((now) => (now + step + count) % count)

  useEffect(() => {
    if (count < 2) return
    const timer = setInterval(
      () => setCurrent((now) => (now + 1) % count),
      SECONDS_PER_SLIDE * 1000,
    )
    return () => clearInterval(timer) // stop when the visitor leaves the page
  }, [count])

  return (
    <>
      {/* With JavaScript off the slides cannot change, so show them all, and hide the
          arrows and lines, which would do nothing. */}
      <noscript>
        <style>
          {'.slides { height: auto } .slide { position: relative; height: 500px; opacity: 1 } .slide-controls { display: none }'}
        </style>
      </noscript>
      <div className="slides relative h-[400px] sm:h-[450px] md:h-[500px] overflow-hidden mb-8">
        {slides.map((slide, index) => (
          // "inert" keeps the mouse, keyboard and screen readers off the hidden slides.
          // The server leaves it out: with JavaScript off every slide shows, and its
          // button must work.
          <div
            key={index}
            inert={running && index !== current}
            className={`slide absolute top-0 left-0 w-full h-full transition-all duration-700 ${
              index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {slide}
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="slide-controls relative w-full mx-auto mt-8">
          <button
            type="button"
            className={`${ARROW_STYLE} left-2 sm:left-4 md:left-6`}
            onClick={() => move(-1)}
            aria-label="Previous slide"
          >
            <FaChevronLeft size={16} />
          </button>

          {/* One line per slide; the current slide's line is filled in. */}
          <div className="flex w-full px-8 sm:px-12 md:px-16">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                className="h-[0.5px] sm:h-[1px] bg-gray-100 flex-1 mx-1"
                onClick={() => setCurrent(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === current}
              >
                <span
                  className={`block h-full bg-gray-400 transition-all duration-500 ease-out ${
                    index === current ? 'w-full' : 'w-0'
                  }`}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`${ARROW_STYLE} right-2 sm:right-4 md:right-6`}
            onClick={() => move(1)}
            aria-label="Next slide"
          >
            <FaChevronRight size={16} />
          </button>
        </div>
      )}
    </>
  )
}
