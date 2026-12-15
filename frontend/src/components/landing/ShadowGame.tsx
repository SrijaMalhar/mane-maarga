import { Sun } from 'lucide-react'
import { useMemo, useState } from 'react'
import { tr } from '../../lib/lang'
import { istMidnight, istParts, solarPosition } from '../../lib/sun'
import { clock } from '../ShadowCheck'

/* The light doesn't lie. A photo says 12:30 pm; its shadow says otherwise. Drag the day until the live shadow
   lands on the photo's. The sun is the real one over Bidadi today, from the same maths that checks site photos. */
const BIDADI: [number, number] = [12.796, 77.3905]
const PHOTO_MIN = 8 * 60 + 10, CLAIM_MIN = 12 * 60 + 30
const W = 720, G = 250, POLE_X = 330, POLE_H = 120

export default function ShadowGame() {
  const today = istParts(new Date()).date
  const start = istMidnight(today).getTime()
  const sunAt = (min: number) => solarPosition(BIDADI[0], BIDADI[1], new Date(start + min * 60000))
  const target = useMemo(() => sunAt(PHOTO_MIN), [today]) // eslint-disable-line react-hooks/exhaustive-deps
  const [min, setMin] = useState(CLAIM_MIN)
  const s = sunAt(min)
  const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  const len = (el: number) => Math.min(380, POLE_H / Math.tan(Math.max(4, el) * Math.PI / 180))
  const side = (az: number) => (az < 180 ? 1 : -1) // morning sun in the east throws the shadow west, drawn to the right
  const match = Math.abs(s.elevation - target.elevation) < 2.5 && side(s.azimuth) === side(target.azimuth)
  const sx = 40 + ((min - 360) / 720) * (W - 80), sy = G - Math.max(0, s.elevation) * 2.3
  const tipNow = POLE_X + side(s.azimuth) * len(s.elevation)
  const tipPhoto = POLE_X + side(target.azimuth) * len(target.elevation)
  return (
    <section className="shadow-game" aria-labelledby="sg-h">
      <div className="sg-copy">
        <h2 id="sg-h" className="display-2">{tr('The light doesn’t lie.', 'ಬೆಳಕು ಸುಳ್ಳು ಹೇಳದು.')}</h2>
        <p>{tr('A site photo’s date can be edited. Its shadows cannot. This photo says it was taken at 12:30 pm. Drag the day until the sun throws the same shadow.', 'ಫೋಟೋದ ದಿನಾಂಕವನ್ನು ತಿದ್ದಬಹುದು. ಅದರ ನೆರಳನ್ನಲ್ಲ. ಈ ಫೋಟೋ ಮಧ್ಯಾಹ್ನ 12:30 ಕ್ಕೆ ತೆಗೆದದ್ದು ಎನ್ನುತ್ತದೆ. ಸೂರ್ಯ ಅದೇ ನೆರಳು ಬೀಳಿಸುವವರೆಗೆ ದಿನವನ್ನು ಎಳೆಯಿರಿ.')}</p>
        <dl className="sg-read">
          <div><dt>{tr('Photo says', 'ಫೋಟೋ ಹೇಳುವುದು')}</dt><dd>{clock(hhmm(CLAIM_MIN))}</dd></div>
          <div><dt>{tr('You are at', 'ನೀವು ಇರುವ ಸಮಯ')}</dt><dd>{clock(hhmm(min))}</dd></div>
          <div><dt>{tr('Sun height', 'ಸೂರ್ಯನ ಎತ್ತರ')}</dt><dd>{Math.round(s.elevation)}°</dd></div>
        </dl>
        <p className={`sg-verdict${match ? ' hit' : ''}`} aria-live="polite">
          {match
            ? tr(`Found it. The shadow fits about ${clock(hhmm(PHOTO_MIN))}, not ${clock(hhmm(CLAIM_MIN))}. A reviewer would see this flag before any money moves.`, `ಸಿಕ್ಕಿತು. ನೆರಳು ಸುಮಾರು ${clock(hhmm(PHOTO_MIN))} ಕ್ಕೆ ಹೊಂದುತ್ತದೆ, ${clock(hhmm(CLAIM_MIN))} ಕ್ಕಲ್ಲ. ಹಣ ಬಿಡುಗಡೆಗೆ ಮೊದಲು ಪರಿಶೀಲಕರು ಈ ಎಚ್ಚರಿಕೆಯನ್ನು ನೋಡುತ್ತಾರೆ.`)
            : min === CLAIM_MIN
              ? tr('At 12:30 pm the sun stands high and shadows are short. The photo’s shadow is long.', 'ಮಧ್ಯಾಹ್ನ 12:30 ಕ್ಕೆ ಸೂರ್ಯ ಎತ್ತರದಲ್ಲಿರುತ್ತಾನೆ, ನೆರಳು ಚಿಕ್ಕದು. ಫೋಟೋದ ನೆರಳು ಉದ್ದವಾಗಿದೆ.')
              : tr('Not yet. Match the solid shadow to the dashed one.', 'ಇನ್ನೂ ಇಲ್ಲ. ಗಟ್ಟಿ ನೆರಳನ್ನು ಚುಕ್ಕೆ ನೆರಳಿಗೆ ಹೊಂದಿಸಿ.')}
        </p>
      </div>
      <div className="sg-scene">
        <svg viewBox={`0 0 ${W} 300`} role="img" aria-label={tr(`A pole and its shadow at ${clock(hhmm(min))}. The dashed shadow is the photo's.`, `${clock(hhmm(min))} ಕ್ಕೆ ಕಂಬ ಮತ್ತು ಅದರ ನೆರಳು. ಚುಕ್ಕೆ ನೆರಳು ಫೋಟೋದ್ದು.`)}>
          <path d={`M40 ${G} Q ${W / 2} ${G - 2 * 2.3 * 60} ${W - 40} ${G}`} className="sg-arc" />
          <line x1="0" x2={W} y1={G} y2={G} className="sg-ground" />
          <line x1={POLE_X} x2={tipPhoto} y1={G + 2} y2={G + 2} className="sg-photo-shadow" />
          <line x1={POLE_X} x2={tipNow} y1={G} y2={G} className={`sg-shadow${match ? ' hit' : ''}`} />
          <rect x={POLE_X - 6} y={G - POLE_H} width="12" height={POLE_H} className="sg-pole" />
          <text x={tipPhoto} y={G + 26} className="sg-tag" textAnchor="middle">{tr('photo', 'ಫೋಟೋ')}</text>
          <g transform={`translate(${sx} ${sy})`} className="sg-sun"><circle r="15" /><circle r="26" className="sg-halo" /></g>
        </svg>
        <label className="sg-slider">
          <span><Sun size={15} aria-hidden />{tr('Time of day', 'ದಿನದ ಸಮಯ')}</span>
          <input type="range" min={390} max={1050} step={5} value={min} onChange={e => setMin(Number(e.target.value))} aria-valuetext={clock(hhmm(min))} />
        </label>
      </div>
    </section>
  )
}
