import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Empty, HowItWorks, Notice, PageHead, Skeleton } from '../components/ui'
import { href, useApp } from '../lib/app-context'
import { digits, human, name as nm, tr } from '../lib/lang'
import type { Group, Kind, Link } from '../lib/rings'

/* Linked cases: patterns no single case shows. Each link says why, with its evidence. Leads for a reviewer, not findings. */

const KIND: Record<Kind, { en: string; kn: string; tone: 'strong' | 'medium' | 'weak' }> = {
  same_picture: { en: 'Same picture', kn: 'ಅದೇ ಚಿತ್ರ', tone: 'strong' },
  same_plot: { en: 'Same plot', kn: 'ಅದೇ ನಿವೇಶನ', tone: 'strong' },
  taken_at_other: { en: 'Photo from another plot', kn: 'ಬೇರೆ ನಿವೇಶನದ ಫೋಟೋ', tone: 'medium' },
  impossible_trip: { en: 'Impossible trip', kn: 'ಅಸಾಧ್ಯ ಪ್ರಯಾಣ', tone: 'medium' },
  shared_phone: { en: 'Shared phone digits', kn: 'ಒಂದೇ ಫೋನ್ ಅಂಕಿಗಳು', tone: 'weak' },
}

function sentence(l: Link, who: (id: number) => string) {
  const d = l.detail, A = who(l.a), B = who(l.b)
  switch (l.kind) {
    case 'same_picture': return tr(`One picture is filed for both ${A} and ${B}.`, `${A} ಮತ್ತು ${B} ಇಬ್ಬರಿಗೂ ಒಂದೇ ಚಿತ್ರ ಸಲ್ಲಿಸಲಾಗಿದೆ.`)
    case 'same_plot': return tr(`${A} and ${B} are pinned to the same plot, ${d.metres} m apart.`, `${A} ಮತ್ತು ${B} ಒಂದೇ ನಿವೇಶನಕ್ಕೆ ಗುರುತಾಗಿದ್ದಾರೆ, ${d.metres} ಮೀ ಅಂತರದಲ್ಲಿ.`)
    case 'taken_at_other': return tr(`A photo filed for ${who(Number(d.photo_case))} was taken at ${who(Number(d.plot_of))}’s plot, ${d.metres} m from their pin.`, `${who(Number(d.photo_case))} ಅವರಿಗಾಗಿ ಸಲ್ಲಿಸಿದ ಫೋಟೋ ${who(Number(d.plot_of))} ಅವರ ನಿವೇಶನದಲ್ಲಿ ತೆಗೆದದ್ದು, ಗುರುತಿನಿಂದ ${d.metres} ಮೀ.`)
    case 'impossible_trip': return tr(`${human(String(d.by))} filed photos for ${A} and ${B} ${d.minutes} minutes apart, ${d.km} km away${d.kmh ? `: ${d.kmh} km/h` : ''}.`, `${human(String(d.by))} ಅವರು ${A} ಮತ್ತು ${B} ಅವರ ಫೋಟೋಗಳನ್ನು ${d.minutes} ನಿಮಿಷಗಳ ಅಂತರದಲ್ಲಿ, ${d.km} ಕಿಮೀ ದೂರದಲ್ಲಿ ಸಲ್ಲಿಸಿದ್ದಾರೆ${d.kmh ? `: ಗಂಟೆಗೆ ${d.kmh} ಕಿಮೀ` : ''}.`)
    case 'shared_phone': return tr(`${A} and ${B} share a phone ending ${d.last4}, in ${d.village}.`, `${d.village} ನಲ್ಲಿ ${A} ಮತ್ತು ${B} ಅವರ ಫೋನ್ ಕೊನೆಯ ಅಂಕಿಗಳು ${d.last4} ಒಂದೇ.`)
  }
}

/** The group as a small graph: families on a circle, one line per link, curved apart when two cases share several. */
function GroupGraph({ g, who }: { g: Group; who: (id: number) => string }) {
  const W = 300, H = 230, cx = W / 2, cy = H / 2 - 4, R = g.cases.length === 2 ? 95 : 78
  const pos = new Map(g.cases.map((id, i) => {
    const a = g.cases.length === 2 ? Math.PI * i : -Math.PI / 2 + (2 * Math.PI * i) / g.cases.length
    return [id, [cx + R * Math.cos(a), cy + R * Math.sin(a)] as const]
  }))
  const seen = new Map<string, number>()
  return (
    <svg className="lc-graph" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tr(`${g.cases.length} cases joined by ${g.links.length} links`, `${g.links.length} ಸಂಪರ್ಕಗಳಿಂದ ಜೋಡಿಸಿದ ${g.cases.length} ಕಡತಗಳು`)}>
      {g.links.map((l, i) => {
        const [x1, y1] = pos.get(l.a)!, [x2, y2] = pos.get(l.b)!
        const k = `${l.a}-${l.b}`, n = seen.get(k) ?? 0; seen.set(k, n + 1)
        const bend = (n % 2 ? -1 : 1) * Math.ceil(n / 2) * 28
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1) || 1
        const qx = mx - ((y2 - y1) / len) * bend, qy = my + ((x2 - x1) / len) * bend
        return <path key={i} d={`M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}`} className={`lc-edge ${KIND[l.kind].tone}`} />
      })}
      {g.cases.map(id => { const [x, y] = pos.get(id)!; return (
        <g key={id} transform={`translate(${x} ${y})`}>
          <circle r="9" className="lc-node" />
          <text y={y < cy ? -16 : 24} textAnchor="middle" className="lc-label">{who(id).replace(/ \(sample\)$/, '')}</text>
        </g>
      ) })}
    </svg>
  )
}

export default function LinkedCases() {
  const { api } = useApp()
  const [groups, setGroups] = useState<Group[] | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => { api.get<Group[]>('/api/linked-cases').then(setGroups).catch(e => setErr(e instanceof Error ? e.message : String(e))) }, [api])
  return (
    <div className="linked">
      <PageHead eyebrow={tr('Leads for reviewers', 'ಪರಿಶೀಲಕರಿಗೆ ಸುಳಿವುಗಳು')} title={tr('Linked cases', 'ಸಂಪರ್ಕಿತ ಕಡತಗಳು')}
        lead={tr('Patterns no single case shows: a photo filed for two families, two families on one plot, an officer who would have had to travel impossibly fast. Each link says why. These are leads, not findings: a person looks before anything is done.', 'ಒಂದೇ ಕಡತ ತೋರಿಸದ ಮಾದರಿಗಳು: ಎರಡು ಕುಟುಂಬಗಳಿಗೆ ಒಂದೇ ಫೋಟೋ, ಒಂದೇ ನಿವೇಶನದಲ್ಲಿ ಎರಡು ಕುಟುಂಬ, ಅಸಾಧ್ಯ ವೇಗದಲ್ಲಿ ಪ್ರಯಾಣಿಸಬೇಕಾದ ಅಧಿಕಾರಿ. ಪ್ರತಿ ಸಂಪರ್ಕಕ್ಕೂ ಕಾರಣವಿದೆ. ಇವು ಸುಳಿವುಗಳು, ತೀರ್ಮಾನಗಳಲ್ಲ: ಏನೇ ಮಾಡುವ ಮೊದಲು ವ್ಯಕ್ತಿ ಪರಿಶೀಲಿಸುತ್ತಾರೆ.')} />
      {err && <Notice tone="error">{err}</Notice>}
      {!groups && !err && <Skeleton lines={6} />}
      {groups && groups.length === 0 && <div className="panel"><Empty mood="calm" title={tr('No linked cases.', 'ಸಂಪರ್ಕಿತ ಕಡತಗಳಿಲ್ಲ.')} sub={tr('Every case, photo and plot is compared with every other each time this page opens.', 'ಈ ಪುಟ ತೆರೆದಾಗಲೆಲ್ಲ ಪ್ರತಿ ಕಡತ, ಫೋಟೋ ಮತ್ತು ನಿವೇಶನವನ್ನು ಉಳಿದೆಲ್ಲದರೊಂದಿಗೆ ಹೋಲಿಸಲಾಗುತ್ತದೆ.')} /></div>}
      {groups?.map(g => {
        const who = (id: number) => nm(g.names?.[String(id)] ?? `#${id}`)
        return (
          <section key={g.key} className="lc-group" aria-label={tr(`Linked: ${g.cases.map(who).join(', ')}`, `ಸಂಪರ್ಕಿತ: ${g.cases.map(who).join(', ')}`)}>
            <GroupGraph g={g} who={who} />
            <div className="lc-body">
              <header>
                <h2>{g.cases.map(who).join(' · ')}</h2>
                <span className="lc-strength" title={tr('Strong links count 3, medium 2, weak 1. A group is shown from 3.', 'ಬಲವಾದ ಸಂಪರ್ಕ 3, ಮಧ್ಯಮ 2, ದುರ್ಬಲ 1. 3 ರಿಂದ ಗುಂಪನ್ನು ತೋರಿಸಲಾಗುತ್ತದೆ.')}>{tr(`Strength ${g.strength}`, digits(`ಬಲ ${g.strength}`))}</span>
              </header>
              <ul className="lc-links">
                {g.links.map((l, i) => (
                  <li key={i} className={KIND[l.kind].tone}>
                    <span className="lc-kind">{tr(KIND[l.kind].en, KIND[l.kind].kn)}</span>
                    <p>{sentence(l, who)}</p>
                    {l.photos.length > 0 && <small>{tr('Photos', 'ಫೋಟೋಗಳು')} {l.photos.map(p => `#${p}`).join(', ')}</small>}
                  </li>
                ))}
              </ul>
              <div className="lc-open">{g.cases.map(id => <a key={id} className="btn ghost small" href={href({ name: 'construction', caseId: id })}>{tr(`Open ${who(id)}`, `${who(id)} ತೆರೆಯಿರಿ`)} <ArrowRight size={14} /></a>)}</div>
            </div>
          </section>
        )
      })}
      <HowItWorks>
        <p>{tr('Strong links (3): the same picture filed for two families, judged by the photo fingerprint; two plot pins within 15 m.', 'ಬಲವಾದ ಸಂಪರ್ಕ (3): ಎರಡು ಕುಟುಂಬಗಳಿಗೆ ಒಂದೇ ಚಿತ್ರ, ಫೋಟೋದ ಗುರುತಿನಿಂದ; 15 ಮೀ ಒಳಗಿನ ಎರಡು ನಿವೇಶನ ಗುರುತುಗಳು.')}</p>
        <p>{tr('Medium links (2): a photo taken within 30 m of another family’s pin and far from its own; one officer’s photos for two families too far apart for the time between them (over 80 km/h).', 'ಮಧ್ಯಮ ಸಂಪರ್ಕ (2): ತಮ್ಮ ನಿವೇಶನದಿಂದ ದೂರ, ಬೇರೆ ಕುಟುಂಬದ ಗುರುತಿನ 30 ಮೀ ಒಳಗೆ ತೆಗೆದ ಫೋಟೋ; ಸಮಯಕ್ಕೆ ಹೋಲಿಸಿದರೆ ತುಂಬಾ ದೂರದ ಎರಡು ಕುಟುಂಬಗಳ ಫೋಟೋಗಳು (ಗಂಟೆಗೆ 80 ಕಿಮೀಗಿಂತ ಹೆಚ್ಚು).')}</p>
        <p>{tr('Weak links (1): the same last four phone digits in one village. Neighbours share phones, so this never shows a group on its own.', 'ದುರ್ಬಲ ಸಂಪರ್ಕ (1): ಒಂದೇ ಗ್ರಾಮದಲ್ಲಿ ಒಂದೇ ಫೋನ್ ಕೊನೆಯ ನಾಲ್ಕು ಅಂಕಿಗಳು. ನೆರೆಹೊರೆಯವರು ಫೋನ್ ಹಂಚಿಕೊಳ್ಳುತ್ತಾರೆ, ಹಾಗಾಗಿ ಇದೊಂದೇ ಗುಂಪನ್ನು ತೋರಿಸುವುದಿಲ್ಲ.')}</p>
        <p>{tr('Every link can have an innocent reason: a mis-filed photo, a joint family on one plot, a shared phone. That is why nothing here blocks money or changes a case.', 'ಪ್ರತಿ ಸಂಪರ್ಕಕ್ಕೂ ನಿರ್ದೋಷ ಕಾರಣ ಇರಬಹುದು: ತಪ್ಪಾಗಿ ಸಲ್ಲಿಸಿದ ಫೋಟೋ, ಒಂದೇ ನಿವೇಶನದ ಕೂಡು ಕುಟುಂಬ, ಹಂಚಿದ ಫೋನ್. ಹಾಗಾಗಿ ಇಲ್ಲಿ ಯಾವುದೂ ಹಣ ತಡೆಯುವುದಿಲ್ಲ ಅಥವಾ ಕಡತ ಬದಲಿಸುವುದಿಲ್ಲ.')}</p>
      </HowItWorks>
    </div>
  )
}
