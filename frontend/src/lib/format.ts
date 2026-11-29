import { formatINR } from './money'
import { digits, getLang, human as humanLang, tr } from './lang'
export { name, num, tr, digits } from './lang'
export const inr = (n: number | null | undefined) => digits(formatINR(Number(n || 0)))

/** ₹1,20,000 → ₹1.2 L for tight spaces. */
export function inrShort(n: number) {
  const v = Number(n || 0)
  if (v >= 1e7) return digits(`₹${(v / 1e7).toFixed(v % 1e7 ? 1 : 0)} ${tr('Cr', 'ಕೋಟಿ')}`)
  if (v >= 1e5) return digits(`₹${(v / 1e5).toFixed(v % 1e5 ? 1 : 0)} ${tr('L', 'ಲಕ್ಷ')}`)
  if (v >= 1e3) return digits(`₹${Math.round(v / 1e3)}${tr('k', ' ಸಾವಿರ')}`)
  return digits(`₹${v}`)
}

/** SQLite returns UTC timestamps without a zone; treat those as UTC, not local time. */
export function parseTime(iso: string | null | undefined): Date | null {
  if (!iso) return null
  const d = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso.replace(' ', 'T')}Z`)
  return Number.isNaN(d.getTime()) ? null : d
}

/** snake_case enum → "Sentence case". */
export const human = (s: string) => humanLang(s)

export function dateShort(iso: string | null | undefined, _lang?: 'en' | 'kn') {
  void _lang
  const d = parseTime(iso)
  if (!d) return '—'
  return getLang() === 'kn' ? digits(d.toLocaleDateString('kn-IN', { day: 'numeric', month: 'short', year: 'numeric' })) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function dateTime(iso: string | null | undefined) {
  const d = parseTime(iso)
  if (!d) return '—'
  const o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }
  return getLang() === 'kn' ? digits(d.toLocaleString('kn-IN', o)) : d.toLocaleString('en-IN', o)
}

export function timeAgo(iso: string | null | undefined) {
  const d = parseTime(iso)
  if (!d) return ''
  const s = (Date.now() - d.getTime()) / 1000
  if (s < 60) return tr('just now', 'ಈಗಷ್ಟೇ')
  if (s < 3600) return digits(tr(`${Math.floor(s / 60)}m ago`, `${Math.floor(s / 60)} ನಿಮಿಷದ ಹಿಂದೆ`))
  if (s < 86400) return digits(tr(`${Math.floor(s / 3600)}h ago`, `${Math.floor(s / 3600)} ಗಂಟೆಯ ಹಿಂದೆ`))
  return digits(tr(`${Math.floor(s / 86400)}d ago`, `${Math.floor(s / 86400)} ದಿನದ ಹಿಂದೆ`))
}

export const initials = (name: string) => name.replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]?.toUpperCase() ?? '').join('')
export const bytes = (n: number) => digits(n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)
