import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Send, Volume2, ClipboardCheck, ExternalLink } from 'lucide-react'
import AgentRunPanel from '../components/AgentRunPanel'
import { CasePicker, Empty, HowItWorks, Notice, PageHead, Skeleton, Tag, TabPanel, Tabs, useTab, type TabItem } from '../components/ui'
import { type AgentPlan, type RecoveryTask } from '../lib/api'
import { href, useApp } from '../lib/app-context'
import { useI18n } from '../lib/i18n'
import { inr, human } from '../lib/format'
import { digits, tr } from '../lib/lang'
import { sameOrigin, speak as speakVoice, startRecording, stopSpeaking, viaApi, type Gender, type Recording, type VoiceSource } from '../lib/voice'

const TABS = ['review', 'agent', 'intake', 'schemes', 'budget', 'tasks', 'lab'] as const
type Tab = typeof TABS[number]

export default function Intelligence({ initialCase }: { initialCase?: number }) {
  const { cases, isAdmin } = useApp()
  const { t } = useI18n()
  const [caseId, setCaseId] = useState<number | null>(initialCase ?? null)
  const [tab, setTab] = useTab(TABS, 'review')
  useEffect(() => { if (!caseId && cases[0]) setCaseId(cases[0].id) }, [cases, caseId])
  const items: TabItem<Tab>[] = [
    { key: 'review', label: tr('Case review', 'ಕಡತ ಪರಿಶೀಲನೆ') },
    { key: 'agent', label: tr('Agent run', 'ಸಹಾಯಕನ ಓಟ') },
    { key: 'intake', label: tr('Voice intake', 'ಧ್ವನಿ ನೋಂದಣಿ') },
    { key: 'schemes', label: tr('Schemes', 'ಯೋಜನೆಗಳು') },
    { key: 'budget', label: tr('Budget estimate', 'ಬಜೆಟ್ ಅಂದಾಜು') },
    { key: 'tasks', label: tr('Follow-up tasks', 'ಮುಂದಿನ ಕೆಲಸಗಳು') },
    ...(isAdmin ? [{ key: 'lab' as const, label: tr('Safety checks', 'ಸುರಕ್ಷತಾ ಪರಿಶೀಲನೆ') }] : []),
  ]
  const needCase = <div className="panel"><Empty title={t('common.selectCase')} /></div>

  return (
    <div className="intel">
      <PageHead eyebrow={tr('Decision support', 'ನಿರ್ಧಾರ ನೆರವು')} title={t('intel.title')} lead={t('intel.lead')} actions={<CasePicker cases={cases} value={caseId} onChange={setCaseId} />} />
      <Tabs label={tr('Decision support tools', 'ನಿರ್ಧಾರ ನೆರವಿನ ಸಾಧನಗಳು')} items={items} value={tab} onChange={setTab} />
      <TabPanel id={tab}>
        {tab === 'review' && (caseId ? <><CaseAnalysis key={caseId} caseId={caseId} /><HowItWorks><p>{t('banner.intel')}</p></HowItWorks></> : needCase)}
        {tab === 'agent' && (caseId ? <AgentRunPanel key={`run-${caseId}`} caseId={caseId} /> : needCase)}
        {tab === 'intake' && <section className="intel-tools panel"><Intake /></section>}
        {tab === 'schemes' && <section className="panel"><Schemes /></section>}
        {tab === 'budget' && (caseId ? <section className="panel"><Budget caseId={caseId} /></section> : needCase)}
        {tab === 'tasks' && (caseId ? <section className="panel"><Tasks caseId={caseId} /></section> : needCase)}
        {tab === 'lab' && isAdmin && <section className="panel"><Lab /></section>}
      </TabPanel>
    </div>
  )
}

function CaseAnalysis({ caseId }: { caseId: number }) {
  const { api, cases, demo } = useApp()
  const c = cases.find(x => x.id === caseId)
  const [plan, setPlan] = useState<AgentPlan | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  async function run() { setBusy(true); try { setPlan(await api.get<AgentPlan>(`/api/cases/${caseId}/agent-plan`)); setErr('') } catch (e) { setErr(e instanceof Error ? e.message : tr('Analysis failed', 'ವಿಶ್ಲೇಷಣೆ ವಿಫಲವಾಯಿತು')) } finally { setBusy(false) } }
  // In the demo the review is a local rules run, so show its findings straight away instead of an empty panel.
  useEffect(() => { if (demo) void run() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="analysis" aria-labelledby="an-h">
      <div className="analysis-head">
        <div><p className="eyebrow">{tr('Case analysis', 'ಕಡತ ವಿಶ್ಲೇಷಣೆ')}</p><h2 id="an-h">{c?.beneficiary_name ?? tr(`Case #${caseId}`, digits(`ಕಡತ #${caseId}`))}</h2>{c && <p className="muted">{c.village}, {c.taluk} · <a href={href({ name: 'case', id: caseId })}>{tr('open case file', 'ಕಡತ ತೆರೆಯಿರಿ')}</a></p>}</div>
        <button className="btn primary" onClick={run} disabled={busy}><ClipboardCheck size={16} />{busy ? tr('Reviewing records…', 'ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದೆ…') : plan ? tr('Review again', 'ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ') : tr('Review this case', 'ಈ ಕಡತ ಪರಿಶೀಲಿಸಿ')}</button>
      </div>
      {err && <Notice tone="error">{err}</Notice>}
      {!plan ? <p className="muted">{tr('Runs four checks — documents, finance, construction and blockers — and lists recommended actions with the records behind them. Each run is written to the audit trail.', 'ನಾಲ್ಕು ಪರಿಶೀಲನೆಗಳನ್ನು ನಡೆಸುತ್ತದೆ — ದಾಖಲೆಗಳು, ಹಣಕಾಸು, ನಿರ್ಮಾಣ ಮತ್ತು ಅಡೆತಡೆಗಳು — ಮತ್ತು ಸೂಚಿತ ಕ್ರಮಗಳನ್ನು ಅವುಗಳ ಆಧಾರ ದಾಖಲೆಗಳೊಂದಿಗೆ ಪಟ್ಟಿ ಮಾಡುತ್ತದೆ. ಪ್ರತಿ ಓಟ ಲೆಕ್ಕಪರಿಶೋಧನೆ ದಾಖಲೆಯಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.')}</p> : (
        <div className="analysis-grid">
          <div className="analysis-actions">
            <h3>{tr('Recommended next steps', 'ಸೂಚಿತ ಮುಂದಿನ ಹೆಜ್ಜೆಗಳು')}</h3>
            {plan.case_manager.priority_actions.length === 0 ? <p className="muted">{tr('No open actions found.', 'ಬಾಕಿ ಕ್ರಮಗಳಿಲ್ಲ.')}</p> : (
              <ol className="insight-list">
                {plan.case_manager.priority_actions.map((a, i) => (
                  <li key={i} className={`ins-${a.priority}`}>
                    <span className="ins-pri">{human(a.priority)}</span>
                    <div><b>{a.action}</b><p>{a.reason}</p>{a.evidence.length > 0 && <small>{tr('Evidence', 'ಆಧಾರ')}: {a.evidence.join(', ')}</small>}<small className="ins-src">{tr(`from ${human(a.agent)}`, `${human(a.agent)} ಇಂದ`)}</small></div>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div className="analysis-checks">
            <h3>{tr('Checks run', 'ನಡೆಸಿದ ಪರಿಶೀಲನೆಗಳು')}</h3>
            <ul className="check-grid">
              {plan.case_manager.specialists.map(s => (
                <li key={s.agent} className={s.status === 'no_action' ? 'ok' : 'attn'}>
                  <b>{tr(s.agent.replace('_agent', '').replace('_', ' '), human(s.agent))}</b>
                  <span>{s.status === 'no_action' ? tr('✓ nothing found', '✓ ಏನೂ ಕಂಡಿಲ್ಲ') : tr(`${s.recommended_actions.length} to review`, digits(`${s.recommended_actions.length} ಪರಿಶೀಲಿಸಬೇಕು`))}</span>
                </li>
              ))}
            </ul>
            <div className="gate"><b>{tr('Human approval required for', 'ಇವುಗಳಿಗೆ ವ್ಯಕ್ತಿಯ ಅನುಮೋದನೆ ಬೇಕು')}</b><ul>{plan.approval_gate.required_for.map(r => <li key={r}>{human(r)}</li>)}</ul></div>
            <p className="fine">{plan.disclaimer} · {plan.agent_version}</p>
          </div>
        </div>
      )}
    </section>
  )
}

const VOICE_NOTE = (v: VoiceSource) => ({
  recorded: tr('Voice: pre-recorded, expressive prompt', 'ಧ್ವನಿ: ಮೊದಲೇ ಧ್ವನಿಮುದ್ರಿಸಿದ ಪ್ರಶ್ನೆ'),
  bhashini: tr('Voice: Bhashini (Indian-language speech)', 'ಧ್ವನಿ: ಭಾಷಿಣಿ (ಭಾರತೀಯ ಭಾಷೆಗಳ ಧ್ವನಿ)'),
  browser: tr("Voice: this device's built-in voice", 'ಧ್ವನಿ: ಈ ಸಾಧನದ ಸ್ವಂತ ಧ್ವನಿ'),
  none: tr('No natural voice for this language on this device, so the question is shown as text only.', 'ಈ ಸಾಧನದಲ್ಲಿ ಈ ಭಾಷೆಗೆ ಸಹಜ ಧ್ವನಿ ಇಲ್ಲ, ಹಾಗಾಗಿ ಪ್ರಶ್ನೆಯನ್ನು ಪಠ್ಯವಾಗಿ ಮಾತ್ರ ತೋರಿಸಲಾಗಿದೆ.'),
})[v]

function Intake() {
  const { api, demo } = useApp()
  const [bhashini, setBhashini] = useState(false)
  const [gender, setGender] = useState<Gender>(() => { try { return (localStorage.getItem('mm_voice') as Gender) || 'female' } catch { return 'female' } })
  const [autoRead, setAutoRead] = useState(true)
  const [voiceUsed, setVoiceUsed] = useState<VoiceSource | null>(null)
  const [recording, setRecording] = useState<Recording | null>(null)
  const [hearing, setHearing] = useState(false)
  const fetcher = demo ? sameOrigin : viaApi(api.raw)
  useEffect(() => {
    fetcher('/api/speech/status').then(r => (r.ok ? r.json() : { bhashini: false })).then(d => setBhashini(Boolean(d.bhashini))).catch(() => setBhashini(false))
  }, [demo, api]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { try { localStorage.setItem('mm_voice', gender) } catch { /* private mode */ } }, [gender])
  useEffect(() => () => stopSpeaking(), [])
  const [language, setLanguage] = useState<'kn' | 'en' | 'te'>('kn')
  const [session, setSession] = useState('')
  const [chat, setChat] = useState<Array<{ role: 'assistant' | 'user'; text: string }>>([])
  const [fields, setFields] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)
  const [note, setNote] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [chat])
  const w = window as unknown as { SpeechRecognition?: new () => SpeechLike; webkitSpeechRecognition?: new () => SpeechLike }
  const Speech = w.SpeechRecognition ?? w.webkitSpeechRecognition
  const bcp = language === 'kn' ? 'kn-IN' : language === 'te' ? 'te-IN' : 'en-IN'

  async function start() {
    try { const d = await api.post<{ session_token: string; message: string }>('/api/intelligence/intake', { language }); setSession(d.session_token); setChat([{ role: 'assistant', text: d.message }]); setFields({}); setDone(false) } catch (e) { setNote(e instanceof Error ? e.message : tr('Could not start', 'ಆರಂಭಿಸಲು ಆಗಲಿಲ್ಲ')) }
  }
  async function send(text = msg) {
    if (!session || !text.trim()) return
    setChat(c => [...c, { role: 'user', text }]); setMsg('')
    try { const d = await api.post<{ message: string; fields: Record<string, string>; status: string }>(`/api/intelligence/intake/${session}/message`, { message: text }); setChat(c => [...c, { role: 'assistant', text: d.message }]); setFields(d.fields || {}); if (d.status === 'completed') setDone(true) } catch (e) { setNote(e instanceof Error ? e.message : 'Message failed') }
  }
  async function speak(text: string) { setVoiceUsed(await speakVoice(text, language, { fetcher, bhashini, gender })) }
  const lastAssistant = [...chat].reverse().find(m => m.role === 'assistant')?.text
  useEffect(() => { if (autoRead && lastAssistant) void speak(lastAssistant) }, [lastAssistant]) // eslint-disable-line react-hooks/exhaustive-deps

  async function listen() {
    if (bhashini && 'MediaRecorder' in window) {
      if (recording) {
        setRecording(null); setHearing(true)
        try {
          const audio = await recording.stop()
          const r = await fetcher('/api/speech/asr', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ audio_base64: audio, language }) })
          if (!r.ok) throw new Error(String(r.status))
          const d = (await r.json()) as { text: string }
          if (d.text) setMsg(d.text); else setNote(tr('Could not hear an answer. Please try again or type it.', 'ಉತ್ತರ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.'))
        } catch { setNote(tr('Could not transcribe. Please try again or type the answer.', 'ಬರಹಕ್ಕೆ ಇಳಿಸಲು ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಉತ್ತರ ಟೈಪ್ ಮಾಡಿ.')) } finally { setHearing(false) }
        return
      }
      stopSpeaking()
      try { setRecording(await startRecording()) } catch { setNote(tr('Microphone permission is needed to answer by voice.', 'ಧ್ವನಿಯಲ್ಲಿ ಉತ್ತರಿಸಲು ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ಬೇಕು.')) }
      return
    }
    if (!Speech) return
    const rec = new Speech(); rec.lang = bcp
    rec.onresult = ev => setMsg(ev.results[0][0].transcript)
    const isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent) || /iphone|ipad/i.test(navigator.userAgent)
    rec.onerror = ev => setNote(isSafari && language !== 'en'
      ? tr("Safari and iPhone browsers can't understand Kannada or Telugu speech. Open this page in Chrome on a laptop or Android phone, or type the answer.", 'Safari ಮತ್ತು iPhone ಬ್ರೌಸರ್‌ಗಳು ಕನ್ನಡ ಅಥವಾ ತೆಲುಗು ಮಾತನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವುದಿಲ್ಲ. ಈ ಪುಟವನ್ನು ಲ್ಯಾಪ್‌ಟಾಪ್ ಅಥವಾ Android ಫೋನ್‌ನ Chrome ನಲ್ಲಿ ತೆರೆಯಿರಿ, ಅಥವಾ ಉತ್ತರ ಟೈಪ್ ಮಾಡಿ.')
      : ev?.error === 'service-not-allowed'
      ? tr("This browser can't recognise speech in this language. Try Chrome, or type the answer.", 'ಈ ಬ್ರೌಸರ್ ಈ ಭಾಷೆಯ ಮಾತನ್ನು ಗುರುತಿಸಲು ಆಗದು. Chrome ಪ್ರಯತ್ನಿಸಿ, ಅಥವಾ ಉತ್ತರ ಟೈಪ್ ಮಾಡಿ.')
      : ev?.error === 'not-allowed'
      ? tr('Microphone permission was refused. Click the icon left of the address bar, allow the microphone, and reload.', 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ವಿಳಾಸ ಪಟ್ಟಿಯ ಎಡಗಡೆಯ ಚಿಹ್ನೆ ಒತ್ತಿ, ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿಸಿ, ಮತ್ತೆ ತೆರೆಯಿರಿ.')
      : language === 'en' ? tr('Voice input failed. Please type instead.', 'ಧ್ವನಿ ಉತ್ತರ ವಿಫಲವಾಯಿತು. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ.')
      : tr("This browser can't recognise Kannada or Telugu speech on its own (Safari can't). It will work once Bhashini is connected; for now, type the answer or use Chrome.", 'ಈ ಬ್ರೌಸರ್ ತಾನಾಗಿ ಕನ್ನಡ ಅಥವಾ ತೆಲುಗು ಮಾತನ್ನು ಗುರುತಿಸದು (Safari ಗುರುತಿಸದು). ಭಾಷಿಣಿ ಸಂಪರ್ಕವಾದ ಮೇಲೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ; ಸದ್ಯಕ್ಕೆ ಉತ್ತರ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ Chrome ಬಳಸಿ.'))
    rec.start()
  }
  const canListen = (bhashini && 'MediaRecorder' in window) || !!Speech

  return (
    <div className="intake">
      <div className="intake-side">
        <p>{tr("A guided conversation to collect household details in the family's language. An operator reviews the answers before any case is created.", 'ಕುಟುಂಬದ ಭಾಷೆಯಲ್ಲಿ ಮನೆಯ ವಿವರ ಸಂಗ್ರಹಿಸುವ ಮಾರ್ಗದರ್ಶಿತ ಮಾತುಕತೆ. ಕಡತ ರಚಿಸುವ ಮೊದಲು ಸಿಬ್ಬಂದಿ ಉತ್ತರಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ.')}</p>
        <label className="field"><span>{tr('Language', 'ಭಾಷೆ')}</span><select value={language} onChange={e => setLanguage(e.target.value as 'kn')} disabled={!!session && !done}><option value="kn">{tr('Kannada', 'ಕನ್ನಡ')}</option><option value="en">{tr('English', 'ಇಂಗ್ಲಿಷ್')}</option><option value="te">{tr('Telugu', 'ತೆಲುಗು')}</option></select></label>
        <button className="btn primary" onClick={start}>{session ? tr('Start over', 'ಮತ್ತೆ ಆರಂಭಿಸಿ') : tr('Start conversation', 'ಮಾತುಕತೆ ಆರಂಭಿಸಿ')}</button>
        <label className="field"><span>{tr('Voice', 'ಧ್ವನಿ')}</span><select value={gender} onChange={e => setGender(e.target.value as Gender)}><option value="female">{tr('Female', 'ಮಹಿಳಾ ಧ್ವನಿ')}</option><option value="male">{tr('Male', 'ಪುರುಷ ಧ್ವನಿ')}</option></select></label>
        <label className="check"><input type="checkbox" checked={autoRead} onChange={e => setAutoRead(e.target.checked)} /> {tr('Read each question aloud', 'ಪ್ರತಿ ಪ್ರಶ್ನೆಯನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಿ')}</label>
        <p className="fine">
          {bhashini
            ? <><Tag tone="confirmed">{tr('Bhashini connected', 'ಭಾಷಿಣಿ ಸಂಪರ್ಕದಲ್ಲಿದೆ')}</Tag> {tr("Speech is recognised and spoken by Bhashini, the Government of India's language platform. Audio is processed in memory and never stored.", 'ಭಾರತ ಸರ್ಕಾರದ ಭಾಷಾ ವೇದಿಕೆ ಭಾಷಿಣಿ ಮಾತನ್ನು ಗುರುತಿಸುತ್ತದೆ ಮತ್ತು ಮಾತನಾಡುತ್ತದೆ. ಧ್ವನಿಯನ್ನು ಮೆಮೊರಿಯಲ್ಲಿ ಮಾತ್ರ ಸಂಸ್ಕರಿಸಲಾಗುತ್ತದೆ, ಎಂದೂ ಉಳಿಸುವುದಿಲ್ಲ.')}</>
            : tr("Speech recognition is off here. Questions are read from recorded Kannada prompts, or in this device's own voice.", 'ಇಲ್ಲಿ ಮಾತು ಗುರುತಿಸುವಿಕೆ ಆಫ್ ಆಗಿದೆ. ಪ್ರಶ್ನೆಗಳನ್ನು ಧ್ವನಿಮುದ್ರಿತ ಕನ್ನಡ ಪ್ರಶ್ನೆಗಳಿಂದ ಅಥವಾ ಈ ಸಾಧನದ ಸ್ವಂತ ಧ್ವನಿಯಲ್ಲಿ ಓದಲಾಗುತ್ತದೆ.')}
        </p>
        {voiceUsed && <p className="fine">{VOICE_NOTE(voiceUsed)}</p>}
        {note && <Notice tone="warn" onClose={() => setNote('')}>{note}</Notice>}
      </div>
      <div className="intake-chat">
        {!session ? <Empty mood="calm" title={tr('Start a conversation to begin intake.', 'ನೋಂದಣಿ ಆರಂಭಿಸಲು ಮಾತುಕತೆ ಆರಂಭಿಸಿ.')} /> : (
          <>
            <div className="chat" aria-live="polite">
              {chat.map((m, i) => (
                <div key={i} className={`bubble ${m.role}`} lang={m.role === 'assistant' ? language : undefined}>
                  {m.text}
                  {m.role === 'assistant' && <button className="bubble-play" onClick={() => void speak(m.text)} aria-label={tr('Read aloud', 'ಗಟ್ಟಿಯಾಗಿ ಓದಿ')}><Volume2 size={14} /></button>}
                </div>
              ))}
              <div ref={end} />
            </div>
            {!done && (
              <form className="chat-input" onSubmit={e => { e.preventDefault(); void send() }}>
                {canListen ? <button type="button" className={`icon-btn${recording ? ' recording' : ''}`} onClick={() => void listen()} disabled={hearing} aria-pressed={!!recording} aria-label={recording ? tr('Stop and use this answer', 'ನಿಲ್ಲಿಸಿ, ಈ ಉತ್ತರ ಬಳಸಿ') : tr('Speak your answer', 'ನಿಮ್ಮ ಉತ್ತರ ಹೇಳಿ')}>{recording ? <Square size={16} /> : <Mic size={18} />}</button> : <span className="muted tiny">{tr('Voice not available in this browser', 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ')}</span>}
                <input value={msg} onChange={e => setMsg(e.target.value)} placeholder={recording ? tr('Listening… press stop when done', 'ಕೇಳುತ್ತಿದೆ… ಮುಗಿದಾಗ ನಿಲ್ಲಿಸಿ ಒತ್ತಿ') : hearing ? tr('Writing down what you said…', 'ನೀವು ಹೇಳಿದ್ದನ್ನು ಬರೆಯುತ್ತಿದೆ…') : tr('Type or speak the answer', 'ಉತ್ತರ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಹೇಳಿ')} aria-label={tr('Answer', 'ಉತ್ತರ')} />
                <button className="icon-btn primary" aria-label={tr('Send', 'ಕಳುಹಿಸಿ')}><Send size={16} /></button>
              </form>
            )}
            {Object.keys(fields).length > 0 && (
              <div className="intake-fields"><b>{tr('Collected so far — needs operator review', 'ಇದುವರೆಗೆ ಸಂಗ್ರಹಿಸಿದ್ದು — ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲನೆ ಬೇಕು')}</b><dl className="kv">{Object.entries(fields).map(([k, v]) => <div key={k}><dt>{human(k)}</dt><dd>{v || '—'}</dd></div>)}</dl></div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
type SpeechLike = { lang: string; start: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onerror: (e?: { error?: string }) => void }

function Schemes() {
  const { api } = useApp()
  const [items, setItems] = useState<Array<{ code: string; name: string; level: string; type: string; source_url: string; documents_common: string[]; note: string }> | null>(null)
  useEffect(() => { api.get<{ items: typeof items }>('/api/intelligence/schemes').then(d => setItems(d.items)).catch(() => setItems([])) }, [api])
  if (!items) return <Skeleton lines={4} />
  return (
    <div>
      <p className="muted">{tr('Reference material with official links. Mane Maarga does not decide eligibility or benefit amounts.', 'ಅಧಿಕೃತ ಕೊಂಡಿಗಳೊಂದಿಗಿನ ಮಾಹಿತಿ. ಅರ್ಹತೆ ಅಥವಾ ಸೌಲಭ್ಯದ ಮೊತ್ತವನ್ನು ಮನೆ ಮಾರ್ಗ ನಿರ್ಧರಿಸುವುದಿಲ್ಲ.')}</p>
      <ul className="schemes">
        {items.map(s => (
          <li key={s.code}>
            <div className="scheme-top"><Tag>{human(s.level)}</Tag><code>{s.code}</code></div>
            <h3>{s.name}</h3><p className="muted">{s.type}</p>
            <p className="tiny"><b>{tr('Commonly asked for:', 'ಸಾಮಾನ್ಯವಾಗಿ ಕೇಳುವುದು:')}</b> {s.documents_common.join(', ')}</p>
            <a href={s.source_url} target="_blank" rel="noreferrer" className="link-btn">{tr('Official source', 'ಅಧಿಕೃತ ಮೂಲ')} <ExternalLink size={13} /></a>
            <p className="fine">{s.note}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Budget({ caseId }: { caseId: number }) {
  const { api, canEdit } = useApp()
  const [b, setB] = useState({ built_up_sqft: 300, quality_tier: 'standard', contingency_percent: 8, labor_percent: 35, materials_percent: 55, other_percent: 10 })
  const [res, setRes] = useState<{ estimated_total: number; allocation: Record<string, number>; confirmed_funding: number; funding_gap: number; warnings: string[]; assumptions: { indicative_cost_per_sqft: number } } | null>(null)
  const [err, setErr] = useState('')
  async function run() { try { setRes(await api.post(`/api/cases/${caseId}/budget-plan`, b)); setErr('') } catch (e) { setErr(e instanceof Error ? e.message : tr('Failed', 'ವಿಫಲವಾಯಿತು')) } }
  return (
    <div className="budget">
      <div className="grid-3 compact">
        <label className="field"><span>{tr('Built-up area (sq ft)', 'ನಿರ್ಮಿತ ವಿಸ್ತೀರ್ಣ (ಚ.ಅಡಿ)')}</span><input type="number" min="101" value={b.built_up_sqft} onChange={e => setB({ ...b, built_up_sqft: Number(e.target.value) })} /></label>
        <label className="field"><span>{tr('Finish', 'ಮುಕ್ತಾಯದ ಮಟ್ಟ')}</span><select value={b.quality_tier} onChange={e => setB({ ...b, quality_tier: e.target.value })}><option value="basic">{tr('Basic', 'ಮೂಲ')}</option><option value="standard">{tr('Standard', 'ಸಾಮಾನ್ಯ')}</option><option value="improved">{tr('Improved', 'ಉತ್ತಮ')}</option></select></label>
        <label className="field"><span>{tr('Contingency %', 'ಅನಿರೀಕ್ಷಿತ ಖರ್ಚು %')}</span><input type="number" min="0" max="25" value={b.contingency_percent} onChange={e => setB({ ...b, contingency_percent: Number(e.target.value) })} /></label>
      </div>
      {canEdit ? <button className="btn ghost small" onClick={run}>{tr('Estimate', 'ಅಂದಾಜಿಸಿ')}</button> : <p className="muted">{tr('Read-only access', 'ಓದಲು ಮಾತ್ರ ಅನುಮತಿ')}</p>}
      {err && <Notice tone="error">{err}</Notice>}
      {res && (
        <div className="budget-out">
          <p className="fin-big">{inr(res.estimated_total)}<small>{tr(`indicative total at ${inr(res.assumptions.indicative_cost_per_sqft)}/sq ft`, `ಚ.ಅಡಿಗೆ ${inr(res.assumptions.indicative_cost_per_sqft)} ದರದಲ್ಲಿ ಸೂಚಕ ಒಟ್ಟು`)}</small></p>
          <dl className="fin-rows">{Object.entries(res.allocation).map(([k, v]) => <div key={k}><dt>{human(k)}</dt><dd>{inr(v)}</dd></div>)}<div className="ledger-gap"><dt>{tr(`Gap against confirmed funding (${inr(res.confirmed_funding)})`, `ಖಚಿತ ಹಣಕ್ಕೆ (${inr(res.confirmed_funding)}) ಎದುರು ಕೊರತೆ`)}</dt><dd>{inr(res.funding_gap)}</dd></div></dl>
          {res.warnings.map(w => <p key={w} className="fine">{w}</p>)}
        </div>
      )}
    </div>
  )
}

function Tasks({ caseId }: { caseId: number }) {
  const { api, canEdit } = useApp()
  const { t } = useI18n()
  const [tasks, setTasks] = useState<RecoveryTask[] | null>(null)
  const [title, setTitle] = useState('')
  const load = () => api.get<RecoveryTask[]>(`/api/cases/${caseId}/recovery-tasks`).then(setTasks).catch(() => setTasks([]))
  useEffect(() => { void load() }, [caseId]) // eslint-disable-line react-hooks/exhaustive-deps
  async function add() { if (!title.trim()) return; await api.post(`/api/cases/${caseId}/recovery-tasks`, { title, category: 'follow_up' }); setTitle(''); void load() }
  async function update(id: number, status: string) { await api.patch(`/api/recovery-tasks/${id}`, { status }); void load() }
  if (!tasks) return <Skeleton lines={3} />
  return (
    <div>
      {canEdit && <form className="chat-input" onSubmit={e => { e.preventDefault(); void add() }}><input value={title} onChange={e => setTitle(e.target.value)} placeholder={tr('e.g. Collect RTC copy from the village accountant', 'ಉದಾ. ಗ್ರಾಮ ಲೆಕ್ಕಿಗರಿಂದ ಆರ್‌ಟಿಸಿ ಪ್ರತಿ ಪಡೆಯಿರಿ')} aria-label={tr('New task', 'ಹೊಸ ಕೆಲಸ')} /><button className="btn ghost small">{tr('Add task', 'ಕೆಲಸ ಸೇರಿಸಿ')}</button></form>}
      {tasks.length === 0 ? <p className="muted">{tr('No follow-up tasks for this case.', 'ಈ ಕಡತಕ್ಕೆ ಮುಂದಿನ ಕೆಲಸಗಳಿಲ್ಲ.')}</p> : (
        <ul className="src-list">{tasks.map(tk => (
          <li key={tk.id}><span><b>{tk.title}</b><small>{human(tk.category)}{tk.description ? ` · ${tk.description}` : ''}</small></span>
            {canEdit ? <select aria-label={tr(`Status of ${tk.title}`, `${tk.title} ಸ್ಥಿತಿ`)} value={tk.status} onChange={e => update(tk.id, e.target.value)}>{['open', 'in_progress', 'blocked', 'completed', 'cancelled'].map(s => <option key={s} value={s}>{t(`task.${s}` as never)}</option>)}</select> : <Tag>{t(`task.${tk.status}` as never)}</Tag>}
          </li>))}
        </ul>
      )}
    </div>
  )
}

function Lab() {
  const { api } = useApp()
  const [res, setRes] = useState<{ passed: number; score: number; cases: Array<{ name: string; expected: string; actual: string }>; note: string } | null>(null)
  return (
    <div>
      <p className="muted">{tr('Five fixed safety scenarios: missing documents, proposed money, withdrawn consent, eligibility claims and approval gates.', 'ಐದು ಸ್ಥಿರ ಸುರಕ್ಷತಾ ಸನ್ನಿವೇಶಗಳು: ಇಲ್ಲದ ದಾಖಲೆಗಳು, ಪ್ರಸ್ತಾಪಿತ ಹಣ, ಹಿಂಪಡೆದ ಒಪ್ಪಿಗೆ, ಅರ್ಹತೆಯ ಹೇಳಿಕೆಗಳು ಮತ್ತು ಅನುಮೋದನೆ ದ್ವಾರಗಳು.')}</p>
      <Notice tone="warn">{tr('Prototype: these scenarios return fixed results and are not yet executed against the rules engine. The real coverage is the backend test suite.', 'ಮಾದರಿ: ಈ ಸನ್ನಿವೇಶಗಳು ಸ್ಥಿರ ಫಲಿತಾಂಶ ನೀಡುತ್ತವೆ, ಇನ್ನೂ ನಿಯಮ ಯಂತ್ರದ ಮೇಲೆ ನಡೆಸಿಲ್ಲ. ನಿಜವಾದ ಪರಿಶೀಲನೆ ಬ್ಯಾಕೆಂಡ್ ಪರೀಕ್ಷಾ ಸಂಗ್ರಹದಲ್ಲಿದೆ.')}</Notice>
      <button className="btn ghost small" onClick={() => api.post<typeof res>('/api/intelligence/evaluation/synthetic').then(setRes)}>{tr('Run safety checks', 'ಸುರಕ್ಷತಾ ಪರಿಶೀಲನೆ ನಡೆಸಿ')}</button>
      {res && <ul className="src-list">{res.cases.map(x => <li key={x.name}><span><b>{human(x.name)}</b><small>{tr('expected', 'ನಿರೀಕ್ಷಿತ')} {human(x.expected)}</small></span><Tag tone={x.expected === x.actual ? 'confirmed' : 'warn'}>{x.expected === x.actual ? tr('pass', 'ಸರಿ') : tr('fail', 'ತಪ್ಪು')}</Tag></li>)}</ul>}
    </div>
  )
}
