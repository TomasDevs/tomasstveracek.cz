// Utility functions
// Shared helpers used across modules

/**
 * Lerp (linear interpolation)
 */
export function lerp(start, end, factor) {
  return start + (end - start) * factor
}

/**
 * Clamp a value between min and max
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

/**
 * Map a value from one range to another
 */
export function map(value, inMin, inMax, outMin, outMax) {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin
}
