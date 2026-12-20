import { useEffect, useState } from 'react'
import type {
  Asset,
  Contribution,
  PortfolioValuation,
  Recurrence,
  Transaction,
} from '../../domain/finance'
import { readStorage, writeStorage } from '../../shared/services/storage'
import { removeExampleData } from '../../shared/services/removeExampleData'
import { useCloudFinance } from './useCloudFinance'

export function useFinanceData() {
  const [transactions, setTransactions] = useState(() => {
    const saved = readStorage<Transaction[]>('mao-de-vaca:transactions:v1', [])
    return Array.isArray(saved) ? removeExampleData.transactions(saved) : []
  })
  const [rules, setRules] = useState(() => {
    const saved = readStorage<Recurrence[]>('mao-de-vaca:rules:v1', [])
    return Array.isArray(saved) ? removeExampleData.rules(saved) : []
  })
  const [paid, setPaid] = useState<Set<string>>(() => {
    const saved = readStorage<string[]>('mao-de-vaca:paid:v1', [])
    return new Set(Array.isArray(saved) ? saved : [])
  })
  const [assets, setAssets] = useState(() => {
    const saved = readStorage<Asset[]>('mao-de-vaca:assets:v1', [])
    return Array.isArray(saved) ? removeExampleData.assets(saved) : []
  })
  const [contributions, setContributions] = useState(() =>
    readStorage<Contribution[]>('mao-de-vaca:contributions:v1', []),
  )
  const [valuations, setValuations] = useState(() =>
    readStorage<PortfolioValuation[]>('mao-de-vaca:valuations:v1', []),
  )
  const cloud = useCloudFinance(
    { transactions, rules, assets, paid: [...paid], contributions, valuations },
    {
      transactions: setTransactions,
      rules: setRules,
      assets: setAssets,
      paid: setPaid,
      contributions: setContributions,
      valuations: setValuations,
    },
  )
  useEffect(() => {
    if (cloud.mode !== 'local' && !(cloud.mode === 'error' && !cloud.account)) return
    writeStorage('mao-de-vaca:transactions:v1', transactions)
    writeStorage('mao-de-vaca:rules:v1', rules)
    writeStorage('mao-de-vaca:assets:v1', assets)
    writeStorage('mao-de-vaca:paid:v1', [...paid])
    writeStorage('mao-de-vaca:contributions:v1', contributions)
    writeStorage('mao-de-vaca:valuations:v1', valuations)
  }, [cloud.mode, cloud.account, transactions, rules, assets, paid, contributions, valuations])
  return {
    transactions,
    setTransactions,
    rules,
    setRules,
    paid,
    setPaid,
    assets,
    setAssets,
    contributions,
    setContributions,
    valuations,
    setValuations,
    cloud,
  }
}
