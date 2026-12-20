export function TransactionViewSelector({
  recurring,
  onChange,
}: {
  recurring: boolean
  onChange: (recurring: boolean) => void
}) {
  return (
    <div
      className="grid grid-cols-2 gap-1 rounded-[14px] border border-line bg-track p-1 sm:max-w-sm"
      aria-label="Visualização de lançamentos"
      role="group"
    >
      {(
        [
          ['Todos', false],
          ['Recorrentes', true],
        ] as const
      ).map(([label, isRecurring]) => (
        <button
          key={label}
          aria-pressed={recurring === isRecurring}
          onClick={() => onChange(isRecurring)}
          className={`min-h-11 rounded-[10px] px-2 text-sm font-bold ${recurring === isRecurring ? 'bg-surface text-brand shadow-xs' : 'text-muted hover:bg-surface/60'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
