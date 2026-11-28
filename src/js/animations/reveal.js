import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Fade-up reveal for the "What I do" and "How it works" sections
export function initReveal() {
  const items = document.querySelectorAll('#services .reveal, #services .service-item, #process .reveal, #process .process-step, #process .process-cta')
  if (!items.length) return

  gsap.set(items, { y: '2rem', opacity: 0 })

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
