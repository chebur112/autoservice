const paths = {
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  car: 'M3 16v-3l2-2 2-5h10l2 5 2 2v3M3 16h18v2a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-2m-12 0v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2m3-5h12m-12 2.5h2m8 0h2',
  list: 'M8 5h11v14H5V5h3m0-2h8v4H8zM8 11h8m-8 4h8',
  parts: 'm3 7 9-4 9 4v10l-9 4-9-4V7zm0 0 9 4 9-4m-9 4v10M8 5l9 4',
  search: 'M21 21l-4.4-4.4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
  service: 'M14.7 6.3a5 5 0 0 0-6.6 6.6l-4.2 4.2a2 2 0 1 0 2.8 2.8l4.3-4.3a5 5 0 0 0 6.6-6.5l-3.1 3.1-2.8-2.8 3-3.1z',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
}

export function Icon({ name, size = 24 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={paths[name]} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
