import gsap from 'gsap'
import { lenis, scrollToTarget } from '../app.js'

let isOpen = false

export function initMenu() {
  const hamburger = document.querySelector('.hamburger')
  const menu = document.querySelector('.menu')
  const menuLinks = menu?.querySelectorAll('a')

  if (!hamburger || !menu) return

  gsap.set(menuLinks, { y: '2rem', opacity: 0 })

  hamburger.addEventListener('click', () => {
    isOpen ? closeMenu(menu, hamburger, menuLinks) : openMenu(menu, hamburger, menuLinks)
  })

  menuLinks?.forEach((link) => {
    link.addEventListener('click', (e) => {
      // Read href at click time: persistent menu links are re-synced on Barba transitions
      const href = link.getAttribute('href')
      if (!href?.startsWith('#')) {
        // Cross-page link (e.g. /#about) — let Barba navigate, just close the menu
        if (isOpen) closeMenu(menu, hamburger, menuLinks)
        return
      }

      e.preventDefault()
      const target = document.getElementById(href.slice(1))

      closeMenu(menu, hamburger, menuLinks, () => {
        if (target) {
          scrollToTarget(target)
          history.replaceState(null, '', window.location.pathname)
        }
      })
    })
  })
}

function openMenu(menu, hamburger, links) {
  isOpen = true
  hamburger.setAttribute("aria-expanded", "true")
  menu.classList.add('is-open')
  hamburger.classList.add('is-active')
  lenis?.stop()

  gsap.killTweensOf(links)
  gsap.to(links, {
    y: 0,
    opacity: 1,
    duration: 0.5,
    stagger: 0.08,
    ease: 'power3.out',
    delay: 0.3,
  })
}

function closeMenu(menu, hamburger, links, onDone) {
  isOpen = false
  hamburger.setAttribute("aria-expanded", "false")
  hamburger.classList.remove('is-active')
  lenis?.start()

  gsap.killTweensOf(links)
  gsap.to(links, {
    y: '2rem',
    opacity: 0,
    duration: 0.25,
    stagger: 0.03,
    ease: 'power3.in',
    onComplete: () => {
      menu.classList.remove('is-open')
      if (onDone) onDone()
    },
  })
}
