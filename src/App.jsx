import { useState, useEffect, useMemo } from 'react'
import { Home } from 'lucide-react'
import PracticeCard from './components/PracticeCard'
import SelectionCard from './components/SelectionCard'
import { loadData, itemsForMode, displayItemForRange } from './utils/manifest'
import { DEFAULT_MODE } from './config'

const SWAMIJI_IMG = `${import.meta.env.BASE_URL}images/swamiji.png`
const SHANKU_IMG  = `${import.meta.env.BASE_URL}images/shanku.svg`
const CHAKRAM_IMG = `${import.meta.env.BASE_URL}images/chakram.svg`

const firstEnabledFrom = (items, from = 0) => {
  for (let i = Math.max(0, from); i < items.length; i++) if (items[i].enabled) return i
  for (let i = 0; i < items.length; i++) if (items[i].enabled) return i
  return 0
}

function App() {
  const [sections, setSections] = useState([])
  const [mode, setMode] = useState(DEFAULT_MODE)
  const [language, setLanguage] = useState('english')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [completed, setCompleted] = useState([])

  // Grid selection: selStart is the first tapped index; selEnd the second.
  // selStart === selEnd means a single verse is selected.
  const [selStart, setSelStart] = useState(0)
  const [selEnd, setSelEnd] = useState(0)

  // rangeMode drives the player's loop behaviour; autoPlay asks it to start.
  const [rangeMode, setRangeMode] = useState(false)
  const [autoPlay, setAutoPlay] = useState(false)

  const items = useMemo(() => itemsForMode(sections, mode), [sections, mode])

  useEffect(() => {
    loadData()
      .then((data) => setSections(data.sections))
      .catch((e) => console.error('Failed to load data:', e))
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem('vsn.completed')
    if (saved) { try { setCompleted(JSON.parse(saved)) } catch (e) {} }
  }, [])
  useEffect(() => {
    localStorage.setItem('vsn.completed', JSON.stringify(completed))
  }, [completed])

  // On mode change / first load, reset selection to the first enabled verse.
  // Depend on `mode` rather than `items.length` so this runs synchronously with
  // the mode change and stale indices from the previous mode never reach a render.
  useEffect(() => {
    const nextItems = itemsForMode(sections, mode)
    if (!nextItems.length) return
    const start = firstEnabledFrom(nextItems, 0)
    setCurrentIndex(start)
    setSelStart(start)
    setSelEnd(start)
    setRangeMode(false)
    setAutoPlay(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, sections])

  const markComplete = (key) => {
    if (key && !completed.includes(key)) setCompleted((c) => [...c, key])
  }

  // Grid tap: the state machine for single vs range selection. Tapping only
  // SELECTS (it loads the verse + shows its text); playback starts from the
  // Play button, so browsing verses never auto-plays.
  //   - No range in progress (selStart === selEnd): this tap selects a single
  //     verse (and shows it in the player).
  //   - A single is already selected and a different verse is tapped: form a
  //     range (selStart..this).
  //   - A full range already exists: start fresh with a new single selection.
  const handleTapItem = (index) => {
    const rangeComplete = selStart !== selEnd
    if (rangeComplete || selStart === index) {
      // Fresh single selection (no auto-play).
      setSelStart(index)
      setSelEnd(index)
      setRangeMode(false)
      setCurrentIndex(index)
      return
    }
    // A single is selected; this second, different tap completes a range.
    setSelEnd(index)
    setRangeMode(false)
  }

  // Play the current single selection (from the Play button).
  // Single selections loop infinitely just like a range — rangeMode=true with
  // start===end is the existing "replay in place" path in Player.
  const handlePlaySingle = () => {
    setRangeMode(true)
    setCurrentIndex(selStart)
    setAutoPlay(true)
  }

  const handlePlayRange = () => {
    const lo = Math.min(selStart, selEnd)
    const start = firstEnabledFrom(items, lo)
    setRangeMode(true)
    setCurrentIndex(start)
    setAutoPlay(true)
  }

  const currentItem = items[currentIndex] || null
  const rangeStart = Math.min(selStart, selEnd)
  const rangeEnd = Math.max(selStart, selEnd)

  // Text shown in the card: the whole selected range concatenated (same in both
  // modes). The player still walks items one at a time via currentItem.
  const displayItem = items.length
    ? displayItemForRange(items, rangeStart, rangeEnd)
    : null

  return (
    <div className="min-h-screen bg-paper-bg relative overflow-x-hidden">
      {/* Shankha — beside the left card, partially behind it */}
      <div aria-hidden="true" className="pointer-events-none fixed left-0 top-[12vh] z-0 select-none">
        <img
          src={SHANKU_IMG}
          alt=""
          className="opacity-[0.12] w-[min(42vw,340px)]"
          style={{ transform: 'translateX(-30%)' }}
          draggable="false"
        />
      </div>

      {/* Chakram — beside the right card, partially behind it */}
      <div aria-hidden="true" className="pointer-events-none fixed right-0 top-[10vh] z-0 select-none">
        <img
          src={CHAKRAM_IMG}
          alt=""
          className="opacity-[0.12] w-[min(42vw,340px)]"
          style={{ transform: 'translateX(30%)' }}
          draggable="false"
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-5 py-10">
        <header className="flex flex-col gap-3 mb-8">
          {/* Row 1 (mobile) / part of single row (desktop): Home button */}
          <div className="flex items-center gap-4">
            <a
              href="https://austinhanuman.org/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Go to Austin Hanuman home"
              className="flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-paper-line bg-paper-card text-sm font-semibold text-ink-700 hover:bg-paper-bg hover:border-ink-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-saff-500 whitespace-nowrap"
            >
              <Home className="w-4 h-4 flex-shrink-0" />
              <span>MDYC Home</span>
            </a>
          </div>

          {/* Row 2: Swamiji photo + title */}
          <div className="flex items-center gap-4">
            <img src={SWAMIJI_IMG} alt="Swamiji blessing"
                 className="w-14 h-14 rounded-full object-cover flex-shrink-0" loading="eager" />
            <div>
              <h1 className="font-serif font-medium text-2xl md:text-[26px] tracking-tight text-ink-900 leading-none">
                Vishnu Sahasranamam
              </h1>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
          <div className="lg:col-span-3">
            <PracticeCard
              item={currentItem}
              displayItem={displayItem}
              items={items}
              currentIndex={currentIndex}
              mode={mode}
              language={language}
              onPrevious={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              onNext={() => setCurrentIndex((i) => Math.min(items.length - 1, i + 1))}
              onRangeRestart={() => setCurrentIndex(firstEnabledFrom(items, rangeStart))}
              onSlokaComplete={markComplete}
              rangeMode={rangeMode}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              autoPlay={autoPlay}
              setAutoPlay={setAutoPlay}
            />
          </div>

          <div className="lg:col-span-2">
            <SelectionCard
              mode={mode} onModeChange={setMode}
              language={language} onLanguageChange={setLanguage}
              items={items}
              currentIndex={currentIndex}
              completed={completed}
              selStart={selStart} selEnd={selEnd}
              onTapItem={handleTapItem}
              onPlayRange={handlePlayRange}
              onPlaySingle={handlePlaySingle}
            />
          </div>
        </div>

        <footer className="text-center text-xs text-ink-500 py-6">
          Practice daily · Made with devotion
        </footer>
      </div>
    </div>
  )
}

export default App
