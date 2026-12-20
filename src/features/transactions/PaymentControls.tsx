import { Icon } from '../../shared/ui/Icon'
import type { Transaction } from '../../domain/finance'

export type PaymentControls = {
  paid: ReadonlySet<string>
  onPayment: (t: Transaction, next: boolean) => void
}
export const paymentIsChecked = (t: Transaction, paid: ReadonlySet<string>) =>
  Boolean(t.paymentKey && paid.has(t.paymentKey))

export function PaymentButton({
  item,
  checked,
  onPayment,
}: {
  item: Transaction
  checked: boolean
  onPayment: PaymentControls['onPayment']
}) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      aria-label={`${checked ? 'Desmarcar pagamento' : 'Marcar como pago'}: ${item.name}`}
      title={checked ? 'Desmarcar pagamento' : 'Marcar como pago'}
      onClick={() => onPayment(item, !checked)}
      className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium ${checked ? 'text-negative hover:bg-negative-soft' : 'text-positive hover:bg-positive-soft'}`}
    >
      <Icon name={checked ? 'undo' : 'check'} size={19} />
    </button>
  )
}
