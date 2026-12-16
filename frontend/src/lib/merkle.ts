/* The transparency log, verified in the browser: the same RFC 6962 tree as backend/app/translog.py.
   The server is not trusted here. A checkpoint's signature, an entry's inclusion and the log's consistency
   are all checked with this browser's own WebCrypto. */

const enc = new TextEncoder()
export const hex = (b: Uint8Array) => [...b].map(x => x.toString(16).padStart(2, '0')).join('')
export const unhex = (h: string) => new Uint8Array(h.match(/../g)!.map(x => parseInt(x, 16)))
const cat = (...parts: Uint8Array[]) => { const o = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let i = 0; for (const p of parts) { o.set(p, i); i += p.length } return o }
// WebCrypto takes bytes backed by a plain ArrayBuffer; newer DOM typings say so explicitly.
async function sha(b: Uint8Array) { return new Uint8Array(await crypto.subtle.digest('SHA-256', b as Uint8Array<ArrayBuffer>)) }

export const leafHash = (data: string | Uint8Array) => sha(cat(new Uint8Array([0]), typeof data === 'string' ? enc.encode(data) : data))
export const nodeHash = (l: Uint8Array, r: Uint8Array) => sha(cat(new Uint8Array([1]), l, r))
const split = (n: number) => { let k = 1; while (k * 2 < n) k *= 2; return k }

export async function root(leaves: Uint8Array[]): Promise<Uint8Array> {
  if (!leaves.length) return sha(new Uint8Array())
  if (leaves.length === 1) return leaves[0]
  const k = split(leaves.length)
  return nodeHash(await root(leaves.slice(0, k)), await root(leaves.slice(k)))
}
export async function inclusionPath(i: number, leaves: Uint8Array[]): Promise<Uint8Array[]> {
  if (leaves.length <= 1) return []
  const k = split(leaves.length)
  return i < k ? [...await inclusionPath(i, leaves.slice(0, k)), await root(leaves.slice(k))] : [...await inclusionPath(i - k, leaves.slice(k)), await root(leaves.slice(0, k))]
}
export async function consistencyProof(m: number, leaves: Uint8Array[]): Promise<Uint8Array[]> {
  if (m === 0 || m === leaves.length) return []
  const sub = async (m: number, d: Uint8Array[], whole: boolean): Promise<Uint8Array[]> => {
    if (m === d.length) return whole ? [] : [await root(d)]
    const k = split(d.length)
    return m <= k ? [...await sub(m, d.slice(0, k), whole), await root(d.slice(k))] : [...await sub(m - k, d.slice(k), false), await root(d.slice(0, k))]
  }
  return sub(m, leaves, true)
}

const eq = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i])

/** RFC 9162 2.1.3.2. Returns each step, so the page can draw the climb from leaf to root. */
export async function verifyInclusion(leaf: Uint8Array, index: number, size: number, path: Uint8Array[], expected: Uint8Array) {
  const steps: { sibling: string; side: 'left' | 'right'; result: string }[] = []
  if (index < 0 || index >= size) return { ok: false, steps }
  let fn = index, sn = size - 1, r = leaf
  for (const p of path) {
    if (sn === 0) return { ok: false, steps }
    if (fn & 1 || fn === sn) {
      r = await nodeHash(p, r); steps.push({ sibling: hex(p), side: 'left', result: hex(r) })
      if (!(fn & 1)) while (!(fn & 1) && fn !== 0) { fn >>= 1; sn >>= 1 }
    } else { r = await nodeHash(r, p); steps.push({ sibling: hex(p), side: 'right', result: hex(r) }) }
    fn >>= 1; sn >>= 1
  }
  return { ok: sn === 0 && eq(r, expected), steps }
}

/** RFC 9162 2.1.4.2 */
export async function verifyConsistency(size1: number, size2: number, root1: Uint8Array, root2: Uint8Array, proof: Uint8Array[]) {
  if (size1 < 0 || size2 < size1) return false
  if (size1 === size2) return !proof.length && eq(root1, root2)
  if (size1 === 0) return !proof.length
  if (!proof.length) return false
  if ((size1 & (size1 - 1)) === 0) proof = [root1, ...proof]
  let fn = size1 - 1, sn = size2 - 1
  while (fn & 1) { fn >>= 1; sn >>= 1 }
  let fr = proof[0], sr = proof[0]
  for (const c of proof.slice(1)) {
    if (sn === 0) return false
    if (fn & 1 || fn === sn) {
      fr = await nodeHash(c, fr); sr = await nodeHash(c, sr)
      if (!(fn & 1)) while (!(fn & 1) && fn !== 0) { fn >>= 1; sn >>= 1 }
    } else sr = await nodeHash(sr, c)
    fn >>= 1; sn >>= 1
  }
  return eq(fr, root1) && eq(sr, root2) && sn === 0
}

/** Python's json.dumps(sort_keys=True, separators=(',', ':'), ensure_ascii=False), for flat or nested objects. */
export function canonical(v: unknown): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v)
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`
  return `{${Object.keys(v as object).sort().map(k => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`).join(',')}}`
}

export type Checkpoint = { origin: string; size: number; root: string; timestamp: string; signature: string; public_key: string; algorithm?: string }
const b64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0))

/** Checks the checkpoint's ECDSA P-256 signature against the public key it names. */
export async function verifyCheckpoint(cp: Checkpoint) {
  try {
    const key = await crypto.subtle.importKey('spki', b64(cp.public_key) as Uint8Array<ArrayBuffer>, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
    const body = canonical({ origin: cp.origin, root: cp.root, size: cp.size, timestamp: cp.timestamp })
    return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, b64(cp.signature) as Uint8Array<ArrayBuffer>, enc.encode(body) as Uint8Array<ArrayBuffer>)
  } catch { return false }
}

/** A short, human-checkable fingerprint of the signing key: compare it with the one published in the README. */
export async function keyFingerprint(publicKey: string) { return hex(await sha(b64(publicKey))).slice(0, 16).match(/..../g)!.join(' ') }
