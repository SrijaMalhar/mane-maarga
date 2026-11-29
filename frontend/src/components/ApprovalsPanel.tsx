/* Gated actions for one case: what is waiting, who must approve, and what ran.
   Family actions are approved only on the family's own page with a one-time code; staff cannot approve them. */
import { useCallback, useEffect, useState } from 'react'
import { Link2, MessageSquareText, Plus, ShieldCheck, Smartphone } from 'lucide-react'
import { Notice, Tag } from './ui'
import { Stamp } from './ledger'
import FamilyApproval from '../pages/FamilyApproval'
import type { Approval, OutboxItem } from '../lib/api'
import { useApp } from '../lib/app-context'
import { formatINR } from '../lib/money'
import { human } from '../lib/format'
import { digits, tr } from '../lib/lang'

const TONE: Record<string, 'confirmed' | 'estimate' | 'warn' | undefined> = { executed: 'confirmed', approved: 'confirmed', pending: 'estimate', rejected: 'warn', expired: 'warn' }

type Field = { key: string; label: string; type?: 'number' | 'text' | 'select'; options?: string[] }
// Built when shown, so the labels follow the chosen language.
const forms = (): Record<string, { label: string; fields: Field[] }> => ({
  pay_any_amount: { label: tr('Make a payment', 'ಪಾವತಿ ಮಾಡಿ'), fields: [{ key: 'amount_inr', label: tr('Amount (₹)', 'ಮೊತ್ತ (₹)'), type: 'number' }, { key: 'payee', label: tr('Paid to', 'ಯಾರಿಗೆ') }, { key: 'purpose', label: tr('For', 'ಯಾವುದಕ್ಕೆ') }] },
  request_tranche: { label: tr('Ask for an instalment', 'ಕಂತು ಕೇಳಿ'), fields: [{ key: 'stage', label: tr('Stage', 'ಹಂತ') }, { key: 'amount_inr', label: tr('Amount (₹)', 'ಮೊತ್ತ (₹)'), type: 'number' }] },
  accept_loan: { label: tr('Accept a loan', 'ಸಾಲ ಒಪ್ಪಿ'), fields: [{ key: 'lender', label: tr('Lender', 'ಸಾಲ ನೀಡುವವರು') }, { key: 'amount_inr', label: tr('Amount (₹)', 'ಮೊತ್ತ (₹)'), type: 'number' }] },
  submit_to_portal: { label: tr('Submit to the portal', 'ಪೋರ್ಟಲ್‌ಗೆ ಸಲ್ಲಿಸಿ'), fields: [] },
  change_case_status: { label: tr('Change case status', 'ಕಡತದ ಸ್ಥಿತಿ ಬದಲಿಸಿ'), fields: [{ key: 'new_status', label: tr('New status', 'ಹೊಸ ಸ್ಥಿತಿ'), type: 'select', options: ['intake', 'verified', 'planning', 'finance_review', 'construction', 'completed'] }] },
})

function NewRequest({ caseId, onDone }: { caseId: number; onDone: (link: string | null) => void }) {
  const { api } = useApp()
  const [action, setAction] = useState('pay_any_amount')
  const [vals, setVals] = useState<Record<string, string>>({})
  const [reason, setReason] = useState('')
  const [err, setErr] = useState('')
  const FORMS = forms()
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const payload: Record<string, unknown> = {}
    for (const f of FORMS[action].fields) payload[f.key] = f.type === 'number' ? Number(vals[f.key] || 0) : (vals[f.key] ?? (f.options?.[0] || ''))
    try {
      const r = await api.post<Approval & { family_link: string | null }>(`/api/cases/${caseId}/approvals`, { action, payload, reason })
      setErr(''); setVals({}); setReason(''); onDone(r.family_link)
    } catch (ex) { setErr(ex instanceof Error ? ex.message : tr('Could not create the request', 'ಕೋರಿಕೆ ರಚಿಸಲು ಆಗಲಿಲ್ಲ')) }
  }
  return (
    <form className="appr-form" onSubmit={submit}>
      <label className="field"><span>{tr('Action', 'ಕ್ರಮ')}</span><select value={action} onChange={e => { setAction(e.target.value); setVals({}) }}>{Object.entries(FORMS).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}</select></label>
      {FORMS[action].fields.map(f => (
        <label className="field" key={f.key}><span>{f.label}</span>
          {f.type === 'select'
            ? <select value={vals[f.key] ?? f.options![0]} onChange={e => setVals({ ...vals, [f.key]: e.target.value })}>{f.options!.map(o => <option key={o} value={o}>{human(o)}</option>)}</select>
            : <input type={f.type ?? 'text'} min={f.type === 'number' ? 1 : undefined} required value={vals[f.key] ?? ''} onChange={e => setVals({ ...vals, [f.key]: e.target.value })} />}
        </label>
      ))}
      <label className="field"><span>{tr('Why', 'ಏಕೆ')}</span><input required minLength={5} value={reason} onChange={e => setReason(e.target.value)} placeholder={tr('Reason the family will be shown', 'ಕುಟುಂಬಕ್ಕೆ ತೋರಿಸುವ ಕಾರಣ')} /></label>
      <button className="btn">{tr('Send for approval', 'ಅನುಮೋದನೆಗೆ ಕಳುಹಿಸಿ')}</button>
      {err && <Notice tone="error">{err}</Notice>}
    </form>
  )
}

export default function ApprovalsPanel({ caseId }: { caseId: number }) {
  const { api, canEdit, isAdmin, demo, toast } = useApp()
  const [rows, setRows] = useState<Approval[]>([])
  const [outbox, setOutbox] = useState<OutboxItem[]>([])
  const [adding, setAdding] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const load = useCallback(async () => {
    setRows(await api.get<Approval[]>(`/api/cases/${caseId}/approvals`))
    try { setOutbox(await api.get<OutboxItem[]>(`/api/outbox?case_id=${caseId}`)) } catch { setOutbox([]) }
  }, [api, caseId])
  useEffect(() => { void load() }, [load])

  async function link(a: Approval) {
    const { family_link } = await api.post<{ family_link: string }>(`/api/approvals/${a.id}/link`)
    const token = family_link.split('/approve/')[1]
    if (demo) { setPreview(token); return }
    const url = `${window.location.origin}${family_link}`
    try { await navigator.clipboard.writeText(url); toast(tr('Family link copied. Send it by SMS or WhatsApp.', 'ಕುಟುಂಬದ ಕೊಂಡಿ ನಕಲಾಗಿದೆ. SMS ಅಥವಾ WhatsApp ಮೂಲಕ ಕಳುಹಿಸಿ.')) } catch { window.prompt(tr('Family link', 'ಕುಟುಂಬದ ಕೊಂಡಿ'), url) }
  }
  async function decide(a: Approval, approve: boolean) {
    try { await api.post(`/api/approvals/${a.id}/decide`, { approve }); await load() } catch (e) { toast(e instanceof Error ? e.message : tr('Not allowed', 'ಅನುಮತಿ ಇಲ್ಲ')) }
  }

  return (
    <section className="panel cf-approvals" aria-labelledby="ap-h">
      <div className="panel-head">
        <h2 id="ap-h"><ShieldCheck size={18} /> {tr('Approvals', 'ಅನುಮೋದನೆಗಳು')} <span className="count-chip">{tr(`${rows.filter(r => r.status === 'pending').length} waiting`, digits(`${rows.filter(r => r.status === 'pending').length} ಬಾಕಿ`))}</span></h2>
        {canEdit && <button className="link-btn" onClick={() => setAdding(v => !v)}><Plus size={14} /> {adding ? tr('Close', 'ಮುಚ್ಚಿ') : tr('New request', 'ಹೊಸ ಕೋರಿಕೆ')}</button>}
      </div>
      <p className="muted">{tr("Money, loans, submissions and document sharing need the family's one-time code. Staff cannot approve these for them. Each approved action runs once, through one place in the code.", 'ಹಣ, ಸಾಲ, ಸಲ್ಲಿಕೆಗಳು ಮತ್ತು ದಾಖಲೆ ಹಂಚಿಕೆಗೆ ಕುಟುಂಬದ ಒಂದು ಬಾರಿಯ ಸಂಕೇತ ಬೇಕು. ಸಿಬ್ಬಂದಿ ಅವರ ಪರವಾಗಿ ಅನುಮೋದಿಸಲು ಆಗದು. ಅನುಮೋದಿತ ಪ್ರತಿ ಕ್ರಮ ಒಂದೇ ಬಾರಿ, ಕೋಡ್‌ನ ಒಂದೇ ಜಾಗದ ಮೂಲಕ ನಡೆಯುತ್ತದೆ.')}</p>
      {adding && <NewRequest caseId={caseId} onDone={l => { setAdding(false); void load(); if (l && demo) setPreview(l.split('/approve/')[1]) }} />}
      {rows.length === 0 ? <p className="muted">{tr('No gated actions yet.', 'ಇನ್ನೂ ಅನುಮೋದನೆ ಬೇಕಾದ ಕ್ರಮಗಳಿಲ್ಲ.')}</p> : (
        <ul className="appr-list">
          {rows.map(a => (
            <li key={a.id}>
              <div className="appr-top"><b>{tr(a.label_en, a.label_kn)}</b> <Tag tone={TONE[a.status]}>{human(a.status)}</Tag> <span className="muted tiny">{a.approver === 'family' ? tr('Family approves (OTP)', 'ಕುಟುಂಬ ಅನುಮೋದಿಸುತ್ತದೆ (OTP)') : tr('Administrator approves', 'ನಿರ್ವಾಹಕರು ಅನುಮೋದಿಸುತ್ತಾರೆ')}</span></div>
              <p className="muted">{tr(a.summary_en, a.summary_kn)}{a.amount_inr != null && <> · <span className="mono">{formatINR(a.amount_inr)}</span></>}</p>
              {a.citations?.length > 0 && <p>{a.citations.map(c => <Stamp key={c}>{c}</Stamp>)}</p>}
              <p className="tiny muted">{tr('Requested by', 'ಕೋರಿದವರು')} {human(a.requested_by)}{a.approver_ref && <> · {tr(`approved by ${a.approver_ref} via ${a.method}`, `${human(a.approver_ref ?? '')} ಅವರು ${human(a.method ?? '')} ಮೂಲಕ ಅನುಮೋದಿಸಿದ್ದಾರೆ`)}</>}{a.executed_at && <> · {tr('ran once', 'ಒಮ್ಮೆ ನಡೆದಿದೆ')}</>}</p>
              {a.status === 'pending' && canEdit && (
                <div className="appr-actions">
                  {a.approver === 'family'
                    ? <button className="btn ghost" onClick={() => void link(a)}>{demo ? <><Smartphone size={15} /> {tr("Open the family's phone view", 'ಕುಟುಂಬದ ಫೋನ್ ನೋಟ ತೆರೆಯಿರಿ')}</> : <><Link2 size={15} /> {tr('Copy family link', 'ಕುಟುಂಬದ ಕೊಂಡಿ ನಕಲಿಸಿ')}</>}</button>
                    : isAdmin && <><button className="btn" onClick={() => void decide(a, true)}>{tr('Approve', 'ಅನುಮೋದಿಸಿ')}</button><button className="btn ghost" onClick={() => void decide(a, false)}>{tr('Reject', 'ತಿರಸ್ಕರಿಸಿ')}</button></>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {outbox.length > 0 && (
        <details className="outbox" open={demo}>
          <summary><MessageSquareText size={15} /> {tr('Outbox', 'ಹೊರಹೋಗುವ ಸಂದೇಶಗಳು')} <Tag>{tr('Simulated', 'ಅನುಕರಣೆ')}</Tag> <span className="muted tiny">{tr('Messages and actions that would leave the system. Nothing is actually sent yet.', 'ವ್ಯವಸ್ಥೆಯಿಂದ ಹೊರಹೋಗುವ ಸಂದೇಶಗಳು ಮತ್ತು ಕ್ರಮಗಳು. ಇನ್ನೂ ಏನನ್ನೂ ನಿಜವಾಗಿ ಕಳುಹಿಸಿಲ್ಲ.')}</span></summary>
          <ul>{outbox.slice(0, 6).map(m => <li key={m.id}><span className="mono tiny">{m.channel.toUpperCase()} → {m.to}</span><span>{m.body}</span></li>)}</ul>
        </details>
      )}
      {preview && (
        <div className="phone-preview" role="dialog" aria-label={tr("Family's phone view", 'ಕುಟುಂಬದ ಫೋನ್ ನೋಟ')}>
          <div className="phone-frame"><FamilyApproval token={preview} client={api} demoSms onClose={() => { setPreview(null); void load() }} /></div>
          <aside className="phone-hint">{tr(<><b>Demo:</b> this is what the family sees on their phone. When they agree, the one-time code arrives by SMS. Here the SMS is simulated, so it pops up at the top of the phone.</>, <><b>ಡೆಮೊ:</b> ಕುಟುಂಬ ತಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ನೋಡುವುದು ಇದು. ಅವರು ಒಪ್ಪಿದಾಗ ಒಂದು ಬಾರಿಯ ಸಂಕೇತ SMS ಮೂಲಕ ಬರುತ್ತದೆ. ಇಲ್ಲಿ SMS ಅನುಕರಣೆ, ಹಾಗಾಗಿ ಅದು ಫೋನ್‌ನ ಮೇಲ್ಭಾಗದಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.</>)}</aside>
        </div>
      )}
    </section>
  )
}
