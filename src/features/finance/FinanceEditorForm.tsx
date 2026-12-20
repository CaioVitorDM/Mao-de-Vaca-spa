import type { FormEvent } from 'react'
import type { Asset, Recurrence, Transaction } from '../../domain/finance'
import { control, field, primary } from '../../shared/ui/styles'
import { TransactionFields } from './TransactionFields'
import { AssetFields } from './AssetFields'

export type Modal =
  | { type: 'transaction'; item?: Transaction; monthly?: boolean; recurrence?: Recurrence }
  | { type: 'asset'; item?: Asset }

type Props = {
  modal: Modal
  kind: Transaction['kind']
  onKindChange: (kind: Transaction['kind']) => void
  monthly: boolean
  onMonthlyChange: (monthly: boolean) => void
  month: string
  confirm: boolean
  label: string
  onConfirm: () => void
  onCancel: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function FinanceEditorForm({
  modal,
  kind,
  onKindChange,
  monthly,
  onMonthlyChange,
  month,
  confirm,
  label,
  onConfirm,
  onCancel,
  onSubmit,
}: Props) {
  const rule = modal.type === 'transaction' ? modal.recurrence : undefined
  const transaction = modal.type === 'transaction' ? modal.item : undefined
  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-3 text-sm font-semibold max-sm:[&_input:not([type=checkbox])]:text-base max-sm:[&_select]:text-base"
    >
      {modal.type === 'transaction' && !rule && (
        <label className="grid gap-1.5">
          Tipo
          <select
            className={field}
            value={kind}
            onChange={(event) => onKindChange(event.target.value as Transaction['kind'])}
          >
            <option>Despesa</option>
            <option>Receita</option>
          </select>
        </label>
      )}
      <label className="grid gap-1.5">
        Nome
        <input
          name="name"
          required
          pattern=".*\S.*"
          maxLength={72}
          className={field}
          placeholder={
            modal.type === 'asset'
              ? 'Ex.: Tesouro Selic'
              : kind === 'Receita'
                ? 'Ex.: Salário mensal'
                : 'Ex.: Supermercado'
          }
          defaultValue={modal.item?.name}
        />
      </label>
      {modal.type === 'transaction' ? (
        <TransactionFields
          kind={kind}
          transaction={transaction}
          rule={rule}
          monthly={monthly}
          initiallyMonthly={modal.monthly}
          setMonthly={onMonthlyChange}
          month={month}
        />
      ) : (
        <AssetFields asset={modal.item} />
      )}
      {confirm && (
        <p role="status" className="rounded-lg bg-negative-soft p-3 text-negative">
          {rule
            ? 'Encerrar a partir do mês selecionado? Os meses anteriores serão mantidos.'
            : `Excluir este ${label}? Esta ação não pode ser desfeita.`}
        </p>
      )}
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        {modal.item && (
          <button type="button" className={`${control} mr-auto text-negative`} onClick={onConfirm}>
            {rule
              ? confirm
                ? 'Confirmar encerramento'
                : 'Encerrar'
              : confirm
                ? 'Confirmar exclusão'
                : 'Excluir'}
          </button>
        )}
        <button type="button" className={control} onClick={onCancel}>
          Cancelar
        </button>
        {!confirm && (
          <button type="submit" className={primary}>
            Salvar
          </button>
        )}
      </div>
      <p className="text-sm font-normal text-muted">Os registros são salvos ao confirmar.</p>
    </form>
  )
}
