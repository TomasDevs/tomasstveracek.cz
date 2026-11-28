import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function initProjects() {
  const items = document.querySelectorAll('.project-item')

  if (!items.length) return

  gsap.set(items, { y: '3rem', opacity: 0 })

  ScrollTrigger.batch(items, {
    onEnter: (batch) => {
      gsap.to(batch, {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
      })
    },
    start: 'top 85%',
    once: true,
  })
}
