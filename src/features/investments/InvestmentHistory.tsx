import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { contributionsByType, historyMonths } from '../../domain/investmentHistory'
import { assetTypeColor, type Asset, type Contribution } from '../../domain/finance'
import { control, panel } from '../../shared/ui/styles'

type Props = {
  assets: Asset[]
  contributions: Contribution[]
  totalInvested: number
  display: (value: number) => string
  hidden: boolean
}

function chartMax(value: number) {
  if (value <= 0) return 1
  const magnitude = 10 ** Math.floor(Math.log10(value))
  return ([1, 2, 4, 5, 10].find((n) => n * magnitude >= value) ?? 10) * magnitude
}

function axisLabel(value: number) {
  return new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(
    value,
  )
}

type Segment = { label: string; value: number; color: string }
type Bar = { key: string; label: string; segments: Segment[] }

function MonthlyBars({
  bars,
  display,
  hidden,
  all,
}: {
  bars: Bar[]
  display: (value: number) => string
  hidden: boolean
  all: boolean
}) {
  const plotRef = useRef<HTMLDivElement>(null)
  const [tooltip, setTooltip] = useState<{
    index: number
    x: number
    y: number
    below: boolean
  } | null>(null)
  useEffect(() => {
    if (!tooltip) return
    const close = () => setTooltip(null)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [tooltip])
  function showTooltip(index: number, element: HTMLElement) {
    const rect = element.getBoundingClientRect()
    const halfWidth = Math.min(116, (window.innerWidth - 16) / 2)
    const below = rect.top < 190
    setTooltip({
      index,
      x: Math.max(
        halfWidth + 8,
        Math.min(window.innerWidth - halfWidth - 8, rect.left + rect.width / 2),
      ),
      y: below ? rect.top + 12 : rect.top - 8,
      below,
    })
  }
  const [width, setWidth] = useState(320)
  useEffect(() => {
    const element = plotRef.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const labelStep = Math.max(1, Math.ceil((bars.length * 43) / Math.max(1, width - 52)))
  const maximum = chartMax(
    Math.max(0, ...bars.map((bar) => bar.segments.reduce((sum, s) => sum + s.value, 0))),
  )
  return (
    <div ref={plotRef} className="mt-3 min-w-0 overflow-x-auto pt-3 pb-1">
      <div
        className="relative h-[190px] pb-9 pl-[52px]"
        style={{ minWidth: all ? Math.max(240, bars.length * 32 + 52) : 0 }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 bottom-9 flex flex-col justify-between"
        >
          {[1, 0.75, 0.5, 0.25, 0].map((fraction) => (
            <div key={fraction} className="relative h-px">
              <span className="absolute top-0 left-0 -translate-y-1/2 text-[10px] tabular-nums text-muted sm:text-xs">
                {hidden ? '•••' : axisLabel(maximum * fraction)}
              </span>
              <i className="absolute right-0 left-[52px] border-t border-dashed border-chart-grid" />
            </div>
          ))}
        </div>
        <div
          className="relative grid h-full"
          style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}
        >
          {bars.map((bar, barIndex) => {
            const total = bar.segments.reduce((sum, s) => sum + s.value, 0)
            const description = `${bar.label}: ${display(total)}`
            return (
              <div
                key={bar.key}
                className="relative flex h-full items-end justify-center"
                role="img"
                tabIndex={0}
                aria-label={description}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch') showTooltip(barIndex, event.currentTarget)
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType !== 'touch') setTooltip(null)
                }}
                onPointerDown={(event) => {
                  if (event.pointerType === 'touch') {
                    if (tooltip?.index === barIndex) setTooltip(null)
                    else showTooltip(barIndex, event.currentTarget)
                  }
                }}
                onFocus={(event) => showTooltip(barIndex, event.currentTarget)}
                onBlur={() => setTooltip(null)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setTooltip(null)
                }}
              >
                <div className="flex h-full w-[55%] max-w-[22px] flex-col-reverse">
                  {bar.segments
                    .filter((segment) => segment.value > 0)
                    .map((segment, index, segments) => (
                      <div
                        key={segment.label}
                        style={{
                          height: `${(segment.value / maximum) * 100}%`,
                          backgroundColor: segment.color,
                        }}
                        className={`shrink-0 ${index === segments.length - 1 ? 'rounded-t-[5px]' : ''}`}
                      />
                    ))}
                </div>
                {(all || barIndex % labelStep === 0) && (
                  <span className="absolute top-full mt-1.5 flex flex-col items-center whitespace-nowrap text-[10px] leading-3 font-medium text-muted sm:text-xs">
                    <span className="capitalize">
                      {bar.key.slice(5)
                        ? new Intl.DateTimeFormat('pt-BR', { month: 'short' })
                            .format(new Date(2000, Number(bar.key.slice(5)) - 1, 1))
                            .replace('.', '')
                        : bar.label}
                    </span>
                    <span className="text-[9px] font-normal">{bar.key.slice(2, 4)}</span>
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
      {tooltip &&
        createPortal(
          <div
            role="tooltip"
            className="pointer-events-none fixed z-50 w-[min(232px,calc(100vw-16px))] rounded-xl border border-line bg-surface p-3 text-sm text-ink shadow-lg"
            style={{
              left: tooltip.x,
              top: tooltip.y,
              transform: tooltip.below ? 'translateX(-50%)' : 'translate(-50%, -100%)',
            }}
          >
            <p className="mb-2 font-bold capitalize">{bars[tooltip.index].label}</p>
            <div className="grid gap-1.5">
              {bars[tooltip.index].segments
                .filter((segment) => segment.value > 0)
                .map((segment) => (
                  <div key={segment.label} className="flex items-center gap-2">
                    <i
                      className="size-2.5 shrink-0 rounded-[3px]"
                      style={{ backgroundColor: segment.color }}
                    />
                    <span className="min-w-0 text-muted">{segment.label}</span>
                    <strong className="ml-auto whitespace-nowrap tabular-nums">
                      {display(segment.value)}
                    </strong>
                  </div>
                ))}
              {bars[tooltip.index].segments.filter((segment) => segment.value > 0).length !== 1 && (
                <div className="mt-1 flex justify-between gap-2 border-t border-line pt-2">
                  <strong>Total</strong>
                  <strong className="tabular-nums">
                    {display(
                      bars[tooltip.index].segments.reduce((sum, segment) => sum + segment.value, 0),
                    )}
                  </strong>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}

export function InvestmentHistory({
  assets,
  contributions,
  totalInvested,
  display,
  hidden,
}: Props) {
  const [all, setAll] = useState(false)
  const months = historyMonths(contributions, totalInvested, new Date(), all)
  const groups = contributionsByType(contributions, assets)
  const activeTypes = [
    ...new Set(months.flatMap((month) => [...(groups.get(month.key)?.keys() ?? [])])),
  ].sort((a, b) => a.localeCompare(b, 'pt-BR'))
  const contributionBars = months.map((month) => ({
    key: month.key,
    label: month.label,
    segments: activeTypes.map((type) => ({
      label: type,
      value: (groups.get(month.key)?.get(type) ?? 0) / 100,
      color: assetTypeColor(type),
    })),
  }))
  const balanceBars = months.map((month) => ({
    key: month.key,
    label: month.label,
    segments: [
      { label: 'Patrimônio aportado', value: month.balance, color: 'var(--color-chart-income)' },
    ],
  }))

  return (
    <div className="grid min-w-0 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-extrabold">Histórico de investimentos</h2>
        <button className={control} onClick={() => setAll(!all)}>
          {all ? 'Últimos 12 meses' : 'Todo o histórico'}
        </button>
      </div>
      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <section className={`${panel} min-w-0 p-5 sm:p-6`}>
          <h3 className="font-display text-lg font-extrabold tracking-tight">Aportes mensais</h3>
          <p className="mt-1 text-sm text-muted">Compras agrupadas por classe de ativo.</p>
          {activeTypes.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-x-3 gap-y-2 pt-3 text-sm text-muted">
                {activeTypes.map((type) => (
                  <span key={type} className="flex items-center gap-1.5">
                    <i
                      className="size-2.5 rounded-[3px]"
                      style={{ backgroundColor: assetTypeColor(type) }}
                    />
                    {type}
                  </span>
                ))}
              </div>
              <MonthlyBars bars={contributionBars} display={display} hidden={hidden} all={all} />
            </>
          ) : (
            <p className="py-6 text-sm text-muted">Nenhum aporte registrado no período.</p>
          )}
        </section>
        <section className={`${panel} min-w-0 p-5 sm:p-6`}>
          <h3 className="font-display text-lg font-extrabold tracking-tight">
            Evolução do patrimônio
          </h3>
          <p className="mt-1 text-sm text-muted">
            Valor aportado acumulado, sem cotações de mercado.
          </p>
          {totalInvested || contributions.length ? (
            <>
              <div className="flex items-center gap-1.5 pt-3 text-sm text-muted">
                <i className="size-2.5 rounded-[3px] bg-chart-income" />
                Patrimônio aportado
              </div>
              <MonthlyBars bars={balanceBars} display={display} hidden={hidden} all={all} />
            </>
          ) : (
            <p className="py-6 text-sm text-muted">Nenhum investimento registrado ainda.</p>
          )}
        </section>
      </div>
      {contributions.length > 0 && (
        <details className={`${panel} p-5 text-sm`}>
          <summary className="cursor-pointer font-bold">Aportes registrados</summary>
          <ul className="mt-3 divide-y divide-line">
            {[...contributions]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((c) => (
                <li key={c.id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>
                    {c.date} · {assets.find((a) => a.id === c.assetId)?.ticker ?? 'Ativo removido'}
                  </span>
                  <strong>{display(c.amount)}</strong>
                </li>
              ))}
          </ul>
        </details>
      )}
    </div>
  )
}
