export function CowMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
      <use href="/mao-de-vaca.svg#marca" />
    </svg>
  )
}

export function Brand({ onHome }: { onHome: () => void }) {
  return (
    <button
      type="button"
      aria-label="Mão de vaca — início"
      onClick={onHome}
      className="flex min-h-11 items-center gap-2.5 rounded-xl text-left"
    >
      <CowMark />
      <span className="font-display text-[22px] leading-none font-extrabold tracking-[-.055em] whitespace-nowrap">
        Mão de vaca
      </span>
    </button>
  )
}

export function CowSpots() {
  return (
    <svg
      viewBox="0 0 210 160"
      fill="currentColor"
      className="pointer-events-none absolute right-0 bottom-0 h-full w-auto text-white/9 dark:text-white/5"
      aria-hidden="true"
    >
      <path d="M221-11c-19-5-32 4-44 15-10 10-10 24-24 28-14 4-25 3-31 18-5 14 13 26 30 29 35 7 52-12 69-17zM98 164c-14-9-18-22-8-33 8-8 22-6 31-16s20-14 37-6c11 5 12 22 24 28 11 6 20 3 31 8v19zM175 96c-5-6-1-15 7-17 8-3 11 2 17 0s12 3 11 8c-2 11-27 16-35 9z" />
    </svg>
  )
}
