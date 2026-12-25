import type { ReactNode } from 'react'
import { Icon } from './Icon'

export const Loading = () => (
  <div className="notice" role="status" aria-label="Cargando">
    <span className="loading-bolt">
      <Icon name="bolt" filled />
    </span>
  </div>
)

export const ProductSkeletons = ({ count }: { count: number }) => (
  <div className="grid" role="status" aria-label="Cargando productos">
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="skeleton" />
    ))}
  </div>
)

export const ErrorMessage = ({ error }: { error: Error | null }) =>
  error && (
    <p className="error" role="alert">
      {error.message}
    </p>
  )

export const Empty = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="notice">
    <h2>{title}</h2>
    {children}
  </div>
)
