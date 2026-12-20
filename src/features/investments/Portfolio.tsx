import { Icon } from '../../shared/ui/Icon'
import { categories, categoryColor, percent, Asset, assetTypes } from '../../domain/finance'
import { panel } from '../../shared/ui/styles'

export function Portfolio({
  assets,
  totalInvested,
  display,
  onEdit,
}: {
  assets: Asset[]
  totalInvested: number
  display: (n: number) => string
  onEdit: (a: Asset) => void
}) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
      <section className={`${panel} min-w-0 p-5 sm:p-6`}>
        <h2 className="font-display text-lg font-extrabold">Meus ativos</h2>
        <p className="mt-1 text-sm text-muted">
          Novos aportes com o mesmo código acumulam no ativo. Selecione um ativo para editar o
          total.
        </p>
        <div className="mt-4 divide-y divide-line">
          {assets.length ? (
            assets.map((a) => (
              <button
                key={a.id}
                className="flex min-h-16 w-full items-center gap-3 rounded-lg py-2 text-left text-sm hover:bg-canvas"
                onClick={() => onEdit(a)}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-fg">
                  <Icon name="trend" size={18} />
                </span>
                <span className="min-w-0">
                  <strong className="block wrap-anywhere">{a.ticker}</strong>
                  <span className="text-muted wrap-anywhere">{a.name}</span>
                </span>
                <strong className="ml-auto max-w-[44%] text-right wrap-anywhere">
                  {display(a.invested)}
                </strong>
                <Icon name="chevron" size={15} />
              </button>
            ))
          ) : (
            <p className="py-6 text-sm text-muted">Nenhum ativo cadastrado.</p>
          )}
        </div>
      </section>
      <section className={`${panel} min-w-0 p-5 sm:p-6`}>
        <h2 className="font-display text-lg font-extrabold">Aportes por classe</h2>
        <p className="mt-1 text-sm text-muted">Participação de cada classe no total aportado.</p>
        <div className="mt-5 grid gap-4">
          {assetTypes.map((type, i) => {
            const value = assets.filter((a) => a.type === type).reduce((s, a) => s + a.invested, 0)
            const share = totalInvested ? (value / totalInvested) * 100 : 0
            return (
              <div key={type} className="text-sm">
                <div className="mb-2 flex justify-between gap-3">
                  <span>{type}</span>
                  <strong>{percent(share)}</strong>
                </div>
                <div className="h-2 rounded-full bg-track">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${share}%`,
                      backgroundColor: categoryColor(categories[i].color),
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
