import { Check, Lock, Phone, ShieldAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { tr } from '../../lib/lang'

/* Two screens, one decision. The officer asks; only the family's own code says yes; every step is sealed,
   and changing one figure breaks every seal after it. The seals are real SHA-256 hashes, computed here. */

type Step = Record<string, string | number | boolean>
const AMOUNT = 70000
const steps = (amount: number): Step[] => [
  { step: 1, event: 'approval requested', action: 'accept_loan', amount, by: 'officer' },
  { step: 2, event: 'code sent', to: '******7310', ttl_s: 300 },
  { step: 3, event: 'family agreed', method: 'otp' },
  { step: 4, event: 'executed', runs: 1 },
]
const canon = (o: Step) => JSON.stringify(Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b))))
async function chain(list: Step[]) {
  const out: string[] = []
  let prev = ''
  for (const s of list) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(prev + canon(s)))
    prev = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
    out.push(prev)
  }
  return out
}
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`
const LABELS = () => [tr('Requested', 'ವಿನಂತಿ'), tr('Code sent', 'ಸಂಕೇತ ಕಳುಹಿಸಲಾಗಿದೆ'), tr('Family agreed', 'ಕುಟುಂಬ ಒಪ್ಪಿದೆ'), tr('Ran once', 'ಒಮ್ಮೆ ನಡೆದಿದೆ')]

export default function DecisionDemo() {
  const [stage, setStage] = useState<0 | 1 | 2>(0) // 0 nothing, 1 waiting for the family, 2 executed
  const [code, setCode] = useState('')
  const [typed, setTyped] = useState('')
  const [refused, setRefused] = useState(false)
  const [wrong, setWrong] = useState(false)
  const [tampered, setTampered] = useState(false)
  const [stored, setStored] = useState<string[]>([])
  const [now, setNow] = useState<string[]>([])
  const shown = useMemo(() => steps(tampered ? AMOUNT * 10 : AMOUNT), [tampered])

  useEffect(() => { if (stage === 2) void chain(shown).then(setNow) }, [stage, shown])

  function request() { setCode(String(Math.floor(100000 + Math.random() * 900000))); setTyped(''); setRefused(false); setWrong(false); setTampered(false); setStored([]); setNow([]); setStage(1) }
  async function agree() {
    if (typed !== code) { setWrong(true); return }
    const seals = await chain(steps(AMOUNT))
    setStored(seals); setNow(seals); setStage(2)
  }
  const visible = stage === 2 ? 4 : stage === 1 ? 2 : 0
  const brokenFrom = stored.length ? now.findIndex((h, i) => h !== stored[i]) : -1

  return (
    <section className="decide" id="trust" aria-labelledby="decide-h">
      <div className="decide-head">
        <h2 id="decide-h" className="display-2">{tr('Two screens. One decision.', 'ಎರಡು ಪರದೆ. ಒಂದು ತೀರ್ಮಾನ.')}</h2>
        <p>{tr('Try it. Ask for a loan on the officer’s desk, then answer as the family. Nothing here is a picture of the product: the gate and the seals run in your browser the way they run on the server.', 'ಪ್ರಯತ್ನಿಸಿ. ಅಧಿಕಾರಿಯ ಮೇಜಿನಿಂದ ಸಾಲ ಕೇಳಿ, ನಂತರ ಕುಟುಂಬವಾಗಿ ಉತ್ತರಿಸಿ. ಇದು ಚಿತ್ರವಲ್ಲ: ಅನುಮೋದನೆ ಮತ್ತು ಮುದ್ರೆಗಳು ಸರ್ವರ್‌ನಲ್ಲಿ ನಡೆಯುವಂತೆಯೇ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ನಡೆಯುತ್ತವೆ.')}</p>
      </div>

      <div className="decide-stage">
        <div className="dd-desk">
          <p className="dd-desk-label">{tr('Officer’s desk', 'ಅಧಿಕಾರಿಯ ಮೇಜು')}</p>
          <div className="dd-desk-card">
            <p className="dd-desk-case">{tr('Lakshmamma K · Hosahalli', 'ಲಕ್ಷ್ಮಮ್ಮ ಕೆ · ಹೊಸಹಳ್ಳಿ')}</p>
            <p className="dd-desk-what">{tr('Accept a scheme loan', 'ಯೋಜನೆಯ ಸಾಲ ಸ್ವೀಕರಿಸಿ')}<b>{inr(AMOUNT)}</b></p>
            <p className="dd-desk-ref">KA-PMAYG-2024-25:AM-02</p>
            <p className={`dd-desk-state s${stage}`}>
              {stage === 0 ? tr('Not requested', 'ಕೇಳಿಲ್ಲ') : stage === 1 ? <><Lock size={14} />{tr('Waiting for the family', 'ಕುಟುಂಬಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ')}</> : <><Check size={14} />{tr('Executed · ran once', 'ನಡೆದಿದೆ · ಒಮ್ಮೆ ಮಾತ್ರ')}</>}
            </p>
            <div className="dd-desk-actions">
              {stage === 0 && <button className="btn primary small" onClick={request}>{tr('Request the loan', 'ಸಾಲ ಕೇಳಿ')}</button>}
              {stage === 1 && <button className="btn ghost small" onClick={() => setRefused(true)}>{tr('Approve on her behalf', 'ಅವರ ಪರವಾಗಿ ಅನುಮೋದಿಸಿ')}</button>}
              {stage === 2 && <button className="btn ghost small" onClick={request}>{tr('Start again', 'ಮತ್ತೆ ಆರಂಭಿಸಿ')}</button>}
            </div>
            {refused && stage === 1 && <p className="dd-desk-refused" role="alert"><ShieldAlert size={15} aria-hidden />{tr('Refused. Staff can only request; the executor runs it only after the family’s own code.', 'ನಿರಾಕರಿಸಲಾಗಿದೆ. ಸಿಬ್ಬಂದಿ ಕೇಳಬಹುದು ಮಾತ್ರ; ಕುಟುಂಬದ ಸಂಕೇತದ ನಂತರವೇ ಇದು ನಡೆಯುತ್ತದೆ.')}</p>}
          </div>
        </div>

        <div className={`decide-thread s${stage}`} aria-hidden><span /></div>

        <div className="dd-phone">
          <p className="dd-desk-label"><Phone size={13} aria-hidden />{tr('Lakshmamma’s phone', 'ಲಕ್ಷ್ಮಮ್ಮ ಅವರ ಫೋನ್')}</p>
          <div className="dd-phone-body">
            {stage === 0 && <p className="dd-ph-idle">{tr('Nothing yet. A request lands here, in her language.', 'ಇನ್ನೂ ಏನೂ ಇಲ್ಲ. ವಿನಂತಿ ಇಲ್ಲಿಗೆ, ಅವರ ಭಾಷೆಯಲ್ಲಿ ಬರುತ್ತದೆ.')}</p>}
            {stage === 1 && <>
              <p className="dd-ph-sms">{tr(`Mane Maarga: your code is ${code}. Do not share it.`, `ಮನೆ ಮಾರ್ಗ: ನಿಮ್ಮ ಸಂಕೇತ ${code}. ಯಾರೊಂದಿಗೂ ಹಂಚಬೇಡಿ.`)}</p>
              <p className="dd-ph-ask">{tr(`Do you agree to take a loan of ${inr(AMOUNT)} from the bank, for your house?`, `ನಿಮ್ಮ ಮನೆಗಾಗಿ ಬ್ಯಾಂಕಿನಿಂದ ${inr(AMOUNT)} ಸಾಲ ಪಡೆಯಲು ಒಪ್ಪುತ್ತೀರಾ?`)}</p>
              <label className="dd-ph-code"><span>{tr('Your code', 'ನಿಮ್ಮ ಸಂಕೇತ')}</span>
                <input inputMode="numeric" maxLength={6} value={typed} onChange={e => { setTyped(e.target.value.replace(/\D/g, '')); setWrong(false) }} aria-invalid={wrong} />
              </label>
              {wrong && <p className="dd-ph-wrong" role="alert">{tr('That code does not match. Two tries left.', 'ಸಂಕೇತ ಹೊಂದುತ್ತಿಲ್ಲ. ಇನ್ನೂ ಎರಡು ಅವಕಾಶ.')}</p>}
              <div className="dd-ph-actions">
                <button className="btn primary small" onClick={() => void agree()} disabled={typed.length !== 6}>{tr('I agree', 'ಒಪ್ಪುತ್ತೇನೆ')}</button>
                <button className="link-btn" onClick={() => setTyped(code)}>{tr('Type it for me', 'ನನಗಾಗಿ ತುಂಬಿ')}</button>
              </div>
            </>}
            {stage === 2 && <p className="dd-ph-done"><Check size={18} aria-hidden />{tr('Done. You agreed with your own code. The office cannot change it.', 'ಆಯಿತು. ನಿಮ್ಮ ಸಂಕೇತದಿಂದ ನೀವೇ ಒಪ್ಪಿದಿರಿ. ಕಚೇರಿ ಇದನ್ನು ಬದಲಿಸಲಾಗದು.')}</p>}
          </div>
        </div>
      </div>

      <div className="dd-seals" aria-label={tr('Sealed record of this decision', 'ಈ ತೀರ್ಮಾನದ ಮುದ್ರಿತ ದಾಖಲೆ')}>
        {LABELS().map((l, i) => {
          const on = i < visible
          const bad = brokenFrom >= 0 && i >= brokenFrom
          const h = (stage === 2 ? now[i] : '') || ''
          return (
            <div key={i} className={`dd-seal${on ? ' on' : ''}${bad ? ' bad' : ''}`}>
              <span className="dd-seal-n">{String(i + 1).padStart(2, '0')}</span>
              <b>{l}</b>
              {i === 0 && on && <span className={`dd-seal-amt${tampered ? ' bad' : ''}`}>{inr(shown[0].amount as number)}</span>}
              <code>{on ? (stage === 2 ? `${h.slice(0, 12)}…` : tr('sealing…', 'ಮುದ್ರಿಸುತ್ತಿದೆ…')) : '—'}</code>
            </div>
          )
        })}
      </div>
      {stage === 2 && (
        <div className="dd-seal-try">
          <button className={`btn small ${tampered ? 'ghost' : 'primary'}`} onClick={() => setTampered(x => !x)}>{tampered ? tr('Put it back', 'ಮೊದಲಿನಂತೆ ಮಾಡಿ') : tr('Change ₹70,000 to ₹7,00,000', '₹೭೦,೦೦೦ ಅನ್ನು ₹೭,೦೦,೦೦೦ ಮಾಡಿ')}</button>
          <p aria-live="polite">{brokenFrom >= 0 ? tr(`Seal broken from step ${brokenFrom + 1}. Every seal after an edit changes, so the record names exactly where.`, `ಹೆಜ್ಜೆ ${brokenFrom + 1} ರಿಂದ ಮುದ್ರೆ ಮುರಿದಿದೆ. ತಿದ್ದಿದ ನಂತರದ ಪ್ರತಿ ಮುದ್ರೆಯೂ ಬದಲಾಗುತ್ತದೆ, ಹಾಗಾಗಿ ಎಲ್ಲಿ ಎಂದು ದಾಖಲೆ ತೋರಿಸುತ್ತದೆ.`) : tr('Each seal is SHA-256 of the one before it plus the step. Try editing the amount.', 'ಪ್ರತಿ ಮುದ್ರೆ ಹಿಂದಿನ ಮುದ್ರೆ ಮತ್ತು ಹೆಜ್ಜೆಯ SHA-256. ಮೊತ್ತವನ್ನು ತಿದ್ದಿ ನೋಡಿ.')}</p>
        </div>
      )}
    </section>
  )
}
