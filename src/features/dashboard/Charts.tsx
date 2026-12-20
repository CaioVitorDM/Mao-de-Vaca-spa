import { type ReactNode } from 'react'
import { Icon, IconName } from '../../shared/ui/Icon'
import { categories, categoryColor, percent } from '../../domain/finance'
import { panel } from '../../shared/ui/styles'
import { CowMark, CowSpots } from '../../shared/ui/Brand'

export function EmptyMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-7 text-center text-sm text-muted">
      <CowMark size={44} />
      <p>{children}</p>
    </div>
  )
}

export function Metric({
  label,
  value,
  detail,
  icon,
  variant = 'violet',
}: {
  label: string
  value: string
  detail: string
  icon: IconName
  variant?: 'hero' | 'violet' | 'green' | 'rose'
}) {
  const hero = variant === 'hero'
  const tone = {
    hero: 'bg-white/16 text-white dark:bg-brand-soft dark:text-brand-fg',
    violet: 'bg-brand-soft text-brand-fg',
    green: 'bg-positive-soft text-positive',
    rose: 'bg-negative-soft text-negative',
  }[variant]
  return (
    <article
      className={`${hero ? 'col-span-2 border-transparent bg-linear-to-br from-[#7831df] to-[#5818bc] px-5 text-white sm:col-span-1 dark:border-line dark:bg-raised dark:bg-none dark:text-ink' : `${panel} px-3 sm:px-[19px]`} relative min-w-0 overflow-hidden rounded-[20px] border pt-3 pb-3.5 sm:pt-4 sm:pb-[18px]`}
    >
      {hero && <CowSpots />}
      <div className="relative">
        <span className={`mb-2 grid size-9 place-items-center rounded-[11px] sm:mb-3 ${tone}`}>
          <Icon name={icon} size={18} />
        </span>
        <p
          className={`text-sm font-semibold ${hero ? 'text-[#f4eaff] dark:text-muted' : 'text-muted'}`}
        >
          {label}
        </p>
        <p
          className={`mt-0.5 font-display ${hero ? 'text-[32px]' : 'text-[clamp(1.05rem,4.6vw,1.5rem)]'} leading-tight font-extrabold wrap-anywhere tracking-[-.045em] sm:text-[clamp(1.28rem,2.15vw,1.85rem)]`}
        >
          {value}
        </p>
        <p className={`mt-1.5 text-sm ${hero ? 'text-[#f4eaff] dark:text-muted' : 'text-muted'}`}>
          {detail}
        </p>
      </div>
    </article>
  )
}

export function Donut({
  groups,
  total,
  display,
}: {
  groups: ((typeof categories)[number] & { value: number })[]
  total: number
  display: (v: number) => string
}) {
  let start = 0
  const active = groups.filter((group) => group.value > 0)
  return (
    <section className={`${panel} min-w-0 p-5 sm:p-6`}>
      <h2 className="font-display text-lg font-extrabold tracking-tight">Despesas por categoria</h2>
      <p className="mt-1 text-sm text-muted">
        {total ? 'Entenda para onde vai seu dinheiro.' : 'Nenhuma despesa registrada neste mês.'}
      </p>
      <div className="mt-5 flex flex-col items-center gap-4 min-[580px]:flex-row min-[580px]:justify-between xl:gap-5">
        <div className="relative size-[164px] shrink-0 xl:size-[176px]">
          <svg viewBox="0 0 176 176" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="88" cy="88" r="73" fill="none" className="stroke-track" strokeWidth="19" />
            {active.map((group) => {
              const portion = (group.value / total) * 100
              const offset = start
              start += portion
              const gap = active.length > 1 ? Math.min(1.05, portion * 0.35) : 0
              return (
                <circle
                  key={group.name}
                  cx="88"
                  cy="88"
                  r="73"
                  fill="none"
                  pathLength="100"
                  style={{ stroke: categoryColor(group.color) }}
                  strokeWidth="19"
                  strokeDasharray={`${portion - gap} ${100 - portion + gap}`}
                  strokeDashoffset={-offset}
                />
              )
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
            <span className="text-sm text-muted">Total gasto</span>
            <strong className="mt-1 font-display text-[17px] font-extrabold tracking-tight">
              {display(total)}
            </strong>
          </div>
        </div>
        <ul className="grid w-full min-w-0 gap-2 text-sm">
          {active.map((group) => (
            <li key={group.name} className="flex min-h-6 items-center gap-2.5">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: categoryColor(group.color) }}
              />
              <span className="text-muted">{group.name}</span>
              <strong className="ml-auto whitespace-nowrap font-bold">
                {percent(total ? (group.value / total) * 100 : 0)}
              </strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Flow({
  months,
  display,
  hidden,
}: {
  months: { label: string; income: number; expenses: number }[]
  display: (v: number) => string
  hidden: boolean
}) {
  const max = Math.max(
    4000,
    Math.ceil(Math.max(...months.flatMap((m) => [m.income, m.expenses])) / 4000) * 4000,
  )
  const colors = ['bg-chart-income', 'bg-chart-spending']
  return (
    <section className={`${panel} min-w-0 p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2 className="font-display text-lg font-extrabold tracking-tight">Fluxo mensal</h2>
          <p className="mt-1 text-sm text-muted">
            {months.some((m) => m.income || m.expenses)
              ? 'Receitas e despesas no período.'
              : 'Nenhum lançamento no período.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-sm text-muted">
          {['Receitas', 'Despesas'].map((label, i) => (
            <span key={label} className="flex items-center gap-1.5">
              <i className={`size-2.5 rounded-[3px] ${colors[i]}`} />
              {label}
            </span>
          ))}
        </div>
      </div>
      <div className="relative mt-5 h-[157px] pb-6 pl-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between"
        >
          {[1, 0.75, 0.5, 0.25, 0].map((p) => (
            <div className="relative h-px" key={p}>
              <span className="absolute top-0 left-0 -translate-y-1/2 text-xs text-muted">
                {hidden ? '•••' : p ? `${((max * p) / 1000).toLocaleString('pt-BR')} mil` : '0'}
              </span>
              <i className="absolute right-0 left-12 border-t border-dashed border-chart-grid" />
            </div>
          ))}
        </div>
        <div className="relative grid h-full grid-cols-6">
          {months.map((m) => (
            <div
              key={m.label}
              className="relative flex h-full items-end justify-center gap-[7%]"
              role="img"
              aria-label={`${m.label}: receitas ${display(m.income)}, despesas ${display(m.expenses)}`}
              title={`${m.label}: ${display(m.income)} em receitas, ${display(m.expenses)} em despesas`}
            >
              {[m.income, m.expenses].map((v, i) => (
                <span
                  key={i}
                  className={`w-[27%] max-w-[22px] rounded-t-[5px] ${colors[i]}`}
                  style={{ height: `${(v / max) * 100}%` }}
                />
              ))}
              <span className="absolute top-full mt-2 text-xs font-medium capitalize text-muted">
                {m.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
