import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { AlertTriangle, Camera, CheckCircle2, Clock3, Copy, Hammer, MapPin, RotateCcw, ShieldCheck, Sun } from 'lucide-react'
import House from '../components/House'
import PlotPanel from '../components/PlotPanel'
import ProgressShare from '../components/ProgressShare'
import SiteVisits from '../components/SiteVisits'
import FromOrbit from '../components/FromOrbit'
import { ShadowCanvas, ShadowPanel, lightText } from '../components/ShadowCheck'
import type { Pt, Shadow } from '../lib/photo-check'
import { CasePicker, Dialog, Empty, HowItWorks, Notice, PageHead, Skeleton, Tag, TabPanel, Tabs, useTab } from '../components/ui'
import { type CaseItem, type Evidence, type Stage, type StageStatus } from '../lib/api'
import { href, useApp } from '../lib/app-context'
import { useI18n } from '../lib/i18n'
import { familyPhoto, photoCredit } from '../lib/demo'
import type { Checks } from '../lib/photo-check'
import { dateShort, dateTime, digits, inr, num } from '../lib/format'
import type { Client } from '../lib/api'
import { stage as stg, tr } from '../lib/lang'

/** Illustrative PMAY-G split used by the finance engine's Karnataka rule pack. */
const PLAN = [
  { stage_code: 'plinth', stage_name: 'Plinth', share: 0.25 },
  { stage_code: 'lintel', stage_name: 'Walls to lintel', share: 0.3 },
  { stage_code: 'roof', stage_name: 'Roof', share: 0.3 },
  { stage_code: 'finish', stage_name: 'Finishing and keys', share: 0.15 },
]
const TABS = ['progress', 'plot', 'family', 'visits'] as const
const STAGE_STATUSES: StageStatus[] = ['planned', 'in_progress', 'blocked', 'verified', 'completed']

export default function Construction({ initialCase }: { initialCase?: number }) {
  const { cases } = useApp()
  const { t } = useI18n()
  const [caseId, setCaseId] = useState<number | null>(initialCase ?? null)
  useEffect(() => { if (initialCase) setCaseId(initialCase) }, [initialCase])
  useEffect(() => { if (!caseId && cases.length) setCaseId((cases.find(c => c.status === 'construction') ?? cases[0]).id) }, [cases, caseId])
  const c = cases.find(x => x.id === caseId) ?? null
  const [tab, setTab] = useTab(TABS, 'progress')
  const keepTab = (id: number) => `${href({ name: 'construction', caseId: id })}${tab !== 'progress' ? `&tab=${tab}` : ''}`
  const visits = tab === 'visits'
  return (
    <div>
      <PageHead eyebrow={visits ? tr('Every pinned plot', 'ಗುರುತಿಸಿದ ಎಲ್ಲಾ ನಿವೇಶನಗಳು') : c ? `${c.beneficiary_name} · ${c.village}` : undefined}
        title={visits ? tr('Site visits', 'ಸ್ಥಳ ಭೇಟಿಗಳು') : t('construction.title')} lead={visits ? tr('Where each plot is, what it needs, and the shortest order to visit them.', 'ಪ್ರತಿ ನಿವೇಶನ ಎಲ್ಲಿದೆ, ಏನು ಬೇಕು, ಮತ್ತು ಭೇಟಿಯ ಅತಿ ಚಿಕ್ಕ ಕ್ರಮ.') : t('construction.lead')}
        actions={visits ? undefined : <CasePicker cases={cases} value={caseId} onChange={id => { setCaseId(id); if (id) history.replaceState(null, '', keepTab(id)) }} />} />
      <Tabs label={tr('Construction views', 'ನಿರ್ಮಾಣದ ನೋಟಗಳು')} value={tab} onChange={setTab} items={[
        { key: 'progress', label: tr('Stages and photos', 'ಹಂತಗಳು ಮತ್ತು ಫೋಟೋಗಳು') },
        { key: 'plot', label: tr('Plot and map', 'ನಿವೇಶನ ಮತ್ತು ನಕ್ಷೆ') },
        { key: 'family', label: tr('Family page', 'ಕುಟುಂಬದ ಪುಟ') },
        { key: 'visits', label: <><MapPin size={14} aria-hidden />{tr('Site visits, all plots', 'ಸ್ಥಳ ಭೇಟಿ, ಎಲ್ಲ ನಿವೇಶನಗಳು')}</> },
      ]} />
      <TabPanel id={tab}>
        {visits ? <SiteVisits onOpen={id => { setCaseId(id); history.replaceState(null, '', href({ name: 'construction', caseId: id })); setTab('progress'); window.scrollTo({ top: 0 }) }} />
          : !c ? <div className="panel"><Empty title={cases.length ? t('common.selectCase') : t('list.empty')} /></div> : <CaseBuild key={c.id} c={c} tab={tab} />}
      </TabPanel>
    </div>
  )
}

const PHOTO_STATUS = (k: string): string | undefined => ({ pending_review: tr('Waiting for review', 'ಪರಿಶೀಲನೆಗೆ ಕಾಯುತ್ತಿದೆ'), accepted: tr('Accepted', 'ಒಪ್ಪಲಾಗಿದೆ'), retake: tr('Retake asked', 'ಮತ್ತೆ ತೆಗೆಯಲು ಕೇಳಲಾಗಿದೆ') } as Record<string, string>)[k]

/** Loads a photo through the API (so the session is checked) and gives back an object URL. */
function usePhoto(api: Client, id: number) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let u: string | null = null; let live = true
    if (id < 0) { setUrl(null); return }
    api.raw(`/api/construction-evidence/${id}/file`).then(async r => { if (!r.ok || !live) return; u = URL.createObjectURL(await r.blob()); setUrl(u) }).catch(() => {})
    return () => { live = false; if (u) URL.revokeObjectURL(u) }
  }, [api, id])
  return url
}

const fmtDist = (m: number) => digits(m >= 1000 ? `${(m / 1000).toFixed(m >= 10000 ? 0 : 1)} ${tr('km', 'ಕಿ.ಮೀ')}` : `${m} ${tr('m', 'ಮೀ')}`)
const fmtWhen = (iso: string) => dateTime(iso)

/** The plot at the centre, 150 m and 1 km rings, and where the photo says it was taken. */
function DistanceRing({ w }: { w: Checks['where'] }) {
  const d = w.distance_m ?? 0
  const r = d <= 150 ? (d / 150) * 34 : d <= 1000 ? 34 + ((d - 150) / 850) * 30 : Math.min(84, 64 + Math.log10(d / 1000 + 1) * 20)
  const a = (((w.bearing_deg ?? 0) - 90) * Math.PI) / 180
  const x = 90 + r * Math.cos(a), y = 90 + r * Math.sin(a)
  const far = w.state === 'far'
  return (
    <svg viewBox="0 0 180 180" className="ev-ring" role="img" aria-label={w.distance_m != null ? tr(`Photo taken ${fmtDist(d)} from the plot pin`, `ನಿವೇಶನದ ಗುರುತಿನಿಂದ ${fmtDist(d)} ದೂರದಲ್ಲಿ ತೆಗೆದ ಫೋಟೋ`) : tr('No location in the photo', 'ಫೋಟೋದಲ್ಲಿ ಸ್ಥಳ ಮಾಹಿತಿ ಇಲ್ಲ')}>
      <circle cx="90" cy="90" r="64" className="ring-km" /><circle cx="90" cy="90" r="34" className="ring-near" />
      <text x="90" y="21" className="ring-l">{fmtDist(1000)}</text><text x="90" y="51" className="ring-l">{fmtDist(150)}</text>
      <rect x="84" y="84" width="12" height="12" className="ring-plot" />
      {w.distance_m != null && <><line x1="90" y1="90" x2={x} y2={y} className={far ? 'ring-line far' : 'ring-line'} /><circle cx={x} cy={y} r="6" className={far ? 'ring-photo far' : 'ring-photo'} /></>}
    </svg>
  )
}

function CheckRows({ c }: { c: Checks }) {
  const where = c.where.state === 'no_plot' ? tr('Plot not pinned on the case, so distance is not checked', 'ಕಡತದಲ್ಲಿ ನಿವೇಶನ ಗುರುತಿಸಿಲ್ಲ, ಹಾಗಾಗಿ ದೂರ ಪರಿಶೀಲಿಸಿಲ್ಲ')
    : c.where.state === 'no_gps' ? tr('The photo has no location in it', 'ಫೋಟೋದಲ್ಲಿ ಸ್ಥಳ ಮಾಹಿತಿ ಇಲ್ಲ') : tr(`${fmtDist(c.where.distance_m!)} from the plot pin${c.where.state === 'at_plot' ? ': at the plot' : c.where.state === 'near' ? ': nearby, not on it' : ': far from the plot'}`, `ನಿವೇಶನದ ಗುರುತಿನಿಂದ ${fmtDist(c.where.distance_m!)}${c.where.state === 'at_plot' ? ': ನಿವೇಶನದಲ್ಲೇ' : c.where.state === 'near' ? ': ಹತ್ತಿರ, ಆದರೆ ನಿವೇಶನದಲ್ಲಿ ಅಲ್ಲ' : ': ನಿವೇಶನದಿಂದ ದೂರ'}`)
  const when = c.when.state === 'no_time' ? tr('The photo has no capture time', 'ಫೋಟೋ ತೆಗೆದ ಸಮಯ ಇಲ್ಲ') : c.when.state === 'future' ? tr(`Says it was taken ${fmtWhen(c.when.taken_at!)}, after it was uploaded`, `ಸೇರಿಸಿದ ನಂತರದ ${fmtWhen(c.when.taken_at!)} ರಂದು ತೆಗೆದಿದೆ ಎನ್ನುತ್ತದೆ`) : tr(`Taken ${fmtWhen(c.when.taken_at!)}${c.when.state === 'stale' ? `, ${Math.round(c.when.days_before_upload!)} days before it was uploaded` : ''}`, `${fmtWhen(c.when.taken_at!)} ರಂದು ತೆಗೆದದ್ದು${c.when.state === 'stale' ? `, ಸೇರಿಸುವ ${num(Math.round(c.when.days_before_upload!))} ದಿನ ಮೊದಲು` : ''}`)
  const reused = c.reused.state === 'reused' ? tr(`Same picture as ${c.reused.matches.map(m => `${m.same_case ? 'this family' : m.who}'s ${m.stage_name.toLowerCase()} photo${m.same_case ? '' : ` (${m.village})`}`).join('; ')}`, `ಇದೇ ಚಿತ್ರ ಇದೆ: ${c.reused.matches.map(m => `${m.same_case ? 'ಈ ಕುಟುಂಬದ' : `${m.who} ಅವರ`} ${stg(m.stage_name)} ಫೋಟೋ${m.same_case ? '' : ` (${m.village})`}`).join('; ')}`) : c.reused.state === 'unique' ? tr("Not seen before on any family's file", 'ಯಾವ ಕುಟುಂಬದ ಕಡತದಲ್ಲೂ ಹಿಂದೆ ಕಂಡಿಲ್ಲ') : tr('Could not compare this image', 'ಈ ಚಿತ್ರವನ್ನು ಹೋಲಿಸಲು ಆಗಲಿಲ್ಲ')
  const row = (flag: boolean, Icon: typeof MapPin, label: string, text: string) => <li className={flag ? 'flag' : 'ok'}><Icon size={16} aria-hidden /><span><b>{label}</b>{text}</span>{flag ? <AlertTriangle size={15} className="ev-flag-i" aria-label={tr('Warning', 'ಎಚ್ಚರಿಕೆ')} /> : <CheckCircle2 size={15} className="ev-ok-i" aria-label={tr('No warning', 'ಎಚ್ಚರಿಕೆ ಇಲ್ಲ')} />}</li>
  return (
    <ul className="ev-checks">
      {row(c.where.flag, MapPin, tr('Where', 'ಎಲ್ಲಿ'), where)}
      {row(c.when.flag, Clock3, tr('When', 'ಯಾವಾಗ'), when)}
      {row(c.reused.flag, Copy, tr('Used before?', 'ಹಿಂದೆ ಬಳಸಲಾಗಿದೆಯೇ?'), reused)}
      {c.light && row(c.light.flag, Sun, tr('Light', 'ಬೆಳಕು'), lightText(c.light))}
    </ul>
  )
}


/** A person looks at the photo and decides. The system never judges the image. */
function ReviewPhoto({ e, stage, onClose, onDone }: { e: Evidence; stage: Stage; onClose: () => void; onDone: (msg: string) => void }) {
  const { api, canEdit } = useApp()
  const { lang } = useI18n()
  const url = usePhoto(api, e.id)
  const [note, setNote] = useState('')
  const [asking, setAsking] = useState(false)
  const [reason, setReason] = useState('')
  const [checks, setChecks] = useState(e.checks)
  const [measuring, setMeasuring] = useState(false)
  const [measuringBusy, setMeasuringBusy] = useState(false)
  const flags = checks?.flags ?? []
  const match = checks?.reused.matches[0]
  const matchUrl = usePhoto(api, match?.evidence_id ?? -1)
  const [err, setErr] = useState('')
  async function decide(status: 'accepted' | 'retake') {
    try { await api.patch(`/api/construction-evidence/${e.id}/review`, { status, note: status === 'accepted' ? reason : note }); onDone(status === 'accepted' ? tr(`Photo accepted. ${stage.stage_name} can now be marked verified.`, `ಫೋಟೋ ಒಪ್ಪಲಾಗಿದೆ. ಈಗ ${stg(stage.stage_name)} ಹಂತವನ್ನು ಪರಿಶೀಲಿತ ಎಂದು ಗುರುತಿಸಬಹುದು.`) : tr('Retake asked', 'ಮತ್ತೆ ತೆಗೆಯಲು ಕೇಳಲಾಗಿದೆ')) } catch (er) { setErr(er instanceof Error ? er.message : tr('Could not save the review', 'ಪರಿಶೀಲನೆಯನ್ನು ಉಳಿಸಲು ಆಗಲಿಲ್ಲ')) }
  }
  async function measure(marks: { top: Pt; base: Pt; tip: Pt }) {
    setMeasuringBusy(true); setErr('')
    try {
      const res = await api.post<Shadow>(`/api/construction-evidence/${e.id}/shadow`, marks)
      setChecks(c => c && { ...c, shadow: res, flags: [...c.flags.filter(f => f !== 'shadow'), ...(res.state === 'does_not_fit' ? ['shadow' as const] : [])] })
      setMeasuring(false)
    } catch (er) { setErr(er instanceof Error ? er.message : tr('Could not compare the shadow', 'ನೆರಳನ್ನು ಹೋಲಿಸಲು ಆಗಲಿಲ್ಲ')) } finally { setMeasuringBusy(false) }
  }
  return (
    <Dialog title={stg(stage.stage_name)} eyebrow={tr('Site photo', 'ಸ್ಥಳದ ಫೋಟೋ')} onClose={onClose} wide>
      <div className="ev-review">
        <div className="ev-left">
          {measuring && url ? <ShadowCanvas src={url} alt={tr(`Site photo for ${stage.stage_name}, to mark a shadow on`, `ನೆರಳು ಗುರುತಿಸಲು ${stg(stage.stage_name)} ಹಂತದ ಸ್ಥಳದ ಫೋಟೋ`)} busy={measuringBusy} onCancel={() => setMeasuring(false)} onDone={m => void measure(m)} /> : <>
          <div className={`ev-pair${match && matchUrl ? ' two' : ''}`}>
            <figure className="ev-big">{url ? <img src={url} alt={tr(`Site photo for ${stage.stage_name}: ${e.original_name}`, `${stg(stage.stage_name)} ಹಂತದ ಸ್ಥಳದ ಫೋಟೋ: ${e.original_name}`)} /> : <Skeleton lines={8} />}{match && <figcaption>{tr('This photo', 'ಈ ಫೋಟೋ')}</figcaption>}</figure>
            {photoCredit(e.sample_url) && !match && <p className="ev-credit"><a href={photoCredit(e.sample_url)!} target="_blank" rel="noreferrer">{tr('Photo: urbzoo, CC BY 2.0 (Wikimedia Commons)', 'ಫೋಟೋ: urbzoo, CC BY 2.0 (ವಿಕಿಮೀಡಿಯಾ ಕಾಮನ್ಸ್)')}</a></p>}
            {match && matchUrl && <figure className="ev-big match"><img src={matchUrl} alt={tr(`The same picture already filed for ${match.who}`, `${match.who} ಅವರ ಕಡತದಲ್ಲಿ ಈಗಾಗಲೇ ಇರುವ ಇದೇ ಚಿತ್ರ`)} /><figcaption>{tr('Already on file', 'ಈಗಾಗಲೇ ಕಡತದಲ್ಲಿದೆ')}: {match.who}, {tr(match.stage_name.toLowerCase(), stg(match.stage_name))} ({match.village})</figcaption></figure>}
          </div>
          </>}
          {checks && (
            <div className="ev-checkbox">
              <CheckRows c={checks} />
              {checks.where.distance_m != null && <DistanceRing w={checks.where} />}
            </div>
          )}
          {checks && !measuring && <ShadowPanel s={checks.shadow} canMeasure={canEdit && !!url} onMeasure={() => setMeasuring(true)} />}
        </div>
        <div className="ev-side">
          <dl className="ev-meta">
            <div><dt>{tr('Taken for', 'ಯಾವ ಹಂತಕ್ಕೆ')}</dt><dd>{stg(stage.stage_name)}</dd></div>
            <div><dt>{tr('Uploaded by', 'ಸೇರಿಸಿದವರು')}</dt><dd>{e.uploaded_by}, {dateShort(e.uploaded_at, lang)}</dd></div>
            <div><dt>{tr('Review', 'ಪರಿಶೀಲನೆ')}</dt><dd>{PHOTO_STATUS(e.verification_status)}{e.reviewed_by && `, by ${e.reviewed_by}`}</dd></div>
            {e.review_note && <div><dt>{tr('Retake should show', 'ಮತ್ತೆ ತೆಗೆಯುವ ಫೋಟೋದಲ್ಲಿ ಇರಬೇಕಾದ್ದು')}</dt><dd>{e.review_note}</dd></div>}
          </dl>
          {flags.length > 0 && e.verification_status === 'pending_review' && <p className="ev-alert"><AlertTriangle size={16} aria-hidden />{flags.length === 1 ? tr('One check needs a look', 'ಒಂದು ಪರಿಶೀಲನೆಯನ್ನು ಗಮನಿಸಬೇಕು') : tr(`${flags.length} checks need a look`, `${num(flags.length)} ಪರಿಶೀಲನೆಗಳನ್ನು ಗಮನಿಸಬೇಕು`)}{tr(' before you accept.', ', ಒಪ್ಪುವ ಮೊದಲು.')}</p>}
          <p className="ev-ask">{tr(<>Does this photo show <b>{stage.stage_name.toLowerCase()}</b> finished, on this family's plot?</>, <>ಈ ಫೋಟೋ ಈ ಕುಟುಂಬದ ನಿವೇಶನದಲ್ಲಿ <b>{stg(stage.stage_name)}</b> ಮುಗಿದಿರುವುದನ್ನು ತೋರಿಸುತ್ತದೆಯೇ?</>)}</p>
          <p className="fine">{tr('You decide, not the software. Accepting it lets you mark the stage verified, which moves the house photos and the money ladder on.', 'ತೀರ್ಮಾನ ನಿಮ್ಮದು, ತಂತ್ರಾಂಶದ್ದಲ್ಲ. ಒಪ್ಪಿದರೆ ಈ ಹಂತವನ್ನು ಪರಿಶೀಲಿತ ಎಂದು ಗುರುತಿಸಬಹುದು; ಆಗ ಮನೆಯ ಫೋಟೋ ಮತ್ತು ಹಣದ ಏಣಿ ಮುಂದೆ ಸಾಗುತ್ತವೆ.')}</p>
          {err && <Notice tone="error">{err}</Notice>}
          {canEdit && (asking ? (
            <div className="ev-retake">
              <label className="field"><span>{tr('What should the retake show?', 'ಮತ್ತೆ ತೆಗೆಯುವ ಫೋಟೋದಲ್ಲಿ ಏನು ಕಾಣಬೇಕು?')}</span><textarea rows={3} value={note} onChange={x => setNote(x.target.value)} placeholder={tr("e.g. Stand back so the whole plinth and the neighbour's wall are in frame", 'ಉದಾ. ಹಿಂದೆ ಸರಿದು, ಇಡೀ ತಳಪಾಯ ಮತ್ತು ಪಕ್ಕದ ಮನೆಯ ಗೋಡೆ ಕಾಣುವಂತೆ ತೆಗೆಯಿರಿ')} /></label>
              <div className="form-actions"><button className="btn ghost" onClick={() => setAsking(false)}>{tr('Back', 'ಹಿಂದೆ')}</button><button className="btn primary" onClick={() => decide('retake')} disabled={!note.trim()}>{tr('Ask for a retake', 'ಮತ್ತೆ ತೆಗೆಯಲು ಕೇಳಿ')}</button></div>
            </div>
          ) : (
            <div className="form-actions start ev-decide">
              {flags.length > 0 && <label className="field"><span>{tr('Why accept it despite the warnings? (kept in the audit trail)', 'ಎಚ್ಚರಿಕೆಗಳಿದ್ದರೂ ಏಕೆ ಒಪ್ಪುತ್ತೀರಿ? (ಲೆಕ್ಕಪರಿಶೋಧನೆ ದಾಖಲೆಯಲ್ಲಿ ಉಳಿಯುತ್ತದೆ)')}</span><textarea rows={2} value={reason} onChange={x => setReason(x.target.value)} placeholder={tr("e.g. Visited the plot on 26 Nov; the officer's phone had location off", 'ಉದಾ. ೨೬ ನವೆಂಬರ್ ರಂದು ನಿವೇಶನಕ್ಕೆ ಭೇಟಿ ನೀಡಿದ್ದೇನೆ; ಅಧಿಕಾರಿಯ ಫೋನ್‌ನಲ್ಲಿ ಸ್ಥಳ ಆಫ್ ಆಗಿತ್ತು')} /></label>}
              <button className={`btn ${flags.length ? 'ghost' : 'primary'}`} onClick={() => decide('accepted')} disabled={flags.length > 0 && !reason.trim()}><CheckCircle2 size={16} />{flags.length ? tr('Accept anyway', 'ಆದರೂ ಒಪ್ಪಿ') : tr('Accept the photo', 'ಫೋಟೋ ಒಪ್ಪಿ')}</button>
              <button className={`btn ${flags.length ? 'primary' : 'ghost'}`} onClick={() => setAsking(true)}><RotateCcw size={16} />{tr('Ask for a retake', 'ಮತ್ತೆ ತೆಗೆಯಲು ಕೇಳಿ')}</button>
            </div>
          ))}
        </div>
      </div>
    </Dialog>
  )
}

/** The one photo that shows where this family's house stands today. */
function SitePhoto({ e, url, stage, onOpen }: { e?: Evidence; url?: string | null; stage?: Stage; onOpen?: () => void }) {
  const { api } = useApp()
  const loaded = usePhoto(api, e?.id ?? -1)
  const src = e ? loaded : url
  const credit = photoCredit(e?.sample_url ?? url)
  const flags = e?.checks?.flags.length ?? 0
  const state = e ? (PHOTO_STATUS(e.verification_status) ?? e.verification_status) : null
  return (
    <figure className="site-photo">
      <div className="site-frame">
        {src ? <img src={src} alt={stage ? tr(`Latest site photo: ${stage.stage_name}`, `ಇತ್ತೀಚಿನ ಸ್ಥಳದ ಫೋಟೋ: ${stg(stage.stage_name)}`) : tr('The family’s home or plot today', 'ಇಂದು ಕುಟುಂಬದ ಮನೆ ಅಥವಾ ನಿವೇಶನ')} /> : <span className="ev-ph" />}
        {state && <span className={`site-state ev-${e!.verification_status}`}>{flags > 0 && e!.verification_status === 'pending_review' ? <><AlertTriangle size={14} />{flags} warning{flags > 1 ? 's' : ''}</> : state}</span>}
        {onOpen && <button className="site-open" onClick={onOpen}>{e?.verification_status === 'pending_review' ? tr('Review this photo', 'ಈ ಫೋಟೋ ಪರಿಶೀಲಿಸಿ') : tr('Open', 'ತೆರೆಯಿರಿ')}</button>}
      </div>
      <figcaption>
        {e?.checks?.where.distance_m != null && <span><MapPin size={13} aria-hidden />{tr(`${fmtDist(e.checks.where.distance_m)} from the plot pin`, `ನಿವೇಶನದ ಗುರುತಿನಿಂದ ${fmtDist(e.checks.where.distance_m)}`)}</span>}
        {e?.checks?.when.taken_at && <span><Clock3 size={13} aria-hidden />{fmtWhen(e.checks.when.taken_at)}</span>}
        {credit && <a href={credit} target="_blank" rel="noreferrer">{tr('Photo: urbzoo, CC BY 2.0', 'ಫೋಟೋ: urbzoo, CC BY 2.0')}</a>}
      </figcaption>
    </figure>
  )
}

function CaseBuild({ c, tab }: { c: CaseItem; tab: typeof TABS[number] }) {
  const { api, canEdit, toast, demo } = useApp()
  const [open, setOpen] = useState<number | null>(null)
  const { t } = useI18n()
  const [stages, setStages] = useState<Stage[] | null>(null)
  const [evidence, setEvidence] = useState<Evidence[]>([])
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const load = useCallback(async () => {
    try { const [s, e] = await Promise.all([api.get<Stage[]>(`/api/cases/${c.id}/stages`), api.get<Evidence[]>(`/api/cases/${c.id}/construction-evidence`)]); setStages(s); setEvidence(e); setErr('') }
    catch (e) { setErr(e instanceof Error ? e.message : tr('Could not load stages', 'ಹಂತಗಳನ್ನು ತೆರೆಯಲು ಆಗಲಿಲ್ಲ')) }
  }, [api, c.id])
  useEffect(() => { void load() }, [load])

  async function createPlan() {
    setBusy(true)
    try { for (const p of PLAN) await api.post(`/api/cases/${c.id}/stages`, { stage_code: p.stage_code, stage_name: p.stage_name, planned_cost: Math.round(Number(c.estimated_cost) * p.share) }); await load(); toast(tr('Stage plan created', 'ಹಂತಗಳ ಯೋಜನೆ ರಚಿಸಲಾಗಿದೆ')) }
    catch (e) { toast(e instanceof Error ? e.message : tr('Could not create plan', 'ಯೋಜನೆ ರಚಿಸಲು ಆಗಲಿಲ್ಲ'), 'error') } finally { setBusy(false) }
  }
  async function setStatus(s: Stage, status: StageStatus) {
    try { await api.patch(`/api/stages/${s.id}/status`, { status }); await load(); toast(`${stg(s.stage_name)}: ${t(`stage.${status}` as never)}`) } catch (e) { toast(e instanceof Error ? e.message : tr('Update failed', 'ಬದಲಾವಣೆ ವಿಫಲವಾಯಿತು'), 'error') }
  }
  async function upload(s: Stage, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    try { const fd = new FormData(); fd.append('file', file); await api.post(`/api/cases/${c.id}/stages/${s.id}/evidence`, fd); await load(); toast(tr('Photo added. It waits for a reviewer.', 'ಫೋಟೋ ಸೇರಿಸಲಾಗಿದೆ. ಅದು ಪರಿಶೀಲಕರಿಗಾಗಿ ಕಾಯುತ್ತದೆ.')) } catch (er) { toast(er instanceof Error ? er.message : tr('Upload failed', 'ಸೇರಿಸಲು ಆಗಲಿಲ್ಲ'), 'error') }
  }
  async function sample(s: Stage, kind: 'good' | 'problem') {
    try { await api.post(`/api/cases/${c.id}/stages/${s.id}/evidence`, { sample: kind }); await load(); toast(kind === 'good' ? tr('Sample photo added. Open it to review.', 'ಮಾದರಿ ಫೋಟೋ ಸೇರಿಸಲಾಗಿದೆ. ಪರಿಶೀಲಿಸಲು ತೆರೆಯಿರಿ.') : tr('A problem photo arrived. Open it to see what the checks found.', 'ಸಮಸ್ಯೆಯಿರುವ ಫೋಟೋ ಬಂದಿದೆ. ಪರಿಶೀಲನೆಗಳು ಏನು ಕಂಡವು ಎಂದು ನೋಡಲು ತೆರೆಯಿರಿ.')) } catch (er) { toast(er instanceof Error ? er.message : tr('Could not add the sample', 'ಮಾದರಿ ಸೇರಿಸಲು ಆಗಲಿಲ್ಲ'), 'error') }
  }

  if (err) return <Notice tone="error">{err}</Notice>
  if (!stages) return <div className="panel"><Skeleton lines={5} /></div>

  if (stages.length === 0) {
    if (tab === 'plot') return <><PlotPanel c={c} stages={stages} evidence={evidence} onPinSaved={() => void load()} /><FromOrbit caseId={c.id} /></>
    if (tab === 'family') return <ProgressShare c={c} />
    return (
      <>
        <div className={c.site_photo_url ? 'build-pre' : 'panel'}>
          {c.site_photo_url && (
            <section className="build-hero photo">
              <SitePhoto url={c.site_photo_url} />
              <div>
                <p className="build-stage">{/plot/.test(c.site_photo_url) ? tr('The plot today', 'ಇಂದು ನಿವೇಶನ') : tr('Where the family lives today', 'ಕುಟುಂಬ ಇಂದು ವಾಸಿಸುವ ಸ್ಥಳ')}</p>
                <p className="build-sub">{t(`status.${c.status}` as never)}{tr('. Building has not started; the first stage photo will appear here.', '. ನಿರ್ಮಾಣ ಇನ್ನೂ ಆರಂಭವಾಗಿಲ್ಲ; ಮೊದಲ ಹಂತದ ಫೋಟೋ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.')}</p>
              </div>
            </section>
          )}
          <Empty title={t('case.noStages')} sub={Number(c.estimated_cost) > 0 ? tr(`Create the four standard stages, costed from the ${inr(c.estimated_cost)} estimate. The split is illustrative — adjust to the sanction order.`, `${inr(c.estimated_cost)} ಅಂದಾಜಿನಿಂದ ಖರ್ಚು ಲೆಕ್ಕ ಹಾಕಿ ನಾಲ್ಕು ಸಾಮಾನ್ಯ ಹಂತಗಳನ್ನು ರಚಿಸಿ. ಈ ಹಂಚಿಕೆ ಉದಾಹರಣೆ ಮಾತ್ರ — ಮಂಜೂರಾತಿ ಆದೇಶಕ್ಕೆ ತಕ್ಕಂತೆ ಬದಲಿಸಿ.`) : tr('Add a construction cost estimate to the case first, so each stage can be costed.', 'ಮೊದಲು ಕಡತಕ್ಕೆ ನಿರ್ಮಾಣ ಖರ್ಚಿನ ಅಂದಾಜು ಸೇರಿಸಿ, ಆಗ ಪ್ರತಿ ಹಂತದ ಖರ್ಚು ಲೆಕ್ಕ ಹಾಕಬಹುದು.')}
            action={canEdit && Number(c.estimated_cost) > 0 ? <button className="btn primary" onClick={createPlan} disabled={busy}><Hammer size={16} />{busy ? 'Creating…' : tr('Create stage plan', 'ಹಂತಗಳ ಯೋಜನೆ ರಚಿಸಿ')}</button> : undefined} />
        </div>
      </>
    )
  }

  const doneCount = stages.filter(s => ['verified', 'completed'].includes(s.status)).length
  const level = doneCount === 0 ? (stages.some(s => s.status === 'in_progress') ? 1 : 0) : Math.min(5, 1 + Math.round((doneCount / stages.length) * 4))
  const pct = Math.round((doneCount / stages.length) * 100)
  const byNewest = (st: Stage) => evidence.filter(e => e.stage_id === st.id).sort((a, b) => String(b.uploaded_at).localeCompare(String(a.uploaded_at)))
  const active = stages.find(st => !['verified', 'completed'].includes(st.status))
  const current = (() => {
    if (active) { const ev = byNewest(active); const e = ev.find(x => x.verification_status === 'pending_review') ?? ev[0]; if (e) return { e, st: active } }
    for (const st of [...stages].reverse()) { const e = byNewest(st).find(x => x.verification_status === 'accepted'); if (e) return { e, st } }
    return null
  })()

  return (
    <div className="build">
      {tab === 'progress' && <>
      <section className={`build-hero panel${current ? ' photo' : ''}`}>
        {current ? <SitePhoto e={current.e} stage={current.st} onOpen={() => setOpen(current.e.id)} /> : <House level={level} size={300} label={tr(`House drawing at ${pct}% complete`, `ಮನೆ ${num(pct)}% ಪೂರ್ಣ`)} />}
        <div>
          <p className="build-pct">{pct}<span>%</span></p>
          <p className="muted">{tr(`${doneCount} of ${stages.length} stages verified or complete`, digits(`${stages.length} ರಲ್ಲಿ ${doneCount} ಹಂತಗಳು ಪರಿಶೀಲಿತ ಅಥವಾ ಪೂರ್ಣ`))}</p>
          {current && <p className="build-stage">{active ? tr(`Now: ${current.st.stage_name.toLowerCase()}`, `ಈಗ: ${stg(current.st.stage_name)}`) : tr('Finished', 'ಮುಗಿದಿದೆ')}</p>}
          <HowItWorks><p className="fine">{tr('A stage counts once a reviewer has accepted a site photo and marked it verified. The software never judges a photo; a person does.', 'ಪರಿಶೀಲಕರು ಸ್ಥಳದ ಫೋಟೋ ಒಪ್ಪಿ ಪರಿಶೀಲಿತ ಎಂದು ಗುರುತಿಸಿದ ಮೇಲೆ ಮಾತ್ರ ಹಂತ ಲೆಕ್ಕಕ್ಕೆ ಬರುತ್ತದೆ. ತಂತ್ರಾಂಶ ಫೋಟೋವನ್ನು ತೀರ್ಮಾನಿಸುವುದಿಲ್ಲ; ವ್ಯಕ್ತಿ ತೀರ್ಮಾನಿಸುತ್ತಾರೆ.')}</p>
          <ol className="ev-flow" aria-label={tr('How a stage is verified', 'ಹಂತವನ್ನು ಹೇಗೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ')}><li><Camera size={15} aria-hidden />{tr('Field officer adds a site photo', 'ಕ್ಷೇತ್ರ ಅಧಿಕಾರಿ ಸ್ಥಳದ ಫೋಟೋ ಸೇರಿಸುತ್ತಾರೆ')}</li><li><ShieldCheck size={15} aria-hidden />{tr('Reviewer accepts it or asks for a retake', 'ಪರಿಶೀಲಕರು ಒಪ್ಪುತ್ತಾರೆ ಅಥವಾ ಮತ್ತೆ ತೆಗೆಯಲು ಕೇಳುತ್ತಾರೆ')}</li><li><CheckCircle2 size={15} aria-hidden />{tr('Stage marked verified; the photo moves to the next stage', 'ಹಂತ ಪರಿಶೀಲಿತ; ಫೋಟೋ ಮುಂದಿನ ಹಂತಕ್ಕೆ ಸಾಗುತ್ತದೆ')}</li></ol></HowItWorks>
        </div>
      </section>
      <ol className="stage-track">
        {stages.map((s, i) => {
          const ev = evidence.filter(e => e.stage_id === s.id)
          return (
            <li key={s.id} className={`stage-card st-${s.status}`}>
              <div className="stage-top"><span className="stage-n">{i + 1}</span><Tag tone={s.status === 'completed' || s.status === 'verified' ? 'confirmed' : s.status === 'blocked' ? 'warn' : 'neutral'}>{t(`stage.${s.status}` as never)}</Tag></div>
              <h3>{stg(s.stage_name)}</h3>
              <p className="num">{inr(s.planned_cost)}</p>
              {canEdit && (
                <label className="field compact"><span className="sr-only">{tr(`Status for ${s.stage_name}`, `${stg(s.stage_name)} ಹಂತದ ಸ್ಥಿತಿ`)}</span>
                  <select value={s.status} onChange={e => setStatus(s, e.target.value as StageStatus)}>{STAGE_STATUSES.map(x => <option key={x} value={x}>{t(`stage.${x}` as never)}</option>)}</select>
                </label>
              )}
              <div className="stage-ev">
                {(() => {
                  const accepted = ev.some(e => e.verification_status === 'accepted')
                  const pending = ev.find(e => e.verification_status === 'pending_review')
                  const retake = ev.find(e => e.verification_status === 'retake')
                  if (s.status === 'verified' || s.status === 'completed') { const a = ev.find(e => e.verification_status === 'accepted'); return <p className="ev-next done"><CheckCircle2 size={15} aria-hidden />{tr('Verified against an accepted photo', 'ಒಪ್ಪಿದ ಫೋಟೋದ ಆಧಾರದಲ್ಲಿ ಪರಿಶೀಲಿತ')}{a && <button className="link-btn" onClick={() => setOpen(a.id)}>{tr('View photo', 'ಫೋಟೋ ನೋಡಿ')}</button>}</p> }
                  if (pending) return canEdit ? <button className={`btn small${pending.checks?.flags.length ? ' danger-outline' : ''}`} onClick={() => setOpen(pending.id)}>{pending.checks?.flags.length ? <><AlertTriangle size={15} />{tr(`Review: ${pending.checks.flags.length} warning${pending.checks.flags.length > 1 ? 's' : ''}`, `ಪರಿಶೀಲಿಸಿ: ${num(pending.checks.flags.length)} ಎಚ್ಚರಿಕೆ`)}</> : tr('Review the photo', 'ಫೋಟೋ ಪರಿಶೀಲಿಸಿ')}</button> : <p className="ev-next">{tr('Waiting for review', 'ಪರಿಶೀಲನೆಗೆ ಕಾಯುತ್ತಿದೆ')}</p>
                  if (accepted) return canEdit ? <button className="btn primary small" onClick={() => setStatus(s, 'verified')}><ShieldCheck size={15} />{tr('Mark verified', 'ಪರಿಶೀಲಿತ ಎಂದು ಗುರುತಿಸಿ')}</button> : <p className="ev-next">{tr('Photo accepted', 'ಫೋಟೋ ಒಪ್ಪಲಾಗಿದೆ')}</p>
                  if (retake) return <p className="ev-next warn">Retake asked: {retake.review_note}</p>
                  return <p className="ev-next muted">{s.status === 'planned' ? tr('Not started', 'ಆರಂಭವಾಗಿಲ್ಲ') : tr('Needs a site photo', 'ಸ್ಥಳದ ಫೋಟೋ ಬೇಕು')}</p>
                })()}
                {canEdit && s.status !== 'verified' && s.status !== 'completed' && (
                  <div className="ev-add">
                    <label className="link-btn"><Camera size={14} />{tr('Add photo', 'ಫೋಟೋ ಸೇರಿಸಿ')}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => upload(s, e)} /></label>
                    {demo && s.status === 'in_progress' && familyPhoto(c.id === 5 ? 1 : 5, s.stage_code) && <button className="link-btn warn" onClick={() => sample(s, 'problem')}><AlertTriangle size={14} />{tr('Problem photo', 'ಸಮಸ್ಯೆಯ ಫೋಟೋ')}</button>}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      </>}
      {tab === 'plot' && <><PlotPanel c={c} stages={stages} evidence={evidence} onOpenPhoto={setOpen} onPinSaved={() => void load()} /><FromOrbit caseId={c.id} /></>}
      {tab === 'family' && <ProgressShare c={c} />}
      {open !== null && (() => { const e = evidence.find(x => x.id === open); const st = e && stages.find(x => x.id === e.stage_id); return e && st ? <ReviewPhoto e={e} stage={st} onClose={() => setOpen(null)} onDone={msg => { setOpen(null); toast(msg); void load() }} /> : null })()}
    </div>
  )
}
