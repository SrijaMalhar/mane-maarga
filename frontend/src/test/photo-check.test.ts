import { describe, expect, it } from 'vitest'
import { brightness, lightCheck, shadowCheck } from '../lib/photo-check'
import { solarPosition } from '../lib/sun'

const BIDADI: [number, number] = [12.796, 77.3905]
const bright = 'c8'.repeat(256), dark = '28'.repeat(256)

describe('light check', () => {
  it('flags a daylight photo claimed after dark', () => {
    const l = lightCheck('2026-12-20T15:40:00Z', BIDADI, brightness(bright)) // 9:10 pm in India
    expect(l.state).toBe('dark_but_bright')
    expect(l.flag).toBe(true)
  })
  it('accepts a dark photo after dark, and any photo by day', () => {
    expect(lightCheck('2026-12-20T15:40:00Z', BIDADI, brightness(dark)).flag).toBe(false)
    expect(lightCheck('2026-12-20T06:30:00Z', BIDADI, brightness(bright)).state).toBe('day')
  })
  it('says unknown without a time or a place', () => {
    expect(lightCheck(null, BIDADI, 150).state).toBe('unknown')
    expect(lightCheck('2026-12-20T06:30:00Z', null, 150).state).toBe('unknown')
  })
})

describe('shadow check', () => {
  const at = '2026-12-21T02:30:00Z' // 8:00 am in India
  const expected = solarPosition(...BIDADI, new Date(at)).elevation
  const marks = (height: number, length: number) => [[400, 600 - height], [400, 600], [400 + length, 600]] as const

  it('fits when the shadow agrees with the claimed time', () => {
    const [top, base, tip] = marks(100, 100 / Math.tan(((expected + 4) * Math.PI) / 180))
    const s = shadowCheck(at, BIDADI, [...top], [...base], [...tip])
    expect(s.state).toBe('fits')
    expect(s.fits_at).toHaveLength(2)
  })
  it('does not fit a midday shadow on a morning photo, and says when it would', () => {
    const [top, base, tip] = marks(100, 60)
    const s = shadowCheck(at, BIDADI, [...top], [...base], [...tip])
    expect(s.state).toBe('does_not_fit')
    expect(s.reason).toBe('wrong_height')
    expect(s.measured_elevation).toBeGreaterThan(55)
  })
  it('refuses marks too close together to measure', () => {
    expect(shadowCheck(at, BIDADI, [400, 597], [400, 600], [402, 600]).reason).toBe('too_small')
  })
})
