import { Icon } from '../../shared/ui/Icon'
import {
  categories,
  categoryStyle,
  percent,
  dateLabel,
  type Transaction,
} from '../../domain/finance'
import { panel } from '../../shared/ui/styles'
import { EmptyMessage } from '../dashboard/Charts'
import { MobileTransaction } from './MobileTransaction'
import { PaymentButton, paymentIsChecked, type PaymentControls } from './PaymentControls'

export function Transactions({
  rows,
  income,
  display,
  recent,
  onAll,
  onEdit,
  paid,
  onPayment,
}: PaymentControls & {
  rows: Transaction[]
  income: number
  display: (v: number) => string
  recent?: boolean
  onAll?: () => void
  onEdit: (t: Transaction) => void
}) {
  const recurring = rows.filter((t) => t.ruleId)
  const recurringExpenses = recurring.filter((t) => t.paymentKey)
  const paidCount = recurringExpenses.filter((t) => paymentIsChecked(t, paid)).length
  const groups = recent
    ? [{ title: '', rows }]
    : [
        { title: 'Recorrente', rows: recurring },
        { title: 'Avulso', rows: rows.filter((t) => !t.ruleId) },
      ].filter((group) => group.rows.length > 0)
  const groupHeader = (title: string, count: number) => (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
      <span>{title}</span>
      <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-bold text-muted">
        {count}
      </span>
      {title === 'Recorrente' && recurringExpenses.length > 0 && (
        <span className="ml-auto text-sm font-medium text-muted">
          Despesas pagas: {paidCount}/{recurringExpenses.length}
        </span>
      )}
    </span>
  )
  return (
    <section className={`${panel} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 sm:px-6">
        <div>
          <h2 className="font-display text-lg font-extrabold tracking-tight">
            {recent ? 'Lançamentos recentes' : 'Movimentações do mês'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {recent
              ? 'Acompanhe as últimas movimentações do mês.'
              : `${rows.length} ${rows.length === 1 ? 'lançamento encontrado' : 'lançamentos encontrados'}`}
          </p>
        </div>
        {recent && (
          <button
            onClick={onAll}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-bold text-brand hover:bg-brand-soft"
          >
            Ver todos <Icon name="arrow" size={17} />
          </button>
        )}
      </div>
      {!recent && recurringExpenses.length > 0 && (
        <p className="flex flex-wrap gap-x-3 gap-y-1 border-t border-line bg-subtle px-5 py-2.5 text-sm text-muted lg:hidden">
          <span>← Marcar como pago</span>
          <span>Desmarcar →</span>
        </p>
      )}
      {rows.length ? (
        <>
          <div className="lg:hidden">
            {groups.map((group) => (
              <div key={group.title} className="border-t border-line">
                {group.title && (
                  <h3 className="border-b border-line bg-raised px-4 py-2.5 text-sm font-extrabold">
                    {groupHeader(group.title, group.rows.length)}
                  </h3>
                )}
                <ul className="divide-y divide-line">
                  {group.rows.map((t) => (
                    <MobileTransaction
                      key={t.id}
                      item={t}
                      income={income}
                      display={display}
                      onEdit={onEdit}
                      interactive={!recent}
                      paid={paid}
                      onPayment={onPayment}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <table className="hidden w-full text-left text-sm lg:table">
            <thead className="border-y border-line bg-subtle text-muted">
              <tr>
                <th scope="col" className="py-3 pl-6 font-semibold">
                  Descrição
                </th>
                <th scope="col" className="px-2 py-3 font-semibold">
                  Categoria
                </th>
                <th scope="col" className="px-2 py-3 font-semibold">
                  Data
                </th>
                <th scope="col" className="py-3 pr-2 text-right font-semibold">
                  Valor
                </th>
                <th scope="col" className="py-3 pr-5 text-right font-semibold">
                  % do salário
                </th>
                <th scope="col" className="py-3 pr-6 text-right font-semibold">
                  Pagamento
                </th>
              </tr>
            </thead>
            {groups.map((group) => (
              <tbody key={group.title}>
                {group.title && (
                  <tr className="border-y border-line bg-raised">
                    <th colSpan={6} scope="rowgroup" className="px-6 py-2.5">
                      {groupHeader(group.title, group.rows.length)}
                    </th>
                  </tr>
                )}
                {group.rows.map((t) => {
                  const cat = categories.find((c) => c.name === t.category)
                  const checked = paymentIsChecked(t, paid)
                  return (
                    <tr key={t.id} className="border-b border-line last:border-0 hover:bg-subtle">
                      <td className="py-1 pl-6">
                        <button
                          onClick={() => onEdit(t)}
                          className="flex min-h-12 items-center gap-3 rounded-lg text-left font-bold hover:text-brand"
                        >
                          <span
                            className="grid size-9 shrink-0 place-items-center rounded-[10px]"
                            style={categoryStyle(checked ? undefined : cat)}
                          >
                            <Icon
                              size={17}
                              name={
                                checked ? 'check' : t.ruleId ? 'repeat' : (cat?.icon ?? 'downLeft')
                              }
                            />
                          </span>
                          <span className="wrap-anywhere">
                            {t.name}
                            {recent && t.ruleId && (
                              <span
                                className={`block text-sm font-normal ${checked ? 'text-positive' : 'text-muted'}`}
                              >
                                {t.paymentKey ? (checked ? 'Pago' : 'Pendente') : 'Receita mensal'}
                              </span>
                            )}
                          </span>
                        </button>
                      </td>
                      <td className="px-2">
                        <span
                          className="rounded-full px-2.5 py-1 text-xs font-bold"
                          style={categoryStyle(cat)}
                        >
                          {t.category}
                        </span>
                      </td>
                      <td className="px-2 text-muted">{dateLabel(t.date)}</td>
                      <td
                        className={`py-2 pr-2 text-right font-bold ${t.kind === 'Receita' ? 'text-positive' : ''}`}
                      >
                        {t.kind === 'Receita' ? '+' : '−'} {display(t.value)}
                      </td>
                      <td className="py-2 pr-5 text-right text-muted">
                        {t.kind === 'Despesa' && income ? percent((t.value / income) * 100) : '—'}
                      </td>
                      <td className="py-1 pr-6 text-right text-muted">
                        {t.paymentKey ? (
                          <PaymentButton item={t} checked={checked} onPayment={onPayment} />
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            ))}
          </table>
        </>
      ) : (
        <div className="border-t border-line">
          <EmptyMessage>Nenhum lançamento para exibir.</EmptyMessage>
        </div>
      )}
    </section>
  )
}
