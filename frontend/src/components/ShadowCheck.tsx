import { Ruler, Sun, Undo2, X } from 'lucide-react'
import { useRef, useState, type MouseEvent } from 'react'
import { tr } from '../lib/lang'
import type { Light, Pt, Shadow } from '../lib/photo-check'
import { dayPath } from '../lib/sun'

/* The sun and the shadow: where the sun was at the claimed time, and whether a shadow in the photo agrees.
   A reviewer marks three points; the shadow's length against the upright's height gives the sun's real height. */

const COMPASS_EN = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
const COMPASS_KN = ['ಉತ್ತರ', 'ಈಶಾನ್ಯ', 'ಪೂರ್ವ', 'ಆಗ್ನೇಯ', 'ದಕ್ಷಿಣ', 'ನೈಋತ್ಯ', 'ಪಶ್ಚಿಮ', 'ವಾಯವ್ಯ']
const dir = (az: number) => Math.round(((az % 360) + 360) % 360 / 45) % 8
export const compass = (az: number) => tr(COMPASS_EN[dir(az)], COMPASS_KN[dir(az)])

/** 08:12 → "8:12 am" / "ಬೆಳಿಗ್ಗೆ 8:12" */
export function clock(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  const h12 = ((h + 11) % 12) + 1
  const part = h < 5 ? 'ರಾತ್ರಿ' : h < 12 ? 'ಬೆಳಿಗ್ಗೆ' : h < 16 ? 'ಮಧ್ಯಾಹ್ನ' : h < 19 ? 'ಸಂಜೆ' : 'ರಾತ್ರಿ'
  return tr(`${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`, `${part} ${h12}:${String(m).padStart(2, '0')}`)
}

export function lightText(l: Light): string {
  if (l.state === 'unknown') return tr('No capture time or place, so the sun is not checked', 'ಸಮಯ ಅಥವಾ ಸ್ಥಳ ಇಲ್ಲ, ಹಾಗಾಗಿ ಸೂರ್ಯನನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ')
  const t = clock(l.local_time!)
  const el = Math.round(l.sun_elevation!)
  if (l.state === 'day') return tr(`At ${t} the sun was ${el}° up, in the ${compass(l.sun_azimuth!)}`, `${t} ಕ್ಕೆ ಸೂರ್ಯ ${compass(l.sun_azimuth!)} ದಿಕ್ಕಿನಲ್ಲಿ ${el}° ಎತ್ತರದಲ್ಲಿದ್ದ`)
  if (l.state === 'twilight') return tr(`Claimed ${t}, at dawn or dusk: the sun was just below the horizon`, `${t} ಎನ್ನುತ್ತದೆ, ಮುಂಜಾನೆ ಅಥವಾ ಮುಸ್ಸಂಜೆ: ಸೂರ್ಯ ದಿಗಂತದ ಸ್ವಲ್ಪ ಕೆಳಗಿದ್ದ`)
  if (l.state === 'night') return tr(`Claimed ${t}, after dark, and the photo is dark too`, `${t} ಎನ್ನುತ್ತದೆ, ಕತ್ತಲಾದ ನಂತರ; ಫೋಟೋ ಕೂಡ ಕತ್ತಲಲ್ಲಿದೆ`)
  return tr(`Claimed ${t}, after dark (the sun ${-el}° below the horizon), but the photo is in full daylight`, `${t} ಎನ್ನುತ್ತದೆ, ಕತ್ತಲಾದ ನಂತರ (ಸೂರ್ಯ ದಿಗಂತದ ${-el}° ಕೆಳಗೆ), ಆದರೆ ಫೋಟೋ ಹಗಲು ಬೆಳಕಿನಲ್ಲಿದೆ`)
}

export function shadowText(s: Shadow): string {
  const m = Math.round(s.measured_elevation ?? 0)
  if (s.state === 'cannot_check') {
    if (s.reason === 'too_small') return tr('The marks are too close together to measure. Mark a taller upright and the far tip of its shadow.', 'ಗುರುತುಗಳು ತುಂಬಾ ಹತ್ತಿರವಿವೆ. ಎತ್ತರದ ವಸ್ತು ಮತ್ತು ಅದರ ನೆರಳಿನ ತುದಿಯನ್ನು ಗುರುತಿಸಿ.')
    return tr('The photo has no capture time or place, so the shadow cannot be compared.', 'ಫೋಟೋದಲ್ಲಿ ಸಮಯ ಅಥವಾ ಸ್ಥಳ ಇಲ್ಲ, ಹಾಗಾಗಿ ನೆರಳನ್ನು ಹೋಲಿಸಲಾಗದು.')
  }
  const t = clock(s.local_time!), exp = Math.round(s.expected_elevation!)
  const when = s.fits_at?.length ? tr(`It fits about ${s.fits_at.map(clock).join(' or ')} that day.`, `ಆ ದಿನ ಸುಮಾರು ${s.fits_at.map(clock).join(' ಅಥವಾ ')} ಕ್ಕೆ ಹೊಂದುತ್ತದೆ.`) : tr('The sun never got that high that day.', 'ಆ ದಿನ ಸೂರ್ಯ ಅಷ್ಟು ಎತ್ತರಕ್ಕೆ ಏರಲೇ ಇಲ್ಲ.')
  if (s.state === 'fits') return tr(`The shadow puts the sun ${m}° up; at ${t} it was ${exp}°. It fits the claimed time.`, `ನೆರಳಿನ ಪ್ರಕಾರ ಸೂರ್ಯ ${m}° ಎತ್ತರ; ${t} ಕ್ಕೆ ${exp}° ಇದ್ದ. ಹೇಳಿದ ಸಮಯಕ್ಕೆ ಹೊಂದುತ್ತದೆ.`)
  if (s.reason === 'sun_down') return tr(`At ${t} the sun had set, yet the photo has a shadow that puts it ${m}° up. ${when}`, `${t} ಕ್ಕೆ ಸೂರ್ಯ ಮುಳುಗಿದ್ದ, ಆದರೂ ಫೋಟೋದ ನೆರಳು ಅವನನ್ನು ${m}° ಎತ್ತರದಲ್ಲಿ ತೋರಿಸುತ್ತದೆ. ${when}`)
  return tr(`The shadow puts the sun ${m}° up, but at ${t} it was ${exp}°. ${when}`, `ನೆರಳಿನ ಪ್ರಕಾರ ಸೂರ್ಯ ${m}° ಎತ್ತರ, ಆದರೆ ${t} ಕ್ಕೆ ${exp}° ಇದ್ದ. ${when}`)
}

/** The sun's height through the claimed day, the claimed time on it, and the height the shadow gives. */
export function SunPath({ s }: { s: Shadow }) {
  if (s.lat == null || s.lon == null || !s.date || s.measured_elevation == null) return null
  const W = 420, H = 180, L = 34, R = 12, T = 14, B = 34
  const from = 5 * 60, to = 19 * 60
  const x = (min: number) => L + ((min - from) / (to - from)) * (W - L - R)
  const y = (el: number) => T + (1 - Math.max(-10, el) / 90) * (H - T - B)
  const path = dayPath(s.lat, s.lon, s.date, 5).filter(p => p.minute >= from && p.minute <= to)
  const d = path.map((p, i) => `${i ? 'L' : 'M'}${x(p.minute).toFixed(1)} ${y(p.elevation).toFixed(1)}`).join(' ')
  const mins = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
  const claimed = s.local_time ? mins(s.local_time) : null
  const m = s.measured_elevation, tol = s.tolerance
  return (
    <svg className="sunpath" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tr(`The sun's height on ${s.date}: ${shadowText(s)}`, `${s.date} ರಂದು ಸೂರ್ಯನ ಎತ್ತರ: ${shadowText(s)}`)}>
      <rect x={L} y={y(Math.min(90, m + tol))} width={W - L - R} height={y(Math.max(0, m - tol)) - y(Math.min(90, m + tol))} className="sp-band" />
      <line x1={L} x2={W - R} y1={y(m)} y2={y(m)} className="sp-measured" />
      <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} className="sp-horizon" />
      {[0, 30, 60, 90].map(v => <text key={v} x={L - 6} y={y(v) + 4} className="sp-tick" textAnchor="end">{v}°</text>)}
      {[6, 9, 12, 15, 18].map(h => <text key={h} x={x(h * 60)} y={H - 6} className="sp-tick" textAnchor="middle">{clock(`${h}:00`).replace(':00', '')}</text>)}
      <path d={d} className="sp-arc" />
      {(s.fits_at ?? []).map(f => <circle key={f} cx={x(mins(f))} cy={y(m)} r="4.5" className="sp-fit" />)}
      {claimed != null && claimed >= from && claimed <= to && s.expected_elevation != null && <>
        <line x1={x(claimed)} x2={x(claimed)} y1={y(0)} y2={y(Math.max(0, s.expected_elevation))} className="sp-claim-line" />
        <circle cx={x(claimed)} cy={y(s.expected_elevation)} r="6" className={`sp-claim ${s.state}`} />
      </>}
      <text x={W - R} y={y(m) - 6} className="sp-label" textAnchor="end">{tr(`shadow: ${Math.round(m)}°`, `ನೆರಳು: ${Math.round(m)}°`)}</text>
    </svg>
  )
}

const STEPS = () => [
  tr('Tap the top of something upright: a wall corner, a pole, a person standing.', 'ನೇರವಾಗಿ ನಿಂತಿರುವ ವಸ್ತುವಿನ ತುದಿಯನ್ನು ಒತ್ತಿ: ಗೋಡೆಯ ಮೂಲೆ, ಕಂಬ, ನಿಂತ ವ್ಯಕ್ತಿ.'),
  tr('Now tap where it meets the ground.', 'ಈಗ ಅದು ನೆಲಕ್ಕೆ ತಾಗುವ ಜಾಗವನ್ನು ಒತ್ತಿ.'),
  tr('Now tap the tip of its shadow.', 'ಈಗ ಅದರ ನೆರಳಿನ ತುದಿಯನ್ನು ಒತ್ತಿ.'),
  tr('Check the marks, then compare with the sun.', 'ಗುರುತುಗಳನ್ನು ನೋಡಿ, ನಂತರ ಸೂರ್ಯನೊಂದಿಗೆ ಹೋಲಿಸಿ.'),
]

/** The photo as a canvas for three marks, in the image's own pixels. */
export function ShadowCanvas({ src, alt, onDone, onCancel, busy }: { src: string; alt: string; onDone: (m: { top: Pt; base: Pt; tip: Pt }) => void; onCancel: () => void; busy: boolean }) {
  const img = useRef<HTMLImageElement>(null)
  const [pts, setPts] = useState<Pt[]>([])
  const [size, setSize] = useState<[number, number] | null>(null)
  function add(e: MouseEvent<HTMLDivElement>) {
    if (!img.current || !size || pts.length >= 3) return
    const r = img.current.getBoundingClientRect()
    setPts([...pts, [Math.round(((e.clientX - r.left) / r.width) * size[0]), Math.round(((e.clientY - r.top) / r.height) * size[1])]])
  }
  const k = size ? size[0] / 600 : 1
  return (
    <div className="shadow-canvas">
      <p className="sc-step" aria-live="polite"><b>{Math.min(pts.length + 1, 3)}/3</b> {STEPS()[pts.length]}</p>
      <div className="sc-frame" onClick={add}>
        <img ref={img} src={src} alt={alt} onLoad={e => setSize([e.currentTarget.naturalWidth, e.currentTarget.naturalHeight])} draggable={false} />
        {size && <svg viewBox={`0 0 ${size[0]} ${size[1]}`} preserveAspectRatio="none" aria-hidden>
          {pts.length >= 2 && <line x1={pts[0][0]} y1={pts[0][1]} x2={pts[1][0]} y2={pts[1][1]} className="sc-upright" strokeWidth={4 * k} />}
          {pts.length >= 3 && <line x1={pts[1][0]} y1={pts[1][1]} x2={pts[2][0]} y2={pts[2][1]} className="sc-shadow" strokeWidth={4 * k} strokeDasharray={`${10 * k} ${7 * k}`} />}
          {pts.map((p, i) => <g key={i}><circle cx={p[0]} cy={p[1]} r={9 * k} className={`sc-pt p${i}`} strokeWidth={3 * k} /><text x={p[0] + 14 * k} y={p[1] - 12 * k} fontSize={22 * k} className="sc-n">{i + 1}</text></g>)}
        </svg>}
      </div>
      <div className="form-actions start">
        <button className="btn ghost small" onClick={onCancel}><X size={15} />{tr('Cancel', 'ರದ್ದು')}</button>
        <button className="btn ghost small" onClick={() => setPts(pts.slice(0, -1))} disabled={!pts.length}><Undo2 size={15} />{tr('Undo', 'ಹಿಂದಕ್ಕೆ')}</button>
        <button className="btn primary small" onClick={() => onDone({ top: pts[0], base: pts[1], tip: pts[2] })} disabled={pts.length < 3 || busy}><Sun size={15} />{busy ? tr('Comparing…', 'ಹೋಲಿಸುತ್ತಿದೆ…') : tr('Compare with the sun', 'ಸೂರ್ಯನೊಂದಿಗೆ ಹೋಲಿಸಿ')}</button>
      </div>
    </div>
  )
}

/** The panel under the checks: the saved result with its sun path, and the button to measure. */
export function ShadowPanel({ s, canMeasure, onMeasure }: { s: Shadow | null | undefined; canMeasure: boolean; onMeasure: () => void }) {
  return (
    <section className={`shadow-panel${s ? ` sp-${s.state}` : ''}`} aria-labelledby="sp-h">
      <header>
        <h3 id="sp-h"><Sun size={16} aria-hidden />{tr('Sun and shadow', 'ಸೂರ್ಯ ಮತ್ತು ನೆರಳು')}</h3>
        {canMeasure && <button className="btn ghost small" onClick={onMeasure}><Ruler size={15} />{s ? tr('Measure again', 'ಮತ್ತೆ ಅಳೆಯಿರಿ') : tr('Measure a shadow', 'ನೆರಳು ಅಳೆಯಿರಿ')}</button>}
      </header>
      {s ? <>
        <p className="sp-verdict">{shadowText(s)}</p>
        <SunPath s={s} />
        <p className="fine">{tr(`Traced by ${s.measured_by ?? 'a reviewer'}. Seen at an angle a shadow measures roughly, so it counts within ±${s.tolerance}°. A warning to weigh, never a verdict.`, `${s.measured_by ?? 'ಪರಿಶೀಲಕರು'} ಗುರುತಿಸಿದ್ದು. ಓರೆಯಾಗಿ ಕಂಡ ನೆರಳಿನ ಅಳತೆ ಅಂದಾಜು, ಹಾಗಾಗಿ ±${s.tolerance}° ಒಳಗೆ ಹೊಂದಿದರೆ ಸರಿ. ಇದು ಎಚ್ಚರಿಕೆ ಮಾತ್ರ, ತೀರ್ಪಲ್ಲ.`)}</p>
      </> : <p className="sp-intro">{tr("A photo's date can be edited; its shadows cannot. Mark something upright and the tip of its shadow, and the shadow's length gives the sun's real height, to compare with where the sun was at the claimed time.", 'ಫೋಟೋದ ದಿನಾಂಕವನ್ನು ತಿದ್ದಬಹುದು; ಅದರ ನೆರಳನ್ನಲ್ಲ. ನೇರ ವಸ್ತು ಮತ್ತು ಅದರ ನೆರಳಿನ ತುದಿಯನ್ನು ಗುರುತಿಸಿದರೆ, ನೆರಳಿನ ಉದ್ದದಿಂದ ಸೂರ್ಯನ ನಿಜವಾದ ಎತ್ತರ ಸಿಗುತ್ತದೆ; ಅದನ್ನು ಹೇಳಿದ ಸಮಯದ ಸೂರ್ಯನೊಂದಿಗೆ ಹೋಲಿಸಲಾಗುತ್ತದೆ.')}</p>}
    </section>
  )
}
