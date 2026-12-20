import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dueDate, occurrence, period } from '../src/domain/finance.ts'

test('recorrências respeitam o último dia do mês', () => {
  assert.equal(dueDate('2024-02', 31), '2024-02-29')
  assert.equal(dueDate('2025-02', 31), '2025-02-28')
  assert.equal(dueDate('2025-04', 31), '2025-04-30')
})

test('pagamentos mantêm a identidade da série', () => {
  const item = occurrence(
    {
      id: 'v2',
      series: 'rent',
      name: 'Aluguel',
      kind: 'Despesa',
      category: 'Moradia',
      value: 1000,
      start: '2025-01-31',
    },
    '2025-02',
  )
  assert.equal(item.date, '2025-02-28')
  assert.equal(item.paymentKey, 'rent-2025-02')
  assert.equal(item.ruleId, 'v2')
})

test('períodos usam ano e mês com dois dígitos', () => {
  assert.equal(period(new Date(2025, 0, 1)), '2025-01')
})
