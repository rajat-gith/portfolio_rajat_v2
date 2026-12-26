import { Fragment } from 'react'

// Numbers that carry an achievement: "95%", "~50%", "1,000+", "2-day",
// "30-minute", "10-member", "3 environments", "top 5".
const METRIC =
  /(~?\d[\d,.]*\s?(?:%|\+)|\b\d+-(?:day|minute|hour|member|week)\b|\b\d+\s(?:environments|members|apps|events|projects)\b|\btop\s\d+\b)/gi

// Wraps those numbers in a marker highlight so they stand out in CMS text.
export function highlightMetrics(text) {
  if (!text) return text
  const parts = String(text).split(METRIC)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 ? (
      <span key={i} className="metric">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}
