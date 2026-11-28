import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function initAbout() {
  const section = document.querySelector('#about')
  if (!section) return


  const statements = section.querySelectorAll('.about-statement')

  statements.forEach((statement) => {
    const text = statement.textContent.trim()
    const raw = text.split(/\s+/)

    // Merge single-char prepositions (a, i, k, o, s, u, v, z, I) with next word
    const words = []
    for (let i = 0; i < raw.length; i++) {
      if (raw[i].length === 1 && /[aikosuvzI]/i.test(raw[i]) && i + 1 < raw.length) {
        words.push(raw[i] + '\u00a0' + raw[++i])
      } else {
        words.push(raw[i])
      }
    }

    statement.innerHTML = words
      .map((word) => `<span class="about-word" style="opacity:0.15">${word}</span>`)
      .join(' ')

    const wordEls = statement.querySelectorAll('.about-word')

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: statement,
        start: 'top 80%',
        end: 'top 20%',
        scrub: 0.3,
      },
    })

    wordEls.forEach((word, i) => {
      tl.to(word, {
        opacity: 1,
        duration: 1,
        ease: 'power2.out',
      }, i * 0.3)
    })
  })

  const desktopWrap = section.querySelector('.about-photo-wrap')
  if (desktopWrap) {
    const photo = desktopWrap.querySelector('.about-photo')

    gsap.set(desktopWrap, { opacity: 0 })

    ScrollTrigger.create({
      trigger: section,
      start: 'top 70%',
      once: true,
      onEnter: () => {
        gsap.to(desktopWrap, {
          opacity: 1,
          duration: 1.2,
          ease: 'power3.out',
        })
      },
    })

    if (photo) {
      gsap.set(photo, { scale: 1.3 })

      gsap.to(photo, {
        yPercent: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })
    }
  }

  const mobileWrap = section.querySelector('.about-photo-mobile')
  if (mobileWrap) {
    gsap.set(mobileWrap, { opacity: 0 })

    ScrollTrigger.create({
      trigger: section,
      start: 'top 70%',
      once: true,
      onEnter: () => {
        gsap.to(mobileWrap, {
          opacity: 1,
          duration: 1.2,
          ease: 'power3.out',
        })
      },
    })

    gsap.to(mobileWrap, {
      yPercent: 60,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    })
  }
}
