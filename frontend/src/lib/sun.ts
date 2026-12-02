/* Where the sun is, for a place and a moment: NOAA's solar position equations, the same as backend/app/engine/sun.py.
   Elevation in degrees above the horizon (negative after sunset); azimuth in degrees clockwise from north. */
const r = (d: number) => (d * Math.PI) / 180
const d = (x: number) => (x * 180) / Math.PI
export const IST_MIN = 330 // every plot is in Karnataka

export function solarPosition(lat: number, lon: number, when: Date): { elevation: number; azimuth: number } {
  const jd = when.getTime() / 86400000 + 2440587.5
  const t = (jd - 2451545) / 36525
  const l0 = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360
  const m = 357.52911 + t * (35999.05029 - 0.0001537 * t)
  const e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t)
  const c = Math.sin(r(m)) * (1.914602 - t * (0.004817 + 0.000014 * t)) + Math.sin(r(2 * m)) * (0.019993 - 0.000101 * t) + Math.sin(r(3 * m)) * 0.000289
  const omega = 125.04 - 1934.136 * t
  const lam = l0 + c - 0.00569 - 0.00478 * Math.sin(r(omega))
  const eps0 = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60
  const eps = eps0 + 0.00256 * Math.cos(r(omega))
  const decl = Math.asin(Math.sin(r(eps)) * Math.sin(r(lam)))
  const y = Math.tan(r(eps / 2)) ** 2
  const eot = 4 * d(y * Math.sin(2 * r(l0)) - 2 * e * Math.sin(r(m)) + 4 * e * y * Math.sin(r(m)) * Math.cos(2 * r(l0)) - 0.5 * y * y * Math.sin(4 * r(l0)) - 1.25 * e * e * Math.sin(2 * r(m)))
  const minutes = when.getUTCHours() * 60 + when.getUTCMinutes() + when.getUTCSeconds() / 60
  const ha = (((minutes + eot + 4 * lon) % 1440) + 1440) % 1440 / 4 - 180
  const phi = r(lat)
  const cosZen = Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(r(ha))
  const elevation = 90 - d(Math.acos(Math.max(-1, Math.min(1, cosZen))))
  const azimuth = (d(Math.atan2(Math.sin(r(ha)), Math.cos(r(ha)) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi))) + 180) % 360
  return { elevation: Math.round(elevation * 1000) / 1000, azimuth: Math.round(azimuth * 1000) / 1000 }
}

/** Midnight India time at the start of the given ISO date (YYYY-MM-DD). */
export const istMidnight = (isoDate: string) => new Date(Date.parse(`${isoDate}T00:00:00+05:30`))
/** India-time date and HH:MM for a moment. */
export function istParts(when: Date) {
  const s = new Date(when.getTime() + IST_MIN * 60000).toISOString()
  return { date: s.slice(0, 10), time: s.slice(11, 16) }
}

/** The sun's height through one India-time day, every `step` minutes. */
export function dayPath(lat: number, lon: number, isoDate: string, step = 10) {
  const start = istMidnight(isoDate).getTime()
  const out: { minute: number; elevation: number }[] = []
  for (let k = 0; k < 1440; k += step) out.push({ minute: k, elevation: solarPosition(lat, lon, new Date(start + k * 60000)).elevation })
  return out
}

/** India-time clock times (HH:MM) on that day when the sun stands at this height. */
export function timesAtElevation(lat: number, lon: number, isoDate: string, elevation: number): string[] {
  const start = istMidnight(isoDate).getTime()
  const out: string[] = []
  let prev: [number, number] | null = null
  for (let k = 0; k <= 1440; k += 2) {
    const el = solarPosition(lat, lon, new Date(start + k * 60000)).elevation - elevation
    if (prev && (prev[1] < 0) !== (el < 0)) {
      const km = prev[0] + (k - prev[0]) * (-prev[1] / (el - prev[1]))
      out.push(`${String(Math.floor(km / 60) % 24).padStart(2, '0')}:${String(Math.floor(km % 60)).padStart(2, '0')}`)
    }
    prev = [k, el]
  }
  return out
}
