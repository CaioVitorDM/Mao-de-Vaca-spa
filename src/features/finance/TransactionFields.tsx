import { Icon } from '../../shared/ui/Icon'
import { field } from '../../shared/ui/styles'
import {
  categories,
  currentPeriod,
  today,
  type Recurrence,
  type Transaction,
} from '../../domain/finance'

type Props = {
  kind: Transaction['kind']
  transaction?: Transaction
  rule?: Recurrence
  monthly: boolean
  initiallyMonthly?: boolean
  setMonthly: (value: boolean) => void
  month: string
}

export function TransactionFields({
  kind,
  transaction,
  rule,
  monthly,
  initiallyMonthly,
  setMonthly,
  month,
}: Props) {
  return (
    <>
      <label className="grid gap-1.5">
        Categoria
        <select
          key={kind}
          name="category"
          className={field}
          defaultValue={
            transaction?.kind === kind
              ? transaction.category
              : kind === 'Receita'
                ? 'Salário'
                : 'Outros'
          }
        >
          {(kind === 'Receita'
            ? ['Salário', 'Outras receitas']
            : categories.map((c) => c.name)
          ).map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="grid min-w-0 gap-1.5">
          Valor (R$)
          <input
            name="value"
            required
            type="number"
            min=".01"
            max="999999999"
            step=".01"
            className={field}
            defaultValue={transaction?.value}
          />
        </label>
        {rule ? (
          <label className="grid min-w-0 gap-1.5">
            Dia do mês
            <input
              name="day"
              required
              type="number"
              min="1"
              max="31"
              step="1"
              className={field}
              defaultValue={Number(rule.start.slice(-2))}
            />
          </label>
        ) : (
          <label className="grid min-w-0 gap-1.5">
            {monthly ? 'Primeira data' : 'Data'}
            <input
              name="date"
              required
              type="date"
              min="1900-01-01"
              max="9999-12-31"
              className={`${field} px-2`}
              defaultValue={
                transaction?.date ?? (month === currentPeriod ? today() : `${month}-01`)
              }
            />
          </label>
        )}
      </div>
      {!rule && !initiallyMonthly && (
        <label className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-canvas p-3">
          <span className="flex items-center gap-2">
            <span className="text-brand">
              <Icon name="repeat" size={18} />
            </span>
            Repetir todo mês
          </span>
          <input
            type="checkbox"
            className="size-5 accent-brand"
            checked={monthly}
            onChange={(e) => setMonthly(e.target.checked)}
          />
        </label>
      )}
      {monthly && (
        <p className="font-normal text-muted">
          {rule
            ? 'As mudanças valem a partir do mês selecionado. Os meses anteriores não mudam.'
            : 'O lançamento aparece automaticamente a cada mês. Nos meses mais curtos, ele cai no último dia.'}
        </p>
      )}
    </>
  )
}
