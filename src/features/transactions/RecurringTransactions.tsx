import { Icon } from '../../shared/ui/Icon'
import { type Transaction, dateLabel } from '../../domain/finance'
import { panel, control } from '../../shared/ui/styles'
import { EmptyMessage } from '../dashboard/Charts'
import { paymentIsChecked } from './PaymentControls'

export function RecurringTransactions({
  rows,
  display,
  onAdd,
  onEdit,
  paid,
}: {
  rows: Transaction[]
  display: (n: number) => string
  onAdd: () => void
  onEdit: (t: Transaction) => void
  paid: ReadonlySet<string>
}) {
  const groups = (['Receita', 'Despesa'] as const)
    .map((kind) => ({ kind, rows: rows.filter((t) => t.kind === kind) }))
    .filter((group) => group.rows.length)
  return (
    <section className={`${panel} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
        <div>
          <h2 className="font-display text-lg font-extrabold tracking-tight">
            Recorrências do mês
          </h2>
          <p className="mt-1 text-sm text-muted">Receitas e despesas que se repetem.</p>
        </div>
        <button className={`${control} text-brand`} onClick={onAdd}>
          <Icon name="plus" size={17} /> Nova recorrência
        </button>
      </div>
      {!rows.length && (
        <div className="border-t border-line">
          <EmptyMessage>Nenhuma recorrência neste mês.</EmptyMessage>
        </div>
      )}
      {groups.map((group) => (
        <div key={group.kind} className="border-t border-line">
          <h3 className="flex flex-wrap justify-between gap-x-3 gap-y-1 border-b border-line bg-raised px-4 py-2.5 text-sm font-bold sm:px-6">
            <span>{group.kind === 'Receita' ? 'Receitas' : 'Despesas'}</span>
            <span className={group.kind === 'Receita' ? 'text-positive' : 'text-muted'}>
              {display(group.rows.reduce((sum, t) => sum + t.value, 0))}
            </span>
          </h3>
          <ul className="divide-y divide-line">
            {group.rows.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => onEdit(t)}
                  className="flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-canvas sm:px-6"
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-xl ${t.kind === 'Receita' ? 'bg-positive-soft text-positive' : 'bg-brand-soft text-brand-fg'}`}
                  >
                    <Icon name={t.kind === 'Receita' ? 'downLeft' : 'repeat'} size={17} />
                  </span>
                  <span className="min-w-0 grow wrap-anywhere">
                    <strong className="block">{t.name}</strong>
                    <span className="text-muted">
                      {t.category} · {dateLabel(t.date)}
                      {paymentIsChecked(t, paid) ? ' · Pago' : ''}
                    </span>
                  </span>
                  <strong className="max-w-[35%] text-right wrap-anywhere">
                    {display(t.value)}
                  </strong>
                  <Icon name="chevron" size={15} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
