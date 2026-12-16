import ApprovalsPanel from '../components/ApprovalsPanel'
import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { ArrowLeft, ArrowRight, FileUp, Pencil, Trash2, ClipboardCheck, FileText, ShieldCheck, ShieldOff } from 'lucide-react'
import House, { statusLevel } from '../components/House'
import { Block, ConsentTag, DocStatus, Empty, HowItWorks, Journey, Notice, Skeleton, StageTag, Tag, TabPanel, Tabs, useTab } from '../components/ui'
import { STATUSES, type AgentPlan, type CaseDocument, type CaseItem, type Consent, type FinanceSummary, type Stage } from '../lib/api'
import { href, useApp } from '../lib/app-context'
import { useI18n } from '../lib/i18n'
import { bytes, dateShort, inr, human } from '../lib/format'
import { digits, stage as stg, tr } from '../lib/lang'

const TABS = ['summary', 'documents', 'money', 'construction', 'consent', 'insights'] as const
type Tab = typeof TABS[number]

type Bundle = { c: CaseItem; docs: CaseDocument[]; fin: FinanceSummary; stages: Stage[]; consent: Consent[] }

export default function CaseFile({ id }: { id: number }) {
  const { api, canEdit, openCaseForm, reloadCases, go, toast, cases } = useApp()
  const { t, lang } = useI18n()
  const [data, setData] = useState<Bundle | null>(null)
  const [error, setError] = useState('')
  const [plan, setPlan] = useState<AgentPlan | null>(null)
  const [planBusy, setPlanBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [tab, setTab] = useTab(TABS, 'summary')

  const load = useCallback(async () => {
    try {
      const [c, docs, fin, stages, consent] = await Promise.all([
        api.get<CaseItem>(`/api/cases/${id}`), api.get<CaseDocument[]>(`/api/cases/${id}/documents`),
        api.get<FinanceSummary>(`/api/cases/${id}/finance-summary`), api.get<Stage[]>(`/api/cases/${id}/stages`),
        api.get<Consent[]>(`/api/cases/${id}/consent`),
      ])
      setData({ c, docs, fin, stages, consent }); setError('')
    } catch (e) { setError(e instanceof Error ? e.message : tr('Could not load this case', 'ಈ ಕಡತ ತೆರೆಯಲು ಆಗಲಿಲ್ಲ')) }
  }, [api, id])
  // Reload when the shared list changes (e.g. after editing in the form dialog).
  useEffect(() => { void load() }, [load, cases])

  if (error) return <div><a className="back" href={href({ name: 'beneficiaries' })}><ArrowLeft size={16} />{t('case.back')}</a><Notice tone="error">{error}</Notice></div>
  if (!data) return <div className="panel"><Skeleton lines={8} height={18} /></div>
  const { c, docs, fin, stages, consent } = data
  const idx = STATUSES.indexOf(c.status)
  const next = STATUSES[idx + 1]

  async function advance() {
    if (!next || !window.confirm(tr(`Move ${c.beneficiary_name} to “${t(`status.${next}` as never)}”? This is recorded in the audit trail.`, `${c.beneficiary_name} ಅವರನ್ನು “${t(`status.${next}` as never)}” ಗೆ ಸರಿಸಬೇಕೆ? ಇದು ಲೆಕ್ಕಪರಿಶೋಧನೆ ದಾಖಲೆಯಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.`))) return
    try { await api.patch(`/api/cases/${c.id}`, { status: next }); await reloadCases(); toast(tr('Stage updated', 'ಹಂತ ಬದಲಾಗಿದೆ')) } catch (e) { toast(e instanceof Error ? e.message : tr('Update failed', 'ಬದಲಾವಣೆ ವಿಫಲವಾಯಿತು'), 'error') }
  }
  async function remove() {
    if (!window.confirm(tr(`Delete the case for ${c.beneficiary_name}? Documents and history for this case will be removed. This cannot be undone.`, `${c.beneficiary_name} ಅವರ ಕಡತ ಅಳಿಸಬೇಕೆ? ಈ ಕಡತದ ದಾಖಲೆಗಳು ಮತ್ತು ಇತಿಹಾಸ ತೆಗೆದುಹಾಕಲಾಗುತ್ತದೆ. ಇದನ್ನು ಹಿಂಪಡೆಯಲು ಆಗದು.`))) return
    try { await api.del(`/api/cases/${c.id}`); await reloadCases(); toast(tr('Case deleted', 'ಕಡತ ಅಳಿಸಲಾಗಿದೆ')); go({ name: 'beneficiaries' }) } catch (e) { toast(e instanceof Error ? e.message : tr('Delete failed', 'ಅಳಿಸಲು ಆಗಲಿಲ್ಲ'), 'error') }
  }
  async function setConsent(given: boolean) {
    if (!given && !window.confirm(tr('Record that the family has withdrawn consent? Processing should stop until it is given again.', 'ಕುಟುಂಬ ಒಪ್ಪಿಗೆ ಹಿಂಪಡೆದಿದೆ ಎಂದು ದಾಖಲಿಸಬೇಕೆ? ಮತ್ತೆ ಒಪ್ಪಿಗೆ ನೀಡುವವರೆಗೆ ಕೆಲಸ ನಿಲ್ಲಬೇಕು.'))) return
    try { await api.post(`/api/cases/${c.id}/consent`, { consent_given: given, consent_scope: 'case_processing', consent_text_version: 'v1' }); await reloadCases(); toast(given ? tr('Consent recorded', 'ಒಪ್ಪಿಗೆ ದಾಖಲಾಗಿದೆ') : tr('Withdrawal recorded', 'ಹಿಂಪಡೆಯುವಿಕೆ ದಾಖಲಾಗಿದೆ')) } catch (e) { toast(e instanceof Error ? e.message : tr('Could not record consent', 'ಒಪ್ಪಿಗೆ ದಾಖಲಿಸಲು ಆಗಲಿಲ್ಲ'), 'error') }
  }
  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    setUploading(true)
    try { const fd = new FormData(); fd.append('file', file); await api.post(`/api/cases/${c.id}/documents`, fd); await load(); toast(tr('Document uploaded — pending review', 'ದಾಖಲೆ ಸೇರಿಸಲಾಗಿದೆ — ಪರಿಶೀಲನೆ ಬಾಕಿ')) }
    catch (err) { toast(err instanceof Error ? err.message : tr('Upload failed', 'ಸೇರಿಸಲು ಆಗಲಿಲ್ಲ'), 'error') } finally { setUploading(false) }
  }
  async function insights() {
    setPlanBusy(true)
    try { setPlan(await api.get<AgentPlan>(`/api/cases/${c.id}/agent-plan`)) } catch (e) { toast(e instanceof Error ? e.message : tr('Could not generate insights', 'ಒಳನೋಟ ರಚಿಸಲು ಆಗಲಿಲ್ಲ'), 'error') } finally { setPlanBusy(false) }
  }

  const covered = fin.estimated_cost ? Math.min(100, (fin.funding_confirmed / fin.estimated_cost) * 100) : 0
  const proposedPct = fin.estimated_cost ? Math.min(100 - covered, (fin.funding_proposed / fin.estimated_cost) * 100) : 0
  const stagesDone = stages.filter(s => ['completed', 'verified'].includes(s.status)).length
  const docsPending = docs.filter(d => d.verification_status === 'pending').length
  const current = stages.find(s => !['completed', 'verified'].includes(s.status))

  // The one thing to do next on this case, in the order the scheme needs it.
  const nextStep: { title: string; why: string; label: string; tab?: Tab; to?: string } =
    c.consent_status !== 'given' ? { title: tr('Record the family’s consent', 'ಕುಟುಂಬದ ಒಪ್ಪಿಗೆ ದಾಖಲಿಸಿ'), why: tr('Nothing can move forward until consent is on record.', 'ಒಪ್ಪಿಗೆ ದಾಖಲಾಗುವವರೆಗೆ ಏನೂ ಮುಂದೆ ಸಾಗದು.'), label: tr('Go to consent', 'ಒಪ್ಪಿಗೆಗೆ ಹೋಗಿ'), tab: 'consent' }
    : docs.length === 0 ? { title: tr('Upload the land record and sanction order', 'ಭೂ ದಾಖಲೆ ಮತ್ತು ಮಂಜೂರಾತಿ ಆದೇಶ ಸೇರಿಸಿ'), why: tr('Papers are checked against the case before money moves.', 'ಹಣ ಬಿಡುಗಡೆಗೆ ಮೊದಲು ದಾಖಲೆಗಳನ್ನು ಕಡತದೊಂದಿಗೆ ಹೋಲಿಸಲಾಗುತ್ತದೆ.'), label: tr('Go to documents', 'ದಾಖಲೆಗಳಿಗೆ ಹೋಗಿ'), tab: 'documents' }
    : docsPending > 0 ? { title: tr(`Review ${docsPending} document${docsPending > 1 ? 's' : ''}`, digits(`${docsPending} ದಾಖಲೆ ಪರಿಶೀಲಿಸಿ`)), why: tr('A reviewer compares each paper with the case, field by field.', 'ಪರಿಶೀಲಕರು ಪ್ರತಿ ದಾಖಲೆಯನ್ನು ಕಡತದೊಂದಿಗೆ ಹೋಲಿಸುತ್ತಾರೆ.'), label: tr('Open the verification desk', 'ಪರಿಶೀಲನಾ ಮೇಜು ತೆರೆಯಿರಿ'), to: href({ name: 'verification', caseId: c.id }) }
    : fin.estimated_cost <= 0 ? { title: tr('Add a construction cost estimate', 'ನಿರ್ಮಾಣ ಖರ್ಚಿನ ಅಂದಾಜು ಸೇರಿಸಿ'), why: tr('Without it, the funding gap cannot be worked out.', 'ಇದಿಲ್ಲದೆ ಹಣದ ಕೊರತೆ ಲೆಕ್ಕಿಸಲಾಗದು.'), label: tr('Edit the case', 'ಕಡತ ಬದಲಿಸಿ') }
    : fin.funding_gap > 0 ? { title: tr(`Plan how to find ${inr(fin.funding_gap)}`, `${inr(fin.funding_gap)} ಹೇಗೆ ಹೊಂದಿಸುವುದು ಎಂದು ಯೋಜಿಸಿ`), why: tr('The scheme does not cover this part of the cost.', 'ಖರ್ಚಿನ ಈ ಭಾಗವನ್ನು ಯೋಜನೆ ಭರಿಸುವುದಿಲ್ಲ.'), label: tr('Open financial planning', 'ಹಣಕಾಸು ಯೋಜನೆ ತೆರೆಯಿರಿ'), to: href({ name: 'finance', caseId: c.id }) }
    : current ? { title: tr(`Follow ${stg(current.stage_name)}`, `${stg(current.stage_name)} ಗಮನಿಸಿ`), why: tr('Each stage is verified against a site photo.', 'ಪ್ರತಿ ಹಂತವನ್ನು ಸ್ಥಳದ ಫೋಟೋದೊಂದಿಗೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ.'), label: tr('Open construction', 'ನಿರ್ಮಾಣ ತೆರೆಯಿರಿ'), to: href({ name: 'construction', caseId: c.id }) }
    : { title: tr('Nothing waiting on this case', 'ಈ ಕಡತದಲ್ಲಿ ಏನೂ ಬಾಕಿ ಇಲ್ಲ'), why: tr('Every stage is verified or complete.', 'ಎಲ್ಲ ಹಂತಗಳು ಪರಿಶೀಲಿತ ಅಥವಾ ಪೂರ್ಣ.'), label: tr('See construction', 'ನಿರ್ಮಾಣ ನೋಡಿ'), tab: 'construction' }

  const goNext = () => { if (nextStep.to) window.location.hash = nextStep.to; else if (nextStep.tab) setTab(nextStep.tab); else openCaseForm(c) }

  return (
    <article className="casefile">
      <a className="back" href={href({ name: 'beneficiaries' })}><ArrowLeft size={16} />{t('case.back')}</a>

      <header className="cf-identity">
        <div className="cf-id-text">
          <p className="eyebrow">{tr('Case file', 'ಕಡತ')} · #{digits(c.id)}</p>
          <h1>{c.beneficiary_name}</h1>
          <p className="cf-place">{c.village}, {tr(`${c.taluk} taluk`, `${c.taluk} ತಾಲೂಕು`)}{c.phone_last4 ? <> · {tr('phone ending', 'ಫೋನ್ ಕೊನೆಯ ಅಂಕಿಗಳು')} {digits(c.phone_last4)}</> : null}</p>
          <div className="cf-tags"><StageTag status={c.status} /><ConsentTag status={c.consent_status} /></div>
        </div>
        {canEdit && (
          <div className="cf-actions">
            {next && <button className="btn primary" onClick={advance} disabled={c.consent_status !== 'given'} title={c.consent_status !== 'given' ? tr('Record consent before moving the case forward', 'ಕಡತ ಮುಂದೆ ಸರಿಸುವ ಮೊದಲು ಒಪ್ಪಿಗೆ ದಾಖಲಿಸಿ') : undefined}>{tr(`Move to ${t(`status.${next}` as never)}`, `${t(`status.${next}` as never)} ಗೆ ಸರಿಸಿ`)} <ArrowRight size={16} /></button>}
            <button className="btn ghost" onClick={() => openCaseForm(c)}><Pencil size={15} />{t('common.edit')}</button>
            <button className="btn ghost danger" onClick={remove} aria-label={t('common.delete')} title={t('common.delete')}><Trash2 size={15} /></button>
          </div>
        )}
      </header>

      <section className="cf-journey" aria-label={t('case.journey')}><Journey status={c.status} /></section>

      <Tabs label={tr('Case sections', 'ಕಡತದ ವಿಭಾಗಗಳು')} value={tab} onChange={setTab} items={[
        { key: 'summary', label: tr('Summary', 'ಸಾರಾಂಶ') },
        { key: 'documents', label: t('case.documents'), count: digits(String(docs.length)), alert: docsPending > 0 },
        { key: 'money', label: tr('Money', 'ಹಣ') },
        { key: 'construction', label: t('case.construction'), count: stages.length ? digits(`${stagesDone}/${stages.length}`) : undefined },
        { key: 'consent', label: tr('Consent and approvals', 'ಒಪ್ಪಿಗೆ ಮತ್ತು ಅನುಮೋದನೆಗಳು'), alert: c.consent_status !== 'given', count: c.consent_status !== 'given' ? '!' : undefined },
        { key: 'insights', label: t('case.insights') },
      ]} />

      {tab === 'summary' && (
        <TabPanel id="summary">
          <div className="cf-summary">
            <div className="cf-next">
              <p className="eyebrow">{tr('Next step', 'ಮುಂದಿನ ಹೆಜ್ಜೆ')}</p>
              <h2>{nextStep.title}</h2>
              <p>{nextStep.why}</p>
              {canEdit && <button className="btn primary" onClick={goNext}>{nextStep.label} <ArrowRight size={16} /></button>}
            </div>
            <div className="cf-house"><House level={statusLevel[c.status]} size={200} label={tr(`House at stage: ${t(`status.${c.status}` as never)}`, `ಮನೆಯ ಹಂತ: ${t(`status.${c.status}` as never)}`)} /></div>
          </div>
          <div className="cf-facts">
            <button onClick={() => setTab('money')}><span className="cf-k">{tr('Still to find', 'ಇನ್ನೂ ಹೊಂದಿಸಬೇಕಾದ್ದು')}</span><span className={`cf-v ${fin.funding_gap > 0 ? 'bad' : ''}`}>{fin.estimated_cost > 0 ? inr(fin.funding_gap) : '—'}</span><small>{fin.estimated_cost > 0 ? tr(`of ${inr(fin.estimated_cost)}`, `${inr(fin.estimated_cost)} ರಲ್ಲಿ`) : tr('no estimate yet', 'ಅಂದಾಜು ಇಲ್ಲ')}</small></button>
            <button onClick={() => setTab('construction')}><span className="cf-k">{tr('Stages done', 'ಮುಗಿದ ಹಂತಗಳು')}</span><span className="cf-v">{digits(`${stagesDone} / ${stages.length || 0}`)}</span><small>{current ? stg(current.stage_name) : tr('no stage in progress', 'ಯಾವ ಹಂತವೂ ನಡೆಯುತ್ತಿಲ್ಲ')}</small></button>
            <button onClick={() => setTab('documents')}><span className="cf-k">{t('case.documents')}</span><span className="cf-v">{digits(String(docs.length))}</span><small>{docsPending ? tr(`${docsPending} waiting for review`, digits(`${docsPending} ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ`)) : docs.length ? tr('all reviewed', 'ಎಲ್ಲ ಪರಿಶೀಲಿತ') : tr('none yet', 'ಇನ್ನೂ ಇಲ್ಲ')}</small></button>
            <button onClick={() => setTab('consent')}><span className="cf-k">{t('case.consent')}</span><span className={`cf-v ${c.consent_status !== 'given' ? 'bad' : ''}`}>{c.consent_status === 'given' ? tr('Given', 'ನೀಡಲಾಗಿದೆ') : tr('Not recorded', 'ದಾಖಲಾಗಿಲ್ಲ')}</span><small>{consent[0] ? dateShort(consent[0].recorded_at, lang) : '—'}</small></button>
          </div>
          {c.notes && <Block title={tr('Field notes', 'ಕ್ಷೇತ್ರ ಟಿಪ್ಪಣಿಗಳು')}><p className="cf-notes">“{c.notes}”</p></Block>}
        </TabPanel>
      )}

      {tab === 'documents' && (
        <TabPanel id="documents">
          <Block id="d-h" title={t('case.documents')} sub={tr('Land records (RTC/pahani), sanction orders and bank details. PDF, PNG or JPEG up to 10 MB.', 'ಭೂ ದಾಖಲೆಗಳು (ಆರ್‌ಟಿಸಿ/ಪಹಣಿ), ಮಂಜೂರಾತಿ ಆದೇಶಗಳು ಮತ್ತು ಬ್ಯಾಂಕ್ ವಿವರಗಳು. PDF, PNG ಅಥವಾ JPEG, ೧೦ MB ವರೆಗೆ.')}
            actions={<>{docs.length > 0 && <a className="btn ghost small" href={href({ name: 'verification', caseId: c.id })}>{tr('Open in verification desk', 'ಪರಿಶೀಲನಾ ಮೇಜಿನಲ್ಲಿ ತೆರೆಯಿರಿ')} <ArrowRight size={14} /></a>}
              {canEdit && <label className={`btn primary small ${uploading ? 'busy' : ''}`}><FileUp size={15} />{uploading ? tr('Uploading…', 'ಸೇರಿಸುತ್ತಿದೆ…') : t('case.upload')}<input type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={upload} className="sr-only" /></label>}</>}>
            {docs.length === 0 ? <div className="panel"><Empty title={t('case.noDocs')} /></div> : (
              <ul className="doc-list panel">
                {docs.map(d => (
                  <li key={d.id}>
                    <FileText size={18} aria-hidden />
                    <span className="doc-name"><b>{d.original_name}</b><small>{bytes(d.size_bytes)} · {human(d.uploaded_by)} · {dateShort(d.uploaded_at, lang)}</small></span>
                    <DocStatus status={d.verification_status} />
                  </li>
                ))}
              </ul>
            )}
          </Block>
        </TabPanel>
      )}

      {tab === 'money' && (
        <TabPanel id="money">
          <Block id="f-h" title={t('case.finance')} sub={tr('Confirmed money counts; proposed money does not, until it is confirmed.', 'ಖಚಿತ ಹಣ ಮಾತ್ರ ಲೆಕ್ಕಕ್ಕೆ; ಪ್ರಸ್ತಾಪಿತ ಹಣ ಖಚಿತವಾಗುವವರೆಗೆ ಲೆಕ್ಕಕ್ಕಿಲ್ಲ.')}
            actions={<a className="btn ghost small" href={href({ name: 'finance', caseId: c.id })}>{tr('Open financial planning', 'ಹಣಕಾಸು ಯೋಜನೆ ತೆರೆಯಿರಿ')} <ArrowRight size={14} /></a>}>
            {fin.estimated_cost <= 0 ? <div className="panel"><Empty title={tr('No construction cost estimate yet.', 'ಇನ್ನೂ ನಿರ್ಮಾಣ ಖರ್ಚಿನ ಅಂದಾಜು ಇಲ್ಲ.')} sub={tr('Add an estimate to see what the assistance covers.', 'ನೆರವು ಎಷ್ಟನ್ನು ಭರಿಸುತ್ತದೆ ಎಂದು ನೋಡಲು ಅಂದಾಜು ಸೇರಿಸಿ.')} mood="calm" /></div> : (
              <div className="cf-money">
                <div>
                  <p className="fin-big">{inr(fin.funding_gap)}<small>{tr(`still to find, of ${inr(fin.estimated_cost)}`, `${inr(fin.estimated_cost)} ರಲ್ಲಿ ಇನ್ನೂ ಹೊಂದಿಸಬೇಕಾದ್ದು`)}</small></p>
                  <div className="ledger-bar tall" role="img" aria-label={tr(`Confirmed ${Math.round(covered)} percent, proposed ${Math.round(proposedPct)} percent`, `ಖಚಿತ ${Math.round(covered)}%, ಪ್ರಸ್ತಾಪಿತ ${Math.round(proposedPct)}%`)}>
                    <i className="confirmed" style={{ width: `${covered}%` }} /><i className="proposed" style={{ width: `${proposedPct}%` }} />
                  </div>
                </div>
                <dl className="fin-rows">
                  <div><dt><span className="key confirmed" />{tr('Confirmed', 'ಖಚಿತ')}</dt><dd>{inr(fin.funding_confirmed)}</dd></div>
                  <div><dt><span className="key received" />{tr('of which received', 'ಅದರಲ್ಲಿ ಬಂದಿರುವುದು')}</dt><dd>{inr(fin.funding_received)}</dd></div>
                  <div><dt><span className="key proposed" />{tr('Proposed · not counted', 'ಪ್ರಸ್ತಾಪಿತ · ಲೆಕ್ಕಕ್ಕಿಲ್ಲ')}</dt><dd>{inr(fin.funding_proposed)}</dd></div>
                  <div><dt>{tr('Existing loan · liability', 'ಈಗಿರುವ ಸಾಲ · ಹೊಣೆಗಾರಿಕೆ')}</dt><dd>{inr(fin.existing_loans)}</dd></div>
                </dl>
              </div>
            )}
            {fin.warnings.length > 0 && <HowItWorks>{fin.warnings.map(w => <p key={w}>{w}</p>)}</HowItWorks>}
          </Block>
        </TabPanel>
      )}

      {tab === 'construction' && (
        <TabPanel id="construction">
          <Block id="b-h" title={t('case.construction')} sub={stages.length ? tr(`${stagesDone} of ${stages.length} stages verified or complete`, digits(`${stages.length} ರಲ್ಲಿ ${stagesDone} ಹಂತಗಳು ಪರಿಶೀಲಿತ ಅಥವಾ ಪೂರ್ಣ`)) : undefined}
            actions={<a className="btn ghost small" href={href({ name: 'construction', caseId: c.id })}>{tr('Photos, map and stages', 'ಫೋಟೋ, ನಕ್ಷೆ ಮತ್ತು ಹಂತಗಳು')} <ArrowRight size={14} /></a>}>
            {stages.length === 0 ? <div className="panel"><Empty title={t('case.noStages')} sub={tr('Create a stage plan from the construction page.', 'ನಿರ್ಮಾಣ ಪುಟದಿಂದ ಹಂತಗಳ ಯೋಜನೆ ರಚಿಸಿ.')} mood="calm" /></div> : (
              <ol className="milestones panel">
                {stages.map(s => (
                  <li key={s.id} className={`ms-${s.status}`}>
                    <span className="ms-dot" aria-hidden />
                    <span className="ms-name">{stg(s.stage_name)}</span>
                    <span className="ms-cost">{inr(s.planned_cost)}</span>
                    <Tag tone={s.status === 'completed' || s.status === 'verified' ? 'confirmed' : s.status === 'blocked' ? 'warn' : 'neutral'}>{t(`stage.${s.status}` as never)}</Tag>
                  </li>
                ))}
              </ol>
            )}
          </Block>
        </TabPanel>
      )}

      {tab === 'consent' && (
        <TabPanel id="consent">
          <div className="cf-two">
            <section className="cf-consent" aria-labelledby="c-h">
              <Block id="c-h" title={t('case.consent')} sub={tr('Who recorded it, for what, and when.', 'ಯಾರು ದಾಖಲಿಸಿದರು, ಯಾವುದಕ್ಕೆ, ಯಾವಾಗ.')} actions={<ConsentTag status={c.consent_status} />}>
                <ol className="feed">
                  {consent.length === 0 ? <li className="muted">{tr('No consent recorded.', 'ಒಪ್ಪಿಗೆ ದಾಖಲಾಗಿಲ್ಲ.')}</li> : consent.map(x => (
                    <li key={x.id}><span className="feed-dot" aria-hidden /><span><b>{x.consent_given ? tr('Given', 'ನೀಡಲಾಗಿದೆ') : tr('Withdrawn', 'ಹಿಂಪಡೆಯಲಾಗಿದೆ')}</b> · {human(x.consent_scope)}<small>{human(x.recorded_by)} · {dateShort(x.recorded_at, lang)}</small></span></li>
                  ))}
                </ol>
                {canEdit && (c.consent_status === 'given'
                  ? <button className="btn ghost small" onClick={() => setConsent(false)}><ShieldOff size={15} />{tr('Record withdrawal', 'ಹಿಂಪಡೆಯುವಿಕೆ ದಾಖಲಿಸಿ')}</button>
                  : <button className="btn primary small" onClick={() => setConsent(true)}><ShieldCheck size={15} />{tr('Record consent', 'ಒಪ್ಪಿಗೆ ದಾಖಲಿಸಿ')}</button>)}
              </Block>
            </section>
            <ApprovalsPanel caseId={c.id} />
          </div>
        </TabPanel>
      )}

      {tab === 'insights' && (
        <TabPanel id="insights">
          <Block id="i-h" title={t('case.insights')} sub={tr('Gaps in documents, funding and construction, with what to do next and the evidence behind it.', 'ದಾಖಲೆ, ಹಣ ಮತ್ತು ನಿರ್ಮಾಣದ ಕೊರತೆಗಳು, ಮುಂದೇನು ಮಾಡಬೇಕು ಮತ್ತು ಅದರ ಆಧಾರ.')}
            actions={<button className="btn ghost small" onClick={insights} disabled={planBusy}><ClipboardCheck size={15} />{planBusy ? tr('Reviewing…', 'ಪರಿಶೀಲಿಸುತ್ತಿದೆ…') : plan ? tr('Review again', 'ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ') : tr('Review this case', 'ಈ ಕಡತ ಪರಿಶೀಲಿಸಿ')}</button>}>
            {!plan ? <div className="panel"><Empty mood="calm" title={tr('Press Review this case to see suggestions.', 'ಸಲಹೆಗಳಿಗಾಗಿ ಈ ಕಡತ ಪರಿಶೀಲಿಸಿ ಒತ್ತಿ.')} /></div> : (
              <>
                <ul className="insight-list">
                  {plan.case_manager.priority_actions.length === 0 ? <li className="muted">{tr('No open actions found in the records.', 'ದಾಖಲೆಗಳಲ್ಲಿ ಬಾಕಿ ಕೆಲಸಗಳಿಲ್ಲ.')}</li> : plan.case_manager.priority_actions.map((a, i) => (
                    <li key={i} className={`ins-${a.priority}`}>
                      <span className="ins-pri">{human(a.priority)}</span>
                      <div><b>{a.action}</b><p>{a.reason}</p>{a.evidence.length > 0 && <small>{tr('Evidence', 'ಆಧಾರ')}: {a.evidence.join(', ')}</small>}</div>
                    </li>
                  ))}
                </ul>
                <HowItWorks><p>{plan.approval_gate.message}</p></HowItWorks>
              </>
            )}
          </Block>
        </TabPanel>
      )}
    </article>
  )
}
