/* Line drawings for the explore page, one per role, in the same pencil-and-laterite
   language as the landing page's house. The chosen role's drawing is traced in. */
import { tr } from '../lib/lang'

export type Role = 'officer' | 'reviewer' | 'family'

const D = { className: 'ra-draw', pathLength: 1 } as const

function Officer() {
  return (
    <g>
      <rect {...D} x="150" y="20" width="220" height="400" rx="30" />
      <rect {...D} x="166" y="62" width="188" height="150" rx="4" />
      {/* the photo: walls rising on a plinth */}
      <path className="ra-soft" d="M172 132 C200 116 226 124 250 112 C276 100 306 116 348 104" />
      <g className="ra-laterite">
        {[0, 1, 2, 3].flatMap(r => Array.from({ length: 6 }, (_, c) => ({ x: 182 + c * 26 + (r % 2 ? 13 : 0), y: 178 - r * 15, r }))
          .filter(b => b.x < 334).map(b => <rect key={`${b.r}-${b.x}`} x={b.x} y={b.y} width={Math.min(25, 338 - b.x)} height="14" />))}
      </g>
      <rect className="ra-plinth" x="176" y="192" width="168" height="10" />
      {/* where it was taken */}
      <g transform="translate(260 290)">
        <circle className="ra-ring" r="58" /><circle className="ra-ring" r="30" />
        <path {...D} className="ra-draw ra-accent" d="M0 10 C-14 -6 -14 -26 0 -26 C14 -26 14 -6 0 10 Z" />
        <circle className="ra-dot" cy="-15" r="4" />
      </g>
      <text className="ra-t ra-accent-t" x="260" y="376" textAnchor="middle">{tr('8 m from the plot pin', 'ನಿವೇಶನದ ಗುರುತಿನಿಂದ ೮ ಮೀ')}</text>
      <text className="ra-t ra-small" x="260" y="398" textAnchor="middle">{tr('taken 2 h ago · first time seen', '೨ ಗಂಟೆ ಹಿಂದೆ · ಮೊದಲ ಬಾರಿ ಕಂಡದ್ದು')}</text>
    </g>
  )
}

function Reviewer() {
  const rows: Array<[string, string, boolean]> = [
    [tr('Owner', 'ಮಾಲೀಕರು'), 'Saroja B', true],
    [tr('Village', 'ಗ್ರಾಮ'), 'Kudur', false],
    [tr('Survey no.', 'ಸರ್ವೆ ಸಂಖ್ಯೆ'), '112/3', true],
    [tr('Extent', 'ವಿಸ್ತೀರ್ಣ'), '0-04', true],
  ]
  return (
    <g transform="rotate(-3 260 220)">
      <rect {...D} x="96" y="36" width="330" height="372" />
      <text className="ra-t ra-head" x="122" y="78">{tr('RTC land record', 'ಪಹಣಿ (ಆರ್‌ಟಿಸಿ)')}</text>
      <path {...D} d="M122 92 H400" />
      {rows.map(([k, v, ok], i) => (
        <g key={k} transform={`translate(122 ${136 + i * 62})`}>
          <text className="ra-t" y="0">{k}</text>
          <text className="ra-t ra-v" y="26">{v}</text>
          {ok
            ? <path {...D} className="ra-draw ra-accent" d="M240 14 l8 8 l16 -18" />
            : <>
                <path {...D} className="ra-draw ra-red" d="M-4 21 C20 16 50 25 74 18" />
                <path {...D} className="ra-draw ra-red" d="M150 10 m-40 0 a40 22 0 1 0 80 0 a40 22 0 1 0 -80 0" />
                <text className="ra-t ra-red-t" x="150" y="16" textAnchor="middle">Bidadi</text>
              </>}
        </g>
      ))}
      <text className="ra-t ra-red-t" x="122" y="392">{tr('Case file says Bidadi. Ask for a correction.', 'ಕಡತದಲ್ಲಿ ಬಿಡದಿ ಇದೆ. ತಿದ್ದುಪಡಿ ಕೇಳಿ.')}</text>
    </g>
  )
}

function Family() {
  return (
    <g>
      <rect {...D} x="150" y="20" width="220" height="400" rx="30" />
      <text className="ra-t" x="176" y="84">{tr('Hello Lakshmamma.', 'ನಮಸ್ಕಾರ ಲಕ್ಷ್ಮಮ್ಮ.')}</text>
      <text className="ra-t ra-head" x="176" y="116">{tr('Accept the loan?', 'ಸಾಲವನ್ನು ಒಪ್ಪುತ್ತೀರಾ?')}</text>
      <text className="ra-t ra-big" x="176" y="164">₹70,000</text>
      <text className="ra-t" x="176" y="188">{tr('Magadi Grameena Bank', 'ಮಾಗಡಿ ಗ್ರಾಮೀಣ ಬ್ಯಾಂಕ್')}</text>
      {[4, 8, 2, 9, null, null].map((d, i) => (
        <g key={i} transform={`translate(${176 + i * 29} 226)`}>
          <rect {...D} width="23" height="34" rx="4" />
          {d != null && <text className="ra-t ra-v" x="11.5" y="24" textAnchor="middle">{d}</text>}
        </g>
      ))}
      <rect className="ra-btn" x="176" y="290" width="168" height="46" rx="6" />
      <text className="ra-t ra-btn-t" x="260" y="319" textAnchor="middle">{tr('I agree', 'ಒಪ್ಪುತ್ತೇನೆ')}</text>
      <text className="ra-t" x="260" y="376" textAnchor="middle">{tr('valid 5 minutes · 3 tries', '೫ ನಿಮಿಷ ಮಾನ್ಯ · ೩ ಪ್ರಯತ್ನ')}</text>
    </g>
  )
}

export default function RoleArt({ role }: { role: Role }) {
  const art = { officer: <Officer />, reviewer: <Reviewer />, family: <Family /> }
  return (
    <svg className="ra" viewBox="0 0 520 440" aria-hidden>
      {(Object.keys(art) as Role[]).map(k => <g key={k} className={k === role ? 'ra-on' : 'ra-off'}>{art[k]}</g>)}
    </svg>
  )
}
