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
  const photo = document.querySelector('.hero-photo')
  const statement = document.querySelector('.hero-statement')
  const subtitle = document.querySelector('.hero-subtitle')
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

  if (photo) {
    gsap.set(photo, { scale: 1.2, opacity: 0 })

    gsap.to(photo, {
      scale: 1,
      yPercent: -15,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    })
  }

  const marqueeWrap = document.querySelector('.hero-marquee-wrap')
  if (statement) gsap.set(statement, { y: '1.5rem', opacity: 0 })
  if (subtitle) gsap.set(subtitle, { y: '1.5rem', opacity: 0 })

  const tl = gsap.timeline({ delay: 0.1 })

  if (photo) {
    tl.to(photo, {
      opacity: 1,
      duration: 1.5,
      ease: 'power2.out',
    })
  }

  tl.to(marqueeWrap, {
    opacity: 1,
    duration: 1,
    ease: 'power2.out',
  }, photo ? 0.3 : 0)

  if (statement) {
    tl.to(statement, {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.4')
  }

  if (subtitle) {
    tl.to(subtitle, {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.5')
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
