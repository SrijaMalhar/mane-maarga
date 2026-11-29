/* The landing page's one moving piece: a house drawn as an architect's elevation that
   builds itself as you scroll, stage by stage, with the cash the family needs at that moment.
   Unbuilt parts stay as dashed plan lines, so the whole house is always in view. */
import { useEffect, useRef, useState } from 'react'
import { inr } from '../lib/format'
import { digits, tr } from '../lib/lang'

const ASSIST = 120000

// Each stage: what is built, what Mane Maarga does there, and the money that matters at that moment.
const stages = () => [
  { name: tr('The plot', 'ನಿವೇಶನ'),
    does: tr('A first visit, in Kannada. Eight questions asked aloud, and the family’s consent recorded before anything else.', 'ಕನ್ನಡದಲ್ಲಿ ಮೊದಲ ಭೇಟಿ. ಎಂಟು ಪ್ರಶ್ನೆಗಳನ್ನು ಗಟ್ಟಿಯಾಗಿ ಕೇಳಲಾಗುತ್ತದೆ; ಎಲ್ಲಕ್ಕಿಂತ ಮೊದಲು ಕುಟುಂಬದ ಒಪ್ಪಿಗೆ ದಾಖಲಾಗುತ್ತದೆ.'),
    fig: inr(ASSIST), figLabel: tr('sanctioned, paid in instalments after each stage', 'ಮಂಜೂರಾಗಿದೆ, ಪ್ರತಿ ಹಂತದ ನಂತರ ಕಂತುಗಳಲ್ಲಿ') },
  { name: tr('Plinth', 'ತಳಪಾಯ'),
    does: tr('The land record is checked against the case, field by field, before a single stone is paid for.', 'ಒಂದು ಕಲ್ಲಿಗೂ ಹಣ ಕೊಡುವ ಮೊದಲು ಭೂ ದಾಖಲೆಯನ್ನು ಕಡತದೊಂದಿಗೆ ಒಂದೊಂದೇ ಅಂಶ ಹೋಲಿಸಲಾಗುತ್ತದೆ.'),
    fig: inr(30000), figLabel: tr('the family must find before the first instalment', 'ಮೊದಲ ಕಂತಿನ ಮೊದಲು ಕುಟುಂಬ ಹೊಂದಿಸಬೇಕು') },
  { name: tr('Walls to lintel', 'ಲಿಂಟಲ್‌ವರೆಗೆ ಗೋಡೆ'),
    does: tr('A site photo proves the stage: where it was taken, when, and whether the same picture was filed before.', 'ಸ್ಥಳದ ಫೋಟೋ ಹಂತವನ್ನು ಸಾಬೀತುಪಡಿಸುತ್ತದೆ: ಎಲ್ಲಿ, ಯಾವಾಗ ತೆಗೆದದ್ದು, ಮತ್ತು ಅದೇ ಚಿತ್ರ ಹಿಂದೆ ಸೇರಿತ್ತೇ.'),
    fig: inr(6000), figLabel: tr('more, before the second instalment lands', 'ಇನ್ನಷ್ಟು, ಎರಡನೇ ಕಂತು ಬರುವ ಮೊದಲು') },
  { name: tr('Roof', 'ಚಾವಣಿ'),
    does: tr('A loan for the gap waits for the family’s own yes, given with a one-time code on their phone.', 'ಕೊರತೆಯ ಸಾಲ ಕುಟುಂಬದ ಒಪ್ಪಿಗೆಗೆ ಕಾಯುತ್ತದೆ, ಅವರ ಫೋನ್‌ಗೆ ಬರುವ ಒಂದು ಬಾರಿಯ ಸಂಕೇತದಿಂದ.'),
    fig: tr('covered', 'ಭರಿಸಿದೆ'), figLabel: tr('the instalment in hand pays for the roof', 'ಕೈಯಲ್ಲಿರುವ ಕಂತು ಚಾವಣಿಯನ್ನು ಭರಿಸುತ್ತದೆ') },
  { name: tr('Keys', 'ಕೀಲಿ'),
    does: tr('The case closes with every rupee, paper and decision on record, and the family has watched it happen on their phone.', 'ಪ್ರತಿ ರೂಪಾಯಿ, ದಾಖಲೆ ಮತ್ತು ತೀರ್ಮಾನ ದಾಖಲೆಯಲ್ಲಿರುವಂತೆ ಕಡತ ಮುಚ್ಚುತ್ತದೆ; ಕುಟುಂಬ ತಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ಎಲ್ಲವನ್ನೂ ನೋಡಿದೆ.'),
    fig: tr('25 m²', '೨೫ ಚ.ಮೀ'), figLabel: tr('of floor at least, with a toilet', 'ಕನಿಷ್ಠ ನೆಲ, ಶೌಚಾಲಯದೊಂದಿಗೆ') },
]

/* The elevation. 0 = plot pegged, 1 = plinth, 2 = walls and lintel, 3 = roof, 4 = finished and lived in. */
function Elevation({ at }: { at: number }) {
  const on = (n: number) => (at >= n ? ' on' : '')
  // Laterite courses: 7 rows of blocks, every other row offset by half a block.
  const courses = Array.from({ length: 7 }, (_, r) => {
    const y = 300 - r * 22, off = r % 2 ? 20 : 0
    const row = Array.from({ length: 12 }, (_, c) => ({ x: 122 + off + c * 40, w: 40, y, r })).filter(b => b.x < 556).map(b => ({ ...b, w: Math.min(40, 558 - b.x) }))
    return off ? [{ x: 122, w: 20, y, r }, ...row] : row
  }).flat()
  return (
    <svg className="bs-svg" viewBox="60 40 560 390" role="img" aria-label={tr(`House drawing, built to: ${stages()[at].name}`, `ಮನೆಯ ಚಿತ್ರ, ಕಟ್ಟಿದ ಹಂತ: ${stages()[at].name}`)}>
      {/* the whole plan, always there, in dashed pencil */}
      <g className="bs-plan">
        <rect x="110" y="322" width="460" height="26" />
        <rect x="122" y="168" width="436" height="154" />
        <path d="M84 170 L340 62 L596 170 Z" style={{ opacity: at >= 3 ? 0 : 1 }} />
        <rect x="190" y="214" width="62" height="54" /><rect x="428" y="214" width="62" height="54" />
        <path d="M312 322 V250 a28 28 0 0 1 56 0 V322" />
      </g>
      {/* ground and pegs */}
      <path className="bs-ground" d="M30 348 H650" />
      <g className="bs-pegs"><path d="M110 348 v14 M570 348 v14 M110 322 v-8 M570 322 v-8" /></g>
      <g className="bs-dim">
        <path d="M110 392 H570 M110 384 v16 M570 384 v16" />
        <text x="340" y="414" textAnchor="middle">{tr('at least 25 m² of floor', 'ಕನಿಷ್ಠ ೨೫ ಚ.ಮೀ ನೆಲ')}</text>
      </g>
      {/* plinth: dressed stone */}
      <g className={`bs-part bs-plinth${on(1)}`}>
        <rect x="110" y="322" width="460" height="26" />
        {[150, 210, 270, 330, 390, 450, 510].map(x => <path key={x} d={`M${x} 322 v26`} />)}
      </g>
      {/* walls: laterite blocks laid course by course */}
      <g className={`bs-part bs-walls${on(2)}`}>
        {courses.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height="22" style={{ transitionDelay: `${b.r * 90 + (i % 12) * 12}ms` }} />)}
        <rect className="bs-lintel" x="122" y="168" width="436" height="12" />
        <rect className="bs-open" x="190" y="214" width="62" height="54" /><rect className="bs-open" x="428" y="214" width="62" height="54" />
        <path className="bs-open" d="M312 322 V250 a28 28 0 0 1 56 0 V322 Z" />
      </g>
      {/* roof: Mangalore tiles */}
      <g className={`bs-part bs-roof${on(3)}`}>
        <path d="M84 170 L340 62 L596 170 Z" />
        {[0, 1, 2, 3, 4].map(k => { const y = 82 + k * 20, w = (y - 62) * (256 / 108); return <path key={k} d={`M${340 - w} ${y} H${340 + w}`} /> })}
      </g>
      {/* lived in: lit windows and a painted door */}
      <g className={`bs-part bs-home${on(4)}`}>
        <rect x="194" y="218" width="54" height="46" /><rect x="432" y="218" width="54" height="46" />
        <path d="M316 322 V252 a24 24 0 0 1 48 0 V322 Z" className="bs-door" />
      </g>
    </svg>
  )
}

export default function BuildStory() {
  const box = useRef<HTMLElement>(null)
  const [at, setAt] = useState(0)
  const list = stages()
  useEffect(() => {
    const on = () => {
      const el = box.current; if (!el) return
      const r = el.getBoundingClientRect(), span = r.height - window.innerHeight
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)))
      setAt(Math.min(list.length - 1, Math.floor(p * list.length)))
    }
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [list.length])
  const s = list[at]
  return (
    <section className="bs" id="journey" ref={box} aria-labelledby="bs-title" style={{ ['--n' as string]: list.length }}>
      <div className="bs-stick">
        <div className="bs-art"><Elevation at={at} /></div>
        <div className="bs-copy">
          <h2 id="bs-title" className="bs-title">{tr('One house, from the plot to the keys.', 'ಒಂದು ಮನೆ, ನಿವೇಶನದಿಂದ ಕೀಲಿಯವರೆಗೆ.')}</h2>
          <ol className="bs-steps" aria-label={tr('Stages', 'ಹಂತಗಳು')}>
            {list.map((x, i) => <li key={i} className={i === at ? 'now' : i < at ? 'done' : undefined} aria-current={i === at ? 'step' : undefined}>{x.name}</li>)}
          </ol>
          <div className="bs-now" key={at} aria-live="polite">
            <p className="bs-does">{s.does}</p>
            <p className="bs-fig"><b>{s.fig}</b><span>{s.figLabel}</span></p>
          </div>
          <p className="bs-hint">{tr(`Scroll to build · ${at + 1} of ${list.length}`, digits(`ಕಟ್ಟಲು ಕೆಳಗೆ ಸರಿಸಿ · ${list.length} ರಲ್ಲಿ ${at + 1}`))}</p>
        </div>
      </div>
    </section>
  )
}
