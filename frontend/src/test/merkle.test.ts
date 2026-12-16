import { describe, expect, it } from 'vitest'
import { canonical, consistencyProof, hex, inclusionPath, leafHash, root, verifyCheckpoint, verifyConsistency, verifyInclusion } from '../lib/merkle'

const bytes = (...b: number[]) => new Uint8Array(b)
const RFC6962 = [bytes(), bytes(0), bytes(0x10), bytes(0x20, 0x21), bytes(0x30, 0x31), bytes(0x40, 0x41, 0x42, 0x43),
  bytes(...Array.from({ length: 8 }, (_, i) => 0x50 + i)), bytes(...Array.from({ length: 16 }, (_, i) => 0x60 + i))]
const ROOTS = ['6e340b9cffb37a989ca544e6bb780a2c78901d3fb33738768511a30617afa01d', 'fac54203e7cc696cf0dfcb42c92a1d9dbaf70ad9e621f4bd8d98662f00e3c125',
  'aeb6bcfe274b70a14fb067a5e5578264db0fa9b51af5e0ba159158f329e06e77', 'd37ee418976dd95753c1c73862b9398fa2a2cf9b4ff0fdfe8b30cd95209614b7',
  '4e3bbb1f7b478dcfe71fb631631519a3bca12c9aefca1612bfce4c13a86264d4', '76e67dadbcdf1e10e1b74ddc608abd2f98dfb16fbce75277b5232a127f2087ef',
  'ddb89be403809e325750d3d263cd78929c2942b7942a34b77e122c9594a74c8c', '5dc9da79a70659a9ad559cb701ded9a2ab9d823aad2f4960cfe370eff4604328']

describe('transparency log in the browser', () => {
  it('matches the RFC 6962 test vectors', async () => {
    const leaves = await Promise.all(RFC6962.map(d => leafHash(d)))
    for (let n = 1; n <= 8; n++) expect(hex(await root(leaves.slice(0, n)))).toBe(ROOTS[n - 1])
  })

  it('verifies every inclusion and consistency proof, and rejects forgeries', async () => {
    const leaves = await Promise.all(Array.from({ length: 17 }, (_, i) => leafHash(`entry ${i}`)))
    const forged = await leafHash('forged')
    for (let n = 1; n <= 17; n++) {
      const r = await root(leaves.slice(0, n))
      for (let i = 0; i < n; i++) {
        const path = await inclusionPath(i, leaves.slice(0, n))
        expect((await verifyInclusion(leaves[i], i, n, path, r)).ok).toBe(true)
        expect((await verifyInclusion(forged, i, n, path, r)).ok).toBe(false)
      }
      for (let m = 0; m <= n; m++) {
        expect(await verifyConsistency(m, n, await root(leaves.slice(0, m)), r, await consistencyProof(m, leaves.slice(0, n)))).toBe(true)
        if (m > 0 && m < n) { // rewrite an old entry: the histories can no longer agree
          const edited = leaves.slice(0, n); edited[0] = forged
          expect(await verifyConsistency(m, n, await root(leaves.slice(0, m)), await root(edited), await consistencyProof(m, edited))).toBe(false)
        }
      }
    }
  })

  it('writes JSON exactly as the Python server does', () => {
    expect(canonical({ b: 1, a: { d: [1, 'x'], c: null }, k: 'ಹೊಸಹಳ್ಳಿ' })).toBe('{"a":{"c":null,"d":[1,"x"]},"b":1,"k":"ಹೊಸಹಳ್ಳಿ"}')
  })

  it('accepts a signed checkpoint and rejects one that was changed', async () => {
    const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
    const spki = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.exportKey('spki', k.publicKey))))
    const body = { origin: 'mane-maarga/log/v1', size: 3, root: 'ab'.repeat(32), timestamp: '2026-12-16T00:00:00+00:00' }
    const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k.privateKey, new TextEncoder().encode(canonical(body))))
    const cp = { ...body, signature: btoa(String.fromCharCode(...sig)), public_key: spki }
    expect(await verifyCheckpoint(cp)).toBe(true)
    expect(await verifyCheckpoint({ ...cp, size: 4 })).toBe(false)
  })
})
