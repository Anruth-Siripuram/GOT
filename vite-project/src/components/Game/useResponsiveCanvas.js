import { useEffect, useState } from 'react'

// Separates internal logical game coordinates (logicalW x logicalH) from crisp high-DPI display pixels.
// Automatically adapts to window resize, device rotation, and fullscreen transitions via ResizeObserver.
export function useResponsiveCanvas(containerRef, canvasRef, logicalW, logicalH) {
  const [displaySize, setDisplaySize] = useState({ width: logicalW, height: logicalH, scale: 1 })

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const sync = () => {
      const rect = container.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const aspect = logicalW / logicalH
      let drawW = rect.width
      let drawH = drawW / aspect

      if (drawH > rect.height) {
        drawH = rect.height
        drawW = drawH * aspect
      }

      drawW = Math.max(240, Math.floor(drawW))
      drawH = Math.max(150, Math.floor(drawH))

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const physW = Math.round(drawW * dpr)
      const physH = Math.round(drawH * dpr)

      if (canvas.width !== physW || canvas.height !== physH) {
        canvas.width = physW
        canvas.height = physH
      }
      canvas.style.width = `${drawW}px`
      canvas.style.height = `${drawH}px`

      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.setTransform(physW / logicalW, 0, 0, physH / logicalH, 0, 0)
      }

      setDisplaySize({ width: drawW, height: drawH, scale: drawW / logicalW })
    }

    sync()

    let ro = null
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(sync)
      ro.observe(container)
    }
    window.addEventListener('resize', sync)
    window.addEventListener('orientationchange', sync)
    document.addEventListener('fullscreenchange', sync)

    return () => {
      if (ro) ro.disconnect()
      window.removeEventListener('resize', sync)
      window.removeEventListener('orientationchange', sync)
      document.removeEventListener('fullscreenchange', sync)
    }
  }, [containerRef, canvasRef, logicalW, logicalH])

  return displaySize
}
