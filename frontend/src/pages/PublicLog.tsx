import { ArrowLeft, Check, FileWarning, ShieldCheck, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import Mascot from '../components/Mascot'
import { makeClient, type Client } from '../lib/api'
import { makeDemoClient } from '../lib/demo'
import { LanguageSwitch, useI18n } from '../lib/i18n'
import { stage as stg, tr } from '../lib/lang'
import { type Checkpoint, keyFingerprint, leafHash, unhex, verifyCheckpoint, verifyConsistency, verifyInclusion } from '../lib/merkle'

/* The public record. Anyone can open it; nothing here needs an account, and nothing in it names a family.
   Every check on this page runs in the visitor's own browser, so it does not depend on trusting the server. */

type Entry = { index: number; leaf_hash: string; body: string; entry: Record<string, string | number | null> }
type Proof = { index: number; size: number; leaf_hash: string; path: string[]; root: string }
type Climb = { ok: boolean; steps: { sibling: string; side: 'left' | 'right'; result: string }[]; leaf: string; forged?: boolean }
const SEEN = 'mane-maarga.log.seen'
const short = (h: string) => `${h.slice(0, 8)}…${h.slice(-4)}`
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`

function what(e: Entry['entry']): string {
  const amt = typeof e.amount === 'number' ? ` · ${inr(e.amount)}` : ''
  if (e.kind === 'stage_verified') return tr(`${e.stage} verified${amt}`, `${stg(String(e.stage))} ಪರಿಶೀಲಿತ${amt}`)
  const act: Record<string, [string, string]> = {
    accept_loan: ['Loan accepted', 'ಸಾಲ ಸ್ವೀಕಾರ'], request_tranche: ['Instalment requested', 'ಕಂತಿಗೆ ವಿನಂತಿ'], pay_any_amount: ['Payment made', 'ಪಾವತಿ'],
    submit_to_portal: ['Application submitted', 'ಅರ್ಜಿ ಸಲ್ಲಿಕೆ'], share_documents_with_third_party: ['Documents shared', 'ದಾಖಲೆ ಹಂಚಿಕೆ'], change_case_status: ['Case stage changed', 'ಕಡತದ ಹಂತ ಬದಲಾವಣೆ'],
  }
  const [en, kn] = act[String(e.action)] ?? [String(e.action), String(e.action)]
  const by = e.approved_by === 'family' ? tr(' · approved by the family', ' · ಕುಟುಂಬದ ಒಪ್ಪಿಗೆ') : tr(' · approved by an administrator', ' · ಆಡಳಿತಾಧಿಕಾರಿಯ ಒಪ್ಪಿಗೆ')
  return tr(en, kn) + amt + by
}

export default function PublicLog() {
  const { lang } = useI18n()
  const [client, setClient] = useState<Client | null>(null)
  const [cp, setCp] = useState<Checkpoint | null>(null)
  const [sigOk, setSigOk] = useState<boolean | null>(null)
  const [fp, setFp] = useState('')
  const [entries, setEntries] = useState<Entry[]>([])
  const [since, setSince] = useState<{ ok: boolean; before: number } | 'first' | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [climb, setClimb] = useState<Climb | null>(null)
  const [err, setErr] = useState('')
  const demoClient = useMemo(() => makeDemoClient(), [])

  useEffect(() => {
    let live = true
    ;(async () => {
      // The real API if there is one; the in-browser demo otherwise, as the rest of the site does.
      let c: Client = makeClient('', () => {})
      let got: Checkpoint
      try { got = await c.get<Checkpoint>('/api/public/log/checkpoint') } catch { c = demoClient; got = await c.get<Checkpoint>('/api/public/log/checkpoint') }
      if (!live) return
      setClient(c); setCp(got)
      setSigOk(await verifyCheckpoint(got)); setFp(await keyFingerprint(got.public_key))
      setEntries(await c.get<Entry[]>('/api/public/log/entries?limit=500'))
      // Append-only, proved: compare with the checkpoint this browser saw last time.
      let prev: Checkpoint | null = null
      try { prev = JSON.parse(localStorage.getItem(SEEN) ?? 'null') } catch { prev = null }
      if (prev && prev.public_key === got.public_key && prev.size <= got.size) {
        const p = await c.get<{ proof: string[] }>(`/api/public/log/consistency?first=${prev.size}&second=${got.size}`)
        setSince({ ok: await verifyConsistency(prev.size, got.size, unhex(prev.root), unhex(got.root), p.proof.map(unhex)), before: prev.size })
      } else setSince('first')
      try { localStorage.setItem(SEEN, JSON.stringify(got)) } catch { /* private mode */ }
    })().catch(e => setErr(e instanceof Error ? e.message : String(e)))
    return () => { live = false }
  }, [demoClient])

  async function verify(e: Entry, forged = false) {
    if (!client || !cp) return
    setOpen(e.index); setClimb(null)
    const p = await client.get<Proof>(`/api/public/log/proof/${e.index}?size=${cp.size}`)
    // A forged entry: the same record with the amount multiplied by ten.
    const body = forged ? e.body.replace(/"amount":(\d+)/, (_m, a) => `"amount":${Number(a) * 10}`) : e.body
    const leaf = await leafHash(body)
    const res = await verifyInclusion(leaf, e.index, cp.size, p.path.map(unhex), unhex(cp.root))
    setClimb({ ...res, leaf: [...leaf].map(b => b.toString(16).padStart(2, '0')).join(''), forged })
  }

  return (
    <div className="plog">
      <header className="plog-bar">
        <a className="l-brand" href="#/"><Mascot size={34} /><span><b>{tr('Mane Maarga', 'ಮನೆ ಮಾರ್ಗ')}</b></span></a>
        <LanguageSwitch />
      </header>
      <main className="plog-main">
        <a className="back" href="#/"><ArrowLeft size={16} />{tr('Back to Mane Maarga', 'ಮನೆ ಮಾರ್ಗಕ್ಕೆ ಹಿಂದಿರುಗಿ')}</a>
        <h1 className="display-2">{tr('The public record', 'ಸಾರ್ವಜನಿಕ ದಾಖಲೆ')}</h1>
        <p className="plog-lead">{tr('Every executed approval and every verified construction stage, in a log anyone can check. No names, no phone numbers. The checks on this page run in your browser, so you do not have to trust our server.', 'ನಡೆದ ಪ್ರತಿ ಅನುಮೋದನೆ ಮತ್ತು ಪರಿಶೀಲಿತ ಪ್ರತಿ ನಿರ್ಮಾಣ ಹಂತ, ಯಾರು ಬೇಕಾದರೂ ಪರಿಶೀಲಿಸಬಹುದಾದ ದಾಖಲೆಯಲ್ಲಿ. ಹೆಸರಿಲ್ಲ, ಫೋನ್ ಸಂಖ್ಯೆ ಇಲ್ಲ. ಈ ಪುಟದ ಪರಿಶೀಲನೆಗಳು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ನಡೆಯುತ್ತವೆ; ನಮ್ಮ ಸರ್ವರ್ ಅನ್ನು ನಂಬಬೇಕಿಲ್ಲ.')}</p>
        {err && <p className="plog-err" role="alert">{err}</p>}

        <section className="plog-cp" aria-labelledby="cp-h">
          <h2 id="cp-h">{tr('Signed checkpoint', 'ಸಹಿ ಮಾಡಿದ ಚೆಕ್‌ಪಾಯಿಂಟ್')}</h2>
          {!cp ? <p className="muted">{tr('Loading…', 'ಲೋಡ್ ಆಗುತ್ತಿದೆ…')}</p> : <>
            <dl>
              <div><dt>{tr('Entries', 'ನಮೂದುಗಳು')}</dt><dd>{cp.size}</dd></div>
              <div><dt>{tr('Root of the tree', 'ಮರದ ಬೇರು')}</dt><dd className="mono">{short(cp.root)}</dd></div>
              <div><dt>{tr('Signed', 'ಸಹಿ')}</dt><dd>{new Date(cp.timestamp).toLocaleString(lang === 'kn' ? 'kn-IN' : 'en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</dd></div>
              <div><dt>{tr('Key fingerprint', 'ಕೀಲಿಯ ಗುರುತು')}</dt><dd className="mono">{fp}</dd></div>
            </dl>
            <p className={`plog-chip ${sigOk ? 'ok' : sigOk === false ? 'bad' : ''}`}>
              {sigOk ? <><ShieldCheck size={16} aria-hidden />{tr('Signature valid: checked in your browser with ECDSA P-256', 'ಸಹಿ ಸರಿಯಾಗಿದೆ: ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ECDSA P-256 ನಿಂದ ಪರಿಶೀಲಿಸಲಾಗಿದೆ')}</> : sigOk === false ? <><X size={16} aria-hidden />{tr('Signature does not match this checkpoint', 'ಸಹಿ ಈ ಚೆಕ್‌ಪಾಯಿಂಟ್‌ಗೆ ಹೊಂದುತ್ತಿಲ್ಲ')}</> : tr('Checking the signature…', 'ಸಹಿ ಪರಿಶೀಲಿಸುತ್ತಿದೆ…')}
            </p>
            {since && <p className="plog-since">{since === 'first'
              ? tr('This browser has kept this checkpoint. Next time you open the page, it will prove that nothing in it was changed or removed.', 'ಈ ಬ್ರೌಸರ್ ಈ ಚೆಕ್‌ಪಾಯಿಂಟ್ ಅನ್ನು ಉಳಿಸಿದೆ. ಮುಂದಿನ ಬಾರಿ ಪುಟ ತೆರೆದಾಗ, ಇದರಲ್ಲಿ ಏನೂ ಬದಲಾಗಿಲ್ಲ ಅಥವಾ ತೆಗೆದುಹಾಕಿಲ್ಲ ಎಂದು ಸಾಬೀತುಪಡಿಸುತ್ತದೆ.')
              : since.ok
                ? tr(`Since your last visit: the ${since.before} ${since.before === 1 ? 'entry' : 'entries'} you saw ${since.before === 1 ? 'is' : 'are'} unchanged${cp.size > since.before ? `, and ${cp.size - since.before} ${cp.size - since.before === 1 ? 'was' : 'were'} added after them` : ', and nothing new was added'}. Proved by a consistency proof.`, `ನಿಮ್ಮ ಹಿಂದಿನ ಭೇಟಿಯ ನಂತರ: ನೀವು ನೋಡಿದ ${since.before} ನಮೂದುಗಳು ಬದಲಾಗಿಲ್ಲ, ಅವುಗಳ ನಂತರ ${cp.size - since.before} ಸೇರಿವೆ. ಸ್ಥಿರತೆಯ ಪುರಾವೆಯಿಂದ ಸಾಬೀತಾಗಿದೆ.`)
                : tr('Warning: the log no longer matches the checkpoint this browser saw last time. Something earlier was changed.', 'ಎಚ್ಚರಿಕೆ: ಈ ಬ್ರೌಸರ್ ಹಿಂದೆ ನೋಡಿದ ಚೆಕ್‌ಪಾಯಿಂಟ್‌ಗೆ ದಾಖಲೆ ಹೊಂದುತ್ತಿಲ್ಲ. ಹಿಂದಿನದು ಏನೋ ಬದಲಾಗಿದೆ.')}</p>}
          </>}
        </section>

        <section className="plog-list" aria-labelledby="list-h">
          <h2 id="list-h">{tr('Entries', 'ನಮೂದುಗಳು')}</h2>
          {cp && entries.length === 0 && <p className="muted">{tr('Nothing has been approved or verified yet.', 'ಇನ್ನೂ ಏನೂ ಅನುಮೋದನೆ ಅಥವಾ ಪರಿಶೀಲನೆ ಆಗಿಲ್ಲ.')}</p>}
          <ol>
            {[...entries].reverse().map(e => (
              <li key={e.index} className={open === e.index ? 'open' : ''}>
                <div className="plog-row">
                  <span className="plog-n">#{e.index}</span>
                  <span className="plog-what"><b>{what(e.entry)}</b><small>{tr(`${e.entry.taluk} taluk`, `${e.entry.taluk} ತಾಲೂಕು`)} · {String(e.entry.case)} · {new Date(String(e.entry.at)).toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</small></span>
                  <button className="btn ghost small" onClick={() => void verify(e)}>{tr('Verify', 'ಪರಿಶೀಲಿಸಿ')}</button>
                </div>
                {open === e.index && climb && (
                  <div className="plog-climb">
                    <p className={`plog-verdict ${climb.ok ? 'ok' : 'bad'}`}>{climb.ok
                      ? <><Check size={16} aria-hidden />{tr(`In the signed tree. ${climb.steps.length} hashes lead from this entry to the root.`, `ಸಹಿ ಮಾಡಿದ ಮರದಲ್ಲಿದೆ. ಈ ನಮೂದಿನಿಂದ ಬೇರಿನವರೆಗೆ ${climb.steps.length} ಹ್ಯಾಶ್‌ಗಳು.`)}</>
                      : <><FileWarning size={16} aria-hidden />{tr('Rejected. This version of the entry does not lead to the signed root.', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ. ನಮೂದಿನ ಈ ರೂಪ ಸಹಿ ಮಾಡಿದ ಬೇರಿಗೆ ತಲುಪುವುದಿಲ್ಲ.')}</>}</p>
                    <ol className="plog-path">
                      <li><span>{climb.forged ? tr('forged entry', 'ನಕಲಿ ನಮೂದು') : tr('this entry', 'ಈ ನಮೂದು')}</span><code>{short(climb.leaf)}</code></li>
                      {climb.steps.map((s, i) => <li key={i}><span>{s.side === 'left' ? tr('+ sibling on the left', '+ ಎಡ ಪಕ್ಕದ ಹ್ಯಾಶ್') : tr('+ sibling on the right', '+ ಬಲ ಪಕ್ಕದ ಹ್ಯಾಶ್')} <code>{short(s.sibling)}</code></span><code>{short(s.result)}</code></li>)}
                      <li className={climb.ok ? 'ok' : 'bad'}><span>{tr('signed root', 'ಸಹಿ ಮಾಡಿದ ಬೇರು')}</span><code>{short(cp!.root)}</code></li>
                    </ol>
                    {!climb.forged && typeof e.entry.amount === 'number' && <button className="link-btn" onClick={() => void verify(e, true)}>{tr('Try a forged entry: the same record with ten times the amount', 'ನಕಲಿ ನಮೂದು ಪ್ರಯತ್ನಿಸಿ: ಅದೇ ದಾಖಲೆ, ಹತ್ತು ಪಟ್ಟು ಮೊತ್ತ')}</button>}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section className="plog-how" aria-labelledby="how-h">
          <h2 id="how-h">{tr('How this works', 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ')}</h2>
          <p>{tr('Each entry is hashed into a Merkle tree, the structure that Certificate Transparency uses to keep HTTPS certificates honest (RFC 6962). The tree’s root is signed. Changing any entry changes the root, so it can no longer match the signature; removing or rewriting old entries breaks the proof that today’s tree extends yesterday’s.', 'ಪ್ರತಿ ನಮೂದನ್ನು ಮರ್ಕಲ್ ಮರದಲ್ಲಿ ಹ್ಯಾಶ್ ಮಾಡಲಾಗುತ್ತದೆ; HTTPS ಪ್ರಮಾಣಪತ್ರಗಳನ್ನು ಪ್ರಾಮಾಣಿಕವಾಗಿಡಲು ಬಳಸುವ ರಚನೆ ಇದೇ (RFC 6962). ಮರದ ಬೇರಿಗೆ ಸಹಿ ಇರುತ್ತದೆ. ಯಾವುದೇ ನಮೂದು ಬದಲಾದರೆ ಬೇರು ಬದಲಾಗುತ್ತದೆ, ಸಹಿಗೆ ಹೊಂದುವುದಿಲ್ಲ; ಹಳೆಯ ನಮೂದುಗಳನ್ನು ತೆಗೆದರೆ ಅಥವಾ ತಿದ್ದಿದರೆ, ಇಂದಿನ ಮರ ನಿನ್ನೆಯದರ ಮುಂದುವರಿಕೆ ಎಂಬ ಪುರಾವೆ ಮುರಿಯುತ್ತದೆ.')}</p>
          <p>{tr('Entries name the taluk, the amount and the rule clause, and a pseudonymous case reference. Each also carries a hash of the full internal record, so an auditor holding that record can prove it is the one that was logged.', 'ನಮೂದುಗಳಲ್ಲಿ ತಾಲೂಕು, ಮೊತ್ತ, ನಿಯಮದ ಉಪವಾಕ್ಯ ಮತ್ತು ಗುಪ್ತನಾಮದ ಕಡತ ಗುರುತು ಇರುತ್ತದೆ. ಪೂರ್ಣ ಆಂತರಿಕ ದಾಖಲೆಯ ಹ್ಯಾಶ್ ಕೂಡ ಇರುತ್ತದೆ; ಆ ದಾಖಲೆ ಹೊಂದಿರುವ ಲೆಕ್ಕಪರಿಶೋಧಕರು ದಾಖಲಾದುದು ಅದೇ ಎಂದು ಸಾಬೀತುಪಡಿಸಬಹುದು.')}</p>
        </section>
      </main>
    </div>
  )
}
