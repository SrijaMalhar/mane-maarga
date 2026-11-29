import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, BookOpen, X } from 'lucide-react'
import { tour, setTourStep, tourStep } from '../lib/tour'
import { useI18n } from '../lib/i18n'
import { digits, tr } from '../lib/lang'

/** Follows the visitor through the app during the tour: what to look at here, and the next step. */
export default function TourBar({ routeKey }: { routeKey: string }) {
  const [at, setAt] = useState(tourStep)
  const { lang } = useI18n()
  useEffect(() => {
    const on = () => setAt(tourStep())
    window.addEventListener('mm-tour', on)
    return () => window.removeEventListener('mm-tour', on)
  }, [])

  const TOUR = useMemo(tour, [lang]) // rebuilt when the language changes
  const step = at === null ? null : TOUR[at]
  // Find the part of the page this step is about, ring it and bring it into view.
  useEffect(() => {
    if (!step || routeKey === 'tour') return
    let tries = 0; let el: Element | null = null
    const id = setInterval(() => {
      el = document.querySelector(step.show.selector)
      if (el || ++tries > 40) {
        clearInterval(id)
        if (el) { el.classList.add('tour-target'); el.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
      }
    }, 120)
    return () => { clearInterval(id); document.querySelectorAll('.tour-target').forEach(x => x.classList.remove('tour-target')) }
  }, [step, routeKey])

  if (!step || at === null || routeKey === 'tour') return null
  const next = TOUR[at + 1]
  return (
    <aside className="tour-bar" aria-label={tr('Guided tour', 'ಮಾರ್ಗದರ್ಶಿತ ಪ್ರವಾಸ')}>
      <span className="tb-n">{digits(`${at + 1}/${TOUR.length}`)}</span>
      <p><b>{step.title}.</b> {step.show.hint}</p>
      <span className="tb-actions">
        <a className="btn ghost small" href="#/tour"><BookOpen size={15} />{tr('The story', 'ಕಥೆ')}</a>
        {next
          ? <a className="btn primary small" href={next.show.hash} onClick={() => setTourStep(at + 1)}>{tr('Next', 'ಮುಂದೆ')}: {tr(next.title.split(',')[0], next.kn)}<ArrowRight size={15} /></a>
          : <a className="btn primary small" href="#/tour" onClick={() => setTourStep(at)}>{tr('Back to the end', 'ಕೊನೆಗೆ ಹಿಂದಿರುಗಿ')}</a>}
        <button className="tb-x" onClick={() => setTourStep(null)} aria-label={tr('End the tour', 'ಪ್ರವಾಸ ಮುಗಿಸಿ')}><X size={16} /></button>
      </span>
    </aside>
  )
}
