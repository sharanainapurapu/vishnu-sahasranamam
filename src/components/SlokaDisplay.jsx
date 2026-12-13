import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { getSectionTheme } from '../utils/sectionTheme'
import { getItemLabel } from '../utils/slokaLabels'

// The verse text, auto-scaled so each authored line stays on one row and the
// line-break shape is identical across devices (only font size changes). This
// gives a learner one stable visual to memorise.
//
// A± stepper lets the user nudge the size up or down. It works by adjusting a
// user-chosen target size, clamped between MIN_FONT and the auto-fit ceiling
// (the largest size that still fits every line in the available width). That
// ceiling is recomputed on resize, so "enlarge" can never cause horizontal
// scroll or break the newline constraint.
const MAX_FONT = 27   // absolute upper limit — above this lines overflow on most screens
const MIN_FONT = 11
const STEP     = 2    // px per A+/A− tap
const LS_KEY   = 'vsn.fontSize'

const loadSaved = () => {
  try { const v = parseInt(localStorage.getItem(LS_KEY), 10); return isNaN(v) ? null : v }
  catch { return null }
}

const SlokaDisplay = ({ item, language }) => {
  const theme = getSectionTheme(item?.section)
  const sectionLabel = theme.name || item?.section
  const text = item?.text?.[language] || item?.text?.english || ''
  const isPlaceholder = typeof text === 'string' && text.startsWith('[') && text.includes('to be added')
  const shown = isPlaceholder ? '' : text

  const lines = useMemo(() => (shown.length ? shown.split('\n') : ['']), [shown])

  const containerRef = useRef(null)
  const measureRef   = useRef(null)
  const [ceiling, setCeiling]   = useState(MAX_FONT)  // auto-fit max for current width
  const [userSize, setUserSize] = useState(() => loadSaved() ?? MAX_FONT)
  const [scale, setScale]       = useState(1)

  // The final rendered font size is the user's choice clamped to the auto-fit
  // ceiling so lines never overflow.
  const fontSize = Math.max(MIN_FONT, Math.min(ceiling, userSize))

  // Recompute the ceiling (and horizontal squeeze) whenever content or width changes.
  useLayoutEffect(() => {
    const container = containerRef.current
    const measure   = measureRef.current
    if (!container || !measure) return
    const fit = () => {
      const available = container.clientWidth
      if (!available) return
      const widest = measure.scrollWidth
      if (!widest) return
      const target = available * 0.98
      const ideal  = MAX_FONT * (target / widest)
      const newCeiling = Math.max(MIN_FONT, Math.min(MAX_FONT, Math.floor(ideal)))
      setCeiling(newCeiling)
      // If even MIN_FONT is too wide, squeeze horizontally to prevent clipping.
      const widthAtSize = widest * (newCeiling / MAX_FONT)
      const extra = widthAtSize > target ? target / widthAtSize : 1
      setScale(Math.max(0.5, Math.min(1, extra)))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(container)
    return () => ro.disconnect()
  }, [lines, language])

  const handleSizeChange = (delta) => {
    setUserSize((prev) => {
      const next = Math.max(MIN_FONT, Math.min(MAX_FONT, prev + delta))
      try { localStorage.setItem(LS_KEY, String(next)) } catch {}
      return next
    })
  }

  const canIncrease = userSize < ceiling
  const canDecrease = userSize > MIN_FONT

  return (
    <div
      className="rounded-2xl p-5 sm:p-7 border transition-colors"
      style={{ backgroundColor: theme.soft, borderColor: theme.dot }}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="w-7 h-0.5 mb-3" style={{ backgroundColor: theme.dot }} />
          <div className="text-xs font-semibold tracking-widest uppercase" style={{ color: theme.text }}>
            {sectionLabel}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* A± size stepper */}
          <div className="flex items-center gap-1" role="group" aria-label="Text size">
            <button
              type="button"
              onClick={() => handleSizeChange(-STEP)}
              disabled={!canDecrease}
              aria-label="Decrease text size"
              className="w-7 h-7 grid place-items-center rounded-md text-xs font-bold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-saff-500 disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ color: theme.text, borderColor: theme.dot, backgroundColor: theme.soft }}
            >
              A−
            </button>
            <button
              type="button"
              onClick={() => handleSizeChange(+STEP)}
              disabled={!canIncrease}
              aria-label="Increase text size"
              className="w-7 h-7 grid place-items-center rounded-md text-sm font-bold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-saff-500 disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ color: theme.text, borderColor: theme.dot, backgroundColor: theme.soft }}
            >
              A+
            </button>
          </div>
          <div className="text-sm font-medium" style={{ color: theme.text }}>
            {getItemLabel(item)}
          </div>
        </div>
      </div>

      <div ref={containerRef} className="mt-5 relative">
        {/* Zero-size clipped wrapper so the off-screen measuring node can never
            widen the page (fixes mobile horizontal scroll) while still being
            measurable via scrollWidth. */}
        <div style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden="true">
          <div
            ref={measureRef}
            className={`font-serif sloka-text-${language}`}
            style={{ whiteSpace: 'nowrap', fontSize: `${MAX_FONT}px`, pointerEvents: 'none' }}
          >
            {/* Widest actual verse line (number markers excluded from sizing). */}
            {lines.filter((l) => !l.startsWith('§')).reduce((a, b) => (b.length > a.length ? b : a), '')}
          </div>
        </div>

        {shown ? (
          <div className="grid-scroll max-h-[45vh] overflow-y-auto">
            <div
              className={`text-center font-serif text-ink-900 sloka-text-${language}`}
              style={{
                fontSize: `${fontSize}px`,
                lineHeight: 1.75,
                transform: scale < 1 ? `scaleX(${scale})` : undefined,
                transformOrigin: 'center',
              }}
            >
              {lines.map((line, i) => {
                if (line.startsWith('§')) {
                  return (
                    <div
                      key={i}
                      className="text-xs font-semibold tracking-wide mt-4 first:mt-0 mb-1 select-none"
                      style={{ color: theme.text }}
                    >
                      {line.slice(1)}
                    </div>
                  )
                }
                return (
                  <div key={i} style={{ whiteSpace: 'nowrap' }}>{line || '\u00A0'}</div>
                )
              })}
            </div>
          </div>
        ) : (
          <p className="text-center text-sm text-ink-400 py-6">
            Text coming soon for this verse.
          </p>
        )}
      </div>
    </div>
  )
}

export default SlokaDisplay
