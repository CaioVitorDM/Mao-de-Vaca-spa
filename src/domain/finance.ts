import type { IconName } from '../shared/ui/Icon'

export const categories = [
  { name: 'Moradia', color: '#702cdb', bg: '#f0e8fd', text: '#6026b4', icon: 'home' },
  { name: 'Alimentação', color: '#9e69ed', bg: '#f4eaff', text: '#6327a5', icon: 'basket' },
  { name: 'Transporte', color: '#c09af6', bg: '#eaf0ff', text: '#2e4895', icon: 'car' },
  { name: 'Lazer', color: '#e1a5db', bg: '#fcecf8', text: '#893d78', icon: 'spark' },
  { name: 'Cuidados pessoais', color: '#c34e91', bg: '#fce8f4', text: '#942761', icon: 'scissors' },
  { name: 'Telefonia', color: '#3677c6', bg: '#e5f0ff', text: '#25579a', icon: 'phone' },
  { name: 'Esportes', color: '#128b83', bg: '#def5ef', text: '#09675f', icon: 'activity' },
  { name: 'Assinaturas', color: '#a75bd2', bg: '#f6e7ff', text: '#7732a4', icon: 'repeat' },
  { name: 'Impostos e taxas', color: '#b87727', bg: '#fff1dc', text: '#87500e', icon: 'receipt' },
  { name: 'Família', color: '#d26756', bg: '#fce9e5', text: '#9c392e', icon: 'person' },
  { name: 'Cartão de crédito', color: '#5373bd', bg: '#e8edff', text: '#344f98', icon: 'card' },
  { name: 'Reserva financeira', color: '#42845c', bg: '#e4f4e8', text: '#286442', icon: 'savings' },
  { name: 'Outros', color: '#e8daf7', bg: '#f1edf6', text: '#625371', icon: 'bag' },
] satisfies { name: string; color: string; bg: string; text: string; icon: IconName }[]
export const categoryStyle = (category?: (typeof categories)[number]) =>
  category
    ? {
        color: `light-dark(${category.text}, color-mix(in srgb, ${category.color} 50%, white))`,
        backgroundColor: `light-dark(${category.bg}, color-mix(in srgb, ${category.color} 18%, var(--color-surface)))`,
      }
    : { color: 'var(--color-positive)', backgroundColor: 'var(--color-positive-soft)' }
export const categoryColor = (color: string) =>
  `light-dark(${color}, color-mix(in srgb, ${color} 84%, white))`
export const monthName = (date: Date) =>
  new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(date)
export const dateAt = (offset = 0) => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() + offset, 1)
}
export const period = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
export const money = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const percent = (v: number) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
export const dateLabel = (date: string) =>
  new Date(`${date}T12:00:00`)
    .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
    .replace('.', '')
export const today = () => `${period(dateAt())}-${String(new Date().getDate()).padStart(2, '0')}`
export type Transaction = {
  id: string
  name: string
  date: string
  value: number
  kind: 'Despesa' | 'Receita'
  category: string
  ruleId?: string
  paymentKey?: string
}
export type Recurrence = Pick<Transaction, 'id' | 'kind' | 'name' | 'value' | 'category'> & {
  series?: string
  start: string
  until?: string
}
export function dueDate(month: string, day: number) {
  const [year, number] = month.split('-').map(Number)
  return `${month}-${String(Math.min(day, new Date(year, number, 0).getDate())).padStart(2, '0')}`
}
export function occurrence(rule: Recurrence, month: string): Transaction {
  return {
    id: `${rule.id}-${month}`,
    ruleId: rule.id,
    paymentKey: rule.kind === 'Despesa' ? `${rule.series ?? rule.id}-${month}` : undefined,
    name: rule.name,
    category: rule.category,
    value: rule.value,
    kind: rule.kind,
    date: dueDate(month, Number(rule.start.slice(-2))),
  }
}
export type Asset = { id: string; name: string; ticker: string; type: string; invested: number }
export const currentPeriod = period(dateAt())
export const assetTypes = ['Renda fixa', 'ETF', 'Fundo imobiliário', 'Ação', 'Outros']

// Use the same chart colors as transaction categories, with a stable color per class.
const assetCategoryNames: Record<string, string> = {
  'Renda fixa': 'Moradia',
  ETF: 'Telefonia',
  'Fundo imobiliário': 'Esportes',
  Ação: 'Família',
  Outros: 'Impostos e taxas',
}

export const assetTypeColor = (type: string) =>
  categoryColor(
    (
      categories.find((category) => category.name === assetCategoryNames[type]) ??
      categories.find((category) => category.name === 'Outros')!
    ).color,
  )

export type Contribution = { id: string; assetId: string; date: string; amount: number }
export type PortfolioValuation = { month: string; value: number }
