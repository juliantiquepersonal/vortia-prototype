import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import { Icon } from './Icon'

type IconName = ComponentProps<typeof Icon>['name']

interface Shared {
  icon: IconName
  /** Se muestra al pasar el cursor y lo leen los lectores de pantalla. */
  label: string
  danger?: boolean
}

const className = (danger?: boolean) => (danger ? 'icon-action danger' : 'icon-action')

interface ButtonProps extends ComponentProps<'button'>, Shared {
  /** Texto corto visible en la cabecera cuando hay espacio. */
  caption?: string
}

export function IconButton({ icon, label, danger, caption, ...props }: ButtonProps) {
  return (
    <button type="button" className={className(danger)} aria-label={label} title={label} {...props}>
      <Icon name={icon} />
      {caption && <span className="caption">{caption}</span>}
    </button>
  )
}

export function IconLink({ icon, label, danger, ...props }: Shared & ComponentProps<typeof Link>) {
  return (
    <Link className={className(danger)} aria-label={label} title={label} {...props}>
      <Icon name={icon} />
    </Link>
  )
}
