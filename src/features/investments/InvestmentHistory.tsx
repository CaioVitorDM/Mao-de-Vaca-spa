import { useState, type FormEvent } from 'react'
import { historyMonths } from '../../domain/investmentHistory'
import {
  period,
  today,
  type Asset,
  type Contribution,
  type PortfolioValuation,
} from '../../domain/finance'
import { control, field, panel, primary } from '../../shared/ui/styles'

type Props = {
  assets: Asset[]
  addHistoricalContribution: (assetId: string, date: string, amount: number) => void
  removeContribution: (id: string) => void
  contributions: Contribution[]
  valuations: PortfolioValuation[]
  display: (value: number) => string
  saveValuation: (value: PortfolioValuation) => void
  removeValuation: (month: string) => void
}

export function InvestmentHistory({
  assets,
  contributions,
  valuations,
  display,
  saveValuation,
  removeValuation,
  addHistoricalContribution,
  removeContribution,
}: Props) {
  const [all, setAll] = useState(false)
  const [editing, setEditing] = useState(false)
  const [month, setMonth] = useState(period(new Date()))
  const [value, setValue] = useState('')
  const [historyForm, setHistoryForm] = useState(false)
  const [historyAsset, setHistoryAsset] = useState('')
  const [historyDate, setHistoryDate] = useState(today())
  const [historyAmount, setHistoryAmount] = useState('')
  function submitHistory(event: FormEvent) {
    event.preventDefault()
    const amount = Number(historyAmount)
    if (
      !assets.some((a) => a.id === historyAsset) ||
      !historyDate ||
      historyDate > today() ||
      !Number.isFinite(amount) ||
      amount <= 0
    )
      return
    addHistoricalContribution(historyAsset, historyDate, amount)
    setHistoryForm(false)
    setHistoryAmount('')
  }
  const months = historyMonths(contributions, valuations, new Date(), all)
  const maxContribution = Math.max(1, ...months.map((m) => m.contribution))
  const maxValuation = Math.max(1, ...months.map((m) => m.valuation ?? 0))
  const hasContributions = contributions.length > 0
  const hasValuations = valuations.length > 0
  function submit(event: FormEvent) {
    event.preventDefault()
    const amount = Number(value)
    if (
      !month ||
      month > today().slice(0, 7) ||
      value === '' ||
      !Number.isFinite(amount) ||
      amount < 0
    )
      return
    saveValuation({ month, value: amount })
    setEditing(false)
    setValue('')
  }
  const width = Math.max(600, months.length * 54)
  const left = 32
  const step = (width - left * 2) / Math.max(1, months.length)
  const x = (i: number) => left + step * (i + 0.5)
  const y = (v: number, max: number) => 150 - (v / max) * 125
  return (
    <div className="grid min-w-0 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-extrabold">Histórico de investimentos</h2>
        <button className={control} onClick={() => setAll(!all)}>
          {all ? 'Últimos 12 meses' : 'Todo o histórico'}
        </button>
      </div>
      <section className={`${panel} min-w-0 p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-extrabold">Aportes mensais</h3>
            <p className="mt-1 text-sm text-muted">Soma dos aportes registrados em cada mês.</p>
          </div>
          <button
            className={control}
            disabled={!assets.length}
            onClick={() => setHistoryForm(!historyForm)}
          >
            Registrar aporte histórico
          </button>
        </div>
        {historyForm && (
          <form onSubmit={submitHistory} className="mt-4 grid gap-3 sm:grid-cols-2">
            <p className="text-sm text-muted sm:col-span-2">
              Use para aportes antigos já incluídos no total do ativo. O saldo da carteira permanece
              igual.
            </p>
            <label className="grid gap-1 text-sm">
              Ativo
              <select
                required
                value={historyAsset}
                onChange={(e) => setHistoryAsset(e.target.value)}
                className={field}
              >
                <option value="">Selecione</option>
                {assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.ticker} · {a.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              Data
              <input
                required
                type="date"
                min="1900-01-01"
                max={today()}
                value={historyDate}
                onChange={(e) => setHistoryDate(e.target.value)}
                className={field}
              />
            </label>
            <label className="grid gap-1 text-sm">
              Valor (R$)
              <input
                required
                type="number"
                min=".01"
                max="999999999999.99"
                step=".01"
                value={historyAmount}
                onChange={(e) => setHistoryAmount(e.target.value)}
                className={field}
              />
            </label>
            <div className="flex items-end gap-2">
              <button className={primary}>Salvar</button>
              <button type="button" className={control} onClick={() => setHistoryForm(false)}>
                Cancelar
              </button>
            </div>
          </form>
        )}
        {!hasContributions ? (
          <p className="py-6 text-sm text-muted">Nenhum aporte com data registrado ainda.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <svg
              role="img"
              aria-label="Gráfico de barras dos aportes mensais"
              viewBox={`0 0 ${width} 185`}
              style={{ minWidth: Math.min(width, 720), width: '100%' }}
            >
              <line
                x1={left}
                x2={width - left}
                y1="150"
                y2="150"
                stroke="var(--color-chart-grid)"
              />
              {months.map((m, i) => (
                <g key={m.key}>
                  <rect
                    x={x(i) - step * 0.28}
                    y={y(m.contribution, maxContribution)}
                    width={step * 0.56}
                    height={150 - y(m.contribution, maxContribution)}
                    rx="4"
                    fill="var(--color-chart-income)"
                  >
                    <title>
                      {m.label}: {display(m.contribution)}
                    </title>
                  </rect>
                  <text
                    x={x(i)}
                    y="172"
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--color-muted)"
                  >
                    {m.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}
        {hasContributions && (
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-bold">Registros de aportes</summary>
            <ul className="mt-2 divide-y divide-line">
              {[...contributions]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center gap-2 py-2">
                    <span className="grow">
                      {c.date} ·{' '}
                      {assets.find((a) => a.id === c.assetId)?.ticker ?? 'Ativo removido'} ·{' '}
                      {display(c.amount)}
                    </span>
                    <button className={control} onClick={() => removeContribution(c.id)}>
                      Excluir registro
                    </button>
                  </li>
                ))}
            </ul>
            <p className="mt-2 text-muted">
              Excluir um registro histórico mantém o total aportado do ativo.
            </p>
          </details>
        )}
      </section>
      <section className={`${panel} min-w-0 p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-extrabold">Evolução do patrimônio</h3>
            <p className="mt-1 text-sm text-muted">Valores totais informados por mês.</p>
          </div>
          <button
            className={primary}
            onClick={() => {
              setMonth(period(new Date()))
              setValue('')
              setEditing(!editing)
            }}
          >
            Registrar patrimônio
          </button>
        </div>
        {editing && (
          <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              Mês
              <input
                type="month"
                required
                max={period(new Date())}
                min="1900-01"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className={field}
              />
            </label>
            <label className="grid gap-1 text-sm">
              Patrimônio (R$)
              <input
                type="number"
                required
                min="0"
                max="999999999999.99"
                step=".01"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={field}
              />
            </label>
            <div className="flex gap-2">
              <button className={primary}>Salvar</button>
              <button type="button" className={control} onClick={() => setEditing(false)}>
                Cancelar
              </button>
            </div>
          </form>
        )}
        {!hasValuations ? (
          <p className="py-6 text-sm text-muted">
            Informe o patrimônio de cada mês para acompanhar a evolução.
          </p>
        ) : (
          <>
            <div className="mt-4 overflow-x-auto">
              <svg
                role="img"
                aria-label="Gráfico de evolução do patrimônio informado"
                viewBox={`0 0 ${width} 185`}
                style={{ minWidth: Math.min(width, 720), width: '100%' }}
              >
                <line
                  x1={left}
                  x2={width - left}
                  y1="150"
                  y2="150"
                  stroke="var(--color-chart-grid)"
                />
                {months.map((m, i) => (
                  <g key={m.key}>
                    {m.valuation !== undefined && (
                      <>
                        {i > 0 && months[i - 1].valuation !== undefined && (
                          <line
                            x1={x(i - 1)}
                            y1={y(months[i - 1].valuation!, maxValuation)}
                            x2={x(i)}
                            y2={y(m.valuation, maxValuation)}
                            stroke="var(--color-positive)"
                            strokeWidth="3"
                          />
                        )}
                        <circle
                          cx={x(i)}
                          cy={y(m.valuation, maxValuation)}
                          r="5"
                          fill="var(--color-positive)"
                        >
                          <title>
                            {m.label}: {display(m.valuation)}
                          </title>
                        </circle>
                      </>
                    )}
                    <text
                      x={x(i)}
                      y="172"
                      textAnchor="middle"
                      fontSize="11"
                      fill="var(--color-muted)"
                    >
                      {m.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-bold">Registros de patrimônio</summary>
              <ul className="mt-2 divide-y divide-line">
                {[...valuations]
                  .sort((a, b) => b.month.localeCompare(a.month))
                  .map((v) => (
                    <li key={v.month} className="flex flex-wrap items-center gap-2 py-2">
                      <span className="grow">
                        {v.month} · {display(v.value)}
                      </span>
                      <button
                        className={control}
                        onClick={() => {
                          setMonth(v.month)
                          setValue(String(v.value))
                          setEditing(true)
                        }}
                      >
                        Editar
                      </button>
                      <button className={control} onClick={() => removeValuation(v.month)}>
                        Excluir
                      </button>
                    </li>
                  ))}
              </ul>
            </details>
          </>
        )}
      </section>
    </div>
  )
}
