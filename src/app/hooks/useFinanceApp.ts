import { removeExampleData } from "../../shared/services/removeExampleData"
import { useCloudFinance } from "./useCloudFinance"
import { readStorage, writeStorage } from "../../shared/services/storage"
import { useEffect, useLayoutEffect, useState } from "react"
import { categories, monthName, dateAt, period, money, type Transaction, type Recurrence, occurrence, type Asset } from "../../domain/finance"
import { type Page } from "../navigation"
import { type PaymentControls } from "../../features/transactions/Transactions"
import { type Modal } from "../../features/finance/Editor"
import { type Theme, systemTheme } from "../../features/settings/Settings"

export function useFinanceApp() {
  const [deviceTheme, setDeviceTheme] = useState<Theme>(() => window.matchMedia(systemTheme).matches ? 'dark' : 'light')
  const [themeOverride, setThemeOverride] = useState<Theme | null>(() => {
    const saved = readStorage<Theme | null>("mao-de-vaca:theme:v1", null)
    return saved === 'light' || saved === 'dark' ? saved : null
  })
  const theme = themeOverride ?? deviceTheme
  useLayoutEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => {
    const media = window.matchMedia(systemTheme)
    const update = () => setDeviceTheme(media.matches ? 'dark' : 'light')
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const [page, setPage] = useState<Page>('Visão geral')
  const [selectedMonth, setMonth] = useState(() => period(dateAt()))
  const latestMonth = period(dateAt(1))
  const month = selectedMonth <= latestMonth ? selectedMonth : latestMonth
  const [transactions, setTransactions] = useState(() => {
    const saved = readStorage<Transaction[]>("mao-de-vaca:transactions:v1", [])
    return Array.isArray(saved) ? removeExampleData.transactions(saved) : []
  })
  const [rules, setRules] = useState(() => {
    const saved = readStorage<Recurrence[]>("mao-de-vaca:rules:v1", [])
    return Array.isArray(saved) ? removeExampleData.rules(saved) : []
  })
  const [paid, setPaid] = useState<Set<string>>(() => {
    const saved = readStorage<string[]>("mao-de-vaca:paid:v1", [])
    return new Set(Array.isArray(saved) ? saved : [])
  })
  const [paymentMessage, setPaymentMessage] = useState('')
  const [assets, setAssets] = useState(() => {
    const saved = readStorage<Asset[]>("mao-de-vaca:assets:v1", [])
    return Array.isArray(saved) ? removeExampleData.assets(saved) : []
  })
  const [hidden, setHidden] = useState(() => readStorage<boolean>("mao-de-vaca:hidden:v1", false))
  const cloud = useCloudFinance({ transactions, rules, assets, paid: [...paid] }, {
    transactions: setTransactions, rules: setRules, assets: setAssets, paid: setPaid,
  })
  useEffect(() => {
    if (cloud.mode !== "local" && !(cloud.mode === "error" && !cloud.account)) return
    writeStorage("mao-de-vaca:transactions:v1", transactions)
    writeStorage("mao-de-vaca:rules:v1", rules)
    writeStorage("mao-de-vaca:assets:v1", assets)
    writeStorage("mao-de-vaca:paid:v1", [...paid])
  }, [cloud.mode, cloud.account, transactions, rules, assets, paid])
  useEffect(() => { writeStorage("mao-de-vaca:theme:v1", themeOverride) }, [themeOverride])
  useEffect(() => { writeStorage("mao-de-vaca:hidden:v1", hidden) }, [hidden])
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [futureNotice, setFutureNotice] = useState('')
  const [modal, setModal] = useState<Modal | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Todos os tipos')
  const [recurringView, setRecurringView] = useState(false)
  const onPayment: PaymentControls['onPayment'] = (item, next) => {
    const key = item.paymentKey
    if (!key) return
    setPaid(previous => {
      const updated = new Set(previous)
      if (next) updated.add(key)
      else updated.delete(key)
      return updated
    })
    setPaymentMessage(`${item.name}: ${next ? 'pagamento registrado' : 'pagamento desmarcado'}.`)
  }
  const display = (v: number) => hidden ? '••••••' : money(v)
  const recurringFor = (key: string) => rules.filter(rule => rule.start.slice(0, 7) <= key && (!rule.until || key < rule.until)).map(rule => occurrence(rule, key))
  const transactionsFor = (key: string) => [...transactions.filter(t => t.date.startsWith(key)), ...recurringFor(key)]
  const totals = (key: string) => transactionsFor(key).reduce((sum, t) => {
    if (t.kind === 'Receita') { sum.income += t.value; if (t.category === 'Salário') sum.salary += t.value }
    else sum.expenses += t.value
    return sum
  }, { income: 0, expenses: 0, salary: 0 })
  const { income, expenses, salary } = totals(month)
  const rows = transactionsFor(month).sort((a, b) => b.date.localeCompare(a.date))
  const recurring = recurringFor(month).sort((a, b) => a.date.localeCompare(b.date))
  const groups = categories.map(c => ({ ...c, value: rows.filter(t => t.kind === 'Despesa' && t.category === c.name).reduce((s, t) => s + t.value, 0) }))
  const selectedDate = new Date(`${month}-01T12:00:00`)
  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 5 + i, 1)
    return { label: monthName(date).slice(0, 3), ...totals(period(date)) }
  })
  const totalInvested = assets.reduce((s, a) => s + a.invested, 0)
  const showAll = () => { setQuery(''); setFilter('Todos os tipos'); navigate('Lançamentos') }
  function navigate(next: Page, recurringOnly = false) { setPage(next); setRecurringView(recurringOnly); window.scrollTo(0, 0) }
  const editTransaction = (item: Transaction) => setModal({ type: 'transaction', item, recurrence: rules.find(rule => rule.id === item.ruleId) })
  function saveTransaction(t: Transaction, monthly: boolean, rule?: Recurrence) {
    if (monthly) {
      const next: Recurrence = { id: crypto.randomUUID(), series: rule ? rule.series ?? rule.id : undefined, kind: t.kind, name: t.name, value: t.value, category: t.category, start: rule?.start ?? t.date, until: rule?.until }
      setRules(all => {
        if (!rule) return [...all, next]
        const previous = all.find(x => x.id === rule.id)!
        return [...all.flatMap(x => x.id !== rule.id ? [x] : previous.start.slice(0, 7) < month ? [{ ...previous, until: month }] : []), next]
      })
      if (!rule) setTransactions(all => all.filter(x => x.id !== t.id))
    } else setTransactions(all => all.some(x => x.id === t.id) ? all.map(x => x.id === t.id ? t : x) : [t, ...all])
    const savedMonth = t.date.slice(0, 7)
    if (savedMonth <= latestMonth) {
      setMonth(savedMonth)
      setFutureNotice('')
    } else {
      const date = new Date(`${savedMonth}-01T12:00:00`)
      setFutureNotice(`Lançamento agendado para ${monthName(date)} de ${date.getFullYear()}. A visualização está disponível até o próximo mês.`)
    }
    setQuery(''); setFilter('Todos os tipos'); setModal(null)
  }
  function removeItem(id: string) {
    if (modal?.type === 'asset') setAssets(all => all.filter(a => a.id !== id))
    else if (modal?.recurrence) {
      const series = modal.recurrence.series ?? modal.recurrence.id
      setRules(all => all.flatMap(rule => (rule.series ?? rule.id) !== series || (rule.until && rule.until <= month) ? [rule] : rule.start.slice(0, 7) >= month ? [] : [{ ...rule, until: month }]))
    } else setTransactions(all => all.filter(t => t.id !== id))
    setModal(null)
  }
  function saveAsset(a: Asset) {
    setAssets(all => all.some(x => x.id === a.id) ? all.map(x => x.id === a.id ? a : x) : [a, ...all]); setModal(null)
  }
  const overview = page === 'Visão geral'
  const portfolio = page === 'Investimentos'
  const options = [...new Set([month, ...Array.from({ length: 13 }, (_, i) => period(dateAt(1 - i))), ...transactions.map(t => t.date.slice(0, 7)), ...rules.map(rule => rule.start.slice(0, 7))])].filter(key => key <= latestMonth).sort().reverse()
  const addRecurring = () => setModal({ type: 'transaction', monthly: true })
  const recurringIncome = recurring.filter(t => t.kind === 'Receita').reduce((sum, t) => sum + t.value, 0)
  const recurringExpenses = recurring.filter(t => t.kind === 'Despesa').reduce((sum, t) => sum + t.value, 0)
  return { cloud, theme, themeOverride, setThemeOverride, page, month, setMonth, hidden, setHidden, settingsOpen, setSettingsOpen, futureNotice, setFutureNotice, modal, setModal, query, setQuery, filter, setFilter, recurringView, setRecurringView, onPayment, display, income, expenses, salary, rows, recurring, groups, months, totalInvested, showAll, navigate, editTransaction, saveTransaction, removeItem, saveAsset, overview, portfolio, options, addRecurring, recurringIncome, recurringExpenses, assets, paid, paymentMessage }
}
