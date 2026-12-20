import { period, type Contribution } from './finance.ts'

export function historyMonths(
  contributions: Contribution[],
  totalInvested: number,
  now = new Date(),
  all = false,
) {
  const current = period(now)
  const valid = contributions.filter(
    (c) => /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(c.date) && c.date.slice(0, 7) <= current,
  )
  const byMonth = new Map<string, number>()
  for (const contribution of valid) {
    const key = contribution.date.slice(0, 7)
    byMonth.set(key, (byMonth.get(key) ?? 0) + Math.round(contribution.amount * 100))
  }

  // Existing positions may predate contribution tracking.
  const recorded = [...byMonth.values()].reduce((sum, cents) => sum + cents, 0)
  const opening = Math.max(0, Math.round(totalInvested * 100) - recorded)
  const [year, month] = current.split('-').map(Number)
  const first = [...byMonth.keys()].sort()[0]
  const start = all && first ? first : period(new Date(year, month - 12, 1))
  const [startYear, startMonth] = start.split('-').map(Number)
  const count = Math.min(1200, (year - startYear) * 12 + month - startMonth + 1)
  const firstDate = new Date(year, month - count, 1)
  let balance =
    opening +
    [...byMonth.entries()]
      .filter(([key]) => key < period(firstDate))
      .reduce((sum, [, cents]) => sum + cents, 0)

  return Array.from({ length: count }, (_, i) => {
    const date = new Date(year, month - count + i, 1)
    const key = period(date)
    const contribution = byMonth.get(key) ?? 0
    balance += contribution
    return {
      key,
      label: new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit' }).format(date),
      contribution: contribution / 100,
      balance: balance / 100,
    }
  })
}

export function contributionsByType(
  contributions: Contribution[],
  assets: import('./finance.ts').Asset[],
) {
  const types = new Map(assets.map((asset) => [asset.id, asset.type]))
  const months = new Map<string, Map<string, number>>()
  for (const contribution of contributions) {
    const month = contribution.date.slice(0, 7)
    const type = types.get(contribution.assetId) ?? 'Outros'
    const groups = months.get(month) ?? new Map<string, number>()
    groups.set(type, (groups.get(type) ?? 0) + Math.round(contribution.amount * 100))
    months.set(month, groups)
  }
  return months
}
