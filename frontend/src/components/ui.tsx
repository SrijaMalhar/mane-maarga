import { useEffect, useRef, useState, type KeyboardEvent as KeyEv, type ReactNode } from 'react'
import { Check, Circle, CircleDashed, X, AlertTriangle, Clock3, CheckCircle2, XCircle, Info } from 'lucide-react'
import Mascot from './Mascot'
import { STATUSES, type Status } from '../lib/api'
import { useI18n } from '../lib/i18n'
import { tr } from '../lib/lang'

/* ----- Journey: Intake → Verification → Planning → Financial assistance → Construction → Completion ----- */
export function Journey({ status, compact = false }: { status: Status; compact?: boolean }) {
  const { t } = useI18n()
  const current = STATUSES.indexOf(status)
  return (
    <ol className={`journey ${compact ? 'compact' : ''}`} aria-label={t('case.journey')}>
      {STATUSES.map((s, i) => {
        const state = i < current || status === 'completed' ? 'done' : i === current ? 'current' : 'next'
        return (
          <li key={s} className={state} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="journey-node" aria-hidden>{state === 'done' ? <Check size={compact ? 10 : 13} strokeWidth={3} /> : i + 1}</span>
            {!compact && <span className="journey-label">{t(`status.${s}` as never)}</span>}
            {compact && <span className="sr-only">{t(`status.${s}` as never)}: {state === 'done' ? tr('done', 'ಮುಗಿದಿದೆ') : state === 'current' ? tr('current', 'ಈಗಿನದು') : tr('next', 'ಮುಂದಿನದು')}</span>}
          </li>
        )
      })}
    </ol>
  )
}

/* ----- Status markers: always icon + words, never colour alone ----- */
const docIcon = { pending: Clock3, verified: CheckCircle2, rejected: XCircle } as const
export function DocStatus({ status }: { status: 'pending' | 'verified' | 'rejected' }) {
  const { t } = useI18n(); const Icon = docIcon[status] ?? Clock3
  return <span className={`tag tag-${status}`}><Icon size={13} aria-hidden />{t(`doc.${status}` as never)}</span>
}
export function ConsentTag({ status }: { status: string }) {
  const { t } = useI18n(); const s = ['given', 'withdrawn'].includes(status) ? status : 'pending'
  const Icon = s === 'given' ? Check : s === 'withdrawn' ? X : CircleDashed
  return <span className={`tag tag-consent-${s}`}><Icon size={12} aria-hidden />{t(`consent.${s}` as never)}</span>
}
export function StageTag({ status }: { status: Status }) {
  const { t } = useI18n()
  return <span className={`stage-tag st-${status}`}><Circle size={7} fill="currentColor" aria-hidden />{t(`status.${status}` as never)}</span>
}
export function Tag({ tone = 'neutral', children, icon }: { tone?: 'neutral' | 'estimate' | 'confirmed' | 'warn' | 'ai' | 'soon'; children: ReactNode; icon?: ReactNode }) {
  return <span className={`tag tag-${tone}`}>{icon}{children}</span>
}

/* ----- Empty, loading, error states ----- */
export function Empty({ title, sub, action, mood = 'guide' }: { title: string; sub?: string; action?: ReactNode; mood?: 'calm' | 'happy' | 'guide' }) {
  return (
    <div className="empty">
      <Mascot size={84} mood={mood} />
      <p className="empty-title">{title}</p>
      {sub && <p className="empty-sub">{sub}</p>}
      {action}
    </div>
  )
}
export function Skeleton({ lines = 3, height = 14 }: { lines?: number; height?: number }) {
  return <div className="skeleton" aria-hidden>{Array.from({ length: lines }, (_, i) => <span key={i} style={{ height, width: `${92 - i * 14}%` }} />)}</div>
}
export function Loading({ label }: { label?: string }) {
  const { t } = useI18n()
  return <div className="loading" role="status"><Mascot size={56} mood="calm" className="bob" /><span>{label ?? t('common.loading')}…</span></div>
}
export function Notice({ tone = 'info', children, onClose }: { tone?: 'info' | 'error' | 'success' | 'warn'; children: ReactNode; onClose?: () => void }) {
  const Icon = tone === 'error' ? XCircle : tone === 'success' ? CheckCircle2 : tone === 'warn' ? AlertTriangle : Info
  return (
    <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon size={16} aria-hidden /><div>{children}</div>
      {onClose && <button className="notice-close" onClick={onClose} aria-label={tr('Dismiss', 'ಮುಚ್ಚಿ')}><X size={14} /></button>}
    </div>
  )
}

/* ----- Page header ----- */
export function PageHead({ eyebrow, title, lead, actions }: { eyebrow?: string; title: ReactNode; lead?: string; actions?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  )
}

/* ----- Modal dialog with focus handling ----- */
export function Dialog({ title, eyebrow, onClose, children, wide = false }: { title: string; eyebrow?: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('input,select,textarea,button')?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); prev?.focus() }
  }, [onClose])
  return (
    <div className="dialog-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`dialog ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="dialog-title" ref={ref}>
        <div className="dialog-head">
          <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2 id="dialog-title">{title}</h2></div>
          <button className="icon-btn" onClick={onClose} aria-label={tr('Close', 'ಮುಚ್ಚಿ')}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ----- Toast ----- */
export function useToast() {
  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'error' } | null>(null)
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 4200); return () => clearTimeout(id) }, [toast])
  const node = toast ? <div className={`toast toast-${toast.tone}`} role="status">{toast.tone === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}{toast.text}</div> : null
  return { node, show: (text: string, tone: 'success' | 'error' = 'success') => setToast({ text, tone }) }
}

/* ----- Case picker used by finance, construction, intelligence ----- */
export function CasePicker({ cases, value, onChange, label }: { cases: Array<{ id: number; beneficiary_name: string; village: string }>; value: number | null; onChange: (id: number | null) => void; label?: string }) {
  const { t } = useI18n()
  return (
    <label className="field case-picker">
      <span>{label ?? t('common.selectCase')}</span>
      <select value={value ?? ''} onChange={e => onChange(e.target.value ? Number(e.target.value) : null)}>
        <option value="">—</option>
        {cases.map(c => <option key={c.id} value={c.id}>{c.beneficiary_name} · {c.village} (#{c.id})</option>)}
      </select>
    </label>
  )
}

/* ----- Page tabs: one job per tab. The open tab lives in the address (?tab=…), so links and the tour can open it. ----- */
function tabFromHash(): string | null {
  const q = window.location.hash.split('?')[1] ?? ''
  return new URLSearchParams(q).get('tab')
}

export function useTab<T extends string>(keys: readonly T[], fallback: T): [T, (k: T) => void] {
  const pick = () => { const v = tabFromHash(); return (keys as readonly string[]).includes(v ?? '') ? (v as T) : fallback }
  const [tab, setTab] = useState<T>(pick)
  // Registered once: re-adding it on every render would drop it mid-event when the app re-renders on the same hashchange.
  const pickRef = useRef(pick)
  pickRef.current = pick
  useEffect(() => {
    const on = () => setTab(pickRef.current())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  function choose(k: T) {
    const [path, q = ''] = window.location.hash.split('?')
    const params = new URLSearchParams(q)
    if (k === fallback) params.delete('tab'); else params.set('tab', k)
    const qs = params.toString()
    window.history.replaceState(null, '', `${path || '#/'}${qs ? `?${qs}` : ''}`)
    setTab(k)
  }
  return [tab, choose]
}

export type TabItem<T extends string> = { key: T; label: ReactNode; count?: ReactNode; alert?: boolean }

export function Tabs<T extends string>({ items, value, onChange, label }: { items: TabItem<T>[]; value: T; onChange: (k: T) => void; label: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  function onKey(e: KeyEv, i: number) {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const j = (i + d + items.length) % items.length
    onChange(items[j].key); refs.current[j]?.focus()
  }
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map((it, i) => (
        <button key={it.key} ref={el => { refs.current[i] = el }} role="tab" id={`tab-${it.key}`} aria-controls={`panel-${it.key}`}
          aria-selected={value === it.key} tabIndex={value === it.key ? 0 : -1} onClick={() => onChange(it.key)} onKeyDown={e => onKey(e, i)}>
          {it.label}{it.count !== undefined && <span className={`tab-count${it.alert ? ' alert' : ''}`}>{it.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function TabPanel({ id, children }: { id: string; children: ReactNode }) {
  return <div className="tab-panel" role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`}>{children}</div>
}

/* ----- A titled block on a page: heading, one line of context, actions on the right. ----- */
export function Block({ title, sub, actions, children, className = '', id }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section className={`block ${className}`} aria-labelledby={id}>
      <header className="block-head">
        <div><h2 id={id}>{title}</h2>{sub && <p>{sub}</p>}</div>
        {actions && <div className="block-actions">{actions}</div>}
      </header>
      {children}
    </section>
  )
}

/* ----- Longer explanations stay one click away instead of crowding the page. ----- */
export function HowItWorks({ children }: { children: ReactNode }) {
  return <details className="how"><summary>{tr('How this works', 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ')}</summary><div className="how-body">{children}</div></details>
}
