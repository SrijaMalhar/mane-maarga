/* Karnataka's PMAY-G progress from public records: the problem Mane Maarga works on, in real numbers.
   Every figure links to the Parliament answer or PIB document it came from. */
import KA from '../generated/public/ka_pmayg_progress.json'
import { citeLabel, digits, getLang, num, tr } from '../lib/lang'
import { dateShort } from '../lib/format'

type Src = keyof typeof KA.sources
const n = (v: number) => num(v)
const date = (iso: string) => dateShort(iso)
const pct = (v: number) => digits(v.toFixed(1))
export const KA_FIGS = (() => {
  const k = KA.latest.karnataka, i = KA.latest.india
  return { open: k.sanctioned - k.completed, ka: (100 * k.completed) / k.sanctioned, india: (100 * i.completed) / i.sanctioned, k, i, asOn: KA.latest.as_on }
})()

function Cite({ s }: { s: Src }) {
  const src = KA.sources[s]
  return <a className="pf-cite" href={src.url} target="_blank" rel="noreferrer" title={tr(src.title, citeLabel(src.short))}>{citeLabel(src.short)}</a>
}

export default function PublicFigures({ variant = 'full' }: { variant?: 'full' | 'compact' | 'line' }) {
  const f = KA_FIGS
  if (variant === 'line') return (
    <aside className="pf-line" aria-label={tr('Karnataka context from public records', 'ಸಾರ್ವಜನಿಕ ದಾಖಲೆಗಳಿಂದ ಕರ್ನಾಟಕದ ಸ್ಥಿತಿ')}>
      <span className="pf-line-label">{tr('Karnataka, from public records', 'ಕರ್ನಾಟಕ, ಸಾರ್ವಜನಿಕ ದಾಖಲೆಗಳಿಂದ')}</span>
      {getLang() === 'kn'
        ? <span>ಮಂಜೂರಾದ ಪಿಎಂಎವೈ-ಜಿ ಮನೆಗಳಲ್ಲಿ <b>{pct(f.ka)}%</b> ಪೂರ್ಣಗೊಂಡಿವೆ; ಭಾರತದಾದ್ಯಂತ <b>{pct(f.india)}%</b>. <b>{n(f.open)}</b> ಮಂಜೂರಾದ ಮನೆಗಳು ಇನ್ನೂ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ.</span>
        : <span><b>{f.ka.toFixed(1)}%</b> of sanctioned PMAY-G houses completed, against <b>{f.india.toFixed(1)}%</b> across India. <b>{n(f.open)}</b> sanctioned houses are not yet finished.</span>}
      <span className="pf-line-src">{tr('As on', 'ದಿನಾಂಕ')} {date(f.asOn)}, <Cite s="LS3722" /></span>
    </aside>
  )
  const maxS = Math.max(...KA.series.map(p => p.sanctioned))
  return (
    <section className={`pf pf-${variant}`} aria-labelledby={`pf-${variant}`}>
      <div className="pf-lead">
        {getLang() === 'kn' ? <>
          <h2 id={`pf-${variant}`}>ಕರ್ನಾಟಕದಲ್ಲಿ ಮಂಜೂರಾದ <span className="pf-big">{n(f.open)}</span> ಮನೆಗಳು ಇನ್ನೂ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ.</h2>
          <p className="pf-sub">ಕರ್ನಾಟಕ ತಾನು ಮಂಜೂರು ಮಾಡಿದ ಪಿಎಂಎವೈ-ಜಿ ಮನೆಗಳಲ್ಲಿ {pct(f.ka)}% ಪೂರ್ಣಗೊಳಿಸಿದೆ; ಭಾರತದಾದ್ಯಂತ ಇದು {pct(f.india)}%. ಮಂಜೂರಾತಿ ಎಂದರೆ ಮನೆಯಲ್ಲ. ಹಣ, ದಾಖಲೆಗಳು ಮತ್ತು ಮುಂದಿನ ಕಂತಿಗಾಗಿ ಕುಟುಂಬಗಳು ಕಾಯುವುದು ಈ ಅಂತರದಲ್ಲೇ.</p>
        </> : <>
          <h2 id={`pf-${variant}`}><span className="pf-big">{n(f.open)}</span> houses sanctioned in Karnataka are not yet finished.</h2>
          <p className="pf-sub">Karnataka has completed {f.ka.toFixed(1)}% of the PMAY-G houses it has sanctioned; across India the figure is {f.india.toFixed(1)}%. A sanction is not a home. The gap is where families wait for money, documents and the next instalment.</p>
        </>}
      </div>
      <div className="pf-bars" role="img" aria-label={tr(`Completed as a share of sanctioned: Karnataka ${f.ka.toFixed(1)} percent, India ${f.india.toFixed(1)} percent`, `ಮಂಜೂರಾದವುಗಳಲ್ಲಿ ಪೂರ್ಣಗೊಂಡ ಪಾಲು: ಕರ್ನಾಟಕ ${pct(f.ka)}%, ಭಾರತ ${pct(f.india)}%`)}>
        {[[tr('Karnataka', 'ಕರ್ನಾಟಕ'), f.ka, f.k], [tr('All India', 'ಇಡೀ ಭಾರತ'), f.india, f.i]].map(([label, p, row]) => (
          <div className="pf-bar" key={label as string}>
            <span className="pf-bar-label">{label as string}</span>
            <span className="pf-track"><i style={{ width: `${p}%` }} /></span>
            <span className="pf-pct">{digits((p as number).toFixed(1))}%</span>
            <span className="pf-detail">{tr(`${n((row as typeof f.k).completed)} of ${n((row as typeof f.k).sanctioned)} sanctioned houses completed`, `ಮಂಜೂರಾದ ${n((row as typeof f.k).sanctioned)} ಮನೆಗಳಲ್ಲಿ ${n((row as typeof f.k).completed)} ಪೂರ್ಣ`)}</span>
          </div>
        ))}
        <p className="pf-src">{tr('As on', 'ದಿನಾಂಕ')} {date(f.asOn)} · <Cite s="LS3722" /></p>
      </div>
      {variant === 'full' && (
        <div className="pf-series">
          <p className="pf-series-title">{tr('Karnataka over time: sanctions grew faster than homes were finished', 'ಕಾಲಕ್ರಮದಲ್ಲಿ ಕರ್ನಾಟಕ: ಮನೆಗಳು ಪೂರ್ಣಗೊಂಡಿದ್ದಕ್ಕಿಂತ ವೇಗವಾಗಿ ಮಂಜೂರಾತಿ ಬೆಳೆಯಿತು')}</p>
          {KA.series.map(p => (
            <div className="pf-row" key={p.as_on}>
              <span className="pf-date">{date(p.as_on)}</span>
              <span className="pf-stack">
                <i className="s" style={{ width: `${(p.sanctioned / maxS) * 100}%` }}><b style={{ width: `${(p.completed / p.sanctioned) * 100}%` }} /></i>
              </span>
              <span className="pf-nums">{tr(`${n(p.completed)} of ${n(p.sanctioned)}`, `${n(p.sanctioned)} ರಲ್ಲಿ ${n(p.completed)}`)}</span>
              <Cite s={p.source as Src} />
            </div>
          ))}
          <p className="pf-key"><span><i className="done" /> {tr('Completed', 'ಪೂರ್ಣ')}</span><span><i className="san" /> {tr('Sanctioned, not yet complete', 'ಮಂಜೂರು, ಇನ್ನೂ ಪೂರ್ಣವಾಗಿಲ್ಲ')}</span></p>
          <p className="pf-src">{tr(`Since FY 2024-25 alone, Karnataka sanctioned ${n(KA.new_phase.karnataka_sanctioned)} more houses (as on ${date(KA.new_phase.as_on)}, `, `೨೦೨೪-೨೫ರಿಂದಲೇ ಕರ್ನಾಟಕ ಇನ್ನೂ ${n(KA.new_phase.karnataka_sanctioned)} ಮನೆಗಳನ್ನು ಮಂಜೂರು ಮಾಡಿದೆ (${date(KA.new_phase.as_on)} ರಂತೆ, `)}<Cite s="LS428" />).</p>
        </div>
      )}
    </section>
  )
}
