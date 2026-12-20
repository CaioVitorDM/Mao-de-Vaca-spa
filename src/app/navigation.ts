export const nav = [
  { label: 'Visão geral', icon: 'barn' },
  { label: 'Lançamentos', icon: 'arrows' },
  { label: 'Investimentos', icon: 'sprout' },
] as const
export type Page = (typeof nav)[number]['label']
