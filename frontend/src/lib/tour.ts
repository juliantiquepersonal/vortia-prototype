import type { DriveStep } from 'driver.js'

const STEPS: { target: string; title: string; description: string }[] = [
  { target: 'search', title: 'Busca lo que quieras', description: 'Escribe un producto, una marca o una categoría.' },
  { target: 'catalog', title: 'Explora el catálogo', description: 'Aquí están todos los productos, con filtros y orden por precio.' },
  { target: 'categories', title: 'Elige una categoría', description: 'Toca una para ver solo esos productos.' },
  { target: 'filters', title: 'Ajusta los resultados', description: 'Ordena y filtra por precio, marca, color y más.' },
  { target: 'favorites', title: 'Guarda tus favoritos', description: 'Toca el corazón de un producto y lo encontrarás aquí.' },
  { target: 'cart', title: 'Revisa tu carrito', description: 'Cambia cantidades y finaliza la compra. El pago es simulado.' },
  { target: 'profile', title: 'Tu cuenta', description: 'Guarda tu dirección y sigue el estado de tus pedidos.' },
  { target: 'assistant', title: 'Aquí me encuentras', description: 'Tócame si tienes dudas o quieres repetir el recorrido.' },
]

/** El menú cambia entre escritorio y móvil: se usa el elemento que esté visible. */
function findVisible(target: string) {
  return [...document.querySelectorAll(`[data-tour="${target}"]`)].find(
    (element) => element.getClientRects().length > 0,
  )
}

export async function startTour() {
  // driver.js se descarga solo cuando alguien pide el recorrido.
  const [{ driver }] = await Promise.all([import('driver.js'), import('driver.js/dist/driver.css')])

  const steps = STEPS.flatMap(({ target, title, description }): DriveStep[] => {
    const element = findVisible(target)
    return element ? [{ element, popover: { title, description } }] : []
  })

  driver({
    steps,
    popoverClass: 'volta-tour',
    animate: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    showProgress: true,
    progressText: '{{current}} de {{total}}',
    nextBtnText: 'Siguiente',
    prevBtnText: 'Anterior',
    doneBtnText: 'Terminar',
    stagePadding: 6,
    stageRadius: 14,
    overlayColor: '#14170f',
    overlayOpacity: 0.65,
  }).drive()
}
