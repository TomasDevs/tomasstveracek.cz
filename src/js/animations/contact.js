import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function initContact() {
  const section = document.querySelector('#contact')
  if (!section) return

  const heading = section.querySelector('h2')
  const content = section.querySelector('.contact-content')
  const form = section.querySelector('.contact-form')

  const els = [heading, content, form].filter(Boolean)

  gsap.set(els, { opacity: 0, y: 30 })

  ScrollTrigger.create({
    trigger: section,
    start: 'top 75%',
    once: true,
    onEnter: () => {
      gsap.to(els, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
      })
    },
  })
}
