import {
  categories,
  monthName,
  occurrence,
  period,
  type Asset,
  type Recurrence,
  type Transaction,
} from './finance'

export function selectFinanceView(
  transactions: Transaction[],
  rules: Recurrence[],
  assets: Asset[],
  month: string,
) {
  const recurringFor = (key: string) =>
    rules
      .filter((rule) => rule.start.slice(0, 7) <= key && (!rule.until || key < rule.until))
      .map((rule) => occurrence(rule, key))
  const transactionsFor = (key: string) => [
    ...transactions.filter((t) => t.date.startsWith(key)),
    ...recurringFor(key),
  ]
  const totals = (key: string) =>
    transactionsFor(key).reduce(
      (sum, t) => {
        if (t.kind === 'Receita') {
          sum.income += t.value
          if (t.category === 'Salário') sum.salary += t.value
        } else sum.expenses += t.value
        return sum
      },
      { income: 0, expenses: 0, salary: 0 },
    )
  const { income, expenses, salary } = totals(month)
  const rows = transactionsFor(month).sort((a, b) => b.date.localeCompare(a.date))
  const recurring = recurringFor(month).sort((a, b) => a.date.localeCompare(b.date))
  const groups = categories.map((c) => ({
    ...c,
    value: rows
      .filter((t) => t.kind === 'Despesa' && t.category === c.name)
      .reduce((s, t) => s + t.value, 0),
  }))
  const selectedDate = new Date(`${month}-01T12:00:00`)
  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 5 + i, 1)
    return { label: monthName(date).slice(0, 3), ...totals(period(date)) }
  })
  const totalInvested = assets.reduce((s, a) => s + a.invested, 0)
  return { income, expenses, salary, rows, recurring, groups, months, totalInvested }
}
