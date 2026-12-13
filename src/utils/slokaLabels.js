import { getSectionName } from './sectionTheme'

// A selectable item (from utils/manifest.js) already carries `label` ("3" or
// "8–19") and `section`. These helpers format it for display consistently.

export const getItemLabel = (item) => {
  if (!item) return ''
  return item.start === item.end ? `Sloka ${item.start}` : `Slokas ${item.start}–${item.end}`
}

export const getSectionTitle = (sectionKey) => getSectionName(sectionKey)

// Label for a range selection spanning items[lo]..items[hi].
// - Single item:       "Sloka 3"  or  "Slokas 1–7"
// - Multi same section: "Slokas 1–7 → Slokas 8–12"
// - Multi cross-section: "Pūrvapīṭhikā 1–5 → Namavali 61–70"
export const getRangeLabel = (items, lo, hi) => {
  if (!items || !items.length) return ''
  const last = items.length - 1
  const a = Math.max(0, Math.min(last, lo))
  const b = Math.max(0, Math.min(last, hi))
  const first = items[a]
  const end = items[b]
  if (!first) return ''
  if (a === b) return getItemLabel(first)
  const firstLabel = first.start === first.end ? String(first.start) : `${first.start}–${first.end}`
  const endLabel   = end.start === end.end     ? String(end.start)   : `${end.start}–${end.end}`
  if (first.section === end.section) {
    return `Slokas ${firstLabel} → ${endLabel}`
  }
  const secA = getSectionName(first.section)
  const secB = getSectionName(end.section)
  return `${secA} ${firstLabel} → ${secB} ${endLabel}`
}

// Group a flat item list (for one mode) by section, preserving order, so the
// range dropdowns and grid can show section headers. Option values are the
// item's index in the flat list.
export const groupItemsBySection = (items) => {
  const groups = []
  items.forEach((item, index) => {
    const last = groups[groups.length - 1]
    const row = { index, item }
    if (last && last.section === item.section) {
      last.items.push(row)
    } else {
      groups.push({
        section: item.section,
        title: getSectionTitle(item.section),
        items: [row],
      })
    }
  })
  return groups
}
