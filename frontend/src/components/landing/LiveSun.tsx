import { useEffect, useState } from 'react'
import { tr } from '../../lib/lang'
import { istParts, solarPosition } from '../../lib/sun'
import { clock, compass } from '../ShadowCheck'

/* The real sun over the demo village, right now. Every site photo is checked against it. */
const BIDADI: [number, number] = [12.796, 77.3905]

export default function LiveSun() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), 60000); return () => window.clearInterval(id) }, [])
  const { elevation, azimuth } = solarPosition(BIDADI[0], BIDADI[1], now)
  const el = Math.round(elevation)
  const t = clock(istParts(now).time)
  // A small dial: the sun on a half circle, from east (left) to west (right).
  const a = Math.PI * (1 - Math.min(1, Math.max(0, ((azimuth + 360) % 360 - 60) / 240)))
  const up = elevation > 0
  const x = 30 + 24 * Math.cos(a), y = 30 - (up ? 24 : 6) * Math.max(0.15, Math.sin(Math.max(0, elevation) * Math.PI / 180) * 1.2)
  return (
    <p className="live-sun" aria-live="off">
      <svg viewBox="0 0 60 36" aria-hidden><path d="M6 30 A24 24 0 0 1 54 30" className="ls-arc" /><line x1="2" x2="58" y1="30" y2="30" className="ls-ground" /><circle cx={x} cy={up ? y : 33} r="4.5" className={up ? 'ls-sun' : 'ls-sun down'} /></svg>
      <span>
        {up
          ? tr(`Over Bidadi, ${t}: the sun is ${el}° up, in the ${compass(azimuth)}.`, `ಬಿಡದಿಯಲ್ಲಿ ಈಗ ${t}: ಸೂರ್ಯ ${compass(azimuth)} ದಿಕ್ಕಿನಲ್ಲಿ ${el}° ಎತ್ತರದಲ್ಲಿದ್ದಾನೆ.`)
          : tr(`Over Bidadi, ${t}: the sun is ${-el}° below the horizon.`, `ಬಿಡದಿಯಲ್ಲಿ ಈಗ ${t}: ಸೂರ್ಯ ದಿಗಂತದ ${-el}° ಕೆಳಗಿದ್ದಾನೆ.`)}
        {' '}
        {up
          ? tr('Every site photo is checked against where it stood.', 'ಪ್ರತಿ ಸ್ಥಳದ ಫೋಟೋವನ್ನು ಅವನ ಸ್ಥಾನದೊಂದಿಗೆ ಹೋಲಿಸಲಾಗುತ್ತದೆ.')
          : tr('A daylight photo claimed now would be flagged.', 'ಈಗ ತೆಗೆದದ್ದು ಎನ್ನುವ ಹಗಲಿನ ಫೋಟೋವನ್ನು ಗುರುತಿಸಲಾಗುತ್ತದೆ.')}
      </span>
    </p>
  )
}
