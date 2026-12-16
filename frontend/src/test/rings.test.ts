import { describe, expect, it } from 'vitest'
import { findGroups, links } from '../lib/rings'

// Mirrors backend/tests/test_rings.py, so the demo and the server join the same cases for the same reasons.
const KUDUR: [number, number] = [13.049, 77.147], BIDADI: [number, number] = [12.796, 77.3905]
const c = (id: number, pin: [number, number], village = 'Kudur', phone = '') => ({ id, plot_lat: pin[0], plot_lon: pin[1], village, phone_last4: phone })
const FP = '10'.repeat(256)

describe('linked cases', () => {
  it('joins two families filed with one picture', () => {
    const [g] = findGroups([c(1, KUDUR), c(2, [13.06, 77.16])], [{ id: 10, case_id: 1, fingerprint: FP }, { id: 11, case_id: 2, fingerprint: FP }])
    expect(g.cases).toEqual([1, 2]); expect(g.kinds).toEqual(['same_picture'])
  })
  it('catches one officer 38 km away in 12 minutes, but not over two hours', () => {
    const t = Date.parse('2026-12-15T03:00:00Z'), at = (m: number) => new Date(t + m * 60000).toISOString()
    const trip = (m: number) => links([c(1, BIDADI, 'Bidadi'), c(2, KUDUR)], [{ id: 10, case_id: 1, gps: BIDADI, taken_at: at(0), uploaded_by: 'a' }, { id: 11, case_id: 2, gps: KUDUR, taken_at: at(m), uploaded_by: 'a' }])
    expect(trip(12).map(l => l.kind)).toEqual(['impossible_trip'])
    expect(trip(120)).toEqual([])
  })
  it('never accuses on shared phone digits alone', () => {
    const cs = [c(1, KUDUR, 'Kudur', '7310'), c(2, [13.06, 77.16], 'Kudur', '7310')]
    expect(links(cs, []).map(l => l.kind)).toEqual(['shared_phone'])
    expect(findGroups(cs, [])).toEqual([])
  })
})
