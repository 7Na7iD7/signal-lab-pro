export default function PlotCanvas({
  wrap,
  cv,
  isFull,
  height,
  ev,
  interactive,
  tools,
  reset,
  showStats,
  setShowStats,
  png,
  csv
}) {
  return (
    <div className="advp" ref={wrap}>
      <canvas ref={cv} style={{ height: isFull ? 'calc(100vh - 24px)' : height }} {...ev} />
      {interactive && tools && (
        <div className="advp-tools">
          <button onClick={reset} title="بازنشانی زوم و سنجاق‌ها">
            ⟲
          </button>
          <button
            className={showStats ? 'on' : ''}
            onClick={() => setShowStats(v => !v)}
            title="پنل آمار بازه‌ی دیده‌شده"
          >
            Σ
          </button>
          <button onClick={png} title="ذخیره PNG">
            PNG
          </button>
          <button onClick={csv} title="ذخیره CSV">
            CSV
          </button>
          <button
            className={isFull ? 'on' : ''}
            onClick={() =>
              document.fullscreenElement ? document.exitFullscreen() : wrap.current.requestFullscreen?.()
            }
            title="تمام‌صفحه (Esc برای خروج)"
          >
            ⛶
          </button>
        </div>
      )}
    </div>
  )
}
