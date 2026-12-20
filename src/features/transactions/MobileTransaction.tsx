import { useRef, useState, type PointerEvent } from 'react'
import { Icon } from '../../shared/ui/Icon'
import {
  categories,
  categoryStyle,
  percent,
  dateLabel,
  type Transaction,
} from '../../domain/finance'
import { paymentIsChecked, type PaymentControls } from './PaymentControls'

export function MobileTransaction({
  item,
  income,
  display,
  onEdit,
  paid,
  onPayment,
  interactive,
}: PaymentControls & {
  item: Transaction
  income: number
  display: (v: number) => string
  onEdit: (t: Transaction) => void
  interactive: boolean
}) {
  const cat = categories.find((c) => c.name === item.category)
  const checked = paymentIsChecked(item, paid)
  const enabled = Boolean(interactive && item.paymentKey)
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const gesture = useRef<{ id: number; x: number; y: number; horizontal: boolean } | null>(null)
  const suppressClick = useRef(false)
  const threshold = 66
  function start(event: PointerEvent<HTMLDivElement>) {
    if (!enabled || !event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false }
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current
    if (!active || active.id !== event.pointerId) return
    const delta = event.clientX - active.x
    const vertical = Math.abs(event.clientY - active.y)
    if (!active.horizontal) {
      if (vertical > 8 && vertical > Math.abs(delta)) {
        gesture.current = null
        return
      }
      if (Math.abs(delta) < 9 || Math.abs(delta) < vertical * 1.2) return
      active.horizontal = true
      suppressClick.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
    }
    const valid = checked ? delta > 0 : delta < 0
    setOffset(valid ? Math.sign(delta) * Math.min(140, Math.abs(delta)) : 0)
  }
  function finish(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const active = gesture.current
    if (!active || active.id !== event.pointerId) return
    const delta = event.clientX - active.x
    if (!cancelled && active.horizontal && (checked ? delta >= threshold : delta <= -threshold))
      onPayment(item, !checked)
    gesture.current = null
    setOffset(0)
    setDragging(false)
  }
  return (
    <li className="relative overflow-hidden">
      {enabled && offset !== 0 && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 flex items-center gap-2 px-3 text-sm font-bold text-white ${checked ? 'justify-start bg-[#694388]' : 'justify-end bg-[#087351]'}`}
        >
          <Icon name={checked ? 'undo' : 'check'} size={19} />
          {Math.abs(offset) >= 118 && (checked ? 'Desmarcar' : 'Marcar pago')}
        </span>
      )}
      <div
        className={`relative min-w-0 bg-surface ${enabled ? 'touch-pan-y select-none' : ''} ${dragging ? '' : 'motion-safe:transition-transform motion-safe:duration-150'}`}
        style={{ transform: offset ? `translateX(${offset}px)` : undefined }}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={(e) => finish(e, true)}
        onLostPointerCapture={(e) => {
          if (e.target === e.currentTarget) finish(e, true)
        }}
        onClickCapture={(e) => {
          if (suppressClick.current && e.detail > 0) {
            e.preventDefault()
            e.stopPropagation()
            suppressClick.current = false
          }
        }}
      >
        <button
          onClick={() => onEdit(item)}
          className="flex min-h-[72px] w-full min-w-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-canvas focus-visible:-outline-offset-2 min-[380px]:gap-3 min-[380px]:px-4"
        >
          <span
            className="grid size-9 shrink-0 place-items-center rounded-[10px]"
            style={categoryStyle(checked ? undefined : cat)}
          >
            <Icon
              size={17}
              name={checked ? 'check' : item.ruleId ? 'repeat' : (cat?.icon ?? 'downLeft')}
            />
          </span>
          <span className="min-w-0 grow wrap-anywhere">
            <strong className="block">{item.name}</strong>
            <span className={checked ? 'text-positive' : 'text-muted'}>
              {dateLabel(item.date)}
              {item.paymentKey
                ? checked
                  ? ' · Pago'
                  : ' · Pendente'
                : item.ruleId
                  ? ' · Receita mensal'
                  : ''}
            </span>
          </span>
          <span className="max-w-[45%] text-right wrap-anywhere">
            <strong className={`block ${item.kind === 'Receita' ? 'text-positive' : ''}`}>
              {item.kind === 'Receita' ? '+' : '−'} {display(item.value)}
            </strong>
            {item.kind === 'Despesa' && income > 0 && (
              <span className="text-muted">{percent((item.value / income) * 100)} do salário</span>
            )}
          </span>
        </button>
      </div>
    </li>
  )
}
