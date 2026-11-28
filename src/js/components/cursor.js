import gsap from 'gsap'
import { lenis } from '../app.js'

const LERP_SPEED = 0.15
const TOOLTIP_LERP_SPEED = 0.09
const CURSOR_SIZE = 20
const CURSOR_HOVER_SIZE = 60
const CURSOR_PROJECT_SIZE = 80
const TILT_AMOUNT = 8

let cursor, arrowWrap, arrow, tooltip, tooltipImgs
let arrowLoop = null
const mouse = { x: 0, y: 0 }
const prev = { x: 0, y: 0 }
const pos = { x: 0, y: 0 }
const tooltipPos = { x: 0, y: 0 }
let isOnProject = false
let currentProjectId = null
let leaveTimer = null
let projectsList = null
let boundsObserver = null

function leaveProject() {
  if (!isOnProject) return
  isOnProject = false
  cursor.classList.remove('is-project')
  gsap.killTweensOf(cursor)
  gsap.to(cursor, {
    width: CURSOR_SIZE,
    height: CURSOR_SIZE,
    backgroundColor: 'transparent',
    duration: 0.3,
    ease: 'power3.out',
    overwrite: true,
  })
  if (arrowWrap) {
    gsap.to(arrowWrap, { opacity: 0, duration: 0.2, ease: 'power3.in' })
  }
  if (arrowLoop) {
    arrowLoop.pause()
  }
  if (tooltip) {
    gsap.killTweensOf(tooltip)
    gsap.to(tooltip, {
      scale: 0.7,
      opacity: 0,
      rotateX: 0,
      rotateY: 0,
      duration: 0.35,
      ease: 'power3.in',
      overwrite: true,
    })
  }
}

function checkBounds() {
  if (!isOnProject || !projectsList) return
  const rect = projectsList.getBoundingClientRect()
  if (mouse.y < rect.top || mouse.y > rect.bottom || rect.bottom < 0 || rect.top > window.innerHeight) {
    leaveProject()
  }
}

// One-time global init (cursor element, mousemove, animation loop)
export function initCursor() {
  cursor = document.querySelector('.cursor')
  if (!cursor) return

  if (window.matchMedia('(pointer: coarse)').matches) return

  arrowWrap = cursor.querySelector('.cursor-arrow-wrap')
  arrow = cursor.querySelector('.cursor-arrow')
  tooltip = document.querySelector('.cursor-tooltip')
  tooltipImgs = tooltip?.querySelectorAll('.cursor-tooltip-img')

  if (arrow) {
    arrowLoop = gsap.timeline({ repeat: -1, paused: true })
    arrowLoop.to(arrow, { xPercent: 150, duration: 0.45, ease: 'power2.in' })
    arrowLoop.set(arrow, { xPercent: -150 })
    arrowLoop.to(arrow, { xPercent: 0, duration: 0.45, ease: 'power2.out' })
    arrowLoop.to({}, { duration: 1.5 })
  }

  window.addEventListener('mousemove', (e) => {
    prev.x = mouse.x
    prev.y = mouse.y
    mouse.x = e.clientX
    mouse.y = e.clientY
  })

  function animate() {
    pos.x += (mouse.x - pos.x) * LERP_SPEED
    pos.y += (mouse.y - pos.y) * LERP_SPEED
    tooltipPos.x += (mouse.x - tooltipPos.x) * TOOLTIP_LERP_SPEED
    tooltipPos.y += (mouse.y - tooltipPos.y) * TOOLTIP_LERP_SPEED

    gsap.set(cursor, {
      x: pos.x - cursor.offsetWidth / 2,
      y: pos.y - cursor.offsetHeight / 2,
    })

    if (isOnProject) checkBounds()

    if (tooltip) {
      gsap.set(tooltip, {
        x: tooltipPos.x - tooltip.offsetWidth / 2,
        y: tooltipPos.y - tooltip.offsetHeight / 2,
      })

      if (isOnProject) {
        const dx = mouse.x - prev.x
        const dy = mouse.y - prev.y
        const tiltY = Math.max(-TILT_AMOUNT, Math.min(TILT_AMOUNT, dx * 0.3))
        const tiltX = Math.max(-TILT_AMOUNT, Math.min(TILT_AMOUNT, -dy * 0.3))

        gsap.to(tooltip, {
          rotateX: tiltX,
          rotateY: tiltY,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      }
    }

    requestAnimationFrame(animate)
  }

  animate()

  document.addEventListener('mouseleave', () => {
    gsap.to(cursor, { opacity: 0, duration: 0.2 })
  })
  document.addEventListener('mouseenter', () => {
    gsap.to(cursor, { opacity: 1, duration: 0.2 })
  })

  // Hover targets outside barba container (header nav, etc.) — bind once
  const wrapper = document.querySelector('[data-barba="wrapper"]')
  if (wrapper) {
    const headerTargets = wrapper.querySelectorAll('header a, header button, .menu a')
    headerTargets.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        gsap.to(cursor, { width: CURSOR_HOVER_SIZE, height: CURSOR_HOVER_SIZE, duration: 0.3, ease: 'power3.out' })
      })
      el.addEventListener('mouseleave', () => {
        gsap.to(cursor, { width: CURSOR_SIZE, height: CURSOR_SIZE, duration: 0.3, ease: 'power3.out' })
      })
    })
  }
}

// Bind hover listeners to current page elements (re-called after Barba transitions)
export function bindCursorHovers() {
  if (!cursor || window.matchMedia('(pointer: coarse)').matches) return

  // Reset state
  if (isOnProject) leaveProject()
  currentProjectId = null
  if (leaveTimer) {
    clearTimeout(leaveTimer)
    leaveTimer = null
  }

  // Re-query tooltip elements (they live outside barba wrapper but refs can go stale)
  tooltip = document.querySelector('.cursor-tooltip')
  tooltipImgs = tooltip?.querySelectorAll('.cursor-tooltip-img')

  // Ensure tooltip starts in a clean hidden state
  if (tooltip) {
    gsap.killTweensOf(tooltip)
    gsap.set(tooltip, { opacity: 0, scale: 0.7, rotateX: 0, rotateY: 0 })
  }

  // General hover targets (inside the barba container)
  const container = document.querySelector('[data-barba="container"]')
  if (container) {
    const hoverTargets = container.querySelectorAll('a:not(.project-link), button, [data-cursor-hover]')
    hoverTargets.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        gsap.to(cursor, { width: CURSOR_HOVER_SIZE, height: CURSOR_HOVER_SIZE, duration: 0.3, ease: 'power3.out' })
      })
      el.addEventListener('mouseleave', () => {
        gsap.to(cursor, { width: CURSOR_SIZE, height: CURSOR_SIZE, duration: 0.3, ease: 'power3.out' })
      })
    })
  }

  // Project items
  const projectItems = document.querySelectorAll('.project-item')
  projectsList = document.querySelector('.projects-list')

  projectItems.forEach((item) => {
    const projectId = item.dataset.project

    item.addEventListener('mouseenter', () => {
      if (leaveTimer) {
        clearTimeout(leaveTimer)
        leaveTimer = null
      }

      const wasOnProject = isOnProject
      isOnProject = true
      currentProjectId = projectId

      if (!wasOnProject) {
        cursor.classList.add('is-project')
        gsap.killTweensOf(cursor)
        gsap.to(cursor, {
          width: CURSOR_PROJECT_SIZE,
          height: CURSOR_PROJECT_SIZE,
          backgroundColor: 'var(--color-light)',
          duration: 0.4,
          ease: 'power3.out',
          overwrite: true,
        })

        if (arrowWrap) {
          gsap.to(arrowWrap, { opacity: 1, duration: 0.3, ease: 'power3.out' })
        }
        if (arrowLoop) {
          gsap.set(arrow, { xPercent: 0 })
          arrowLoop.restart()
        }

        if (tooltip) {
          gsap.killTweensOf(tooltip)
          gsap.fromTo(tooltip,
            { scale: 0.85, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out', overwrite: true }
          )
        }
      }

      if (tooltipImgs) {
        tooltipImgs.forEach((img) => {
          img.classList.toggle('hidden', img.dataset.project !== projectId)
        })
      }
    })

    item.addEventListener('mouseleave', () => {
      leaveTimer = setTimeout(() => {
        leaveTimer = null
        leaveProject()
        currentProjectId = null
      }, 50)
    })
  })

  const projectsSection = document.querySelector('#projects')
  if (projectsSection) {
    projectsSection.addEventListener('mouseleave', () => {
      if (isOnProject) leaveProject()
    })
  }

  // Clean up previous observer
  if (boundsObserver) {
    boundsObserver.disconnect()
    boundsObserver = null
  }

  if (projectsList) {
    boundsObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && isOnProject) {
          leaveProject()
        }
      })
    }, { threshold: 0 })
    boundsObserver.observe(projectsList)
  }
}
