import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'

export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-0 mt-auto max-h-[calc(100dvh-1rem)] w-full max-w-none overflow-auto rounded-t-[28px] border border-line bg-surface px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink shadow-2xl backdrop:bg-scrim sm:m-auto sm:max-w-md sm:rounded-[22px] sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="dialog-title" className="font-display text-xl font-extrabold">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Fechar"
          className="grid size-11 place-items-center rounded-xl hover:bg-canvas"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
