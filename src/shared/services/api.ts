import type {
  Asset,
  Recurrence,
  Transaction,
  Contribution,
  PortfolioValuation,
} from '../../domain/finance'

export type FinanceSnapshot = {
  transactions: Transaction[]
  rules: Recurrence[]
  assets: Asset[]
  paid: string[]
  contributions: Contribution[]
  valuations: PortfolioValuation[]
}
export type Account = { id: string; name?: string; email?: string; createdAt?: string }

async function request(path: string, options: RequestInit = {}) {
  return fetch(`/api/v1${path}`, {
    ...options,
    credentials: 'same-origin',
    headers: { Accept: 'application/json', ...options.headers },
  })
}

export async function getAccount(): Promise<Account | null> {
  const response = await request('/auth/me')
  if (response.status === 401 || response.status === 403) return null
  if (!response.ok) throw new Error('Não foi possível consultar a conta.')
  const data = await response.json()
  const user = data?.user ?? data
  return user?.id ? (user as Account) : null
}

export async function getFinance(): Promise<FinanceSnapshot> {
  const response = await request('/finance')
  if (!response.ok) throw new Error('Não foi possível carregar os dados da conta.')
  const data = await response.json()
  if (
    !data ||
    !['transactions', 'rules', 'assets', 'paid'].every((key) => Array.isArray(data[key]))
  )
    throw new Error('Dados financeiros inválidos.')
  return {
    ...data,
    contributions: data.contributions ?? [],
    valuations: data.valuations ?? [],
  } as FinanceSnapshot
}

export async function putFinance(snapshot: FinanceSnapshot): Promise<void> {
  const response = await request('/finance', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(snapshot),
  })
  if (!response.ok) throw new Error('Não foi possível sincronizar os dados.')
}

export const googleLoginUrl = '/api/v1/auth/google'

export async function logoutAccount(): Promise<void> {
  const response = await request('/auth/logout', { method: 'POST' })
  if (!response.ok) throw new Error('Não foi possível sair da conta.')
}
