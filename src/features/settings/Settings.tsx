import { googleLoginUrl, type Account } from '../../shared/services/api'
import { useEffect, useRef } from 'react'
import { Icon } from '../../shared/ui/Icon'
import { control } from '../../shared/ui/styles'

export type Theme = 'light' | 'dark'
export const systemTheme = '(prefers-color-scheme: dark)'
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="19" height="19" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11a9.4 9.4 0 0 1-4.08 6.17v5.13h6.61c3.86-3.55 6.08-8.79 6.08-14.8Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.51 0 10.13-1.82 13.53-4.74l-6.61-5.13c-1.82 1.22-4.15 1.96-6.92 1.96-5.32 0-9.83-3.59-11.44-8.42H5.74v5.29A20.4 20.4 0 0 0 24 44Z"
      />
      <path
        fill="#FBBC05"
        d="M12.56 27.67a12.2 12.2 0 0 1 0-7.34v-5.29H5.74a20.15 20.15 0 0 0 0 17.92l6.82-5.29Z"
      />
      <path
        fill="#EA4335"
        d="M24 11.91c3 0 5.69 1.03 7.81 3.06l5.86-5.86C34.12 5.81 29.49 4 24 4A20.4 20.4 0 0 0 5.74 15.04l6.82 5.29c1.61-4.83 6.12-8.42 11.44-8.42Z"
      />
    </svg>
  )
}

function AccountPreview({ account, onLogout }: { account: Account | null; onLogout: () => void }) {
  return (
    <section aria-labelledby="settings-account" className="mb-5">
      <h3 id="settings-account" className="mb-2.5 text-sm font-bold">
        Conta
      </h3>
      <div className="rounded-2xl border border-line bg-subtle p-3.5">
        <div className="mb-3 flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-fg">
            <Icon name="person" size={19} />
          </span>
          <div className="min-w-0 text-sm">
            <p className="font-bold">{account?.name ?? 'Acesso à conta'}</p>
            <p className="mt-0.5 text-muted">
              {account ? (account.email ?? 'Conta conectada') : 'Modo local'}
            </p>
          </div>
        </div>
        {account ? (
          <button type="button" className={`${control} w-full`} onClick={onLogout}>
            Sair da conta
          </button>
        ) : (
          <a href={googleLoginUrl} className={`${control} w-full`}>
            <GoogleMark /> Entrar com Google
          </a>
        )}
      </div>
    </section>
  )
}

export function Settings({
  account,
  onLogout,
  theme,
  setTheme,
  hidden,
  setHidden,
  onClose,
}: {
  account: Account | null
  onLogout: () => void
  theme: Theme | null
  setTheme: (theme: Theme | null) => void
  hidden: boolean
  setHidden: (hidden: boolean) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  function close() {
    ref.current?.close()
    onClose()
  }
  return (
    <dialog
      ref={ref}
      id="settings"
      aria-labelledby="settings-title"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      className="m-0 mt-auto max-h-[calc(100dvh-1rem)] w-full max-w-none overflow-auto rounded-t-[28px] border border-line bg-surface px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink shadow-2xl backdrop:bg-scrim sm:m-auto sm:max-w-md sm:rounded-[22px] sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-fg">
            <Icon name="person" size={21} />
          </span>
          <h2 id="settings-title" className="font-display text-xl font-extrabold tracking-tight">
            Configurações
          </h2>
        </div>
        <button
          type="button"
          autoFocus
          aria-label="Fechar configurações"
          className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-raised"
          onClick={close}
        >
          <Icon name="close" />
        </button>
      </div>
      <AccountPreview account={account} onLogout={onLogout} />
      <fieldset className="grid gap-2.5 border-t border-line pt-4">
        <legend className="sr-only">Aparência</legend>
        <p className="text-sm font-bold">Aparência</p>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-track p-1">
          {(
            [
              { label: 'Sistema', value: null },
              { label: 'Claro', value: 'light' },
              { label: 'Escuro', value: 'dark' },
            ] as const
          ).map((option) => (
            <button
              type="button"
              key={option.label}
              aria-pressed={theme === option.value}
              onClick={() => setTheme(option.value)}
              className={`min-h-11 rounded-lg px-1.5 text-sm font-bold ${theme === option.value ? 'bg-surface text-brand shadow-xs' : 'text-muted hover:bg-surface/60'}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>
      <button
        type="button"
        role="switch"
        aria-checked={hidden}
        aria-labelledby="settings-privacy"
        onClick={() => setHidden(!hidden)}
        className="mt-4 flex min-h-14 w-full items-center justify-between gap-4 rounded-xl px-2 py-2 text-left hover:bg-subtle"
      >
        <span id="settings-privacy" className="text-sm font-bold">
          Ocultar valores
        </span>
        <span
          aria-hidden="true"
          className={`flex h-6 w-10 shrink-0 items-center rounded-full px-1 ${hidden ? 'justify-end bg-accent' : 'justify-start border border-input-line bg-track'}`}
        >
          <span className={`size-4 rounded-full ${hidden ? 'bg-white' : 'bg-muted'}`} />
        </span>
      </button>
      <p className="mt-3 text-sm text-muted">As preferências são salvas neste navegador.</p>
    </dialog>
  )
}
