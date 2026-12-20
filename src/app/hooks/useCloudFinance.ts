import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import {
  getAccount,
  getFinance,
  putFinance,
  logoutAccount,
  type Account,
  type FinanceSnapshot,
} from '../../shared/services/api'

type Setters = {
  transactions: Dispatch<SetStateAction<FinanceSnapshot['transactions']>>
  rules: Dispatch<SetStateAction<FinanceSnapshot['rules']>>
  assets: Dispatch<SetStateAction<FinanceSnapshot['assets']>>
  contributions: Dispatch<SetStateAction<FinanceSnapshot['contributions']>>
  valuations: Dispatch<SetStateAction<FinanceSnapshot['valuations']>>
  paid: Dispatch<SetStateAction<Set<string>>>
}

export function useCloudFinance(snapshot: FinanceSnapshot, setters: Setters) {
  const [account, setAccount] = useState<Account | null>(null)
  const [mode, setMode] = useState<'checking' | 'local' | 'cloud' | 'error'>('checking')
  const [message, setMessage] = useState('')
  const [retry, setRetry] = useState(0)
  const [saveRetry, setSaveRetry] = useState(0)
  const lastSaved = useRef('')
  const queue = useRef<Promise<void>>(Promise.resolve())
  const { transactions, rules, assets, paid, contributions, valuations } = setters

  useEffect(() => {
    let active = true
    setMode('checking')
    setMessage('')
    async function load() {
      try {
        const user = await getAccount()
        if (!active) return
        if (!user) {
          setAccount(null)
          setMode('local')
          return
        }
        setAccount(user)
        const remote = await getFinance()
        if (!active) return
        lastSaved.current = JSON.stringify(remote)
        transactions(remote.transactions)
        rules(remote.rules)
        assets(remote.assets)
        contributions(remote.contributions)
        valuations(remote.valuations)
        paid(new Set(remote.paid))
        setMode('cloud')
      } catch {
        if (active) {
          setMessage('Não foi possível carregar a conta. Verifique a conexão e tente novamente.')
          setMode('error')
        }
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [retry, transactions, rules, assets, paid, contributions, valuations])

  const serialized = JSON.stringify(snapshot)
  const desired = useRef(serialized)
  desired.current = serialized
  useEffect(() => {
    if (mode !== 'cloud' || serialized === lastSaved.current) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      queue.current = queue.current.then(async () => {
        if (cancelled || serialized === lastSaved.current) return
        try {
          await putFinance(JSON.parse(serialized) as FinanceSnapshot)
          lastSaved.current = serialized
          setMessage('')
          if (desired.current !== serialized) setSaveRetry((value) => value + 1)
        } catch {
          setMessage('Falha ao sincronizar. Tente novamente.')
        }
      })
    }, 400)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [mode, serialized, saveRetry])

  async function logout() {
    setMode('checking')
    try {
      await queue.current
      if (mode === 'cloud' && desired.current !== lastSaved.current) {
        const pending = desired.current
        await putFinance(JSON.parse(pending) as FinanceSnapshot)
        lastSaved.current = pending
      }
      await logoutAccount()
      window.location.reload()
    } catch {
      setMode(mode)
      setMessage('Não foi possível sair da conta. Verifique a conexão e tente novamente.')
    }
  }

  return {
    account,
    mode,
    message,
    logout,
    retrySync: () => {
      // Retry a failed save without replacing unsynced edits with the server copy.
      if (mode === 'cloud') {
        setSaveRetry((value) => value + 1)
        return
      }
      setRetry((value) => value + 1)
    },
  }
}
