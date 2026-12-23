// One icon per lab section.
export const LAB_ICONS = {
  signals: (
    <>
      <path d="M2 12c2-8 4-8 6 0s4 8 6 0 3-4 4-3" />
      <path d="M2 12h20" opacity=".4" />
    </>
  ),
  systems: (
    <>
      <path d="M2 12h5M17 12h5" />
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="m19 10 3 2-3 2" />
    </>
  ),
  conv: <path d="M3 18V9h6v9M9 18V6h6v12M15 18v-7h6v7" />,
  fourier: <path d="M2 14c2-6 4-6 6 0M8 14c1-3 2-3 3 0M11 14c1-8 3-8 4 0s2 4 3 0 2-3 4-3" />,
  epi: (
    <>
      <circle cx="9" cy="12" r="6" />
      <circle cx="17" cy="9" r="3" />
      <path d="M9 12l8-3" />
    </>
  ),
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  ft: <path d="M3 20h18M5 20v-3M8 20v-6M12 20V4M16 20v-6M19 20v-3" />,
  blk: <path d="M2 12h4M6 8h6v8H6zM12 12h3M15 8h5v8h-5zM20 12h2" />,
  phys: <path d="M2 12h4l1.5-5 3 10 3-10 3 10L18 12h4" />,
  cprop: <path d="M4 7h12l-3-3M20 17H8l3 3" />
}
