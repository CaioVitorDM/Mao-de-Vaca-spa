import { test } from 'node:test'
import assert from 'node:assert/strict'
import { historyMonths } from '../src/domain/investmentHistory.ts'

test('soma aportes por mês e acumula patrimônio com saldo anterior', () => {
  const months = historyMonths(
    [
      { id: '1', assetId: 'a', date: '2025-12-10', amount: 100.1 },
      { id: '2', assetId: 'a', date: '2026-01-02', amount: 50.2 },
      { id: '3', assetId: 'b', date: '2026-01-03', amount: 10 },
    ],
    360.3,
    new Date(2026, 0, 15),
    true,
  )
  assert.equal(months[0].key, '2025-12')
  assert.equal(months[0].balance, 300.1)
  assert.equal(months[1].contribution, 60.2)
  assert.equal(months[1].balance, 360.3)
})

test('visão padrão contém 12 meses e inclui o mês atual', () => {
  const months = historyMonths([], 0, new Date(2026, 0, 15))
  assert.equal(months.length, 12)
  assert.equal(months[0].key, '2025-02')
  assert.equal(months[11].key, '2026-01')
})

test('agrupa aportes mensais por classe do ativo', async () => {
  const { contributionsByType } = await import('../src/domain/investmentHistory.ts')
  const groups = contributionsByType(
    [
      { id: '1', assetId: 'a', date: '2026-01-01', amount: 10.1 },
      { id: '2', assetId: 'a', date: '2026-01-03', amount: 20.2 },
      { id: '3', assetId: 'b', date: '2026-01-04', amount: 50 },
    ],
    [
      { id: 'a', name: 'Itaú', ticker: 'ITUB4', type: 'Ação', invested: 30.3 },
      { id: 'b', name: 'Fundo', ticker: 'FII11', type: 'Fundo imobiliário', invested: 50 },
    ],
  )
  assert.equal(groups.get('2026-01')?.get('Ação'), 3030)
  assert.equal(groups.get('2026-01')?.get('Fundo imobiliário'), 5000)
})
