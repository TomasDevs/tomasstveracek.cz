import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function initHeader() {
  const header = document.querySelector('.header')
  const hero = document.getElementById('hero')

  if (!header || !hero) return

  ScrollTrigger.create({
    trigger: hero,
    start: '1px top',
    end: '1px top',
    onLeave: () => header.classList.add('is-blended'),
    onEnterBack: () => header.classList.remove('is-blended'),
  })
}
