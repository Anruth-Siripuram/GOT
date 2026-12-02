// Centralized GSAP Reusable Animation Utilities
import { gsap } from 'gsap'

export function animFadeUp(targets, opts = {}) {
  if (!targets) return null
  return gsap.fromTo(
    targets,
    { y: opts.y ?? 20, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: opts.duration ?? 0.55,
      stagger: opts.stagger ?? 0.06,
      ease: opts.ease ?? 'power3.out',
      overwrite: 'auto',
    }
  )
}

export function animSigilReveal(target) {
  if (!target) return null
  return gsap.fromTo(
    target,
    { scale: 0.82, opacity: 0, rotate: -6 },
    { scale: 1, opacity: 1, rotate: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' }
  )
}

export function animParchmentOpen(target) {
  if (!target) return null
  return gsap.fromTo(
    target,
    { scaleY: 0.88, opacity: 0, transformOrigin: 'top center' },
    { scaleY: 1, opacity: 1, duration: 0.45, ease: 'power2.out', overwrite: 'auto' }
  )
}
