import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { lenis } from '../app.js'

let marqueeTick = null

// Remove the marquee ticker (called on Barba cleanup; ticker is global and outlives the page)
export function destroyHero() {
  if (marqueeTick) {
    gsap.ticker.remove(marqueeTick)
    marqueeTick = null
  }
}

export function initHero() {
  destroyHero()

  const hero = document.getElementById('hero')
  const marquee = document.querySelector('.hero-marquee')
  const title = document.querySelector('.hero-title')
  const lines = document.querySelectorAll('.hero-line-inner')
  const portrait = document.querySelector('.hero-portrait')
  const intro = document.querySelector('.hero-intro')
  const status = document.querySelector('.hero-status')
  const role = document.querySelector('.hero-role')
  const heroContent = document.querySelector('.hero-content')

  if (!hero || !marquee) return

  const texts = marquee.querySelectorAll('.hero-marquee-text')
  if (!texts.length) return
  const itemWidth = texts[0].offsetWidth
  let xPos = -itemWidth
  const baseSpeed = 1.2
  // -1 = left, 1 = right. Scrolling down flips to right, scrolling up to left,
  // and the marquee keeps that direction after the scroll stops.
  let direction = 1
  let currentSpeed = baseSpeed * direction
  const lerpFactor = 0.04

  marqueeTick = () => {
    const velocity = lenis ? lenis.velocity : 0
    if (Math.abs(velocity) > 0.5) direction = velocity > 0 ? 1 : -1

    // Idle speed in the current direction, boosted by scroll velocity
    const targetSpeed = baseSpeed * direction + velocity * 0.5

    currentSpeed += (targetSpeed - currentSpeed) * lerpFactor
    xPos += currentSpeed
    xPos = ((xPos % itemWidth) + itemWidth) % itemWidth - itemWidth

    gsap.set(marquee, { x: xPos })
  }
  // Guard: a 0 width would make the modulo below NaN
  if (itemWidth) gsap.ticker.add(marqueeTick)

  const marqueeWrap = document.querySelector('.hero-marquee-wrap')

  // Title lines start below their clipped wrappers, then slide up one after another
  if (lines.length) gsap.set(lines, { yPercent: 110 })
  if (title) gsap.set(title, { opacity: 1 })
  if (portrait) gsap.set(portrait, { opacity: 0, y: 40 })
  if (intro) gsap.set(intro, { opacity: 0, y: 20 })
  if (status) gsap.set(status, { opacity: 0, y: 12 })
  if (role) gsap.set(role, { opacity: 0, y: 10 })

  const tl = gsap.timeline({ delay: 0.1 })

  if (role) {
    tl.to(role, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: 'power3.out',
    }, 0)
  }

  if (lines.length) {
    tl.to(lines, {
      yPercent: 0,
      duration: 1.1,
      stagger: 0.12,
      ease: 'power4.out',
    })
  }

  if (portrait) {
    tl.to(portrait, {
      opacity: 1,
      y: 0,
      duration: 1.3,
      ease: 'power3.out',
    }, 0.2)
  }

  if (intro) {
    tl.to(intro, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.7')
  }

  if (status) {
    tl.to(status, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: 'power3.out',
    }, '-=0.5')
  }

  tl.to(marqueeWrap, {
    opacity: 1,
    duration: 0.8,
    ease: 'power2.out',
  }, '-=0.5')

  // Portrait drifts slower than the text on scroll (hero-content moves -30%)
  if (portrait) {
    gsap.to(portrait, {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    })
  }

  if (heroContent) {
    gsap.to(heroContent, {
      yPercent: -30,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    })
  }
}
