/* A field officer's day: every pinned plot on one map, what each family needs from a visit,
   and the shortest order to see the ones you choose, handed to Google Maps for the roads. */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Camera, ClipboardCheck, LocateFixed, Navigation, Route } from 'lucide-react'
import { Notice, Skeleton } from './ui'
import { fmtDistance, plotOf } from './PlotPanel'
import type { CaseItem, Evidence, Stage } from '../lib/api'
import { useApp } from '../lib/app-context'
import { distanceM } from '../lib/photo-check'
import { mapsLegs, routeLength, visitOrder, type TravelMode } from '../lib/route'
import type { LatLon, MapStop } from './PlotMap'
import { digits, stage as stg, tr } from '../lib/lang'

const PlotMap = lazy(() => import('./PlotMap'))

type Need = { tone: MapStop['tone']; text: string }

/** What a plot needs today, from its stages and photos. Only "urgent" and "visit" need someone on site. */
function needOf(c: CaseItem, stages: Stage[], evidence: Evidence[]): Need {
  if (c.status === 'completed') return { tone: 'none', text: tr('Keys handed over', 'ಕೀಲಿ ಹಸ್ತಾಂತರಿಸಲಾಗಿದೆ') }
  if (!stages.length) return c.status === 'intake' ? { tone: 'visit', text: tr('First visit: documents and consent', 'ಮೊದಲ ಭೇಟಿ: ದಾಖಲೆಗಳು ಮತ್ತು ಒಪ್ಪಿಗೆ') } : { tone: 'visit', text: tr('Site check before building starts', 'ನಿರ್ಮಾಣ ಆರಂಭಕ್ಕೆ ಮೊದಲು ಸ್ಥಳ ಪರಿಶೀಲನೆ') }
  const open = stages.filter(s => !['verified', 'completed'].includes(s.status))
  const name = (s: Stage) => tr(s.stage_name.toLowerCase(), stg(s.stage_name))
  for (const s of open) {
    const ev = evidence.filter(e => e.stage_id === s.id)
    const flagged = ev.find(e => e.verification_status === 'pending_review' && (e.checks?.flags.length ?? 0) > 0)
    if (flagged) return { tone: 'urgent', text: tr(`Check on site: the ${name(s)} photo has ${flagged.checks!.flags.length} warning${flagged.checks!.flags.length > 1 ? 's' : ''}`, `ಸ್ಥಳದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ: ${name(s)} ಫೋಟೋಗೆ ${digits(String(flagged.checks!.flags.length))} ಎಚ್ಚರಿಕೆ`) }
  }
  for (const s of open) {
    const ev = evidence.filter(e => e.stage_id === s.id)
    if (!ev.some(e => ['pending_review', 'accepted'].includes(e.verification_status))) {
      const retake = ev.find(e => e.verification_status === 'retake')
      if (retake) return { tone: 'urgent', text: tr(`Retake the ${name(s)} photo${retake.review_note ? `: ${retake.review_note}` : ''}`, `${name(s)} ಫೋಟೋವನ್ನು ಮತ್ತೆ ತೆಗೆಯಿರಿ${retake.review_note ? `: ${retake.review_note}` : ''}`) }
    }
  }
  const blocked = open.find(s => s.status === 'blocked')
  if (blocked) return { tone: 'visit', text: tr(`The ${name(blocked)} is on hold: find out why`, `${name(blocked)} ತಡೆಹಿಡಿಯಲಾಗಿದೆ: ಕಾರಣ ತಿಳಿಯಿರಿ`) }
  const working = open.find(s => s.status === 'in_progress' && !evidence.some(e => e.stage_id === s.id && ['pending_review', 'accepted'].includes(e.verification_status)))
  if (working) return { tone: 'visit', text: tr(`Take the ${name(working)} photo when it is finished`, `${name(working)} ಮುಗಿದಾಗ ಅದರ ಫೋಟೋ ತೆಗೆಯಿರಿ`) }
  const review = open.find(s => evidence.some(e => e.stage_id === s.id && e.verification_status === 'pending_review'))
  if (review) return { tone: 'desk', text: tr(`Review the ${name(review)} photo`, `${name(review)} ಫೋಟೋ ಪರಿಶೀಲಿಸಿ`) }
  const verify = open.find(s => evidence.some(e => e.stage_id === s.id && e.verification_status === 'accepted'))
  if (verify) return { tone: 'desk', text: tr(`Mark the ${name(verify)} verified`, `${name(verify)} ಹಂತವನ್ನು ಪರಿಶೀಲಿತ ಎಂದು ಗುರುತಿಸಿ`) }
  if (!open.length) return { tone: 'none', text: tr('Every stage verified', 'ಎಲ್ಲಾ ಹಂತಗಳು ಪರಿಶೀಲಿತ') }
  return { tone: 'none', text: tr(`Waiting for the ${name(open[0])} to start`, `${name(open[0])} ಆರಂಭವಾಗಲು ಕಾಯುತ್ತಿದೆ`) }
}

const TONE_LABEL = (t: MapStop['tone']) => ({ urgent: tr('Needs you on site', 'ಸ್ಥಳದಲ್ಲಿ ನೀವು ಬೇಕು'), visit: tr('Visit', 'ಭೇಟಿ'), desk: tr('At your desk', 'ನಿಮ್ಮ ಮೇಜಿನಲ್ಲೇ'), none: tr('Nothing today', 'ಇಂದು ಏನೂ ಇಲ್ಲ') } as Record<MapStop['tone'], string>)[t]

export default function SiteVisits({ onOpen }: { onOpen: (caseId: number) => void }) {
  const { api, cases } = useApp()
  const pinned = useMemo(() => cases.filter(c => plotOf(c)), [cases])
  const [needs, setNeeds] = useState<Record<number, Need> | null>(null)
  const [chosen, setChosen] = useState<Set<number> | null>(null)
  const [me, setMe] = useState<LatLon | null>(null)
  const [locating, setLocating] = useState(false)
  const [mode, setMode] = useState<TravelMode>('two-wheeler')
  const [err, setErr] = useState('')

  useEffect(() => {
    let live = true
    ;(async () => {
      const out: Record<number, Need> = {}
      await Promise.all(pinned.map(async c => {
        if (c.status === 'completed') { out[c.id] = needOf(c, [], []); return }
        try {
          const [s, e] = await Promise.all([api.get<Stage[]>(`/api/cases/${c.id}/stages`), api.get<Evidence[]>(`/api/cases/${c.id}/construction-evidence`)])
          out[c.id] = needOf(c, s, e)
        } catch { out[c.id] = { tone: 'none', text: tr('Could not load this case', 'ಈ ಕಡತ ತೆರೆಯಲು ಆಗಲಿಲ್ಲ') } }
      }))
      if (!live) return
      setNeeds(out)
      setChosen(prev => prev ?? new Set(pinned.filter(c => ['urgent', 'visit'].includes(out[c.id]?.tone)).map(c => c.id)))
    })()
    return () => { live = false }
  }, [api, pinned])

  const plan = useMemo(() => {
    if (!needs || !chosen) return null
    const go = pinned.filter(c => chosen.has(c.id))
    const order = visitOrder(go.map(c => plotOf(c)!), me).map(i => go[i])
    const points = [...(me ? [me] : []), ...order.map(c => plotOf(c)!)]
    return { order, points, km: routeLength(points) / 1000 }
  }, [needs, chosen, pinned, me])

  const stops: MapStop[] = useMemo(() => pinned.map(c => {
    const n = plan ? plan.order.findIndex(x => x.id === c.id) : -1
    const need = needs?.[c.id]
    return { id: c.id, at: plotOf(c)!, n: n >= 0 ? n + 1 : null, tone: need?.tone ?? 'none', label: `${c.beneficiary_name}, ${c.village}: ${need?.text ?? tr('loading', 'ತೆರೆಯುತ್ತಿದೆ')}` }
  }), [pinned, plan, needs])

  const phone = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches
  const legs = plan ? mapsLegs(plan.points, mode, phone ? 3 : 9) : []
  const desk = pinned.filter(c => needs?.[c.id]?.tone === 'desk')
  const unpinned = cases.filter(c => !plotOf(c) && c.status !== 'completed').length

  function locate() {
    if (!navigator.geolocation) { setErr(tr('This browser cannot share its location.', 'ಈ ಬ್ರೌಸರ್ ಸ್ಥಳವನ್ನು ಹಂಚಲು ಆಗದು.')); return }
    setLocating(true); setErr('')
    navigator.geolocation.getCurrentPosition(p => { setMe([+p.coords.latitude.toFixed(6), +p.coords.longitude.toFixed(6)]); setLocating(false) },
      () => { setErr(tr('Location was not shared, so the route starts at the first plot.', 'ಸ್ಥಳ ಹಂಚಲಿಲ್ಲ, ಹಾಗಾಗಿ ದಾರಿ ಮೊದಲ ನಿವೇಶನದಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.')); setLocating(false) }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 })
  }
  const toggle = (id: number) => setChosen(prev => { const s = new Set(prev); if (s.has(id)) s.delete(id); else s.add(id); return s })

  if (!pinned.length) return <div className="panel"><Notice tone="info">{tr("No family's plot is pinned yet. Pin plots from each family's construction page, and they will show here.", 'ಯಾವ ಕುಟುಂಬದ ನಿವೇಶನವೂ ಇನ್ನೂ ಗುರುತಿಸಿಲ್ಲ. ಪ್ರತಿ ಕುಟುಂಬದ ನಿರ್ಮಾಣ ಪುಟದಿಂದ ಗುರುತಿಸಿ, ಅವು ಇಲ್ಲಿ ಕಾಣುತ್ತವೆ.')}</Notice></div>

  return (
    <div className="visits">
      <section className="panel visits-main" aria-labelledby="visits-h">
        <div className="visits-map">
          <Suspense fallback={<div className="pm"><Skeleton lines={6} /></div>}>
            <PlotMap plot={null} stops={stops} route={plan?.points ?? []} me={me} onStop={onOpen} label={tr("Map of every pinned plot and today's route", 'ಗುರುತಿಸಿದ ಎಲ್ಲಾ ನಿವೇಶನಗಳು ಮತ್ತು ಇಂದಿನ ದಾರಿಯ ನಕ್ಷೆ')} />
          </Suspense>
        </div>
        <div className="visits-side">
          <p className="eyebrow">{tr("Today's route", 'ಇಂದಿನ ದಾರಿ')}</p>
          <h2 id="visits-h">{plan && plan.order.length ? tr(`${plan.order.length} visit${plan.order.length > 1 ? 's' : ''}, about ${plan.km < 10 ? plan.km.toFixed(1) : Math.round(plan.km)} km`, digits(`${plan.order.length} ಭೇಟಿ, ಸುಮಾರು ${plan.km < 10 ? plan.km.toFixed(1) : Math.round(plan.km)} ಕಿ.ಮೀ`)) : tr('Choose the plots to visit', 'ಭೇಟಿ ನೀಡಬೇಕಾದ ನಿವೇಶನಗಳನ್ನು ಆರಿಸಿ')}</h2>
          <p className="fine">{tr(`Shortest order for the plots you tick${me ? ', starting where you are' : ''}. Distances are straight lines; roads will be longer.`, `ನೀವು ಆರಿಸಿದ ನಿವೇಶನಗಳಿಗೆ ಕಡಿಮೆ ದಾರಿಯ ಕ್ರಮ${me ? ', ನೀವಿರುವ ಸ್ಥಳದಿಂದ' : ''}. ದೂರಗಳು ನೇರ ರೇಖೆಯವು; ರಸ್ತೆ ದಾರಿ ಹೆಚ್ಚು ಉದ್ದ ಇರುತ್ತದೆ.`)}</p>
          <div className="visits-controls">
            <button type="button" className="btn ghost small" onClick={locate} disabled={locating}><LocateFixed size={15} />{locating ? tr('Locating…', 'ಸ್ಥಳ ಹುಡುಕುತ್ತಿದೆ…') : me ? tr('Update my location', 'ನನ್ನ ಸ್ಥಳ ನವೀಕರಿಸಿ') : tr('Start from my location', 'ನನ್ನ ಸ್ಥಳದಿಂದ ಆರಂಭಿಸಿ')}</button>
            <label className="field compact"><span className="sr-only">{tr('Travel by', 'ಪ್ರಯಾಣ')}</span>
              <select value={mode} onChange={e => setMode(e.target.value as TravelMode)}><option value="two-wheeler">{tr('Two-wheeler', 'ದ್ವಿಚಕ್ರ ವಾಹನ')}</option><option value="driving">{tr('Car or jeep', 'ಕಾರು ಅಥವಾ ಜೀಪು')}</option><option value="walking">{tr('Walking', 'ನಡಿಗೆ')}</option></select>
            </label>
          </div>
          {legs.length > 0 && (
            <div className="visits-legs">
              {legs.map((href, i) => <a key={href} className={`btn ${i === 0 ? 'primary' : 'ghost'} small`} href={href} target="_blank" rel="noreferrer"><Navigation size={15} />{legs.length > 1 ? tr(`Route in Google Maps, part ${i + 1} of ${legs.length}`, digits(`Google Maps ದಾರಿ, ${legs.length} ರಲ್ಲಿ ${i + 1} ನೇ ಭಾಗ`)) : tr('Open the route in Google Maps', 'ದಾರಿಯನ್ನು Google Maps ನಲ್ಲಿ ತೆರೆಯಿರಿ')}</a>)}
              {legs.length > 1 && <p className="fine">{tr(`Google Maps takes ${phone ? 'three' : 'nine'} stops per link${phone ? ' on a phone' : ''}, so the day is split; each part starts where the last one ends.`, `Google Maps ಒಂದು ಕೊಂಡಿಗೆ ${phone ? 'ಮೂರು' : 'ಒಂಬತ್ತು'} ನಿಲ್ದಾಣಗಳನ್ನು ಮಾತ್ರ ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ${phone ? ' (ಫೋನ್‌ನಲ್ಲಿ)' : ''}, ಹಾಗಾಗಿ ದಿನವನ್ನು ಭಾಗ ಮಾಡಲಾಗಿದೆ; ಪ್ರತಿ ಭಾಗ ಹಿಂದಿನದು ಮುಗಿದಲ್ಲಿಂದ ಆರಂಭ.`)}</p>}
            </div>
          )}
          {err && <Notice tone="warn">{err}</Notice>}
        </div>
      </section>

      <section className="panel" aria-labelledby="visits-list-h">
        <h2 id="visits-list-h" className="visits-h2"><Route size={18} aria-hidden /> {tr('Every pinned plot', 'ಗುರುತಿಸಿದ ಎಲ್ಲಾ ನಿವೇಶನಗಳು')}</h2>
        {!needs ? <Skeleton lines={5} /> : (
          <ol className="visit-list">
            {[...pinned].sort((a, b) => {
              const na = stops.find(s => s.id === a.id)?.n ?? 999, nb = stops.find(s => s.id === b.id)?.n ?? 999
              return na - nb || a.village.localeCompare(b.village)
            }).map(c => {
              const need = needs[c.id]; const stop = stops.find(s => s.id === c.id)!
              const i = plan?.order.findIndex(x => x.id === c.id) ?? -1
              const prev = i > 0 ? plotOf(plan!.order[i - 1]) : i === 0 ? me : null
              const leg = prev ? distanceM(prev, plotOf(c)!) : null
              const Icon = need.tone === 'urgent' ? AlertTriangle : need.tone === 'desk' ? ClipboardCheck : Camera
              return (
                <li key={c.id} className={`visit-row t-${need.tone}${stop.n ? ' on' : ''}`}>
                  <label className="visit-pick"><input type="checkbox" checked={chosen?.has(c.id) ?? false} onChange={() => toggle(c.id)} aria-label={tr(`Visit ${c.beneficiary_name} today`, `ಇಂದು ${c.beneficiary_name} ಅವರನ್ನು ಭೇಟಿ ಮಾಡಿ`)} /><span className="visit-n" aria-hidden>{stop.n ?? ''}</span></label>
                  <div className="visit-who"><b>{c.beneficiary_name}</b><span>{c.village}, {c.taluk}</span></div>
                  <div className="visit-need"><Icon size={15} aria-hidden /><span><small>{TONE_LABEL(need.tone)}</small>{need.text}</span></div>
                  <div className="visit-leg">{leg != null ? fmtDistance(leg) : ''}{leg != null && <small>{i === 0 && me ? tr('from you', 'ನಿಮ್ಮಿಂದ') : tr('from the last plot', 'ಹಿಂದಿನ ನಿವೇಶನದಿಂದ')}</small>}</div>
                  <button type="button" className="link-btn" onClick={() => onOpen(c.id)}>{tr('Open', 'ತೆರೆಯಿರಿ')}</button>
                </li>
              )
            })}
          </ol>
        )}
        {desk.length > 0 && <p className="fine">{desk.length} plot{desk.length > 1 ? 's need' : ' needs'} you at your desk, not on site: {desk.map(c => c.beneficiary_name).join(', ')}.</p>}
        {unpinned > 0 && <p className="fine">{unpinned} famil{unpinned > 1 ? 'ies are' : 'y is'} not on this map because their plot is not pinned yet.</p>}
      </section>
    </div>
  )
}
