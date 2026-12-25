import { Link } from 'react-router'
import { Empty } from '../components/Feedback'

export const NotFound = () => (
  <Empty title="No encontramos esta página">
    <Link className="button" to="/">
      Volver al inicio
    </Link>
  </Empty>
)

export const CrashPage = () => (
  <Empty title="Algo salió mal">
    <button className="button" onClick={() => location.reload()}>
      Recargar la página
    </button>
  </Empty>
)
