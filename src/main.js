import './styles/main.css'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import barba from '@barba/core'

gsap.registerPlugin(ScrollTrigger)

import { initGlobal, initPage, cleanupPage, lenis } from './js/app.js'

// Header + menu live outside the Barba container, so they keep the hrefs of the
// first page loaded (#about on home vs /#about on subpages). Copy them from the
// incoming page so in-page anchors and cross-page links stay correct.
function syncPersistentLinks(nextHtml) {
  if (!nextHtml) return
  const doc = new DOMParser().parseFromString(nextHtml, 'text/html')
  ;['header a', '.menu a'].forEach((selector) => {
    const current = document.querySelectorAll(`[data-barba="wrapper"] ${selector}`)
    const next = doc.querySelectorAll(`[data-barba="wrapper"] ${selector}`)
    if (current.length !== next.length) return
    current.forEach((link, i) => {
      const href = next[i].getAttribute('href')
      if (href !== null) link.setAttribute('href', href)
    })
  })
}

document.addEventListener('DOMContentLoaded', () => {
  initGlobal()
  initPage()

  barba.init({
    preventRunning: true,

    transitions: [
      {
        name: 'fade',

        leave(data) {
          return gsap.to(data.current.container, {
            opacity: 0,
            duration: 0.5,
            ease: 'power2.inOut',
          })
        },

        enter(data) {
          gsap.set(data.next.container, { opacity: 0 })

          return gsap.to(data.next.container, {
            opacity: 1,
            duration: 0.5,
            ease: 'power2.inOut',
          })
        },

        afterLeave() {
          cleanupPage()

          window.scrollTo(0, 0)
          if (lenis) {
            lenis.scrollTo(0, { immediate: true })
          }
        },

        after(data) {
          syncPersistentLinks(data.next.html)
          initPage()
          ScrollTrigger.refresh()

          // Handle hash scrolling (e.g. /#about from project detail)
          const hash = data.next.url.hash
          if (hash) {
            const target = document.getElementById(hash)
            if (target) {
              requestAnimationFrame(() => {
                if (lenis) {
                  lenis.scrollTo(target, { offset: 0, immediate: true })
                } else {
                  target.scrollIntoView()
                }
              })
            }
          }
        },
      },
    ],
  })
})
