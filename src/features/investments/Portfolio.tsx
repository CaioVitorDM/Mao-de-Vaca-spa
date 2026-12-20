import { Icon } from "../../shared/ui/Icon"
import { categories, categoryColor, percent, dateLabel, Transaction, Asset, assetTypes } from "../../domain/finance"
import { panel, control } from "../../shared/ui/styles"
import { EmptyMessage } from "../dashboard/Charts"
import { paymentIsChecked } from "../transactions/Transactions"

export function Portfolio({ assets, totalInvested, display, onEdit }: { assets: Asset[]; totalInvested: number; display: (n: number) => string; onEdit: (a: Asset) => void }) {
  return <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
    <section className={`${panel} min-w-0 p-5 sm:p-6`}><h2 className="font-display text-lg font-extrabold">Meus ativos</h2><p className="mt-1 text-sm text-muted">Selecione um ativo para editar o valor aportado.</p>
      <div className="mt-4 divide-y divide-line">{assets.length ? assets.map(a => <button key={a.id} className="flex min-h-16 w-full items-center gap-3 rounded-lg py-2 text-left text-sm hover:bg-canvas" onClick={() => onEdit(a)}><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-fg"><Icon name="trend" size={18} /></span><span className="min-w-0"><strong className="block wrap-anywhere">{a.ticker}</strong><span className="text-muted wrap-anywhere">{a.name}</span></span><strong className="ml-auto max-w-[44%] text-right wrap-anywhere">{display(a.invested)}</strong><Icon name="chevron" size={15} /></button>) : <p className="py-6 text-sm text-muted">Nenhum ativo cadastrado.</p>}</div>
    </section>
    <section className={`${panel} min-w-0 p-5 sm:p-6`}><h2 className="font-display text-lg font-extrabold">Aportes por classe</h2><p className="mt-1 text-sm text-muted">Participação de cada classe no total aportado.</p>
      <div className="mt-5 grid gap-4">{assetTypes.map((type, i) => { const value = assets.filter(a => a.type === type).reduce((s, a) => s + a.invested, 0); const share = totalInvested ? value / totalInvested * 100 : 0; return <div key={type} className="text-sm"><div className="mb-2 flex justify-between gap-3"><span>{type}</span><strong>{percent(share)}</strong></div><div className="h-2 rounded-full bg-track"><div className="h-full rounded-full" style={{ width: `${share}%`, backgroundColor: categoryColor(categories[i].color) }} /></div></div> })}</div>
    </section>
  </div>
}

export function RecurringTransactions({ rows, display, onAdd, onEdit, paid }: { rows: Transaction[]; display: (n: number) => string; onAdd: () => void; onEdit: (t: Transaction) => void; paid: ReadonlySet<string> }) {
  const groups = (['Receita', 'Despesa'] as const).map(kind => ({ kind, rows: rows.filter(t => t.kind === kind) })).filter(group => group.rows.length)
  return <section className={`${panel} overflow-hidden`}>
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
      <div><h2 className="font-display text-lg font-extrabold tracking-tight">Recorrências do mês</h2><p className="mt-1 text-sm text-muted">Receitas e despesas que se repetem.</p></div>
      <button className={`${control} text-brand`} onClick={onAdd}><Icon name="plus" size={17} /> Nova recorrência</button>
    </div>
    {!rows.length && <div className="border-t border-line"><EmptyMessage>Nenhuma recorrência neste mês.</EmptyMessage></div>}
    {groups.map(group => <div key={group.kind} className="border-t border-line">
      <h3 className="flex flex-wrap justify-between gap-x-3 gap-y-1 border-b border-line bg-raised px-4 py-2.5 text-sm font-bold sm:px-6"><span>{group.kind === 'Receita' ? 'Receitas' : 'Despesas'}</span><span className={group.kind === 'Receita' ? 'text-positive' : 'text-muted'}>{display(group.rows.reduce((sum, t) => sum + t.value, 0))}</span></h3>
      <ul className="divide-y divide-line">{group.rows.map(t => <li key={t.id}>
      <button onClick={() => onEdit(t)} className="flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-canvas sm:px-6">
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${t.kind === 'Receita' ? 'bg-positive-soft text-positive' : 'bg-brand-soft text-brand-fg'}`}><Icon name={t.kind === 'Receita' ? 'downLeft' : 'repeat'} size={17} /></span>
        <span className="min-w-0 grow wrap-anywhere"><strong className="block">{t.name}</strong><span className="text-muted">{t.category} · {dateLabel(t.date)}{paymentIsChecked(t, paid) ? ' · Pago' : ''}</span></span>
        <strong className="max-w-[35%] text-right wrap-anywhere">{display(t.value)}</strong><Icon name="chevron" size={15} />
      </button>
      </li>)}</ul>
    </div>)}
  </section>
}

