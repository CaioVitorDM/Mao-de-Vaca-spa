import { type ReactNode } from "react"
import { useFinanceApp } from "./app/hooks/useFinanceApp"
import { Icon } from "./shared/ui/Icon"
import { monthName, percent } from "./domain/finance"
import { nav } from "./app/navigation"
import { panel, control, primary, field } from "./shared/ui/styles"
import { Brand } from "./shared/ui/Brand"
import { Metric, Donut, Flow } from "./features/dashboard/Charts"
import { Transactions } from "./features/transactions/Transactions"
import { Editor } from "./features/finance/Editor"
import { Portfolio, RecurringTransactions } from "./features/investments/Portfolio"
import { Settings } from "./features/settings/Settings"

export default function App() {
  const { cloud, theme, themeOverride, setThemeOverride, page, month, setMonth, hidden, setHidden, settingsOpen, setSettingsOpen, futureNotice, setFutureNotice, modal, setModal, query, setQuery, filter, setFilter, recurringView, setRecurringView, onPayment, display, income, expenses, salary, rows, recurring, groups, months, totalInvested, showAll, navigate, editTransaction, saveTransaction, removeItem, saveAsset, overview, portfolio, options, addRecurring, recurringIncome, recurringExpenses, assets, paid, paymentMessage } = useFinanceApp()
  if (cloud.account && cloud.mode === "error") {
    return <main className="mx-auto grid min-h-screen max-w-md content-center gap-4 p-6 text-ink">
      <p role="alert">{cloud.message}</p>
      <button className={primary} onClick={cloud.retrySync}>Tentar novamente</button>
      <button className={control} onClick={() => { void cloud.logout() }}>Sair da conta</button>
    </main>
  }

  let content: ReactNode
  if (portfolio) content = <>
    <div className="grid grid-cols-2 sm:grid-cols-1"><Metric label="Total aportado" value={display(totalInvested)} detail={`${assets.length} ${assets.length === 1 ? 'ativo' : 'ativos'} na carteira`} icon="wallet" variant="hero" /></div>
    <Portfolio assets={assets} totalInvested={totalInvested} display={display} onEdit={item => setModal({ type: 'asset', item })} />
  </>
  else if (overview) content = <>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
      <Metric label="Saldo do mês" value={display(income - expenses)} detail="Receitas menos despesas" icon="wallet" variant="hero" />
      <Metric label="Receitas do mês" value={display(income)} detail="Total de entradas" icon="downLeft" variant="green" />
      <Metric label="Despesas do mês" value={display(expenses)} detail={salary ? `${percent(expenses / salary * 100)} do salário` : 'Sem salário cadastrado'} icon="in" variant="rose" />
      <div className="hidden sm:contents"><Metric label="Investimentos" value={display(totalInvested)} detail="Total aportado" icon="trend" /></div>
    </div>
    <button onClick={() => navigate('Lançamentos', true)} className={`${panel} flex min-h-[72px] w-full min-w-0 items-center gap-3 px-3.5 py-3 text-left hover:border-brand sm:px-5`}>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-fg"><Icon name="repeat" size={19} /></span>
      <span className="min-w-0 grow"><strong className="block text-sm">Recorrências</strong><span className="text-sm text-muted">{recurring.length ? `${recurring.length} neste mês` : 'Configurar lançamentos mensais'}</span></span>
      {recurring.length > 0 && <span className="max-w-[44%] text-right text-sm font-bold wrap-anywhere">
        {recurringIncome > 0 && <span className="block text-positive"><span className="sr-only">Receitas recorrentes: </span>+ {display(recurringIncome)}</span>}
        {recurringExpenses > 0 && <span className="block"><span className="sr-only">Despesas recorrentes: </span>− {display(recurringExpenses)}</span>}
      </span>}<span className="text-brand"><Icon name="chevron" size={17} /></span>
    </button>
    <div className="grid gap-5 lg:grid-cols-2"><Donut groups={groups} total={expenses} display={display} /><Flow months={months} display={display} hidden={hidden} /></div>
    <Transactions rows={rows.slice(0, 4)} income={salary} display={display} recent onAll={showAll} onEdit={editTransaction} paid={paid} onPayment={onPayment} />
  </>
  else content = <>
    <div className="grid grid-cols-2 gap-1 rounded-[14px] border border-line bg-track p-1 sm:max-w-sm" aria-label="Visualização de lançamentos" role="group">
      {([['Todos', false], ['Recorrentes', true]] as const).map(([label, isRecurring]) => <button key={label} aria-pressed={recurringView === isRecurring} onClick={() => setRecurringView(isRecurring)} className={`min-h-11 rounded-[10px] px-2 text-sm font-bold ${recurringView === isRecurring ? 'bg-surface text-brand shadow-xs' : 'text-muted hover:bg-surface/60'}`}>{label}</button>)}
    </div>
    {recurringView ? <RecurringTransactions rows={recurring} display={display} onAdd={addRecurring} onEdit={editTransaction} paid={paid} /> : <>
    <div className="flex flex-wrap gap-3">
      <label className="relative min-w-0 grow sm:max-w-sm"><span className="sr-only">Buscar lançamento</span><span className="pointer-events-none absolute top-3 left-3 text-muted"><Icon name="search" size={18} /></span><input className={`${field} pl-10`} value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar lançamento" /></label>
      <select aria-label="Filtrar por tipo" className={`${field} w-auto`} value={filter} onChange={e => setFilter(e.target.value)}><option>Todos os tipos</option><option>Receita</option><option>Despesa</option></select>
    </div>
    <Transactions rows={rows.filter(t => (filter === 'Todos os tipos' || t.kind === filter) && `${t.name} ${t.category}`.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')))} income={salary} display={display} onEdit={editTransaction} paid={paid} onPayment={onPayment} />
    </>}
  </>
  return <div className="min-h-screen lg:grid lg:grid-cols-[224px_minmax(0,1fr)] xl:grid-cols-[236px_minmax(0,1fr)]">
    <aside className="z-10 hidden flex-col border-r border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen">
      <div className="flex min-h-[68px] items-center border-b border-line px-5"><Brand onHome={() => navigate('Visão geral')} /></div>
      <p className="px-6 pt-7 pb-2 text-xs font-bold tracking-[.15em] text-muted uppercase">Área pessoal</p>
      <nav aria-label="Navegação principal" className="flex flex-wrap gap-1 px-3 pb-2 lg:flex-col lg:px-4">{nav.map(item => <button key={item.label} onClick={() => navigate(item.label)} aria-current={page === item.label ? 'page' : undefined} className={`flex min-h-11 items-center gap-2 rounded-xl px-2 text-left text-sm font-bold sm:px-3 lg:gap-3 ${page === item.label ? 'bg-brand-soft text-brand-fg' : 'text-muted hover:bg-canvas'}`}><Icon name={item.icon} size={18} />{item.label}{page === item.label && <span className="ml-auto hidden size-1.5 rounded-full bg-brand lg:block" />}</button>)}</nav>
    </aside>
    <div className="min-w-0">
      <header className="sticky top-0 z-10 border-b border-line bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur-lg"><div className="mx-auto flex min-h-[67px] max-w-[1520px] items-center justify-between gap-3 px-4 sm:px-7 xl:px-8">
        <div className="lg:hidden"><Brand onHome={() => navigate('Visão geral')} /></div>
        <div className="hidden min-w-0 items-center gap-2.5 text-sm lg:flex"><span className="text-muted">Finanças pessoais</span><span className="text-muted"><Icon name="chevron" size={14} /></span><span className="font-bold">{page}</span></div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" aria-label="Ocultar valores" aria-pressed={hidden} title={hidden ? 'Mostrar valores' : 'Ocultar valores'} onClick={() => setHidden(!hidden)} className="grid size-11 place-items-center rounded-xl text-muted hover:bg-raised hover:text-ink"><Icon name={hidden ? 'eyeOff' : 'eye'} size={20} /></button>
          <span aria-hidden="true" className="h-5 border-l border-line" />
          <button type="button" aria-label="Modo escuro" aria-pressed={theme === 'dark'} title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'} onClick={() => setThemeOverride(theme === 'dark' ? 'light' : 'dark')} className="hidden size-11 place-items-center rounded-xl text-muted hover:bg-raised hover:text-ink min-[360px]:grid"><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} /></button>
          <button type="button" aria-label="Abrir configurações" aria-haspopup="dialog" title="Configurações" onClick={() => setSettingsOpen(true)} className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-fg hover:bg-track"><Icon name="person" size={20} /></button>
        </div>
      </div></header>
      <main className="mx-auto grid max-w-[1520px] min-w-0 gap-4 px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:gap-5 sm:px-7 lg:pt-7 lg:pb-8 xl:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-4 pb-1">
          <div><p className="mb-1.5 flex items-center gap-2 text-xs font-bold tracking-[.15em] text-brand uppercase"><span className="inline-block size-1.5 rounded-full bg-brand" />{portfolio ? 'Minha carteira' : 'Painel financeiro'}</p>
            <h1 className="font-display text-[30px] leading-tight font-extrabold tracking-[-.045em] sm:text-[36px]">{overview ? 'Visão geral' : page}</h1>
            <p className="mt-1.5 text-sm text-muted">{overview ? 'Acompanhe suas finanças e seus investimentos em um só lugar.' : portfolio ? 'Acompanhe quanto você aportou em cada ativo.' : 'Registre receitas, despesas e veja quanto cada gasto representa do seu salário.'}</p></div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
            {!portfolio && <label className={`${control} relative min-w-0 grow gap-2 px-2.5 sm:grow-0 sm:px-3.5`}><Icon name="calendar" size={17} /><select aria-label="Mês de referência" className="min-h-11 min-w-0 grow cursor-pointer appearance-none rounded-lg pr-5 capitalize" value={month} onChange={e => setMonth(e.target.value)}>{options.map(key => { const date = new Date(`${key}-01T12:00:00`); return <option key={key} value={key}>{`${monthName(date).charAt(0).toUpperCase()}${monthName(date).slice(1)} ${date.getFullYear()}`}</option> })}</select><span className="pointer-events-none absolute right-2.5"><Icon name="down" size={14} /></span></label>}
            {!recurringView && <button className={`${primary} grow sm:grow-0`} onClick={() => setModal({ type: portfolio ? 'asset' : 'transaction' })}><Icon name="plus" size={18} />{portfolio ? 'Novo ativo' : <><span className="sm:hidden">Lançar</span><span className="hidden sm:inline">Novo lançamento</span></>}</button>}
          </div>
        </div>
        {cloud.message && <div role="status" className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-raised p-3 text-sm text-muted"><span>{cloud.message}</span><button className={control} onClick={cloud.retrySync}>Tentar novamente</button></div>}
        {futureNotice && !portfolio && <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-raised pl-4 text-sm text-muted"><p role="status" className="py-2">{futureNotice}</p><button type="button" aria-label="Dispensar aviso" onClick={() => setFutureNotice('')} className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-track"><Icon name="close" size={17} /></button></div>}
        {content}
      </main>
    </div>
    <nav aria-label="Navegação principal" className="fixed bottom-[max(1rem,calc(env(safe-area-inset-bottom)+.5rem))] left-1/2 z-20 flex w-max -translate-x-1/2 gap-1 rounded-full border border-line bg-surface/95 p-1 shadow-[0_10px_28px_#1c102c40,0_2px_6px_#2f174610] backdrop-blur-lg lg:hidden">
      {nav.map(item => <button key={item.label} type="button" onClick={() => navigate(item.label)} aria-label={item.label} title={item.label} aria-current={page === item.label ? 'page' : undefined} className={`grid h-14 w-[60px] place-items-center rounded-full motion-safe:transition-colors ${page === item.label ? 'bg-brand-soft text-brand-fg' : 'text-muted hover:bg-canvas'}`}><Icon name={item.icon} size={23} /></button>)}
    </nav>
    <p role="status" className="sr-only">{paymentMessage}</p>
    {settingsOpen && <Settings onLogout={() => { void cloud.logout() }} account={cloud.account} theme={themeOverride} setTheme={setThemeOverride} hidden={hidden} setHidden={setHidden} onClose={() => setSettingsOpen(false)} />}
    {modal && <Editor modal={modal} month={month} close={() => setModal(null)} saveTransaction={saveTransaction} saveAsset={saveAsset} remove={removeItem} paid={paid} onPayment={onPayment} />}
  </div>
}
