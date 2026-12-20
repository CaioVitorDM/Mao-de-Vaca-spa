import test from 'node:test'
import assert from 'node:assert/strict'
import { accountPeriods } from '../src/domain/accountPeriods.ts'

test('lista meses desde a criação até o próximo, inclusive na virada do ano', () => {
  assert.deepEqual(accountPeriods('2026-10-15T12:00:00', new Date(2026, 11, 20)), [
    '2027-01',
    '2026-12',
    '2026-11',
    '2026-10',
  ])
})

test('conta nova ou data ausente mostra o mês atual e o próximo', () => {
  const now = new Date(2026, 11, 20)
  assert.deepEqual(accountPeriods(undefined, now), ['2027-01', '2026-12'])
  assert.deepEqual(accountPeriods('inválida', now), ['2027-01', '2026-12'])
  assert.deepEqual(accountPeriods('2026-12-01T12:00:00', now), ['2027-01', '2026-12'])
})
