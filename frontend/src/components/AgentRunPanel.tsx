import { useState } from 'react'
import { Play } from 'lucide-react'
import { href } from '../lib/app-context'
import { Notice } from './ui'
import { Stamp } from './ledger'
import type { AgentRun, AgentStep } from '../lib/api'
import { useApp } from '../lib/app-context'
import { useI18n } from '../lib/i18n'
import { tr } from '../lib/lang'
import { human } from '../lib/format'

const STATUS = (s: AgentRun['status']) => ({ done: tr('Answered', 'ಉತ್ತರಿಸಿದೆ'), asked: tr('Needs your input', 'ನಿಮ್ಮ ಮಾಹಿತಿ ಬೇಕು'), blocked: tr('Withheld by the citation guard', 'ಆಧಾರ ಪರಿಶೀಲಕ ತಡೆಹಿಡಿದಿದೆ'), failed: tr('Model unavailable', 'ಮಾದರಿ ಲಭ್ಯವಿಲ್ಲ'), step_limit: tr('Stopped at the step limit', 'ಹಂತಗಳ ಮಿತಿಯಲ್ಲಿ ನಿಂತಿದೆ'), running: tr('Running', 'ನಡೆಯುತ್ತಿದೆ') })[s]
const PHASE: Record<string, string> = { PLAN: 'ಯೋಜನೆ', ACT: 'ಕ್ರಿಯೆ', CHECK: 'ಪರಿಶೀಲನೆ', RECOVER: 'ಸರಿಪಡಿಸು', ASK: 'ಕೇಳು', DONE: 'ಮುಗಿಯಿತು' }
export const phaseLabel = (p: string) => tr(p, PHASE[p] ?? p)

/** The agent's one-line note for a step, in the chosen language when the step carries both. */
export const thought = (s: AgentStep) => tr(s.thought_summary ?? '', (s as AgentStep & { thought_summary_kn?: string }).thought_summary_kn || s.thought_summary || '')

function line(s: AgentStep) {
  if (s.tool) return <><code>{human(s.tool)}</code>{s.error ? <span className="err"> → {human(s.error)}</span> : <span className="muted"> → {tr('ok', 'ಸರಿ')}</span>}</>
  if (s.phase === 'CHECK') return s.error ? <span className="err">{String((s.result.problems as string[] | undefined)?.join('; ') ?? s.error)}</span> : <span>{tr('Every figure and clause traced', 'ಪ್ರತಿ ಅಂಕಿ ಮತ್ತು ನಿಯಮಕ್ಕೆ ಆಧಾರ ಸಿಕ್ಕಿದೆ')}</span>
  return <span>{thought(s) || (s.phase === 'ASK' ? tr('Asks the operator (below)', 'ಕಾರ್ಯನಿರ್ವಾಹಕರನ್ನು ಕೇಳುತ್ತದೆ (ಕೆಳಗೆ)') : s.phase === 'DONE' ? tr('Answer (below)', 'ಉತ್ತರ (ಕೆಳಗೆ)') : '')}</span>
}

/** Runs the case agent and shows its trace: each step, the tool it called, and the guarded answer. */
export default function AgentRunPanel({ caseId }: { caseId: number }) {
  const { api, canEdit } = useApp()
  const { lang } = useI18n()
  const [run, setRun] = useState<AgentRun | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  async function start() {
    setBusy(true)
    try { setRun(await api.post<AgentRun>(`/api/cases/${caseId}/agent/run`, { language: lang })); setErr('') } catch (e) { setErr(e instanceof Error ? e.message : tr('Run failed', 'ಸಹಾಯಕ ವಿಫಲವಾಯಿತು')) } finally { setBusy(false) }
  }
  return (
    <section className="panel pad" aria-labelledby="ar-h">
      <div className="panel-head">
        <div><p className="eyebrow">{tr('Agent run', 'ಸಹಾಯಕನ ಕೆಲಸ')}</p><h2 id="ar-h">{tr('Plan, act, check', 'ಯೋಜಿಸು, ಮಾಡು, ಪರಿಶೀಲಿಸು')}</h2></div>
        {canEdit && <button className="btn" onClick={start} disabled={busy}><Play size={15} />{busy ? tr('Running…', 'ನಡೆಯುತ್ತಿದೆ…') : run ? tr('Run again', 'ಮತ್ತೆ ನಡೆಸಿ') : tr('Run the agent', 'ಸಹಾಯಕನನ್ನು ನಡೆಸಿ')}</button>}
      </div>
      <p className="muted">{tr('The agent picks tools; the server runs them. Every rupee in its answer must come from a tool result or a cited clause, or the answer is withheld. It can only request approval, never grant it.', 'ಸಹಾಯಕ ಉಪಕರಣಗಳನ್ನು ಆರಿಸುತ್ತದೆ; ಸರ್ವರ್ ಅವುಗಳನ್ನು ನಡೆಸುತ್ತದೆ. ಉತ್ತರದ ಪ್ರತಿ ರೂಪಾಯಿಗೂ ಉಪಕರಣದ ಫಲಿತಾಂಶ ಅಥವಾ ನಿಯಮದ ಆಧಾರ ಇರಬೇಕು, ಇಲ್ಲದಿದ್ದರೆ ಉತ್ತರವನ್ನು ತಡೆಹಿಡಿಯಲಾಗುತ್ತದೆ. ಅದು ಒಪ್ಪಿಗೆ ಕೇಳಬಹುದು, ಎಂದೂ ನೀಡಲಾರದು.')}</p>
      {err && <Notice tone="error">{err}</Notice>}
      {run && <>
        <ol className="trace">
          {run.steps.map(s => <li key={`${s.idx}-${s.phase}`}><span className="idx">{s.idx}</span><span className={`ph ph-${s.phase}`}>{phaseLabel(s.phase)}</span><span>{line(s)}</span></li>)}
        </ol>
        <div className={`run-answer${run.status === 'blocked' ? ' blocked' : ''}`}>
          <p className="eyebrow">{STATUS(run.status)} · {human(run.provider)}</p>
          {lang === 'kn' ? <p lang="kn">{run.message_kn || run.message_en}</p> : <p lang="en">{run.message_en}</p>}
          {run.citations.length > 0 && <p>{run.citations.map(c => <Stamp key={c}>{c}</Stamp>)}</p>}
          <p><a className="link-btn" href={href({ name: 'recorder', runId: run.id })}>{tr('Open in the flight recorder: replay it and check its seal', 'ಹಾರಾಟ ದಾಖಲೆಯಲ್ಲಿ ತೆರೆಯಿರಿ: ಮರುಪರಿಶೀಲಿಸಿ, ಮುದ್ರೆ ನೋಡಿ')}</a></p>
        </div>
      </>}
    </section>
  )
}
