import { period, type Contribution, type PortfolioValuation } from './finance'

export function historyMonths(
  contributions: Contribution[],
  valuations: PortfolioValuation[],
  now = new Date(),
  all = false,
) {
  const current = period(now)
  const dates = [...contributions.map((c) => c.date.slice(0, 7)), ...valuations.map((v) => v.month)]
    .filter((m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m) && m <= current)
    .sort()
  const [year, month] = current.split('-').map(Number)
  const start = all && dates.length ? dates[0] : period(new Date(year, month - 12, 1))
  const [startYear, startMonth] = start.split('-').map(Number)
  const count = Math.min(1200, (year - startYear) * 12 + month - startMonth + 1)
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(year, month - count + i, 1)
    const key = period(date)
    const valuation = valuations.find((v) => v.month === key)
    return {
      key,
      label: new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit' }).format(date),
      contribution:
        contributions
          .filter((c) => c.date.startsWith(key))
          .reduce((sum, c) => sum + Math.round(c.amount * 100), 0) / 100,
      valuation: valuation?.value,
    }
  })
}
