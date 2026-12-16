import { Satellite } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useApp } from '../lib/app-context'
import { tr } from '../lib/lang'

/* From orbit: Sentinel-2's reading of the plot before and after sanction (backend/app/satellite.py).
   Supporting evidence for a reviewer, never a verdict: a small house is smaller than one satellite pixel. */
type Row = { from: string; to: string; ndvi: number; ndbi: number; valid: number }
type Reading = { configured: boolean; state: 'off' | 'changed' | 'unchanged' | 'unclear'; reason?: string; since?: string; series?: Row[]; ndvi_change?: number; ndbi_change?: number; demo?: boolean }

function verdict(r: Reading) {
  if (r.state === 'changed') return tr('Since the case opened, green cover at the plot has fallen and the built-up signal has risen: the ground was cleared and something hard appeared.', 'ಕಡತ ತೆರೆದ ನಂತರ ನಿವೇಶನದಲ್ಲಿ ಹಸಿರು ಕಡಿಮೆಯಾಗಿದೆ, ನಿರ್ಮಾಣದ ಸಂಕೇತ ಹೆಚ್ಚಾಗಿದೆ: ನೆಲ ಸಮತಟ್ಟಾಗಿ ಏನೋ ಗಟ್ಟಿಯಾದದ್ದು ಬಂದಿದೆ.')
  if (r.state === 'unchanged') return tr('The plot looks the same from orbit as before the case opened. Worth a look if photos say building is well along.', 'ಕಡತ ತೆರೆಯುವ ಮೊದಲಿನಂತೆಯೇ ನಿವೇಶನ ಕಾಣುತ್ತದೆ. ಫೋಟೋಗಳು ಕೆಲಸ ಬಹಳ ಮುಂದುವರಿದಿದೆ ಎಂದರೆ ಒಮ್ಮೆ ನೋಡುವುದು ಒಳ್ಳೆಯದು.')
  if (r.reason === 'no_plot_pin') return tr('Pin the plot on the map first.', 'ಮೊದಲು ನಕ್ಷೆಯಲ್ಲಿ ನಿವೇಶನ ಗುರುತಿಸಿ.')
  if (r.reason === 'too_few_clear_passes') return tr('Not enough cloud-free passes yet to compare before and after.', 'ಮೊದಲು ಮತ್ತು ನಂತರ ಹೋಲಿಸಲು ಮೋಡವಿಲ್ಲದ ಸಾಕಷ್ಟು ಚಿತ್ರಗಳು ಇನ್ನೂ ಇಲ್ಲ.')
  return tr('The signal is mixed: no clear reading either way.', 'ಸಂಕೇತ ಮಿಶ್ರವಾಗಿದೆ: ಯಾವ ಕಡೆಗೂ ಸ್ಪಷ್ಟ ಓದು ಇಲ್ಲ.')
}

export function Chart({ series, since }: { series: Row[]; since?: string }) {
  const rows = series.filter(r => r.valid >= 0.6)
  if (rows.length < 2) return null
  const W = 460, H = 130, L = 8, R = 8, T = 10, B = 22
  const t = (d: string) => Date.parse(d), t0 = t(rows[0].from), t1 = t(rows[rows.length - 1].from) || t0 + 1
  const x = (d: string) => L + ((t(d) - t0) / (t1 - t0 || 1)) * (W - L - R)
  const y = (v: number) => T + (1 - (v + 0.5) / 1.3) * (H - T - B) // indices run roughly -0.5 to 0.8
  const line = (k: 'ndvi' | 'ndbi') => rows.map((r, i) => `${i ? 'L' : 'M'}${x(r.from).toFixed(1)} ${y(r[k]).toFixed(1)}`).join(' ')
  return (
    <svg className="orbit-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tr('Green cover and built-up signal at the plot over time', 'ನಿವೇಶನದ ಹಸಿರು ಮತ್ತು ನಿರ್ಮಾಣದ ಸಂಕೇತ, ಕಾಲಕ್ರಮದಲ್ಲಿ')}>
      {since && t(since) > t0 && t(since) < t1 && <><line x1={x(since)} x2={x(since)} y1={T} y2={H - B} className="oc-since" /><text x={x(since) + 4} y={T + 10} className="oc-tick">{tr('case opened', 'ಕಡತ ತೆರೆದದ್ದು')}</text></>}
      <path d={line('ndvi')} className="oc-ndvi" /><path d={line('ndbi')} className="oc-ndbi" />
      <text x={L} y={H - 6} className="oc-tick">{rows[0].from}</text><text x={W - R} y={H - 6} className="oc-tick" textAnchor="end">{rows[rows.length - 1].from}</text>
    </svg>
  )
}

export default function FromOrbit({ caseId }: { caseId: number }) {
  const { api } = useApp()
  const [r, setR] = useState<Reading | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => { api.get<Reading>(`/api/cases/${caseId}/satellite`).then(setR).catch(e => setErr(e instanceof Error ? e.message : String(e))) }, [api, caseId])
  return (
    <section className="orbit panel" aria-labelledby="orbit-h">
      <h3 id="orbit-h"><Satellite size={16} aria-hidden />{tr('From orbit', 'ಉಪಗ್ರಹದಿಂದ')}</h3>
      {err && <p className="fine">{err}</p>}
      {r && !r.configured && <p className="orbit-off">{r.demo
        ? tr('Sentinel-2 can show whether the ground at a plot was cleared and built on after sanction. It needs a Copernicus Data Space account, so it is off in this demo.', 'ಮಂಜೂರಾತಿಯ ನಂತರ ನಿವೇಶನ ಸಮತಟ್ಟಾಗಿ ಕಟ್ಟಡ ಬಂದಿದೆಯೇ ಎಂದು ಸೆಂಟಿನೆಲ್-2 ತೋರಿಸಬಲ್ಲದು. ಇದಕ್ಕೆ ಕೋಪರ್ನಿಕಸ್ ಖಾತೆ ಬೇಕು, ಹಾಗಾಗಿ ಈ ಡೆಮೊದಲ್ಲಿ ಇದು ಆಫ್ ಆಗಿದೆ.')
        : tr('Switched off. Add a free Copernicus Data Space account (MANE_MAARGA_CDSE_CLIENT_ID and MANE_MAARGA_CDSE_CLIENT_SECRET) to read the plot from Sentinel-2.', 'ಆಫ್ ಆಗಿದೆ. ಸೆಂಟಿನೆಲ್-2 ನಿಂದ ನಿವೇಶನ ಓದಲು ಉಚಿತ ಕೋಪರ್ನಿಕಸ್ ಖಾತೆ (MANE_MAARGA_CDSE_CLIENT_ID ಮತ್ತು MANE_MAARGA_CDSE_CLIENT_SECRET) ಸೇರಿಸಿ.')}</p>}
      {r?.configured && <>
        <p className={`orbit-verdict ${r.state}`}>{verdict(r)}</p>
        {r.series && <Chart series={r.series} since={r.since} />}
        {r.series && <p className="lad-key"><span><i className="ndvi" /> {tr('Green cover (NDVI)', 'ಹಸಿರು (NDVI)')}</span><span><i className="ndbi" /> {tr('Built-up (NDBI)', 'ನಿರ್ಮಾಣ (NDBI)')}</span></p>}
      </>}
      <p className="fine">{tr('Supporting evidence only. A satellite pixel is 10 to 20 m across and a house is smaller, so this sees the ground change, not the stage of the house.', 'ಇದು ಪೂರಕ ಆಧಾರ ಮಾತ್ರ. ಉಪಗ್ರಹದ ಒಂದು ಬಿಂದು 10 ರಿಂದ 20 ಮೀ ಅಗಲ, ಮನೆ ಅದಕ್ಕಿಂತ ಚಿಕ್ಕದು; ಹಾಗಾಗಿ ಇದು ನೆಲದ ಬದಲಾವಣೆಯನ್ನು ನೋಡುತ್ತದೆ, ಮನೆಯ ಹಂತವನ್ನಲ್ಲ.')}</p>
    </section>
  )
}
