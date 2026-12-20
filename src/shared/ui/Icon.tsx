const paths = {
  barn: 'M4 10 7 5l5-2 5 2 3 5v10H4zM9 20v-7h6v7m-6-7 6 7m0-7-6 7M11 8h2',
  sprout: 'M12 20v-7m0 2C7 15 4 12 4 7c5.5 0 8 2.5 8 6m0 2c0-5 3-8 8-8 0 5-3 8-8 8m-4 5h8',
  arrows: 'M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4',
  trend: 'm3 17 6-6 4 4 8-8m-6 0h6v6',
  wallet:
    'M20 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2m0 0a2 2 0 0 0 2 2h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6m18 6h-5a2 2 0 0 0 0 4h5m-5-2h.01',
  in: 'M7 7h10v10M17 7 7 17',
  out: 'M7 17h10V7M17 17 7 7',
  downLeft: 'M17 7 7 17m0-10v10h10',
  calendar:
    'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 5h18M8 3v4m8-4v4',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  plus: 'M12 5v14M5 12h14',
  chevron: 'm9 18 6-6-6-6',
  down: 'm6 9 6 6 6-6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  home: 'm3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm6 11v-7h6v7',
  basket: 'M3 10h18l-2 9H5l-2-9Zm4 0 4-6m6 6-4-6m-4 9v3m6-3v3',
  car: 'M4 17v2m16-2v2M3 13l2-6h14l2 6v4H3v-4Zm0 0h18m-14 2h.01m10 0h.01',
  spark: 'M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3',
  bag: 'M5 8h14l1 13H4L5 8Zm4 1V6a3 3 0 0 1 6 0v3',
  scissors:
    'm8 8 13 13M8 16 21 3M8 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  phone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3 17h2',
  activity: 'M2 12h5l3-8 4 16 3-8h5',
  receipt: 'M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2V3Zm4 6h6m-6 4h6',
  card: 'M3 6h18v12H3zM3 10h18m-14 5h4',
  savings:
    'M4 11a8 8 0 0 1 8-7l3 2 4-1v4l3 2v5h-3l-2 4h-3l-1-3H9l-1 3H5l-1-5-2-2v-3h2Zm8-3h3m3 3h.01',
  eye: 'M2 12s3-6 10-6 10 6 10 6-3 6-10 6S2 12 2 12Zm10 2a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  eyeOff: 'm3 3 18 18M10 6h2c7 0 10 6 10 6a14 14 0 0 1-3 3M6 7c-3 2-4 5-4 5s3 6 10 6h2',
  close: 'm6 6 12 12M18 6 6 18',
  edit: 'm14 5 5 5M4 20l4-1L21 6l-3-3L5 16l-1 4Z',
  search: 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  repeat: 'm16 2 4 4-4 4M4 11V9a3 3 0 0 1 3-3h13M8 22l-4-4 4-4m12-1v2a3 3 0 0 1-3 3H4',
  check: 'm5 12 4 4L19 6',
  undo: 'M9 5 4 10l5 5m-5-5h10a5 5 0 0 1 0 10h-3',
  moon: 'M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  person: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 20a8 6 0 0 1 16 0',
} as const
export type IconName = keyof typeof paths
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={paths[name]} />
    </svg>
  )
}
