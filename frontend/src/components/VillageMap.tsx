/* The demo's families on a quiet map of their real villages: a lit lamp for a finished home,
   a half-lit one for a house being built, a ring for a family still at the start. */
import { tr } from '../lib/lang'

type State = 'home' | 'building' | 'start'
// Village pins as in the demo (lat, lon), and each family's state there.
const VILLAGES: Array<{ en: string; kn: string; lat: number; lon: number; fams: State[]; dx: number }> = [
  { en: 'Kudur', kn: 'ಕುಡೂರು', lat: 13.049, lon: 77.147, fams: ['start', 'home'], dx: 1 },
  { en: 'Hosahalli', kn: 'ಹೊಸಹಳ್ಳಿ', lat: 12.942, lon: 77.215, fams: ['building', 'start', 'start'], dx: 1 },
  { en: 'Bidadi', kn: 'ಬಿಡದಿ', lat: 12.796, lon: 77.3905, fams: ['start', 'building'], dx: -1 },
  { en: 'Harohalli', kn: 'ಹಾರೋಹಳ್ಳಿ', lat: 12.683, lon: 77.474, fams: ['start', 'start'], dx: -1 },
]
const X = (lon: number) => 60 + ((lon - 77.1) / 0.42) * 400
const Y = (lat: number) => 50 + ((13.09 - lat) / 0.45) * 420

export default function VillageMap() {
  const pts = VILLAGES.map(v => ({ ...v, x: X(v.lon), y: Y(v.lat) }))
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  return (
    <figure className="vmap">
      <svg viewBox="0 0 520 520" role="img" aria-label={tr('Map of the demo’s nine families in four villages: one home finished, two being built, six at the start.', 'ಡೆಮೊದ ಒಂಬತ್ತು ಕುಟುಂಬಗಳ ನಕ್ಷೆ, ನಾಲ್ಕು ಗ್ರಾಮಗಳಲ್ಲಿ: ಒಂದು ಮನೆ ಪೂರ್ಣ, ಎರಡು ನಿರ್ಮಾಣದಲ್ಲಿ, ಆರು ಆರಂಭದಲ್ಲಿ.')}>
        <defs>
          <radialGradient id="vm-glow"><stop offset="0" stopColor="#F2C14E" stopOpacity=".55" /><stop offset="1" stopColor="#F2C14E" stopOpacity="0" /></radialGradient>
        </defs>
        <path d={path} className="vm-road" />
        <g className="vm-blr"><path d="M452 150 h40 m-8 -6 l8 6 l-8 6" /><text x="492" y="138" textAnchor="end">{tr('Bengaluru', 'ಬೆಂಗಳೂರು')}</text></g>
        {pts.map(v => (
          <g key={v.en} transform={`translate(${v.x} ${v.y})`}>
            {v.fams.map((f, i) => {
              const cx = i * 30 * v.dx
              return (
                <g key={i} transform={`translate(${cx} 0)`} className={`vm-fam ${f}`}>
                  {f === 'home' && <circle r="34" fill="url(#vm-glow)" />}
                  <circle r="9" />
                  {f === 'building' && <path d="M0 -9 A9 9 0 0 1 0 9 Z" className="vm-half" />}
                </g>
              )
            })}
            <text className="vm-name" x={v.dx > 0 ? -2 : 2} y="30" textAnchor={v.dx > 0 ? 'start' : 'end'}>{tr(v.en, v.kn)}</text>
          </g>
        ))}
      </svg>
      <figcaption>{tr('The demo’s nine families, in four real villages. A lamp for the finished home, half a lamp for each house going up, a ring for each family still at the start.', 'ಡೆಮೊದ ಒಂಬತ್ತು ಕುಟುಂಬಗಳು, ನಾಲ್ಕು ನಿಜವಾದ ಗ್ರಾಮಗಳಲ್ಲಿ. ಪೂರ್ಣಗೊಂಡ ಮನೆಗೆ ದೀಪ, ಕಟ್ಟುತ್ತಿರುವ ಮನೆಗೆ ಅರ್ಧ ದೀಪ, ಆರಂಭದಲ್ಲಿರುವ ಕುಟುಂಬಕ್ಕೆ ಒಂದು ವೃತ್ತ.')}</figcaption>
    </figure>
  )
}
