# Volta

Prototipo académico de una tienda de tecnología: React, FastAPI y PostgreSQL en Docker. Los productos y los pagos son ficticios.

## Ejecutar

Necesitas Docker Desktop abierto. En PowerShell, desde esta carpeta:

```powershell
Copy-Item .env.example .env
docker compose up --build -d
```

| Qué | Dirección |
|---|---|
| Tienda | http://localhost:5173 |
| Documentación de la API | http://localhost:8000/docs |

El administrador inicial es `admin@volta.com` con contraseña `Admin12345` (se cambia en `.env` antes del primer arranque). Los clientes se registran desde la tienda.

```powershell
docker compose logs -f backend   # ver registros
docker compose down              # detener
docker compose down -v           # detener y BORRAR la base de datos
```

### Desarrollo y versión final

`docker compose up` usa el modo desarrollo: al guardar en `frontend/src` o `backend/app`, los cambios se aplican solos. Si cambias dependencias o archivos de configuración, agrega `--build`.

Para probar la versión final, compilada y servida con Nginx en http://localhost:8080:

```powershell
docker compose -f docker-compose.yml up --build -d
```

Para volver a desarrollo, ejecuta `docker compose up --build -d`.

### Usar la base de Neon en local

Con los datos de conexión en `.env.vercel` (no se sube a Git):

```powershell
docker compose -f docker-compose.yml -f docker-compose.override.yml -f docker-compose.neon.yml up --build -d backend frontend
```

Para volver a la base local: `docker compose up -d`.

## Estructura

```text
data/
  products.json       Catálogo inicial (al arrancar se agregan los que falten)
  order_trace.json    Bitácora de pedidos (se crea con la primera compra)
backend/app/
  core/               Configuración, base de datos, seguridad y dependencias
  models/             Tablas (SQLAlchemy)
  schemas/            Datos de entrada y salida (Pydantic)
  routers/            Rutas HTTP
  services/           Reglas del negocio
  payments/           Patrones Strategy y Factory
frontend/src/
  pages/              Una pantalla por archivo
  components/         Piezas reutilizables
  hooks/              Sesión, favoritos y detalle del carrito
  context/            Estado del carrito
  services/           Llamadas a la API
  lib/                Utilidades
```

Una petición recorre: página → servicio del frontend → router → servicio del backend → modelo.

## Interfaz

- **Animaciones:** `motion` (antes Framer Motion). Se reducen si el sistema del usuario pide menos movimiento.
- **Recorrido guiado:** `driver.js`, con los pasos en `frontend/src/lib/tour.ts`. Cada paso busca un elemento con el atributo `data-tour`.
- **Voltita:** la mascota SVG responde preguntas frecuentes con textos fijos de `components/Assistant.tsx`; no usa inteligencia artificial.
- **Navidad:** el ingreso cambia de aspecto del 1 de diciembre al 6 de enero. Las fechas están en `frontend/src/lib/season.ts`.
- **Imágenes:** fotos WebP en `frontend/public/products`. Su origen y licencia están en [IMAGES.md](IMAGES.md).

Para sumar un producto inicial, agrégalo a `data/products.json` y reinicia el backend. También puedes crearlo desde el panel.

## Pagos simulados

- **Strategy:** cada método (tarjeta, PSE, Nequi y contra entrega) es una clase con el mismo método `pay()`.
- **Factory:** `PaymentFactory` elige la clase según el método recibido, así que el servicio de pedidos no necesita saber cuál es.

Una tarjeta terminada en `0000` se rechaza; cualquier otra de 16 dígitos se aprueba. El número completo nunca se guarda.

La traza queda en la tabla `order_events` y se copia a `data/order_trace.json`. La tabla es la fuente de verdad.

```text
creado → pagado o pago al recibir → en preparación → enviado → entregado
       → rechazado
```

Un pedido se puede cancelar antes de enviarse, y sus productos vuelven al inventario.

## Requerimientos

| Código | Dónde se refleja |
|---|---|
| RF1 Usuarios y perfil | Registro, ingreso, cierre de sesión y edición del perfil |
| RF2 Catálogo | Catálogo, detalle y panel para crear, editar y eliminar |
| RF3 Búsqueda y filtrado | Texto, categoría, marca, color, rango de precio, disponibilidad, beneficios y orden, con conteos por opción |
| RF4 Carrito y pago | Carrito, datos de entrega y cuatro pagos simulados |
| RF5 Favoritos y pedidos | Lista de favoritos y línea de tiempo por pedido |
| RNF1 Rendimiento | Paginación, índices, caché de consultas y carga diferida de páginas |
| RNF2 Escalabilidad | Capas separadas, sesión sin estado en el servidor y pagos extensibles |
| RNF3 Seguridad | Contraseñas con scrypt, cookie HttpOnly, roles, validación y límite de intentos |
| RNF4 Experiencia | Diseño adaptable, uso con teclado y mensajes de carga, vacío y error |

Límites del prototipo: las tablas se crean al arrancar, sin migraciones, y la bitácora JSON supone un solo proceso del backend.
