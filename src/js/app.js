import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initLoader } from './animations/loader.js'
import { initHero, destroyHero } from './animations/hero.js'
import { initCursor, bindCursorHovers } from './components/cursor.js'
import { initMenu } from './components/menu.js'
import { initProjects } from './animations/projects.js'
import { initAbout } from './animations/about.js'
import { initContact } from './animations/contact.js'
import { initTech } from './animations/tech.js'
import { initReveal } from './animations/reveal.js'
import { initHeader } from './components/header.js'
import { initProjectDetail } from './animations/project-detail.js'

let lenis
let timeInterval = null

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function initLenis() {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
  })

  lenis.on('scroll', ScrollTrigger.update)

  function raf(time) {
    lenis.raf(time)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
}

// One-time global setup (persists across Barba transitions)
export function initGlobal() {
  window.scrollTo(0, 0)

  if (!prefersReducedMotion) {
    initLenis()
  }
  initCursor()
  initMenu()
  initGlobalAnchors()
}

// Per-page setup (called on initial load + after each Barba transition)
export function initPage() {
  const namespace = document.querySelector('[data-barba-namespace]')?.dataset.barbaNamespace

  initAnchors()
  bindCursorHovers()

  if (namespace === 'project') {
    if (!prefersReducedMotion) {
      initProjectDetail()
    }
  } else if (namespace === 'privacy') {
    // Privacy page — no special animations
  } else {
    initProjects()
    initHeader()
    if (!prefersReducedMotion) {
      initAbout()
      initReveal()
      initTech()
      initContact()
      initLoader(initHero)
    } else {
      const loader = document.getElementById('loader')
      if (loader) loader.style.display = 'none'
      document.querySelectorAll('.hero-marquee-wrap, .hero-title, .hero-line-inner, .hero-portrait, .hero-intro, .hero-status, .hero-role').forEach((el) => {
        el.style.opacity = '1'
      })
    }
  }
}

// Cleanup before Barba swaps the container
export function cleanupPage() {
  // Kill all ScrollTrigger instances from the old page
  ScrollTrigger.getAll().forEach((st) => st.kill())

  destroyHero()

  // Clear time interval
  if (timeInterval) {
    clearInterval(timeInterval)
    timeInterval = null
  }
}

export function scrollToTarget(target) {
  if (lenis) {
    lenis.scrollTo(target, { offset: 0 })
  } else {
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }
}

// Bound once: persistent elements (header, skip link, back-to-top) live outside the Barba container
function initGlobalAnchors() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]')
    if (!link || link.closest('.menu')) return // menu links are handled in menu.js

    const id = link.getAttribute('href').slice(1)
    const target = id && document.getElementById(id)
    if (!target) return

    e.preventDefault()
    scrollToTarget(target)
    history.replaceState(null, '', window.location.pathname)
  })

  const backToTop = document.getElementById('back-to-top')
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.5 })
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
      }
    })
  }
}

function initAnchors() {
  const backToTop = document.getElementById('back-to-top')
  if (backToTop) {
    // Reset state left over from the previous page (its ScrollTrigger was killed mid-state)
    gsap.killTweensOf(backToTop)
    gsap.set(backToTop, { opacity: 0, y: 16 })
    backToTop.style.pointerEvents = 'none'

    ScrollTrigger.create({
      trigger: document.body,
      start: 'top -400',
      onEnter: () => gsap.to(backToTop, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', overwrite: true, onStart: () => { backToTop.style.pointerEvents = 'auto' } }),
      onLeaveBack: () => gsap.to(backToTop, { opacity: 0, y: 16, duration: 0.3, ease: 'power3.in', overwrite: true, onComplete: () => { backToTop.style.pointerEvents = 'none' } }),
    })
  }

  const yearEl = document.getElementById('current-year')
  if (yearEl) yearEl.textContent = new Date().getFullYear()

  // Local time (Prague) in the hero status line and the footer; data-zone adds the zone suffix
  const timeEls = document.querySelectorAll('.js-local-time')
  if (timeEls.length) {
    const updateTime = () => {
      const now = new Date()
      const time = now.toLocaleTimeString('cs-CZ', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Europe/Prague',
      })
      const zone = now.toLocaleTimeString('en-US', {
        timeZone: 'Europe/Prague',
        timeZoneName: 'short',
      }).split(' ').pop()
      timeEls.forEach((el) => {
        el.textContent = el.hasAttribute('data-zone') ? `${time} ${zone}` : time
      })
    }
    updateTime()
    timeInterval = setInterval(updateTime, 10_000)
  }
}

export { lenis }
