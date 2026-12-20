import { useState, type FormEvent } from 'react'
import { dueDate, type Transaction, type Recurrence, type Asset } from '../../domain/finance'
import { Dialog } from '../../shared/ui/Dialog'
import { PaymentControls, paymentIsChecked } from '../transactions/PaymentControls'
import { FinanceEditorForm, type Modal } from './FinanceEditorForm'

export type { Modal } from './FinanceEditorForm'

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
  saveTransaction: (transaction: Transaction, monthly: boolean, rule?: Recurrence) => void
  saveAsset: (asset: Asset, date?: string) => void
  remove: (id: string) => void
  month: string
}) {
  const transaction = modal.type === 'transaction' ? modal.item : undefined
  const rule = modal.type === 'transaction' ? modal.recurrence : undefined
  const [kind, setKind] = useState<Transaction['kind']>(transaction?.kind ?? 'Despesa')
  const [monthly, setMonthly] = useState(
    modal.type === 'transaction' && Boolean(modal.monthly || rule),
  )
  const [confirm, setConfirm] = useState(false)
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
    } else {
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
  }

  return (
    <Dialog title={`${modal.item ? 'Editar' : 'Adicionar'} ${label}`} onClose={close}>
      {transaction?.paymentKey && (
        <button
          type="button"
          className="mb-3 min-h-11 rounded-lg px-2 text-sm font-bold text-brand hover:bg-brand-soft"
          onClick={() => onPayment(transaction, !paymentIsChecked(transaction, paid))}
        >
          {paymentIsChecked(transaction, paid) ? 'Desmarcar pagamento' : 'Marcar como pago'}
        </button>
      )}
      <FinanceEditorForm
        modal={modal}
        kind={kind}
        onKindChange={setKind}
        monthly={monthly}
        onMonthlyChange={setMonthly}
        month={month}
        confirm={confirm}
        label={label}
        onSubmit={submit}
        onCancel={confirm ? () => setConfirm(false) : close}
        onConfirm={() => {
          if (confirm && modal.item) remove(modal.item.id)
          else setConfirm(true)
        }}
      />
    </Dialog>
  )
}
