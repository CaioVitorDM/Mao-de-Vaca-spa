import type { Asset, Recurrence, Transaction } from '../../domain/finance'

// Identify only records matching the original examples in legacy local storage.
const transactions = [
  ['expense-0', 'Supermercado', 840, 'Despesa', 'Alimentação'],
  ['expense-1', 'Restaurantes e lazer', 430, 'Despesa', 'Lazer'],
  ...[4800, 5200, 4950, 5900, 6100].flatMap((value, i) => [
    [`salary-${i}`, 'Salário mensal', value, 'Receita', 'Salário'],
    [`cost-${i}`, 'Gastos do mês', [2750, 3150, 2900, 3550, 4100][i], 'Despesa', 'Outros'],
  ]),
]
const rules = [
  ['salary', 'Salário mensal', 6500, 'Receita', 'Salário'],
  ['rent', 'Aluguel do apartamento', 1750, 'Despesa', 'Moradia'],
  ['fuel', 'Combustível', 560, 'Despesa', 'Transporte'],
  ['netflix', 'Netflix', 55.9, 'Despesa', 'Outros'],
  ['subscriptions', 'Outras assinaturas', 214.1, 'Despesa', 'Outros'],
]
const assets = [
  ['a', 'TESOURO', 'Tesouro Selic', 'Renda fixa', 10500],
  ['b', 'IVVB11', 'iShares S&P 500', 'ETF', 4500],
  ['c', 'HGLG11', 'Pátria Log', 'Fundo imobiliário', 2800],
  ['d', 'ITUB4', 'Itaú Unibanco', 'Ação', 1800],
]

export const removeExampleData = {
  transactions: (items: Transaction[]) =>
    items.filter(
      (t) =>
        !transactions.some(
          ([id, name, value, kind, category]) =>
            t.id === id &&
            t.name === name &&
            t.value === value &&
            t.kind === kind &&
            t.category === category &&
            !t.ruleId &&
            !t.paymentKey &&
            (t.id.startsWith('expense-') ||
              t.date?.slice(-2) === (t.kind === 'Receita' ? '01' : '12')),
        ),
    ),
  rules: (items: Recurrence[]) =>
    items.filter(
      (r) =>
        !rules.some(
          ([id, name, value, kind, category]) =>
            r.id === id &&
            r.name === name &&
            r.value === value &&
            r.kind === kind &&
            r.category === category &&
            !r.series &&
            !r.until,
        ),
    ),
  assets: (items: Asset[]) =>
    items.filter(
      (a) =>
        !assets.some(
          ([id, ticker, name, type, invested]) =>
            a.id === id &&
            a.ticker === ticker &&
            a.name === name &&
            a.type === type &&
            a.invested === invested,
        ),
    ),
}
