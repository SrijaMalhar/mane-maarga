/* Kannada and English names compared by sound. The same algorithm as backend/app/kannada.py,
   pinned to the same cases (backend/tests/fixtures/kannada_names.json). Land records are written
   in Kannada script and case files in English: ಲಕ್ಷ್ಮಮ್ಮ, Lakshmamma and Laxmamma are one person. */

const VIRAMA = '್', ANUSVARA = 'ಂ', VISARGA = 'ಃ', NUKTA = '಼'
const VOWELS: Record<string, string> = { 'ಅ': 'a', 'ಆ': 'aa', 'ಇ': 'i', 'ಈ': 'ee', 'ಉ': 'u', 'ಊ': 'oo', 'ಋ': 'ru', 'ಎ': 'e', 'ಏ': 'e', 'ಐ': 'ai', 'ಒ': 'o', 'ಓ': 'o', 'ಔ': 'au' }
const SIGNS: Record<string, string> = { 'ಾ': 'aa', 'ಿ': 'i', 'ೀ': 'ee', 'ು': 'u', 'ೂ': 'oo', 'ೃ': 'ru', 'ೆ': 'e', 'ೇ': 'e', 'ೈ': 'ai', 'ೊ': 'o', 'ೋ': 'o', 'ೌ': 'au' }
const CONSONANTS: Record<string, string> = {
  'ಕ': 'k', 'ಖ': 'kh', 'ಗ': 'g', 'ಘ': 'gh', 'ಙ': 'n', 'ಚ': 'ch', 'ಛ': 'chh', 'ಜ': 'j', 'ಝ': 'jh', 'ಞ': 'n',
  'ಟ': 't', 'ಠ': 'th', 'ಡ': 'd', 'ಢ': 'dh', 'ಣ': 'n', 'ತ': 't', 'ಥ': 'th', 'ದ': 'd', 'ಧ': 'dh', 'ನ': 'n',
  'ಪ': 'p', 'ಫ': 'ph', 'ಬ': 'b', 'ಭ': 'bh', 'ಮ': 'm', 'ಯ': 'y', 'ರ': 'r', 'ಱ': 'r', 'ಲ': 'l', 'ವ': 'v',
  'ಶ': 'sh', 'ಷ': 'sh', 'ಸ': 's', 'ಹ': 'h', 'ಳ': 'l', 'ೞ': 'l',
}
// How initials are written out in Kannada records: ಕೆ. ನಾಗರಾಜು is K. Nagaraju.
const INITIALS: Record<string, string> = {
  'ಎ': 'a', 'ಬಿ': 'b', 'ಸಿ': 'c', 'ಡಿ': 'd', 'ಇ': 'e', 'ಎಫ್': 'f', 'ಜಿ': 'g', 'ಎಚ್': 'h', 'ಹೆಚ್': 'h',
  'ಐ': 'i', 'ಜೆ': 'j', 'ಕೆ': 'k', 'ಎಲ್': 'l', 'ಎಂ': 'm', 'ಎನ್': 'n', 'ಒ': 'o', 'ಓ': 'o', 'ಪಿ': 'p',
  'ಕ್ಯೂ': 'q', 'ಆರ್': 'r', 'ಎಸ್': 's', 'ಟಿ': 't', 'ಯು': 'u', 'ವಿ': 'v', 'ಡಬ್ಲ್ಯೂ': 'w', 'ವೈ': 'y', 'ಜೆಡ್': 'z',
}
const KN = /[ಀ-೿]/

export const hasKannada = (t: string) => KN.test(t ?? '')
export const kannadaDigitsToAscii = (t: string) => t.replace(/[೦-೯]/g, d => String(d.charCodeAt(0) - 0x0ce6))

function romanizeWord(word: string): string {
  if (word in INITIALS) return INITIALS[word]
  const ch = [...word]
  const out: string[] = []
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i]
    if (c in CONSONANTS) {
      out.push(CONSONANTS[c])
      let nxt = ch[i + 1] ?? ''
      if (nxt === NUKTA) { i++; nxt = ch[i + 1] ?? '' }
      if (nxt === VIRAMA) { i++; continue }
      if (nxt in SIGNS) { out.push(SIGNS[nxt]); i++; continue }
      out.push('a')
    } else if (c in VOWELS) out.push(VOWELS[c])
    else if (c === ANUSVARA) out.push(['p', 'b', 'm'].includes((CONSONANTS[ch[i + 1] ?? ''] ?? '').slice(0, 1)) ? 'm' : 'n')
    else if (c === VISARGA) out.push('h')
    else if (/[೦-೯]/.test(c)) out.push(kannadaDigitsToAscii(c))
    else if (!KN.test(c)) out.push(c)
  }
  return out.join('')
}

/** Kannada script in the spelling an English record would most likely use; other text unchanged. */
export function romanize(text: string): string {
  return text.split(/(\s+)/).map(w => {
    if (!hasKannada(w)) return w
    const core = w.replace(/\.+$/, '')
    let r = romanizeWord(core)
    if (r.length > 1 && !(core in INITIALS)) r = r.split('aa').join('a') // ನಾಗರಾಜು is written Nagaraju far more often than Naagaraaju
    return r.slice(0, 1).toUpperCase() + r.slice(1) + w.slice(core.length)
  }).join('')
}

const SOUNDS: Array<[string, string]> = [
  ['aiah', 'aya'], ['iah', 'ya'], // Thimmaiah is Timmayya
  ['ksh', 'ks'], ['x', 'ks'], ['chh', 'c'], ['ch', 'c'], ['sh', 's'], ['th', 't'], ['dh', 'd'],
  ['bh', 'b'], ['kh', 'k'], ['gh', 'g'], ['ph', 'p'], ['jh', 'j'], ['ow', 'au'], ['w', 'v'], ['z', 'j'], ['q', 'k'],
  ['ee', 'i'], ['ii', 'i'], ['oo', 'u'], ['uu', 'u'], ['aa', 'a'], ['ou', 'au'],
]

function tokenKey(token: string): string {
  let t = token.normalize('NFKD').toLowerCase().replace(/[^a-z]/g, '')
  for (const [a, b] of SOUNDS) t = t.split(a).join(b)
  t = t.replace(/(.)\1+/g, '$1')
  // Kannada place endings written the English way: ಊರು (-ooru) is -ur (Kuduru, Kudur);
  // ಪಟ್ಟಣ (-pattana, "town") is -patna (Channapattana, Channapatna).
  return t.replace(/uru$/, 'ur').replace(/patana$/, 'patna')
}

/** Sound keys of a name's words in written order, parenthetical notes dropped. */
export function tokens(name: string): string[] {
  return romanize((name ?? '').replace(/\([^)]*\)/g, ' ')).split(/[\s.,]+/).map(tokenKey).filter(Boolean)
}

function ratio(a: string, b: string): number {
  if (!a && !b) return 1
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0)))
    prev = cur
  }
  return 1 - prev[b.length] / Math.max(a.length, b.length)
}

const LIKELY = 0.8
const round3 = (x: number) => Math.round(x * 1000) / 1000
const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i])

export type NameCheck = { status: 'match' | 'likely_match' | 'mismatch'; reason: 'same' | 'same_sound' | 'initial' | 'spelling' | 'different' | 'no_name'; score: number; reading: string | null }

export function compareNames(document: string, kase: string): NameCheck {
  const a = [...tokens(document)].sort(), b = [...tokens(kase)].sort()
  const wordsA = tokens(document).filter(t => t.length > 1), wordsB = tokens(kase).filter(t => t.length > 1)
  const fullA = a.filter(t => t.length > 1), fullB = b.filter(t => t.length > 1)
  const initA = a.filter(t => t.length === 1), initB = b.filter(t => t.length === 1)
  const reading = hasKannada(document) ? romanize(document.replace(/\([^)]*\)/g, '')).trim() : null
  if (!fullA.length || !fullB.length) return { status: 'mismatch', reason: 'no_name', score: 0, reading }
  const joined = wordsA.join('') === wordsB.join('') // Hosa Halli is Hosahalli
  if ((sameList(fullA, fullB) || joined) && sameList(initA, initB)) return { status: 'match', reason: reading || !sameList(a, b) ? 'same_sound' : 'same', score: 1, reading }
  const fits = (inits: string[], other: string[]) => inits.every(i => other.some(o => o.startsWith(i)))
  const score = round3(ratio(fullA.join(' '), fullB.join(' ')))
  const expanded = fits(initA, b) && fits(initB, a)
  // An initial on one side may be a whole word on the other (K Nagaraju, Nagaraju Krishnappa).
  const fa = fullA.filter(t => !initB.some(i => t.startsWith(i))), fb = fullB.filter(t => !initA.some(i => t.startsWith(i)))
  const core = round3(ratio((fa.length ? fa : fullA).join(' '), (fb.length ? fb : fullB).join(' ')))
  const best = Math.max(score, core)
  if (expanded && best >= LIKELY) return { status: 'likely_match', reason: core === 1 && score < 1 ? 'initial' : 'spelling', score: best, reading }
  return { status: 'mismatch', reason: 'different', score: best, reading }
}
