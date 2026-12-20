import { assetTypes, today, type Asset } from '../../domain/finance'
import { field } from '../../shared/ui/styles'

export function AssetFields({ asset }: { asset?: Asset }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <label className="grid min-w-0 gap-1.5">
          Código
          <input
            name="ticker"
            required
            maxLength={16}
            className={field}
            defaultValue={asset?.ticker}
            placeholder="Ex.: IVVB11"
          />
        </label>
        <label className="grid min-w-0 gap-1.5">
          Classe
          <select name="assetType" className={field} defaultValue={asset?.type}>
            {assetTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="grid min-w-0 gap-1.5">
        Valor aportado (R$)
        <input
          name="invested"
          required
          type="number"
          min=".01"
          max="999999999"
          step=".01"
          className={field}
          defaultValue={asset?.invested}
        />
      </label>
      {!asset && (
        <label className="grid gap-1.5">
          Data do aporte
          <input
            name="contributionDate"
            type="date"
            required
            max={today()}
            min="1900-01-01"
            defaultValue={today()}
            className={field}
          />
        </label>
      )}
      {!asset && (
        <p className="font-normal text-muted">
          Se o código já estiver na carteira, o valor será somado ao total aportado.
        </p>
      )}
    </>
  )
}
