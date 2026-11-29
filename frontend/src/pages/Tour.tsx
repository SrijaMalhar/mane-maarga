import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, MousePointerClick } from 'lucide-react'
import { TOUR_ART } from '../components/TourArt'
import { useApp } from '../lib/app-context'
import { sampleNote, tour, setTourStep, tourStep } from '../lib/tour'
import { useI18n } from '../lib/i18n'
import { citeLabel, digits, tr } from '../lib/lang'

/** The whole process as a story: one family, nine steps, each with the real rule behind it. */
export default function Tour() {
  const { demo } = useApp()
  useI18n() // re-render when the language changes
  const TOUR = tour()
  const [at, setAt] = useState(() => Math.min(tour().length - 1, Math.max(0, tourStep() ?? 0)))
  const step = TOUR[at]
  const Art = TOUR_ART[step.art]
  useEffect(() => { setTourStep(at) }, [at])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return
      if (e.key === 'ArrowRight') setAt(a => Math.min(tour().length - 1, a + 1))
      if (e.key === 'ArrowLeft') setAt(a => Math.max(0, a - 1))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  return (
    <div className="tour">
      <header className="tour-head">
        <div>
          <h1>{tr('How a house gets built', 'ಮನೆ ಹೇಗೆ ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ')}</h1>
        </div>
        <p className="tour-note">{sampleNote()}</p>
      </header>

      <ol className="tour-steps" aria-label={tr('Steps', 'ಹಂತಗಳು')}>
        {TOUR.map((s, i) => (
          <li key={s.id} className={i === at ? 'on' : i < at ? 'done' : undefined}>
            <button onClick={() => setAt(i)} aria-current={i === at ? 'step' : undefined} aria-label={tr(`Step ${i + 1}: ${s.title}`, `ಹಂತ ${digits(i + 1)}: ${s.title}`)}>
              <span className="ts-n">{digits(i + 1)}</span><span className="ts-kn">{tr(s.title.split(',')[0], s.kn)}</span>
            </button>
          </li>
        ))}
      </ol>

      <article className="tour-card" key={step.id} aria-live="polite">
        <div className="tour-pic"><Art /></div>
        <div className="tour-text">
          <p className="tour-who">{tr(`Step ${at + 1} of ${TOUR.length}`, digits(`${TOUR.length} ರಲ್ಲಿ ${at + 1} ನೇ ಹಂತ`))} · {step.who}</p>
          <h2>{step.title}</h2>
          <p className="tour-body">{step.body}</p>
          {step.facts.length > 0 && (
            <dl className="tour-facts">
              {step.facts.map(f => (
                <div key={f.cite + f.label}>
                  <dt>{f.value}</dt>
                  <dd>{f.label} <a href={f.url} target="_blank" rel="noreferrer" title={tr(f.title, citeLabel(f.cite))}>{citeLabel(f.cite)}</a></dd>
                </div>
              ))}
            </dl>
          )}
          <div className="tour-actions">
            {demo && <a className="btn primary" href={step.show.hash} onClick={() => setTourStep(at)}><MousePointerClick size={16} />{tr('Show me in the app', 'ಆ್ಯಪ್‌ನಲ್ಲಿ ತೋರಿಸಿ')}</a>}
            <span className="tour-nav">
              <button className="btn ghost" onClick={() => setAt(a => a - 1)} disabled={at === 0}><ArrowLeft size={16} />{tr('Back', 'ಹಿಂದೆ')}</button>
              {at < TOUR.length - 1
                ? <button className="btn" onClick={() => setAt(a => a + 1)}>{tr('Next', 'ಮುಂದೆ')}: {TOUR[at + 1].title.split(',')[0]}<ArrowRight size={16} /></button>
                : <a className="btn" href="#/overview" onClick={() => setTourStep(null)}>{tr('Finish the tour', 'ಪ್ರವಾಸ ಮುಗಿಸಿ')}</a>}
            </span>
          </div>
        </div>
      </article>
    </div>
  )
}
