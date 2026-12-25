export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

/** Única puerta de salida hacia el backend. La cookie de sesión viaja sola. */
export async function api<T>(path: string, method: Method = 'GET', body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('No hay conexión con el servidor. Inténtalo de nuevo.', 0)
  }

  if (!response.ok) throw new ApiError(await readError(response), response.status)
  return (response.status === 204 ? undefined : await response.json()) as T
}

async function readError(response: Response): Promise<string> {
  if (response.status === 429) return 'Demasiados intentos. Espera un minuto.'
  const detail = (await response.json().catch(() => null))?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    const fields = detail.map((error) => FIELD_NAMES[error.loc?.at(-1)] ?? error.loc?.at(-1))
    return `Revisa estos datos: ${[...new Set(fields)].join(', ')}.`
  }
  return 'Algo salió mal en el servidor. Inténtalo de nuevo.'
}

const FIELD_NAMES: Record<string, string> = {
  name: 'nombre',
  full_name: 'nombre',
  holder: 'titular',
  email: 'correo',
  password: 'contraseña',
  phone: 'celular',
  address: 'dirección',
  city: 'ciudad',
  card_number: 'número de tarjeta',
  bank: 'banco',
  brand: 'marca',
  category: 'categoría',
  description: 'descripción',
  price: 'precio',
  stock: 'unidades',
  image_url: 'imagen',
}
