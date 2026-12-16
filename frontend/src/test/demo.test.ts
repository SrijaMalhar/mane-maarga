import { beforeEach, describe, expect, it } from 'vitest'
import { ladder, makeDemoClient, resetDemo } from '../lib/demo'
import { leafHash, unhex, verifyCheckpoint, verifyInclusion, type Checkpoint } from '../lib/merkle'

beforeEach(() => resetDemo())

describe('money ladder', () => {
  it('gives the same answer as the backend engine (README worked example)', () => {
    const r = ladder(300000, 30000, 70000)
    expect(r.funding_gap).toBe(80000)
    expect(r.peak_timing_gap).toBe(18000)
    expect(r.rungs.map(x => x.cash_gap_before_instalment)).toEqual([0, 35000, 83000, 98000])
    expect(r.rungs.map(x => x.cum_instalments)).toEqual([30000, 72000, 102000, 120000])
  })
  it('pays the first instalment at sanction, before any building (TM-01)', () => {
    const r = ladder(300000, 0, 0)
    expect(r.rungs[0].instalment_when).toBe('at_sanction')
    expect(r.rungs[0].cash_gap_before_instalment).toBe(45000) // the ₹75,000 plinth less the ₹30,000 paid at sanction
    expect(r.rungs.map(x => x.cash_gap_before_instalment)).toEqual([45000, 135000, 183000, 198000])
  })
  it('caps the scheme loan at the rule pack’s maximum', () => {
    expect(ladder(300000, 0, 500000).scheme_loan).toBe(70000)
  })
})

type Approval = { id: number; status: string; family_link?: string }

describe('approval gate (demo API)', () => {
  const api = makeDemoClient()
  async function loan() {
    const a = await api.post<Approval>('/api/cases/1/approvals', { action: 'accept_loan', payload: { lender: 'Kunigal PACS', amount_inr: 70000 }, reason: 'test' })
    return { a, token: a.family_link!.split('/').pop()! }
  }
  const code = async () => (await api.get<{ body: string }[]>('/api/outbox'))[0].body.match(/(\d{6})/)![1]

  it('refuses staff approving a family action', async () => {
    const { a } = await loan()
    await expect(api.post(`/api/approvals/${a.id}/decide`, { approve: true })).rejects.toThrow(/Only the family/)
  })

  it('needs the family’s code, counts wrong tries, and runs exactly once', async () => {
    const { a, token } = await loan()
    await expect(api.post(`/api/public/approvals/${token}/decision`, { decision: 'approve', code: '000000' })).rejects.toThrow(/code first/)
    await api.post(`/api/public/approvals/${token}/otp`, {})
    await expect(api.post(`/api/public/approvals/${token}/decision`, { decision: 'approve', code: '999999x' })).rejects.toThrow(/2 tries left/)
    const ok = await api.post<Approval>(`/api/public/approvals/${token}/decision`, { decision: 'approve', code: await code() })
    expect(ok.status).toBe('executed')
    await expect(api.post(`/api/approvals/${a.id}/execute`, {})).rejects.toThrow()
  })

  it('puts the executed loan in the public log, verifiable and without the family’s name', async () => {
    const before = await api.get<Checkpoint>('/api/public/log/checkpoint')
    const { token } = await loan()
    await api.post(`/api/public/approvals/${token}/otp`, {})
    await api.post(`/api/public/approvals/${token}/decision`, { decision: 'approve', code: await code() })
    const cp = await api.get<Checkpoint>('/api/public/log/checkpoint')
    expect(cp.size).toBe(before.size + 1)
    expect(await verifyCheckpoint(cp)).toBe(true)
    const entries = await api.get<{ index: number; body: string; entry: Record<string, unknown> }[]>('/api/public/log/entries')
    const last = entries[entries.length - 1]
    expect(last.entry).toMatchObject({ kind: 'approval_executed', action: 'accept_loan', amount: 70000, approved_by: 'family' })
    expect(last.body).not.toMatch(/Lakshmamma/)
    const proof = await api.get<{ path: string[] }>(`/api/public/log/proof/${last.index}`)
    expect((await verifyInclusion(await leafHash(last.body), last.index, cp.size, proof.path.map(unhex), unhex(cp.root))).ok).toBe(true)
  })
})
