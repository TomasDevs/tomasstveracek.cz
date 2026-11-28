import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function initProjectDetail() {
  const container = document.querySelector('[data-barba-namespace="project"]')
  if (!container) return

  // Hero entrance animation
  const title = container.querySelector('.project-detail-title')
  const meta = container.querySelectorAll('.grid > div')
  const backLink = container.querySelector('a[href*="#projects"]')

  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } })

  if (backLink) {
    gsap.set(backLink, { opacity: 0, y: 10 })
    heroTl.to(backLink, { opacity: 1, y: 0, duration: 0.5 }, 0.1)
  }

  if (title) {
    gsap.set(title, { opacity: 0, y: 30 })
    heroTl.to(title, { opacity: 1, y: 0, duration: 0.8 }, 0.2)
  }

  if (meta.length) {
    gsap.set(meta, { opacity: 0, y: 15 })
    heroTl.to(meta, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }, 0.5)
  }

  // Gallery items: fade in + slight y-translate on scroll
  const galleryItems = container.querySelectorAll('.project-gallery-item')
  galleryItems.forEach((item) => {
    gsap.set(item, { opacity: 0, y: 40 })

    ScrollTrigger.create({
      trigger: item,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(item, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
        })
      },
    })
  })

  // Gallery images: subtle parallax
  const galleryImgs = container.querySelectorAll('.project-gallery-img')
  galleryImgs.forEach((img) => {
    gsap.set(img, { scale: 1.08 })

    gsap.to(img, {
      scale: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: img.parentElement,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.5,
      },
    })
  })

  // Next project section
  const nextSection = container.querySelector('.project-next-link')
  if (nextSection) {
    gsap.set(nextSection.parentElement.children, { opacity: 0, y: 20 })

    ScrollTrigger.create({
      trigger: nextSection.parentElement,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.to(nextSection.parentElement.children, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.15,
          ease: 'power3.out',
        })
      },
    })
  }
}
