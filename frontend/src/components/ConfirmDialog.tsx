import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import { ErrorMessage } from './Feedback'
import { Icon } from './Icon'

interface Props {
  title: string
  icon?: ComponentProps<typeof Icon>['name']
  children: ReactNode
  confirmLabel: string
  cancelLabel: string
  pending: boolean
  error: Error | null
  onConfirm: () => void
  onClose: () => void
}

/** Modal para acciones que no se pueden deshacer. Se muestra mientras esté montado. */
export function ConfirmDialog({ title, icon = 'trash', children, confirmLabel, cancelLabel, pending, error, onConfirm, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="confirm"
      role="alertdialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      onClose={onClose}
    >
      <span className="confirm-icon">
        <Icon name={icon} />
      </span>
      <h2 id="confirm-title">{title}</h2>
      <div id="confirm-text">{children}</div>
      <ErrorMessage error={error} />
      <div className="confirm-buttons">
        {/* El foco empieza en la opción segura. */}
        <button className="button secondary" autoFocus onClick={() => dialog.current?.close()}>
          {cancelLabel}
        </button>
        <button className="button danger" disabled={pending} onClick={onConfirm}>
          {pending ? 'Un momento…' : confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
