import { motion, useMotionValue, useSpring } from 'motion/react'
import { useEffect, useRef } from 'react'

/** Voltita, la mascota de la tienda. Sus ojos siguen el cursor; en Navidad lleva gorro. */
export function Voltita({ festive = false }: { festive?: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  const targetX = useMotionValue(0)
  const targetY = useMotionValue(0)
  const x = useSpring(targetX, { stiffness: 220, damping: 20 })
  const y = useSpring(targetY, { stiffness: 220, damping: 20 })

  useEffect(() => {
    const follow = (event: PointerEvent) => {
      const box = ref.current?.getBoundingClientRect()
      if (!box) return
      const dx = event.clientX - (box.left + box.width / 2)
      const dy = event.clientY - (box.top + box.height / 2)
      const distance = Math.hypot(dx, dy) || 1
      const reach = Math.min(distance / 40, 5)
      targetX.set((dx / distance) * reach)
      targetY.set((dy / distance) * reach)
    }
    window.addEventListener('pointermove', follow, { passive: true })
    return () => window.removeEventListener('pointermove', follow)
  }, [targetX, targetY])

  return (
    <svg ref={ref} className="voltita" viewBox="0 0 120 124" aria-hidden="true">
      {!festive && (
        <path className="voltita-bolt" d="M65 2 49 21h11l-4 15 17-21H62z" fill="#c8ff2e" stroke="#14170f" strokeWidth="3" strokeLinejoin="round" />
      )}
      {/* Brazos */}
      <path d="M17 74c-9 2-12 9-10 17" fill="none" stroke="#14170f" strokeWidth="7" strokeLinecap="round" />
      <path className="voltita-arm" d="M103 74c9-2 13-9 11-18" fill="none" stroke="#14170f" strokeWidth="7" strokeLinecap="round" />
      {/* Cuerpo */}
      <rect x="15" y="33" width="90" height="76" rx="31" fill="#c8ff2e" stroke="#14170f" strokeWidth="3.5" />
      <path d="M38 109v8M82 109v8" stroke="#14170f" strokeWidth="9" strokeLinecap="round" />
      {/* Pantalla */}
      <rect x="26" y="45" width="68" height="46" rx="20" fill="#14170f" />
      <motion.g style={{ x, y }}>
        <g className="voltita-eyes" fill="#c8ff2e">
          <rect x="42" y="56" width="9" height="15" rx="4.5" />
          <rect x="69" y="56" width="9" height="15" rx="4.5" />
        </g>
        <path d="M54 77c3 4 9 4 12 0" fill="none" stroke="#c8ff2e" strokeWidth="3" strokeLinecap="round" />
      </motion.g>
      <path d="M49 100h22" stroke="#14170f" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
      {festive && (
        <g stroke="#14170f" strokeWidth="3" strokeLinejoin="round">
          <path d="M27 37C31 10 58-8 82 2c15 6 24 17 28 35z" fill="#d8321f" />
          <rect x="20" y="30" width="80" height="14" rx="7" fill="#fff" />
          <circle cx="107" cy="38" r="8" fill="#fff" />
        </g>
      )}
    </svg>
  )
}
