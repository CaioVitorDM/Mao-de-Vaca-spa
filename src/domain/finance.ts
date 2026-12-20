import type { IconName } from "../shared/ui/Icon"

export const categories = [
  { name: 'Moradia', color: '#702cdb', bg: '#f0e8fd', text: '#6026b4', icon: 'home' },
  { name: 'Alimentação', color: '#9e69ed', bg: '#f4eaff', text: '#6327a5', icon: 'basket' },
  { name: 'Transporte', color: '#c09af6', bg: '#eaf0ff', text: '#2e4895', icon: 'car' },
  { name: 'Lazer', color: '#e1a5db', bg: '#fcecf8', text: '#893d78', icon: 'spark' },
  { name: 'Outros', color: '#e8daf7', bg: '#f1edf6', text: '#625371', icon: 'bag' },
] satisfies { name: string; color: string; bg: string; text: string; icon: IconName }[]
export const categoryStyle = (category?: typeof categories[number]) => category ? {
  color: `light-dark(${category.text}, color-mix(in srgb, ${category.color} 50%, white))`,
  backgroundColor: `light-dark(${category.bg}, color-mix(in srgb, ${category.color} 18%, var(--color-surface)))`,
} : { color: 'var(--color-positive)', backgroundColor: 'var(--color-positive-soft)' }
export const categoryColor = (color: string) => `light-dark(${color}, color-mix(in srgb, ${color} 84%, white))`
export const monthName = (date: Date) => new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(date)
export const dateAt = (offset = 0) => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth() + offset, 1) }
export const period = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
export const money = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const percent = (v: number) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
export const dateLabel = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')
export const today = () => `${period(dateAt())}-${String(new Date().getDate()).padStart(2, '0')}`
export type Transaction = { id: string; name: string; date: string; value: number; kind: 'Despesa' | 'Receita'; category: string; ruleId?: string; paymentKey?: string }
export type Recurrence = Pick<Transaction, 'id' | 'kind' | 'name' | 'value' | 'category'> & { series?: string; start: string; until?: string }
export function dueDate(month: string, day: number) {
  const [year, number] = month.split('-').map(Number)
  return `${month}-${String(Math.min(day, new Date(year, number, 0).getDate())).padStart(2, '0')}`
}
export function occurrence(rule: Recurrence, month: string): Transaction {
  return { id: `${rule.id}-${month}`, ruleId: rule.id, paymentKey: rule.kind === 'Despesa' ? `${rule.series ?? rule.id}-${month}` : undefined, name: rule.name, category: rule.category, value: rule.value, kind: rule.kind, date: dueDate(month, Number(rule.start.slice(-2))) }
}
export type Asset = { id: string; name: string; ticker: string; type: string; invested: number }
export const currentPeriod = period(dateAt())
const seedMonth: Omit<Transaction, 'id' | 'date' | 'kind'>[] = [
  { name: 'Supermercado', value: 840, category: 'Alimentação' },
  { name: 'Restaurantes e lazer', value: 430, category: 'Lazer' },
]
export const initialRules: Recurrence[] = [
  { id: 'salary', kind: 'Receita', name: 'Salário mensal', value: 6500, category: 'Salário', start: `${currentPeriod}-01` },
  { id: 'rent', kind: 'Despesa', name: 'Aluguel do apartamento', value: 1750, category: 'Moradia', start: `${currentPeriod}-05` },
  { id: 'fuel', kind: 'Despesa', name: 'Combustível', value: 560, category: 'Transporte', start: `${currentPeriod}-12` },
  { id: 'netflix', kind: 'Despesa', name: 'Netflix', value: 55.9, category: 'Outros', start: `${currentPeriod}-18` },
  { id: 'subscriptions', kind: 'Despesa', name: 'Outras assinaturas', value: 214.1, category: 'Outros', start: `${currentPeriod}-20` },
]
export const initialTransactions: Transaction[] = [
  ...seedMonth.map((t, i): Transaction => ({ ...t, id: `expense-${i}`, date: `${currentPeriod}-${String(Math.max(1, new Date().getDate() - i)).padStart(2, '0')}`, kind: 'Despesa' })),
  ...[4800, 5200, 4950, 5900, 6100].flatMap((income, i): Transaction[] =>
    [{ id: `salary-${i}`, name: 'Salário mensal', date: `${period(dateAt(i - 5))}-01`, value: income, category: 'Salário', kind: 'Receita' }, { id: `cost-${i}`, name: 'Gastos do mês', date: `${period(dateAt(i - 5))}-12`, value: [2750, 3150, 2900, 3550, 4100][i], category: 'Outros', kind: 'Despesa' }]),
]
export const initialAssets: Asset[] = [
  { id: 'a', ticker: 'TESOURO', name: 'Tesouro Selic', type: 'Renda fixa', invested: 10500 },
  { id: 'b', ticker: 'IVVB11', name: 'iShares S&P 500', type: 'ETF', invested: 4500 },
  { id: 'c', ticker: 'HGLG11', name: 'Pátria Log', type: 'Fundo imobiliário', invested: 2800 },
  { id: 'd', ticker: 'ITUB4', name: 'Itaú Unibanco', type: 'Ação', invested: 1800 },
]
export const assetTypes = ['Renda fixa', 'ETF', 'Fundo imobiliário', 'Ação', 'Outros']
