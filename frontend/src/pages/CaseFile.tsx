import ApprovalsPanel from '../components/ApprovalsPanel'
import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { ArrowLeft, ArrowRight, FileUp, Pencil, Trash2, ClipboardCheck, FileText, ShieldCheck, ShieldOff } from 'lucide-react'
import House, { statusLevel } from '../components/House'
import { ConsentTag, DocStatus, Empty, Journey, Notice, Skeleton, StageTag, Tag } from '../components/ui'
import { STATUSES, type AgentPlan, type CaseDocument, type CaseItem, type Consent, type FinanceSummary, type Stage } from '../lib/api'
import { href, useApp } from '../lib/app-context'
import { useI18n } from '../lib/i18n'
import { bytes, dateShort, inr, human } from '../lib/format'
import { digits, stage as stg, tr } from '../lib/lang'

type Bundle = { c: CaseItem; docs: CaseDocument[]; fin: FinanceSummary; stages: Stage[]; consent: Consent[] }

export default function CaseFile({ id }: { id: number }) {
  const { api, canEdit, openCaseForm, reloadCases, go, toast, cases } = useApp()
  const { t, lang } = useI18n()
  const [data, setData] = useState<Bundle | null>(null)
  const [error, setError] = useState('')
  const [plan, setPlan] = useState<AgentPlan | null>(null)
  const [planBusy, setPlanBusy] = useState(false)
  const [uploading, setUploading] = useState(false)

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

  return (
    <article className="casefile">
      <a className="back" href={href({ name: 'beneficiaries' })}><ArrowLeft size={16} />{t('case.back')}</a>

      <header className="cf-identity">
        <div className="cf-id-text">
          <p className="eyebrow">{tr('Case file', 'ಕಡತ')} · #{digits(c.id)}</p>
          <h1>{c.beneficiary_name}</h1>
          <p className="cf-place">{c.village}, {tr(`${c.taluk} taluk`, `${c.taluk} ತಾಲೂಕು`)}{c.phone_last4 ? <> · {tr('phone ending', 'ಫೋನ್ ಕೊನೆಯ ಅಂಕಿಗಳು')} {digits(c.phone_last4)}</> : null}</p>
          <div className="cf-tags"><StageTag status={c.status} /><ConsentTag status={c.consent_status} /></div>
          {canEdit && (
            <div className="cf-actions">
              {next && <button className="btn primary" onClick={advance} disabled={c.consent_status !== 'given'} title={c.consent_status !== 'given' ? tr('Record consent before moving the case forward', 'ಕಡತ ಮುಂದೆ ಸರಿಸುವ ಮೊದಲು ಒಪ್ಪಿಗೆ ದಾಖಲಿಸಿ') : undefined}>{tr(`Move to ${t(`status.${next}` as never)}`, `${t(`status.${next}` as never)} ಗೆ ಸರಿಸಿ`)} <ArrowRight size={16} /></button>}
              <button className="btn ghost" onClick={() => openCaseForm(c)}><Pencil size={15} />{t('common.edit')}</button>
              <button className="btn ghost danger" onClick={remove}><Trash2 size={15} />{t('common.delete')}</button>
            </div>
          )}
          {c.notes && <p className="cf-notes">“{c.notes}”</p>}
        </div>
        <div className="cf-house"><House level={statusLevel[c.status]} size={240} label={tr(`House at stage: ${t(`status.${c.status}` as never)}`, `ಮನೆಯ ಹಂತ: ${t(`status.${c.status}` as never)}`)} /></div>
      </header>

      <section className="cf-journey" aria-labelledby="j-h">
        <h2 id="j-h" className="sec-title">{t('case.journey')}</h2>
        <Journey status={c.status} />
      </section>

      <div className="cf-grid">
        <section className="panel cf-docs" aria-labelledby="d-h">
          <div className="panel-head">
            <h2 id="d-h">{t('case.documents')} <span className="count-chip">{docs.length}</span></h2>
            {canEdit && <label className={`btn ghost small ${uploading ? 'busy' : ''}`}><FileUp size={15} />{uploading ? tr('Uploading…', 'ಸೇರಿಸುತ್ತಿದೆ…') : t('case.upload')}<input type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={upload} className="sr-only" /></label>}
          </div>
          {docs.length === 0 ? <Empty title={t('case.noDocs')} sub={tr('Land records (RTC/pahani), sanction letters and bank details. PDF, PNG or JPEG up to 10 MB.', 'ಭೂ ದಾಖಲೆಗಳು (ಆರ್‌ಟಿಸಿ/ಪಹಣಿ), ಮಂಜೂರಾತಿ ಪತ್ರಗಳು ಮತ್ತು ಬ್ಯಾಂಕ್ ವಿವರಗಳು. PDF, PNG ಅಥವಾ JPEG, ೧೦ MB ವರೆಗೆ.')} /> : (
            <ul className="doc-list">
              {docs.map(d => (
                <li key={d.id}>
                  <FileText size={18} aria-hidden />
                  <span className="doc-name"><b>{d.original_name}</b><small>{bytes(d.size_bytes)} · {human(d.uploaded_by)} · {dateShort(d.uploaded_at, lang)}</small></span>
                  <DocStatus status={d.verification_status} />
                </li>
              ))}
            </ul>
          )}
          {docs.length > 0 && <a className="link-btn" href={href({ name: 'verification', caseId: c.id })}>{tr('Open in verification desk', 'ಪರಿಶೀಲನಾ ಮೇಜಿನಲ್ಲಿ ತೆರೆಯಿರಿ')} <ArrowRight size={14} /></a>}
        </section>

        <section className="panel cf-fin" aria-labelledby="f-h">
          <div className="panel-head"><h2 id="f-h">{t('case.finance')}</h2><a className="link-btn" href={href({ name: 'finance', caseId: c.id })}>{tr('Plan', 'ಯೋಜನೆ')} <ArrowRight size={14} /></a></div>
          {fin.estimated_cost <= 0 ? <Empty title={tr('No construction cost estimate yet.', 'ಇನ್ನೂ ನಿರ್ಮಾಣ ಖರ್ಚಿನ ಅಂದಾಜು ಇಲ್ಲ.')} sub={tr('Add an estimate to see what the assistance covers.', 'ನೆರವು ಎಷ್ಟನ್ನು ಭರಿಸುತ್ತದೆ ಎಂದು ನೋಡಲು ಅಂದಾಜು ಸೇರಿಸಿ.')} mood="calm" /> : (
            <>
              <p className="fin-big">{inr(fin.funding_gap)}<small>{tr(`still to find, of ${inr(fin.estimated_cost)}`, `${inr(fin.estimated_cost)} ರಲ್ಲಿ ಇನ್ನೂ ಹೊಂದಿಸಬೇಕಾದ್ದು`)}</small></p>
              <div className="ledger-bar tall" role="img" aria-label={tr(`Confirmed ${Math.round(covered)} percent, proposed ${Math.round(proposedPct)} percent`, `ಖಚಿತ ${Math.round(covered)}%, ಪ್ರಸ್ತಾಪಿತ ${Math.round(proposedPct)}%`)}>
                <i className="confirmed" style={{ width: `${covered}%` }} /><i className="proposed" style={{ width: `${proposedPct}%` }} />
              </div>
              <dl className="fin-rows">
                <div><dt><span className="key confirmed" />{tr('Confirmed', 'ಖಚಿತ')}</dt><dd>{inr(fin.funding_confirmed)}</dd></div>
                <div><dt><span className="key received" />{tr('of which received', 'ಅದರಲ್ಲಿ ಬಂದಿರುವುದು')}</dt><dd>{inr(fin.funding_received)}</dd></div>
                <div><dt><span className="key proposed" />{tr('Proposed · not counted', 'ಪ್ರಸ್ತಾಪಿತ · ಲೆಕ್ಕಕ್ಕಿಲ್ಲ')}</dt><dd>{inr(fin.funding_proposed)}</dd></div>
                <div><dt>{tr('Existing loan · liability', 'ಈಗಿರುವ ಸಾಲ · ಹೊಣೆಗಾರಿಕೆ')}</dt><dd>{inr(fin.existing_loans)}</dd></div>
              </dl>
              {fin.warnings.map(w => <p key={w} className="fine warn-line">{w}</p>)}
            </>
          )}
        </section>

        <section className="panel cf-build" aria-labelledby="b-h">
          <div className="panel-head"><h2 id="b-h">{t('case.construction')}</h2><a className="link-btn" href={href({ name: 'construction', caseId: c.id })}>{tr('Stages', 'ಹಂತಗಳು')} <ArrowRight size={14} /></a></div>
          {stages.length === 0 ? <Empty title={t('case.noStages')} sub={tr('Create a stage plan from the construction page.', 'ನಿರ್ಮಾಣ ಪುಟದಿಂದ ಹಂತಗಳ ಯೋಜನೆ ರಚಿಸಿ.')} mood="calm" /> : (
            <>
              <p className="muted">{tr(`${stagesDone} of ${stages.length} stages verified or complete`, digits(`${stages.length} ರಲ್ಲಿ ${stagesDone} ಹಂತಗಳು ಪರಿಶೀಲಿತ ಅಥವಾ ಪೂರ್ಣ`))}</p>
              <ol className="milestones">
                {stages.map(s => (
                  <li key={s.id} className={`ms-${s.status}`}>
                    <span className="ms-dot" aria-hidden />
                    <span className="ms-name">{stg(s.stage_name)}</span>
                    <span className="ms-cost">{inr(s.planned_cost)}</span>
                    <Tag tone={s.status === 'completed' || s.status === 'verified' ? 'confirmed' : s.status === 'blocked' ? 'warn' : 'neutral'}>{t(`stage.${s.status}` as never)}</Tag>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>

        <section className="panel cf-consent" aria-labelledby="c-h">
          <div className="panel-head"><h2 id="c-h">{t('case.consent')}</h2><ConsentTag status={c.consent_status} /></div>
          <ol className="feed">
            {consent.length === 0 ? <li className="muted">{tr('No consent recorded.', 'ಒಪ್ಪಿಗೆ ದಾಖಲಾಗಿಲ್ಲ.')}</li> : consent.map(x => (
              <li key={x.id}><span className="feed-dot" aria-hidden /><span><b>{x.consent_given ? tr('Given', 'ನೀಡಲಾಗಿದೆ') : tr('Withdrawn', 'ಹಿಂಪಡೆಯಲಾಗಿದೆ')}</b> · {human(x.consent_scope)}<small>{human(x.recorded_by)} · {dateShort(x.recorded_at, lang)}</small></span></li>
            ))}
          </ol>
          {canEdit && (c.consent_status === 'given'
            ? <button className="btn ghost small" onClick={() => setConsent(false)}><ShieldOff size={15} />{tr('Record withdrawal', 'ಹಿಂಪಡೆಯುವಿಕೆ ದಾಖಲಿಸಿ')}</button>
            : <button className="btn ghost small" onClick={() => setConsent(true)}><ShieldCheck size={15} />{tr('Record consent', 'ಒಪ್ಪಿಗೆ ದಾಖಲಿಸಿ')}</button>)}
        </section>

        <ApprovalsPanel caseId={c.id} />

        <section className="panel cf-insights" aria-labelledby="i-h">
          <div className="panel-head"><h2 id="i-h">{t('case.insights')}</h2><Tag tone="ai" icon={<ClipboardCheck size={12} />}>{tr('Rule-based suggestions', 'ನಿಯಮಾಧಾರಿತ ಸಲಹೆಗಳು')}</Tag></div>
          {!plan ? (
            <div className="insight-start">
              <p className="muted">{tr('Checks documents, funding and construction records for gaps, and lists what to do next with the evidence behind each suggestion.', 'ದಾಖಲೆಗಳು, ಹಣ ಮತ್ತು ನಿರ್ಮಾಣದ ದಾಖಲೆಗಳಲ್ಲಿ ಕೊರತೆಗಳನ್ನು ಹುಡುಕುತ್ತದೆ, ಮತ್ತು ಮುಂದೇನು ಮಾಡಬೇಕು ಎಂಬುದನ್ನು ಪ್ರತಿ ಸಲಹೆಯ ಆಧಾರದೊಂದಿಗೆ ಪಟ್ಟಿ ಮಾಡುತ್ತದೆ.')}</p>
              <button className="btn ghost" onClick={insights} disabled={planBusy}><ClipboardCheck size={15} />{planBusy ? tr('Reviewing…', 'ಪರಿಶೀಲಿಸುತ್ತಿದೆ…') : tr('Review this case', 'ಈ ಕಡತ ಪರಿಶೀಲಿಸಿ')}</button>
            </div>
          ) : (
            <>
              <ul className="insight-list">
                {plan.case_manager.priority_actions.length === 0 ? <li className="muted">{tr('No open actions found in the records.', 'ದಾಖಲೆಗಳಲ್ಲಿ ಬಾಕಿ ಕೆಲಸಗಳಿಲ್ಲ.')}</li> : plan.case_manager.priority_actions.map((a, i) => (
                  <li key={i} className={`ins-${a.priority}`}>
                    <span className="ins-pri">{human(a.priority)}</span>
                    <div><b>{a.action}</b><p>{a.reason}</p>{a.evidence.length > 0 && <small>{tr('Evidence', 'ಆಧಾರ')}: {a.evidence.join(', ')}</small>}</div>
                  </li>
                ))}
              </ul>
              <p className="fine">{plan.approval_gate.message}</p>
            </>
          )}
        </section>
      </div>
    </article>
  )
}
