import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Download, Link2, Link2Off, Pause, Play, RotateCcw, ScanSearch, StepBack, StepForward } from 'lucide-react'
import Answer from '../components/Answer'
import { Stamp } from '../components/ledger'
import { CasePicker, Empty, Notice, PageHead, Skeleton } from '../components/ui'
import type { AgentRun, AgentStep } from '../lib/api'
import { useApp } from '../lib/app-context'
import { human } from '../lib/format'
import { phaseLabel, thought } from '../components/AgentRunPanel'
import { digits, tr } from '../lib/lang'

type Verification = { state: 'intact' | 'broken' | 'unsealed'; checked: number; of: number; broken_at: number | 'outcome' | null; seal: string | null }
type RecStep = AgentStep & { seal?: string | null; side_effect?: 'none' | 'write' | 'gated' | null }
type Recording = AgentRun & { steps: RecStep[]; seal: string | null; created_at?: string | null; rule_pack: { id: string; effective_from?: string }; verification: Verification }
type ReplayRow = { idx: number; phase: string; tool: string | null; outcome: 'same' | 'differs' | 'not_rerun' | 'no_tool'; why?: string; changed?: string[]; error_then?: string | null; error_now?: string | null }
type Replay = { run_id: number; summary: { reran: number; same: number; differs: number }; steps: ReplayRow[] }

const short = (h?: string | null) => (h ? h.slice(0, 8) : '—')
const EFFECT = (k: string) => ({ none: tr('Reads only', 'ಓದುವುದು ಮಾತ್ರ'), write: tr('Changes data', 'ಮಾಹಿತಿ ಬದಲಿಸುತ್ತದೆ'), gated: tr('Needs approval', 'ಅನುಮೋದನೆ ಬೇಕು') } as Record<string, string>)[k]

function Value({ v }: { v: unknown }) {
  if (v === null || v === undefined || v === '') return <span className="muted">—</span>
  if (typeof v === 'number') return <>{v.toLocaleString('en-IN')}</>
  if (typeof v === 'boolean') return <>{v ? tr('yes', 'ಹೌದು') : tr('no', 'ಇಲ್ಲ')}</>
  if (typeof v === 'string') return <>{/^[a-z_]+$/.test(v) ? human(v) : v}</>
  return <>{JSON.stringify(v)}</>
}

function Pairs({ data, mark = [] }: { data: Record<string, unknown>; mark?: string[] }) {
  const rows = Object.entries(data).filter(([k]) => !k.startsWith('_'))
  if (!rows.length) return <p className="muted">{tr('Nothing', 'ಏನೂ ಇಲ್ಲ')}</p>
  return <dl className="fr-pairs">{rows.map(([k, v]) => <div key={k} className={mark.includes(k) ? 'changed' : undefined}><dt>{human(k)}</dt><dd><Value v={v} /></dd></div>)}</dl>
}

/** The Flight Recorder: replay an agent run step by step, prove it was not edited, and run its reads again. */
export default function FlightRecorder({ runId, initialCase }: { runId?: number; initialCase?: number }) {
  const { api, cases, demo, go } = useApp()
  const [caseId, setCaseId] = useState<number | null>(initialCase ?? null)
  const [runs, setRuns] = useState<AgentRun[] | null>(null)
  const [rec, setRec] = useState<Recording | null>(null)
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [rep, setRep] = useState<Replay | null>(null)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')

  const load = useCallback(async (id: number) => {
    try { const r = await api.get<Recording>(`/api/agent/runs/${id}/recording`); setRec(r); setCaseId(r.case_id); setErr('') } catch (e) { setErr(e instanceof Error ? e.message : tr('Could not open the recording', 'ದಾಖಲೆಯನ್ನು ತೆರೆಯಲು ಆಗಲಿಲ್ಲ')) }
  }, [api])

  useEffect(() => { if (runId) { setRep(null); setAt(0); void load(runId) } }, [runId, load])
  useEffect(() => { if (!caseId && !runId && cases[0]) setCaseId(cases[0].id) }, [cases, caseId, runId])
  useEffect(() => {
    if (!caseId) return
    api.get<AgentRun[]>(`/api/cases/${caseId}/agent/runs`).then(r => { setRuns(r); if (!runId && r[0]) go({ name: 'recorder', runId: r[0].id }) }).catch(() => setRuns([]))
  }, [api, caseId, runId, go])

  const steps = rec?.steps ?? []
  const cur = steps[at]
  useEffect(() => {
    if (!playing) return
    if (at >= steps.length - 1) { setPlaying(false); return }
    const id = setTimeout(() => setAt(a => a + 1), 900)
    return () => clearTimeout(id)
  }, [playing, at, steps.length])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, select, textarea')) return
      if (e.key === 'ArrowRight') setAt(a => Math.min(steps.length - 1, a + 1))
      if (e.key === 'ArrowLeft') setAt(a => Math.max(0, a - 1))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [steps.length])

  const tape = useRef<HTMLOListElement>(null)
  useEffect(() => {
    // Keep the current step in view on narrow screens, scrolling only the tape.
    const box = tape.current; const el = box?.children[at] as HTMLElement | undefined
    if (box && el && (el.offsetLeft < box.scrollLeft || el.offsetLeft + el.offsetWidth > box.scrollLeft + box.clientWidth)) box.scrollTo({ left: el.offsetLeft - 24 })
  }, [at])

  const repBy = useMemo(() => new Map((rep?.steps ?? []).map(r => [r.idx, r])), [rep])
  const v = rec?.verification
  const brokenIdx = v?.state === 'broken' ? v.broken_at : null
  const tools = steps.filter(s => s.tool).length
  const totalMs = steps.reduce((a, s) => a + Number(s.ms || 0), 0)

  async function replay() {
    if (!rec) return
    setBusy('replay')
    try { setRep(await api.post<Replay>(`/api/agent/runs/${rec.id}/replay`, {})); setErr('') } catch (e) { setErr(e instanceof Error ? e.message : tr('Replay failed', 'ಮರು ಓಟ ವಿಫಲವಾಯಿತು')) } finally { setBusy('') }
  }
  async function tamper() {
    if (!rec) return
    setBusy('tamper')
    try { await api.post(`/api/agent/runs/${rec.id}/demo-tamper`, {}); await load(rec.id); setRep(null) } catch (e) { setErr(e instanceof Error ? e.message : tr('Could not change the record', 'ದಾಖಲೆ ಬದಲಿಸಲು ಆಗಲಿಲ್ಲ')) } finally { setBusy('') }
  }
  function exportJson() {
    if (!rec) return
    const url = URL.createObjectURL(new Blob([JSON.stringify({ ...rec, replay: rep ?? undefined }, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = `mane-maarga-run-${rec.id}.json`; a.click(); URL.revokeObjectURL(url)
  }

  const head = <PageHead eyebrow={rec ? `${tr('Run', 'ಓಟ')} #${digits(rec.id)} · ${cases.find(c => c.id === rec.case_id)?.beneficiary_name ?? `${tr('case', 'ಕಡತ')} #${digits(rec.case_id)}`}` : tr('Agent runs', 'ಸಹಾಯಕನ ಓಟಗಳು')} title={tr('Flight recorder', 'ಕಾರ್ಯ ದಾಖಲೆಗಾರ')} actions={<CasePicker cases={cases} value={caseId} onChange={id => { setCaseId(id); setRec(null); setRuns(null); go({ name: 'recorder', caseId: id ?? undefined }) }} />} />
  if (err && !rec) return <>{head}<Notice tone="error">{err}</Notice></>
  if (!rec) {
    if (runs && runs.length === 0) return <>{head}<div className="panel"><Empty title={tr('No agent runs on this case yet', 'ಈ ಕಡತದಲ್ಲಿ ಸಹಾಯಕ ಇನ್ನೂ ಓಡಿಲ್ಲ')} sub={tr('Run the agent from Decision support. Every run is recorded and sealed here.', 'ನಿರ್ಧಾರ ನೆರವು ಪುಟದಿಂದ ಸಹಾಯಕನನ್ನು ಓಡಿಸಿ. ಪ್ರತಿ ಓಟ ಇಲ್ಲಿ ದಾಖಲಾಗಿ ಮುದ್ರೆಯಾಗುತ್ತದೆ.')} /></div></>
    return <>{head}<div className="panel"><Skeleton lines={6} /></div></>
  }

  return (
    <div className="fr">
      {head}
      {v?.state === 'intact' && (
        <Answer kn="ದಾಖಲೆ ಮುದ್ರೆ ಸರಿಯಾಗಿದೆ" figs={[{ label: tr('Steps sealed', 'ಮುದ್ರೆಯಾದ ಹಂತಗಳು'), value: tr(`${v.checked} of ${v.of}`, `${v.of} ರಲ್ಲಿ ${v.checked}`), tone: 'good' }, { label: tr('Tools called', 'ಬಳಸಿದ ಸಾಧನಗಳು'), value: String(tools) }, { label: tr('Seal', 'ಮುದ್ರೆ'), value: short(v.seal), note: tr('sha-256 chain', 'sha-256 ಸರಪಳಿ') }]}>
          {tr(<>Nothing in this run has changed since it was recorded. <span className="num good">{v.of}</span> steps, each sealed to the one before.</>, <>ದಾಖಲಿಸಿದ ನಂತರ ಈ ಓಟದಲ್ಲಿ ಏನೂ ಬದಲಾಗಿಲ್ಲ. <span className="num good">{v.of}</span> ಹಂತಗಳು, ಪ್ರತಿಯೊಂದೂ ಹಿಂದಿನದಕ್ಕೆ ಮುದ್ರೆಯಾಗಿದೆ.</>)}
        </Answer>
      )}
      {v?.state === 'broken' && (
        <Answer kn="ದಾಖಲೆ ಬದಲಾಗಿದೆ" figs={[{ label: tr('Steps that still match', 'ಇನ್ನೂ ಹೊಂದುವ ಹಂತಗಳು'), value: tr(`${v.checked} of ${v.of}`, `${v.of} ರಲ್ಲಿ ${v.checked}`), tone: 'warn' }, { label: tr('First changed', 'ಮೊದಲು ಬದಲಾದದ್ದು'), value: v.broken_at === 'outcome' ? tr('Outcome', 'ಫಲಿತಾಂಶ') : tr(`Step ${v.broken_at}`, `ಹಂತ ${v.broken_at}`), tone: 'warn' }, { label: tr('Seal on record', 'ದಾಖಲಾದ ಮುದ್ರೆ'), value: short(v.seal) }]}>
          {tr(<>This record was changed after it was sealed, at <span className="num">{v.broken_at === 'outcome' ? 'the outcome' : `step ${v.broken_at}`}</span>. Treat it as untrusted.</>, <>ಮುದ್ರೆಯಾದ ನಂತರ ಈ ದಾಖಲೆಯನ್ನು <span className="num">{v.broken_at === 'outcome' ? 'ಫಲಿತಾಂಶದಲ್ಲಿ' : `ಹಂತ ${v.broken_at} ರಲ್ಲಿ`}</span> ಬದಲಿಸಲಾಗಿದೆ. ಇದನ್ನು ನಂಬಬೇಡಿ.</>)}
        </Answer>
      )}
      {v?.state === 'unsealed' && <Answer kn="ಮುದ್ರೆ ಇಲ್ಲ">{tr('This run was recorded before sealing began, so it cannot be checked for edits.', 'ಮುದ್ರೆ ಆರಂಭವಾಗುವ ಮೊದಲು ಈ ಓಟ ದಾಖಲಾಗಿದೆ, ಹಾಗಾಗಿ ಬದಲಾವಣೆಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಆಗದು.')}</Answer>}

      <section className="fr-tape-wrap" aria-label={tr('Run timeline', 'ಓಟದ ಕಾಲರೇಖೆ')}>
        <div className="fr-controls">
          <button className="btn ghost small" onClick={() => setAt(a => Math.max(0, a - 1))} aria-label={tr('Previous step', 'ಹಿಂದಿನ ಹಂತ')}><StepBack size={16} /></button>
          <button className="btn small" onClick={() => { if (at >= steps.length - 1) setAt(0); setPlaying(p => !p) }}>{playing ? <><Pause size={15} />{tr('Pause', 'ನಿಲ್ಲಿಸಿ')}</> : <><Play size={15} />{tr('Play the run', 'ಓಟವನ್ನು ಚಲಾಯಿಸಿ')}</>}</button>
          <button className="btn ghost small" onClick={() => setAt(a => Math.min(steps.length - 1, a + 1))} aria-label={tr('Next step', 'ಮುಂದಿನ ಹಂತ')}><StepForward size={16} /></button>
          <span className="fr-time">{tr(`${steps.length} steps · ${totalMs.toFixed(0)} ms of tool time · ${rec.provider}`, digits(`${steps.length} ಹಂತಗಳು · ಸಾಧನಗಳಿಗೆ ${totalMs.toFixed(0)} ಮಿ.ಸೆ · ${human(rec.provider)}`))}</span>
        </div>
        <ol className="fr-tape" ref={tape}>
          {steps.map((s, i) => {
            const r = repBy.get(s.idx)
            const broken = brokenIdx === s.idx
            const after = typeof brokenIdx === 'number' && s.idx > brokenIdx
            return (
              <li key={`${s.idx}-${s.phase}`} className={[`ph-${s.phase}`, i === at ? 'on' : '', i < at ? 'past' : '', broken ? 'broken' : '', after ? 'after' : ''].join(' ')}>
                {i > 0 && <span className={`fr-link${broken ? ' cut' : ''}`} aria-hidden>{broken ? <Link2Off size={14} /> : <Link2 size={14} />}</span>}
                <button onClick={() => { setAt(i); setPlaying(false) }} aria-current={i === at} aria-label={tr(`Step ${s.idx}, ${s.phase}${s.tool ? `, ${s.tool}` : ''}`, `ಹಂತ ${s.idx}, ${phaseLabel(s.phase)}${s.tool ? `, ${human(s.tool)}` : ''}`)}>
                  <span className="fr-ph">{phaseLabel(s.phase)}</span>
                  <span className="fr-tool">{s.tool ? human(s.tool) : s.phase === 'CHECK' ? tr('Citation guard', 'ಆಧಾರ ಕಾವಲು') : s.phase === 'PLAN' ? tr('Plan', 'ಯೋಜನೆ') : tr('Message', 'ಸಂದೇಶ')}</span>
                  {r && r.outcome !== 'no_tool' && <span className={`fr-rep ${r.outcome}`}>{r.outcome === 'same' ? tr('Same today', 'ಇಂದೂ ಅದೇ') : r.outcome === 'differs' ? tr('Differs today', 'ಇಂದು ಭಿನ್ನ') : tr('Not re-run', 'ಮತ್ತೆ ಓಡಿಸಿಲ್ಲ')}</span>}
                  {s.error && <span className="fr-err">{human(s.error)}</span>}
                </button>
              </li>
            )
          })}
        </ol>
        <div className="fr-scrub" aria-hidden><i style={{ width: `${steps.length > 1 ? (at / (steps.length - 1)) * 100 : 100}%` }} /></div>
      </section>

      {cur && (
        <section className="fr-step" aria-live="polite" aria-label={tr(`Step ${cur.idx}`, digits(`ಹಂತ ${cur.idx}`))}>
          <div className="fr-col">
            <h2 className="ov-h">{tr(`Step ${cur.idx} · what the agent did`, digits(`ಹಂತ ${cur.idx} · ಸಹಾಯಕ ಮಾಡಿದ್ದು`))}</h2>
            {cur.thought_summary && <p className="fr-thought">{thought(cur)}</p>}
            {cur.tool ? (
              <>
                <p className="fr-call"><code>{cur.tool}</code>{cur.side_effect && <span className={`fr-fx ${cur.side_effect}`}>{EFFECT(cur.side_effect)}</span>}</p>
                <Pairs data={cur.args} />
              </>
            ) : cur.phase === 'CHECK' ? <p>{tr('Before the answer reaches a person, every rupee and rule in it must trace to a tool result or a cited clause.', 'ಉತ್ತರ ವ್ಯಕ್ತಿಯನ್ನು ತಲುಪುವ ಮೊದಲು, ಅದರಲ್ಲಿನ ಪ್ರತಿ ರೂಪಾಯಿ ಮತ್ತು ನಿಯಮಕ್ಕೆ ಸಾಧನದ ಫಲಿತಾಂಶ ಅಥವಾ ಉಲ್ಲೇಖಿತ ನಿಯಮದ ಆಧಾರ ಇರಬೇಕು.')}</p> : null}
            {(cur.message_en || cur.message_kn) && <div className="fr-msg"><p>{tr(cur.message_en, cur.message_kn || cur.message_en)}</p>{cur.citations.length > 0 && <p>{cur.citations.map(c => <Stamp key={c}>{c}</Stamp>)}</p>}</div>}
          </div>
          <div className="fr-col">
            <h2 className="ov-h">{tr('What it got back', 'ಅದಕ್ಕೆ ಸಿಕ್ಕಿದ್ದು')}</h2>
            {cur.error ? <p className="fr-err-line">{human(cur.error)}</p> : cur.phase === 'CHECK' ? <p className={(cur.result as { ok?: boolean }).ok ? 'fr-ok' : 'fr-err-line'}>{(cur.result as { ok?: boolean }).ok ? tr('Every figure and clause traced', 'ಪ್ರತಿ ಅಂಕಿ ಮತ್ತು ನಿಯಮಕ್ಕೆ ಆಧಾರ ಸಿಕ್ಕಿದೆ') : ((cur.result as { problems?: string[] }).problems ?? []).join('; ')}</p> : <Pairs data={cur.result} mark={repBy.get(cur.idx)?.changed ?? []} />}
            {repBy.get(cur.idx)?.outcome === 'differs' && <p className="fr-diff">{tr('Run again today, this tool gives a different answer for:', 'ಇಂದು ಮತ್ತೆ ಓಡಿಸಿದರೆ ಈ ಸಾಧನ ಇವುಗಳಿಗೆ ಭಿನ್ನ ಉತ್ತರ ನೀಡುತ್ತದೆ:')} {(repBy.get(cur.idx)?.changed ?? []).map(x => human(x)).join(', ')}.</p>}
            {repBy.get(cur.idx)?.outcome === 'not_rerun' && <p className="muted">{tr(`Not run again: this tool ${repBy.get(cur.idx)?.why}.`, `ಮತ್ತೆ ಓಡಿಸಿಲ್ಲ: ಈ ಸಾಧನ ${repBy.get(cur.idx)?.why === 'changes data' ? 'ಮಾಹಿತಿ ಬದಲಿಸುತ್ತದೆ' : 'ಅನುಮೋದನೆ ಬೇಡುತ್ತದೆ'}.`)}</p>}
            <p className="fr-seal"><span>{tr('Seal', 'ಮುದ್ರೆ')}</span><code>{short(cur.seal)}</code>{at > 0 && <><span>{tr('follows', 'ಹಿಂದಿನದು')}</span><code>{short(steps[at - 1].seal)}</code></>}</p>
          </div>
        </section>
      )}

      <section className="fr-actions" aria-label={tr('Check this run', 'ಈ ಓಟ ಪರಿಶೀಲಿಸಿ')}>
        <div>
          <h2 className="ov-h">{tr('Would the agent see the same thing today?', 'ಇಂದು ಸಹಾಯಕನಿಗೆ ಅದೇ ಕಾಣುತ್ತದೆಯೇ?')}</h2>
          {rep ? (
            <p className="fr-rep-line">{rep.summary.differs === 0 ? tr(<>All <b>{rep.summary.reran}</b> read-only tool calls give the same answer today.</>, <>ಓದುವ ಎಲ್ಲಾ <b>{rep.summary.reran}</b> ಸಾಧನ ಕರೆಗಳು ಇಂದೂ ಅದೇ ಉತ್ತರ ನೀಡುತ್ತವೆ.</>) : tr(<><b className="warn">{rep.summary.differs}</b> of {rep.summary.reran} read-only tool calls give a different answer today. The case changed after this run, so its advice may be out of date.</>, <>ಓದುವ {rep.summary.reran} ಸಾಧನ ಕರೆಗಳಲ್ಲಿ <b className="warn">{rep.summary.differs}</b> ಇಂದು ಭಿನ್ನ ಉತ್ತರ ನೀಡುತ್ತವೆ. ಈ ಓಟದ ನಂತರ ಕಡತ ಬದಲಾಗಿದೆ, ಹಾಗಾಗಿ ಅದರ ಸಲಹೆ ಹಳೆಯದಾಗಿರಬಹುದು.</>)} {tr('Tools that change data or need approval are never run again.', 'ಮಾಹಿತಿ ಬದಲಿಸುವ ಅಥವಾ ಅನುಮೋದನೆ ಬೇಕಾದ ಸಾಧನಗಳನ್ನು ಮತ್ತೆ ಎಂದೂ ಓಡಿಸುವುದಿಲ್ಲ.')}</p>
          ) : <p className="muted">{tr('Replay runs each read-only tool again with the same arguments and compares the answer. Tools that change data or need approval are never run again.', 'ಮರು ಓಟ ಓದುವ ಪ್ರತಿ ಸಾಧನವನ್ನು ಅದೇ ವಿವರಗಳೊಂದಿಗೆ ಮತ್ತೆ ಓಡಿಸಿ ಉತ್ತರ ಹೋಲಿಸುತ್ತದೆ. ಮಾಹಿತಿ ಬದಲಿಸುವ ಅಥವಾ ಅನುಮೋದನೆ ಬೇಕಾದ ಸಾಧನಗಳನ್ನು ಮತ್ತೆ ಎಂದೂ ಓಡಿಸುವುದಿಲ್ಲ.')}</p>}
          <div className="fr-btns">
            <button className="btn primary" onClick={replay} disabled={!!busy}><RotateCcw size={16} />{busy === 'replay' ? tr('Replaying…', 'ಮತ್ತೆ ಓಡಿಸುತ್ತಿದೆ…') : rep ? tr('Replay again', 'ಮತ್ತೆ ಓಡಿಸಿ') : tr('Replay the reads', 'ಓದುವಿಕೆಗಳನ್ನು ಮತ್ತೆ ಓಡಿಸಿ')}</button>
            <button className="btn ghost" onClick={exportJson}><Download size={16} />{tr('Export the record', 'ದಾಖಲೆ ರಫ್ತು ಮಾಡಿ')}</button>
            {demo && v?.state === 'intact' && <button className="btn ghost danger" onClick={tamper} disabled={!!busy}><ScanSearch size={16} />{tr('Edit a stored figure (demo)', 'ಉಳಿಸಿದ ಅಂಕಿ ಬದಲಿಸಿ (ಡೆಮೊ)')}</button>}
          </div>
        </div>
        <p className="fr-pack">{tr('Rules in force:', 'ಜಾರಿಯಲ್ಲಿರುವ ನಿಯಮಗಳು:')} <Stamp>{rec.rule_pack.id}</Stamp>{rec.rule_pack.effective_from && <> {tr(`from ${rec.rule_pack.effective_from}`, `${rec.rule_pack.effective_from} ರಿಂದ`)}</>}</p>
      </section>
      {err && <Notice tone="error">{err}</Notice>}

      {runs && runs.length > 1 && (
        <section className="fr-runs" aria-label={tr('Other runs on this case', 'ಈ ಕಡತದ ಇತರ ಓಟಗಳು')}>
          <h2 className="ov-h">{tr('Other runs on this case', 'ಈ ಕಡತದ ಇತರ ಓಟಗಳು')}</h2>
          <ul>{runs.map(r => <li key={r.id}><a href={`#/recorder/${r.id}`} aria-current={r.id === rec.id}>{tr('Run', 'ಓಟ')} #{r.id}</a><span className="muted">{human(r.status)} · {tr(`${r.steps.length} steps`, `${r.steps.length} ಹಂತಗಳು`)}</span></li>)}</ul>
        </section>
      )}
    </div>
  )
}
