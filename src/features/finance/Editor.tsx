import { TransactionFields } from './TransactionFields'
import { AssetFields } from './AssetFields'
import { dueDate } from '../../domain/finance'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from '../../shared/ui/Icon'
import { type Transaction, type Recurrence, type Asset } from '../../domain/finance'
import { control, primary, field } from '../../shared/ui/styles'
import { PaymentControls, paymentIsChecked } from '../transactions/PaymentControls'

export type Modal =
  | { type: 'transaction'; item?: Transaction; monthly?: boolean; recurrence?: Recurrence }
  | { type: 'asset'; item?: Asset }
export function Editor({
  modal,
  close,
  saveTransaction,
  saveAsset,
  remove,
  month,
  paid,
  onPayment,
}: PaymentControls & {
  modal: Modal
  close: () => void
  saveTransaction: (t: Transaction, monthly: boolean, rule?: Recurrence) => void
  saveAsset: (a: Asset, date?: string) => void
  remove: (id: string) => void
  month: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [kind, setKind] = useState<Transaction['kind']>(
    modal.type === 'transaction' ? (modal.item?.kind ?? 'Despesa') : 'Despesa',
  )
  const [confirm, setConfirm] = useState(false)
  const rule = modal.type === 'transaction' ? modal.recurrence : undefined
  const [monthly, setMonthly] = useState(
    modal.type === 'transaction' && Boolean(modal.monthly || rule),
  )
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => {
      dialog?.close()
    }
  }, [])
  const transaction = modal.type === 'transaction' ? modal.item : undefined
  const checked = transaction ? paymentIsChecked(transaction, paid) : false
  const asset = modal.type === 'asset' ? modal.item : undefined
  const label =
    modal.type === 'transaction'
      ? monthly
        ? `${kind.toLowerCase()} recorrente`
        : 'lançamento'
      : 'ativo'
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (key: string) => String(data.get(key) ?? '').trim()
    if (!text('name') || (modal.type === 'asset' && !text('ticker'))) return
    const id = modal.item?.id ?? crypto.randomUUID()
    if (modal.type === 'transaction') {
      const date = rule ? dueDate(month, Number(text('day'))) : text('date')
      saveTransaction(
        {
          id,
          kind,
          name: text('name'),
          value: Number(data.get('value')),
          category: text('category'),
          date,
        },
        monthly,
        rule && { ...rule, start: `${month}-${String(Number(text('day'))).padStart(2, '0')}` },
      )
    } else
      saveAsset(
        {
          id,
          name: text('name'),
          ticker: text('ticker').toUpperCase(),
          type: text('assetType'),
          invested: Number(data.get('invested')),
        },
        text('contributionDate') || undefined,
      )
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="editor-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      className="m-0 mt-auto max-h-[calc(100dvh-1rem)] w-full max-w-none overflow-auto rounded-t-[28px] border border-line bg-surface px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink shadow-2xl backdrop:bg-scrim sm:m-auto sm:max-w-md sm:rounded-[22px] sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="editor-title" className="font-display text-xl font-extrabold">
          {modal.item ? 'Editar' : 'Adicionar'} {label}
        </h2>
        <button
          aria-label="Fechar"
          className="grid size-11 place-items-center rounded-xl hover:bg-canvas"
          onClick={close}
        >
          <Icon name="close" />
        </button>
      </div>
      {transaction?.paymentKey && (
        <button
          type="button"
          className="mb-3 min-h-11 rounded-lg px-2 text-sm font-bold text-brand hover:bg-brand-soft"
          onClick={() => onPayment(transaction, !checked)}
        >
          {checked ? 'Desmarcar pagamento' : 'Marcar como pago'}
        </button>
      )}
      <form
        onSubmit={submit}
        className="grid gap-3 text-sm font-semibold max-sm:[&_input:not([type=checkbox])]:text-base max-sm:[&_select]:text-base"
      >
        {modal.type === 'transaction' && !rule && (
          <label className="grid gap-1.5">
            Tipo
            <select
              className={field}
              value={kind}
              onChange={(e) => setKind(e.target.value as Transaction['kind'])}
            >
              <option>Despesa</option>
              <option>Receita</option>
            </select>
          </label>
        )}
        <label className="grid gap-1.5">
          Nome
          <input
            name="name"
            required
            pattern=".*\S.*"
            maxLength={72}
            className={field}
            placeholder={
              modal.type === 'asset'
                ? 'Ex.: Tesouro Selic'
                : kind === 'Receita'
                  ? 'Ex.: Salário mensal'
                  : 'Ex.: Supermercado'
            }
            defaultValue={modal.item?.name}
          />
        </label>
        {modal.type === 'transaction' ? (
          <TransactionFields
            kind={kind}
            transaction={transaction}
            rule={rule}
            monthly={monthly}
            initiallyMonthly={modal.monthly}
            setMonthly={setMonthly}
            month={month}
          />
        ) : (
          <AssetFields asset={asset} />
        )}
        {confirm && (
          <p role="status" className="rounded-lg bg-negative-soft p-3 text-negative">
            {rule
              ? 'Encerrar a partir do mês selecionado? Os meses anteriores serão mantidos.'
              : `Excluir este ${label}? Esta ação não pode ser desfeita.`}
          </p>
        )}
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          {modal.item && (
            <button
              type="button"
              className={`${control} mr-auto text-negative`}
              onClick={() => (confirm ? remove(modal.item!.id) : setConfirm(true))}
            >
              {rule
                ? confirm
                  ? 'Confirmar encerramento'
                  : 'Encerrar'
                : confirm
                  ? 'Confirmar exclusão'
                  : 'Excluir'}
            </button>
          )}
          <button
            type="button"
            className={control}
            onClick={confirm ? () => setConfirm(false) : close}
          >
            Cancelar
          </button>
          {!confirm && (
            <button type="submit" className={primary}>
              Salvar
            </button>
          )}
        </div>
        <p className="text-sm font-normal text-muted">Os registros são salvos ao confirmar.</p>
      </form>
    </dialog>
  )
}
