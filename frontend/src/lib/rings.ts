/* Linked cases, as in backend/app/rings.py: cases joined into a graph by shared evidence. Leads, not findings. */
import { distanceM, pictureDistance, SAME_PICTURE } from './photo-check'

export const SAME_PLOT_M = 15, AT_PLOT_M = 30, OWN_PLOT_FAR_M = 200, MAX_KMH = 80, MIN_TRIP_KM = 2, REPORT_AT = 3
export const WEIGHT = { same_picture: 3, same_plot: 3, taken_at_other: 2, impossible_trip: 2, shared_phone: 1 } as const
export type Kind = keyof typeof WEIGHT
export type RCase = { id: number; plot_lat?: number | null; plot_lon?: number | null; village?: string | null; phone_last4?: string | null }
export type RPhoto = { id: number; case_id: number; fingerprint?: string | null; gps?: [number, number] | null; taken_at?: string | null; uploaded_by?: string | null }
export type Link = { a: number; b: number; kind: Kind; weight: number; detail: Record<string, string | number | null>; photos: number[] }
export type Group = { key: string; cases: number[]; strength: number; kinds: Kind[]; links: Link[]; names?: Record<string, string> }

const pin = (c?: RCase): [number, number] | null => c && c.plot_lat != null && c.plot_lon != null ? [Number(c.plot_lat), Number(c.plot_lon)] : null
const pairs = <T,>(xs: T[]) => xs.flatMap((x, i) => xs.slice(i + 1).map(y => [x, y] as [T, T]))
const r1 = (n: number) => Math.round(n * 10) / 10
const link = (a: number, b: number, kind: Kind, detail: Link['detail'], photos: number[] = []): Link => { const [x, y] = a < b ? [a, b] : [b, a]; return { a: x, b: y, kind, weight: WEIGHT[kind], detail, photos } }

export function links(cases: RCase[], photos: RPhoto[]): Link[] {
  const byId = new Map(cases.map(c => [c.id, c]))
  const where = (p: RPhoto) => p.gps ?? pin(byId.get(p.case_id))
  const out: Link[] = []
  for (const [x, y] of pairs(cases)) {
    const px = pin(x), py = pin(y)
    if (px && py) { const d = distanceM(px, py); if (d <= SAME_PLOT_M) out.push(link(x.id, y.id, 'same_plot', { metres: r1(d) })) }
    if (x.phone_last4 && x.phone_last4 === y.phone_last4 && (x.village ?? '').toLowerCase() === (y.village ?? '').toLowerCase()) out.push(link(x.id, y.id, 'shared_phone', { last4: x.phone_last4, village: x.village ?? null }))
  }
  for (const [p, q] of pairs(photos)) {
    if (p.case_id === q.case_id) continue
    if (p.fingerprint && q.fingerprint) { const pd = pictureDistance(p.fingerprint, q.fingerprint); if (pd < SAME_PICTURE) out.push(link(p.case_id, q.case_id, 'same_picture', { distance: Math.round(pd * 1000) / 1000 }, [p.id, q.id])) }
    if (p.uploaded_by && p.uploaded_by === q.uploaded_by && p.taken_at && q.taken_at) {
      const wp = where(p), wq = where(q)
      if (wp && wq) {
        const km = distanceM(wp, wq) / 1000, hours = Math.abs(Date.parse(p.taken_at) - Date.parse(q.taken_at)) / 3600000
        if (km >= MIN_TRIP_KM && (hours === 0 || km / hours > MAX_KMH)) out.push(link(p.case_id, q.case_id, 'impossible_trip', { km: r1(km), minutes: Math.round(hours * 60), kmh: hours === 0 ? null : Math.round(km / hours), by: p.uploaded_by }, [p.id, q.id]))
      }
    }
  }
  for (const p of photos) {
    if (!p.gps) continue
    const own = pin(byId.get(p.case_id))
    if (own && distanceM(p.gps, own) < OWN_PLOT_FAR_M) continue
    for (const c of cases) {
      const cp = pin(c)
      if (c.id !== p.case_id && cp) { const d = distanceM(p.gps, cp); if (d <= AT_PLOT_M) out.push(link(p.case_id, c.id, 'taken_at_other', { photo_case: p.case_id, plot_of: c.id, metres: r1(d) }, [p.id])) }
    }
  }
  return out
}

export function findGroups(cases: RCase[], photos: RPhoto[]): Group[] {
  const ls = links(cases, photos)
  const parent = new Map<number, number>()
  const find = (i: number): number => { if (!parent.has(i)) parent.set(i, i); let r = i; while (parent.get(r) !== r) r = parent.get(r)!; parent.set(i, r); return r }
  for (const l of ls) parent.set(find(l.a), find(l.b))
  const groups = new Map<number, Link[]>()
  for (const l of ls) { const k = find(l.a); groups.set(k, [...(groups.get(k) ?? []), l]) }
  return [...groups.values()].map(m => {
    const ids = [...new Set(m.flatMap(l => [l.a, l.b]))].sort((x, y) => x - y)
    return { key: ids.join('-'), cases: ids, strength: m.reduce((n, l) => n + l.weight, 0), kinds: [...new Set(m.map(l => l.kind))].sort() as Kind[], links: m }
  }).filter(g => g.strength >= REPORT_AT).sort((x, y) => y.strength - x.strength || x.cases[0] - y.cases[0])
}
