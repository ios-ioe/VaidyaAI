export const CIRCUMFERENCE = 2 * Math.PI * 50 // donut radius is 50 in the page's SVG

export interface DoshaScores {
  vata: number
  pitta: number
  kapha: number
}

/** Stroke settings for the donut, in the page's existing order and colours. */
export function donutSegments(v: DoshaScores) {
  const parts = [
    { key: 'pitta', color: '#6B1E23', pct: v.pitta },
    { key: 'vata', color: '#D4A857', pct: v.vata },
    { key: 'kapha', color: '#4A6B5A', pct: v.kapha },
  ]
  let used = 0
  return parts.map((p) => {
    const len = (Math.max(0, p.pct) / 100) * CIRCUMFERENCE
    const seg = { ...p, dasharray: `${len.toFixed(1)} ${CIRCUMFERENCE.toFixed(1)}`, dashoffset: -used }
    used += len
    return seg
  })
}

export const topScore = (v: DoshaScores) => Math.round(Math.max(v.vata, v.pitta, v.kapha))
