import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { startTour } from '../lib/tour'
import { IconButton } from './IconAction'
import { Voltita } from './Voltita'

const SEEN_KEY = 'volta-greeting-seen'

const TOPICS = [
  {
    question: '¿Cómo pago?',
    answer: 'Con tarjeta, PSE, Nequi o contra entrega. Todos los pagos son simulados, así que no uses datos reales.',
    link: { to: '/carrito', label: 'Ir al carrito' },
  },
  {
    question: '¿Dónde está mi pedido?',
    answer: 'En Mis pedidos ves cada cambio de estado, desde que lo creas hasta que llega.',
    link: { to: '/pedidos', label: 'Ver mis pedidos' },
  },
  {
    question: '¿Cuánto cuesta el envío?',
    answer: 'Es gratis desde $200.000. Para compras menores cuesta $15.000.',
    link: { to: '/catalogo', label: 'Ver el catálogo' },
  },
  {
    question: 'Busco un regalo',
    answer: 'Encontré opciones por menos de $300.000 que están disponibles ahora.',
    link: { to: '/catalogo?max_price=300000&in_stock=true', label: 'Ver opciones' },
  },
]

/** Ayuda guiada con respuestas fijas; no usa inteligencia artificial. */
export function Assistant() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [topic, setTopic] = useState<(typeof TOPICS)[number] | null>(null)
  const [greeting, setGreeting] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  // Saluda una sola vez por navegador, después de la animación de entrada.
  useEffect(() => {
    if (localStorage.getItem(SEEN_KEY)) return
    const timer = setTimeout(() => setGreeting(true), 2200)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const dismissGreeting = () => {
    localStorage.setItem(SEEN_KEY, 'true')
    setGreeting(false)
  }
  const tour = () => {
    dismissGreeting()
    setOpen(false)
    void startTour()
  }

  // En el pago no se muestra, para no tapar el formulario.
  if (pathname === '/finalizar-compra') return null

  return (
    <div className="assistant">
      <AnimatePresence>
        {open && (
          <motion.section
            key="panel"
            className="assistant-panel"
            aria-label="Ayuda de Voltita"
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          >
            <h2>{topic ? topic.question : 'Hola, soy Voltita'}</h2>
            {topic ? (
              <>
                <p aria-live="polite">{topic.answer}</p>
                <Link className="button accent" to={topic.link.to} onClick={() => setOpen(false)}>
                  {topic.link.label}
                </Link>
                <IconButton icon="back" label="Ver otras preguntas" onClick={() => setTopic(null)} />
              </>
            ) : (
              <>
                <p>¿En qué te ayudo?</p>
                <button className="button accent" onClick={tour}>
                  Mostrarme la tienda
                </button>
                {TOPICS.map((item) => (
                  <button key={item.question} className="topic" onClick={() => setTopic(item)}>
                    {item.question}
                  </button>
                ))}
              </>
            )}
          </motion.section>
        )}
        {greeting && !open && (
          <motion.div
            key="greeting"
            className="assistant-greeting"
            role="status"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <button className="greeting-text" onClick={tour}>
              ¿Primera vez? Te muestro la tienda
            </button>
            <IconButton icon="close" label="Cerrar saludo" onClick={dismissGreeting} />
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        ref={button}
        className="assistant-button"
        data-tour="assistant"
        aria-label={open ? 'Cerrar la ayuda' : 'Abrir la ayuda de Voltita'}
        aria-expanded={open}
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 1 }}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => {
          dismissGreeting()
          setTopic(null)
          setOpen(!open)
        }}
      >
        <Voltita />
      </motion.button>
    </div>
  )
}
