import { describe, expect, it } from 'vitest'
import { digipin, digipinCell } from '../lib/digipin'
import { routeLength, visitOrder } from '../lib/route'

describe('DIGIPIN', () => {
  it('encodes India Post’s own example: Dak Bhawan, New Delhi', () => {
    expect(digipin(28.622788, 77.213033)).toBe('39J49LL8T4')
  })
  it('decodes to a cell that contains the point', () => {
    const [[s, w], [n, e]] = digipinCell(digipin(12.796, 77.3905)!)!
    expect(12.796).toBeGreaterThanOrEqual(s); expect(12.796).toBeLessThanOrEqual(n)
    expect(77.3905).toBeGreaterThanOrEqual(w); expect(77.3905).toBeLessThanOrEqual(e)
  })
  it('has no code outside India’s bounding box', () => {
    expect(digipin(51.5, -0.12)).toBeNull()
  })
})

describe('site-visit order', () => {
  const pts: [number, number][] = [[12.80, 77.39], [12.86, 77.30], [12.79, 77.45], [12.95, 77.20], [12.70, 77.36], [12.90, 77.42]]
  const permutations = (a: number[]): number[][] => a.length <= 1 ? [a] : a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]))
  it('finds the shortest order (checked against every order)', () => {
    const start: [number, number] = [12.97, 77.59]
    const best = Math.min(...permutations([0, 1, 2, 3, 4, 5]).map(o => routeLength([start, ...o.map(i => pts[i])])))
    const got = routeLength([start, ...visitOrder(pts, start).map(i => pts[i])])
    expect(got).toBeCloseTo(best, 6)
  })
})
