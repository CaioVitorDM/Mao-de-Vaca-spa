import { period } from './finance.ts'

export function accountPeriods(createdAt: string | undefined, now = new Date()) {
  const current = period(now)
  const created = createdAt ? new Date(createdAt) : now
  const first = Number.isNaN(created.getTime()) ? current : period(created)
  const start = first > current ? current : first
  const next = period(new Date(now.getFullYear(), now.getMonth() + 1, 1))
  const [year, month] = start.split('-').map(Number)
  const [endYear, endMonth] = next.split('-').map(Number)
  const count = (endYear - year) * 12 + endMonth - month + 1
  return Array.from({ length: count }, (_, index) =>
    period(new Date(year, month - 1 + index, 1)),
  ).reverse()
}
