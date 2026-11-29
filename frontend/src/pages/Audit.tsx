import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Empty, Notice, PageHead, Skeleton } from '../components/ui'
import { type AuditEntry } from '../lib/api'
import { href, useApp } from '../lib/app-context'
import { useI18n } from '../lib/i18n'
import { human, parseTime } from '../lib/format'
import { tr } from '../lib/lang'

export default function Audit() {
  const { api, isAdmin } = useApp()
  const { t, lang } = useI18n()
  const [rows, setRows] = useState<AuditEntry[] | null>(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  useEffect(() => { if (isAdmin) api.get<AuditEntry[]>('/api/audit').then(setRows).catch(e => setErr(e.message)) }, [api, isAdmin])
  const shown = useMemo(() => (rows ?? []).filter(r => !q || `${r.action} ${r.actor} ${r.detail} ${r.case_id ?? ''}`.toLowerCase().includes(q.toLowerCase())), [rows, q])
  const byDay = useMemo(() => {
    const m = new Map<string, AuditEntry[]>()
    shown.forEach(r => { const d = parseTime(r.created_at) ? parseTime(r.created_at)!.toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) : '—'; m.set(d, [...(m.get(d) ?? []), r]) })
    return [...m.entries()]
  }, [shown, lang])

  if (!isAdmin) return <div><PageHead title={t('audit.title')} /><Notice tone="warn">{tr('Only administrators can read the audit trail.', 'ಲೆಕ್ಕಪರಿಶೋಧನೆ ದಾಖಲೆಯನ್ನು ನಿರ್ವಾಹಕರು ಮಾತ್ರ ಓದಬಹುದು.')}</Notice></div>
  return (
    <div>
      <PageHead eyebrow={tr('Latest 500 entries', 'ಇತ್ತೀಚಿನ 500 ದಾಖಲೆಗಳು')} title={t('audit.title')} lead={t('audit.lead')} />
      <div className="toolbar"><label className="search"><Search size={16} aria-hidden /><input value={q} onChange={e => setQ(e.target.value)} placeholder={tr('Filter by action, person or case', 'ಕ್ರಿಯೆ, ವ್ಯಕ್ತಿ ಅಥವಾ ಕಡತದಿಂದ ಹುಡುಕಿ')} aria-label={tr('Filter audit', 'ದಾಖಲೆ ಹುಡುಕಿ')} /></label></div>
      {err && <Notice tone="error">{err}</Notice>}
      {!rows ? <div className="panel"><Skeleton lines={8} /></div> : shown.length === 0 ? <div className="panel"><Empty mood="calm" title={tr('No matching entries.', 'ಹೊಂದುವ ದಾಖಲೆಗಳಿಲ್ಲ.')} /></div> : (
        <div className="ledger-book">
          {byDay.map(([day, list]) => (
            <section key={day}>
              <h2 className="ledger-day">{day}</h2>
              <table className="ledger-table">
                <thead><tr><th scope="col">{tr('Time', 'ಸಮಯ')}</th><th scope="col">{tr('Action', 'ಕ್ರಿಯೆ')}</th><th scope="col">{tr('Case', 'ಕಡತ')}</th><th scope="col">{tr('By', 'ಯಾರಿಂದ')}</th><th scope="col">{tr('Detail', 'ವಿವರ')}</th></tr></thead>
                <tbody>{list.map(r => (
                  <tr key={r.id}>
                    <td className="mono">{parseTime(r.created_at) ? parseTime(r.created_at)!.toLocaleTimeString(lang === 'kn' ? 'kn-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                    <td><b>{human(r.action)}</b></td>
                    <td>{r.case_id ? <a href={href({ name: 'case', id: r.case_id })}>#{r.case_id}</a> : '—'}</td>
                    <td>{r.actor}</td>
                    <td className="mono small">{r.detail}</td>
                  </tr>
                ))}</tbody>
              </table>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
