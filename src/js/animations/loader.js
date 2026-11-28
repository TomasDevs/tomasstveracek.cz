import gsap from 'gsap'
import { lenis } from '../app.js'

const GREETINGS_COUNT = 5
const WORD_IN = 0.15
const WORD_HOLD = 0.1
const WORD_OUT = 0.15
const LAST_WORD_HOLD = 0.2
const EXIT_DURATION = 0.7
const SLIDE_DISTANCE = '1rem'

export function initLoader(onComplete) {
  const loader = document.getElementById('loader')
  if (!loader) {
    onComplete?.()
    return
  }

  const texts = loader.querySelectorAll('.loader-text')
  const counter = document.getElementById('loader-counter')
  const counterCurrent = document.getElementById('loader-counter-current')

  document.body.style.overflow = 'hidden'
  // Lenis scrolls programmatically, so overflow:hidden alone doesn't block wheel scrolling
  lenis?.stop()

  gsap.set(texts, { opacity: 0, y: SLIDE_DISTANCE })

  const tl = gsap.timeline({
    onComplete: () => {
      loader.remove()
      document.body.style.overflow = ''
      lenis?.start()
      onComplete?.()
    },
  })

  tl.to(counter, {
    opacity: 1,
    duration: 0.2,
    ease: 'power2.out',
  })

  texts.forEach((text, i) => {
    const isLast = i === GREETINGS_COUNT - 1

    tl.to(text, {
      opacity: 1,
      y: 0,
      duration: WORD_IN,
      ease: 'power3.out',
    }, i === 0 ? '-=0.1' : undefined)

    tl.call(() => {
      if (counterCurrent) {
        counterCurrent.textContent = String(i + 1).padStart(2, '0')
      }
    }, null, '<')

    tl.to(text, { duration: isLast ? LAST_WORD_HOLD : WORD_HOLD })

    if (!isLast) {
      tl.to(text, {
        opacity: 0,
        y: '-' + SLIDE_DISTANCE,
        duration: WORD_OUT,
        ease: 'power3.in',
      })
    }
  })

  tl.to(loader, {
    clipPath: 'inset(0 0 100% 0)',
    duration: EXIT_DURATION,
    ease: 'power4.inOut',
  })
}
