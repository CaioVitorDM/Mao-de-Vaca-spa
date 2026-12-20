import type { ReactNode } from 'react'
import type { useFinanceApp } from '../hooks/useFinanceApp'
import { InvestmentHistory } from '../../features/investments/InvestmentHistory'
import { Portfolio } from '../../features/investments/Portfolio'
import { RecurringTransactions } from '../../features/transactions/RecurringTransactions'
import { Metric, Donut, Flow } from '../../features/dashboard/Charts'
import { Transactions } from '../../features/transactions/Transactions'
import { Icon } from '../../shared/ui/Icon'
import { percent } from '../../domain/finance'
import { panel, field } from '../../shared/ui/styles'

export function FinancePageContent({ app }: { app: ReturnType<typeof useFinanceApp> }) {
  const {
    portfolio,
    overview,
    display,
    totalInvested,
    assets,
    setModal,
    addHistoricalContribution,
    removeContribution,
    contributions,
    valuations,
    saveValuation,
    removeValuation,
    income,
    expenses,
    salary,
    hidden,
    navigate,
    recurring,
    recurringIncome,
    recurringExpenses,
    groups,
    months,
    rows,
    showAll,
    editTransaction,
    onPayment,
    paid,
    recurringView,
    setRecurringView,
    addRecurring,
    query,
    setQuery,
    filter,
    setFilter,
  } = app
  let content: ReactNode
  if (portfolio)
    content = (
      <>
        <div className="grid grid-cols-2 sm:grid-cols-1">
          <Metric
            label="Total aportado"
            value={display(totalInvested)}
            detail={`${assets.length} ${assets.length === 1 ? 'ativo' : 'ativos'} na carteira`}
            icon="wallet"
            variant="hero"
          />
        </div>
        <Portfolio
          assets={assets}
          totalInvested={totalInvested}
          display={display}
          onEdit={(item) => setModal({ type: 'asset', item })}
        />
        <InvestmentHistory
          assets={assets}
          addHistoricalContribution={addHistoricalContribution}
          removeContribution={removeContribution}
          contributions={contributions}
          valuations={valuations}
          display={display}
          saveValuation={saveValuation}
          removeValuation={removeValuation}
        />
      </>
    )
  else if (overview)
    content = (
      <>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
          <Metric
            label="Saldo do mês"
            value={display(income - expenses)}
            detail="Receitas menos despesas"
            icon="wallet"
            variant="hero"
          />
          <Metric
            label="Receitas do mês"
            value={display(income)}
            detail="Total de entradas"
            icon="downLeft"
            variant="green"
          />
          <Metric
            label="Despesas do mês"
            value={display(expenses)}
            detail={
              salary ? `${percent((expenses / salary) * 100)} do salário` : 'Sem salário cadastrado'
            }
            icon="in"
            variant="rose"
          />
          <div className="hidden sm:contents">
            <Metric
              label="Investimentos"
              value={display(totalInvested)}
              detail="Total aportado"
              icon="trend"
            />
          </div>
        </div>
        <button
          onClick={() => navigate('Lançamentos', true)}
          className={`${panel} flex min-h-[72px] w-full min-w-0 items-center gap-3 px-3.5 py-3 text-left hover:border-brand sm:px-5`}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-fg">
            <Icon name="repeat" size={19} />
          </span>
          <span className="min-w-0 grow">
            <strong className="block text-sm">Recorrências</strong>
            <span className="text-sm text-muted">
              {recurring.length
                ? `${recurring.length} neste mês`
                : 'Configurar lançamentos mensais'}
            </span>
          </span>
          {recurring.length > 0 && (
            <span className="max-w-[44%] text-right text-sm font-bold wrap-anywhere">
              {recurringIncome > 0 && (
                <span className="block text-positive">
                  <span className="sr-only">Receitas recorrentes: </span>+{' '}
                  {display(recurringIncome)}
                </span>
              )}
              {recurringExpenses > 0 && (
                <span className="block">
                  <span className="sr-only">Despesas recorrentes: </span>−{' '}
                  {display(recurringExpenses)}
                </span>
              )}
            </span>
          )}
          <span className="text-brand">
            <Icon name="chevron" size={17} />
          </span>
        </button>
        <div className="grid gap-5 lg:grid-cols-2">
          <Donut groups={groups} total={expenses} display={display} />
          <Flow months={months} display={display} hidden={hidden} />
        </div>
        <Transactions
          rows={rows.slice(0, 4)}
          income={salary}
          display={display}
          recent
          onAll={showAll}
          onEdit={editTransaction}
          paid={paid}
          onPayment={onPayment}
        />
      </>
    )
  else
    content = (
      <>
        <div
          className="grid grid-cols-2 gap-1 rounded-[14px] border border-line bg-track p-1 sm:max-w-sm"
          aria-label="Visualização de lançamentos"
          role="group"
        >
          {(
            [
              ['Todos', false],
              ['Recorrentes', true],
            ] as const
          ).map(([label, isRecurring]) => (
            <button
              key={label}
              aria-pressed={recurringView === isRecurring}
              onClick={() => setRecurringView(isRecurring)}
              className={`min-h-11 rounded-[10px] px-2 text-sm font-bold ${recurringView === isRecurring ? 'bg-surface text-brand shadow-xs' : 'text-muted hover:bg-surface/60'}`}
            >
              {label}
            </button>
          ))}
        </div>
        {recurringView ? (
          <RecurringTransactions
            rows={recurring}
            display={display}
            onAdd={addRecurring}
            onEdit={editTransaction}
            paid={paid}
          />
        ) : (
          <>
            <div className="flex flex-wrap gap-3">
              <label className="relative min-w-0 grow sm:max-w-sm">
                <span className="sr-only">Buscar lançamento</span>
                <span className="pointer-events-none absolute top-3 left-3 text-muted">
                  <Icon name="search" size={18} />
                </span>
                <input
                  className={`${field} pl-10`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar lançamento"
                />
              </label>
              <select
                aria-label="Filtrar por tipo"
                className={`${field} w-auto`}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option>Todos os tipos</option>
                <option>Receita</option>
                <option>Despesa</option>
              </select>
            </div>
            <Transactions
              rows={rows.filter(
                (t) =>
                  (filter === 'Todos os tipos' || t.kind === filter) &&
                  `${t.name} ${t.category}`
                    .toLocaleLowerCase('pt-BR')
                    .includes(query.trim().toLocaleLowerCase('pt-BR')),
              )}
              income={salary}
              display={display}
              onEdit={editTransaction}
              paid={paid}
              onPayment={onPayment}
            />
          </>
        )}
      </>
    )
  return content
}
