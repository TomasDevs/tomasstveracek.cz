import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function initTech() {
  const section = document.querySelector('#tech')
  if (!section) return

  const heading = section.querySelector('h2')
  const belt1 = section.querySelector('.tech-belt-1')
  const belt2 = section.querySelector('.tech-belt-2')
  const belt3 = section.querySelector('.tech-belt-3')

  // Entrance: fade in heading + belt wrappers
  gsap.set(heading, { opacity: 0, y: 15 })

  const belts = [belt1, belt2, belt3].filter(Boolean)
  const beltWraps = belts.map(b => b.parentElement)
  gsap.set(beltWraps, { opacity: 0 })

  ScrollTrigger.create({
    trigger: section,
    start: 'top 80%',
    once: true,
    onEnter: () => {
      gsap.to(heading, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
      })

      gsap.to(beltWraps, {
        opacity: 1,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        delay: 0.2,
      })
    },
  })

  // Scroll-driven parallax for each belt
  if (belt1) {
    const halfWidth = belt1.scrollWidth / 2

    gsap.to(belt1, {
      x: -halfWidth,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.5,
      },
    })
  }

  if (belt2) {
    const halfWidth = belt2.scrollWidth / 2
    gsap.set(belt2, { x: -halfWidth })

    gsap.to(belt2, {
      x: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.5,
      },
    })
  }

  if (belt3) {
    const halfWidth = belt3.scrollWidth / 2

    gsap.to(belt3, {
      x: -halfWidth,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.5,
      },
    })
  }
}
