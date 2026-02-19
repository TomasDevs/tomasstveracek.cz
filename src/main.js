// Main entry point – all module imports
// This file bootstraps the entire application

import './styles/main.css'

// GSAP & plugins
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Smooth scroll
import Lenis from 'lenis'

// Page transitions
import barba from '@barba/core'

// Reactive UI
import Alpine from 'alpinejs'

// Slider
import Swiper from 'swiper'

// Text splitting
import SplitType from 'split-type'

// Image loading
import imagesLoaded from 'imagesloaded'

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger)

// App initialization
import { initApp } from './js/app.js'

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initApp()
})
