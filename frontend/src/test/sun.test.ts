import { describe, expect, it } from 'vitest'
import { solarPosition, timesAtElevation } from '../lib/sun'

// The same reference points as backend/tests/test_photo_checks.py, checked against astral.
const CASES: [number, number, string, number, number][] = [
  [12.9716, 77.5946, '2026-03-20T12:10:00+05:30', 76.227, 161.731],
  [12.942, 77.215, '2026-12-21T08:00:00+05:30', 16.995, 119.799],
  [15.3, 75.1, '2026-06-21T16:30:00+05:30', 33.516, 288.266],
]

describe('sun position', () => {
  it.each(CASES)('matches the reference at %f, %f, %s', (lat, lon, at, el, az) => {
    const p = solarPosition(lat, lon, new Date(at))
    expect(p.elevation).toBeCloseTo(el, 2)
    expect(p.azimuth).toBeCloseTo(az, 2)
  })
  it('reaches a height twice a day, morning and afternoon', () => {
    const [am, pm] = timesAtElevation(12.942, 77.215, '2026-12-21', 20)
    expect(am).toMatch(/^08:1/)
    expect(pm).toMatch(/^16:2/)
  })
  it('never reaches a height the sun does not reach that day', () => {
    expect(timesAtElevation(12.942, 77.215, '2026-12-21', 80)).toEqual([])
  })
})
