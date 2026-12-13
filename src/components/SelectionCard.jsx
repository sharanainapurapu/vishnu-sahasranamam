import ModeToggle from './ModeToggle'
import LanguageSelector from './LanguageSelector'
import SlokaGrid from './SlokaGrid'
import { getRangeLabel, getItemLabel } from '../utils/slokaLabels'
import { SHOW_LANGUAGES } from '../config'

const SelectionCard = ({
  mode, onModeChange,
  language, onLanguageChange,
  items, currentIndex, completed,
  selStart, selEnd, onTapItem, onPlayRange, onPlaySingle,
}) => {
  const hasSelection = selStart != null && selEnd != null
  const hasRange = hasSelection && selStart !== selEnd
  const lo = hasSelection ? Math.min(selStart, selEnd) : null
  const hi = hasSelection ? Math.max(selStart, selEnd) : null

  // Play button label — clear and unambiguous for both single and range.
  const playLabel = hasRange
    ? `Play ${getRangeLabel(items, lo, hi)} · repeat ∞`
    : lo != null ? `Play ${getItemLabel(items[lo])} · repeat ∞` : 'Play'

  return (
    <div className="bg-paper-card border border-paper-line rounded-2xl p-5 sm:p-7 space-y-6">
      <div className="flex flex-col gap-4">
        <ModeToggle mode={mode} onModeChange={onModeChange} />
        {SHOW_LANGUAGES && (
          <LanguageSelector currentLanguage={language} onLanguageChange={onLanguageChange} />
        )}
      </div>

      <div className="pt-2 border-t border-paper-line">
        <div className="mt-4">
          <SlokaGrid
            items={items}
            currentIndex={currentIndex}
            completed={completed}
            selStart={selStart}
            selEnd={selEnd}
            onTapItem={onTapItem}
          />
        </div>

        {hasSelection && (
          <button
            onClick={hasRange ? onPlayRange : onPlaySingle}
            className="mt-4 w-full px-4 py-3 min-h-[52px] rounded-lg bg-ink-900 text-white text-[15px] font-semibold leading-snug text-center whitespace-normal hover:bg-ink-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-saff-500"
          >
            {playLabel}
          </button>
        )}
      </div>
    </div>
  )
}

export default SelectionCard
