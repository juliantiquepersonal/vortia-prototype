import type { ReactNode } from 'react'

const LIGHTS = ['#ff5a48', '#ffd35c', '#c8ff2e', '#7cc8ff']
const FLAKES = 26
const BULBS = 15

/** Noche con nieve y luces alrededor del formulario. Solo CSS, sin librerías. */
export function ChristmasScene({ children }: { children: ReactNode }) {
  return (
    <div className="christmas">
      <div className="christmas-decor" aria-hidden="true">
        {/* Posiciones repartidas con números primos: parecen al azar, pero no cambian al escribir. */}
        {Array.from({ length: FLAKES }, (_, index) => (
          <span
            key={index}
            className="flake"
            style={{
              left: `${(index * 37 + 5) % 100}%`,
              width: 4 + ((index * 7) % 7),
              animationDuration: `${7 + ((index * 5) % 8)}s`,
              animationDelay: `${-((index * 11) % 14)}s`,
            }}
          />
        ))}
        <div className="lights">
          {Array.from({ length: BULBS }, (_, index) => (
            <span
              key={index}
              style={{
                color: LIGHTS[index % LIGHTS.length],
                // El cable cuelga: más abajo en el centro que en las puntas.
                translate: `0 ${Math.sin((index / (BULBS - 1)) * Math.PI) * 26}px`,
                animationDelay: `${(index % 4) * 0.45}s`,
              }}
            />
          ))}
        </div>
        <svg className="lights-wire" viewBox="0 0 100 26" preserveAspectRatio="none">
          <path d="M0 0Q50 52 100 0" />
        </svg>
        <div className="snow-ground" />
      </div>
      {children}
    </div>
  )
}
