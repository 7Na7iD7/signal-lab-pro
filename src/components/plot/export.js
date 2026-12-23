// PNG and CSV downloads of the current chart.
export function exporters(P, cv) {
  const save = (name, href) => {
    const a = document.createElement('a')
    a.href = href
    a.download = name
    a.click()
  }
  const base = () => (P.current.title || P.current.ylabel || 'plot').replace(/\W+/g, '_')
  const png = () => cv.current.toBlob(b => save(base() + '.png', URL.createObjectURL(b)))
  const csv = () => {
    const rows = P.current.layers.flatMap((L, i) => [
      `# ${L.label || 'series' + (i + 1)}`,
      'x,y',
      ...L.x.map((x, j) => `${x},${L.y[j]}`)
    ])
    save(base() + '.csv', URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' })))
  }
  return { png, csv }
}
