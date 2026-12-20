import type { Asset } from './finance'

export const normalizeTicker = (ticker: string) => ticker.trim().toUpperCase()
const addMoney = (a: number, b: number) => (Math.round(a * 100) + Math.round(b * 100)) / 100

// A new contribution accumulates into the existing position for the same ticker.
export function addAssetContribution(assets: Asset[], contribution: Asset): Asset[] {
  const ticker = normalizeTicker(contribution.ticker)
  const matches = assets.filter((a) => normalizeTicker(a.ticker) === ticker)
  if (!matches.length) return [{ ...contribution, ticker }, ...assets]
  const position = matches[0]
  const invested = matches.reduce((sum, a) => addMoney(sum, a.invested), contribution.invested)
  return assets.flatMap((a) => {
    if (normalizeTicker(a.ticker) !== ticker) return [a]
    return a.id === position.id ? [{ ...position, invested }] : []
  })
}
