import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, LockKeyhole, BookOpen } from 'lucide-react'
import Mascot from '../components/Mascot'
import VillageMap from '../components/VillageMap'
import { Notice } from '../components/ui'
import { API_BASE, errorText, type AuthUser } from '../lib/api'
import { LanguageSwitch, useI18n } from '../lib/i18n'
import { tr } from '../lib/lang'

type Props = { mode: 'signin' | 'bootstrap' | 'offline'; onAuthenticated: (token: string, user: AuthUser) => void; onRetry: () => void; onBack: () => void; onDemo: () => void; onTour: () => void }

export default function AuthScreen({ mode, onAuthenticated, onRetry, onBack, onDemo, onTour }: Props) {
  const { t } = useI18n()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const bootstrap = mode === 'bootstrap'

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const r = await fetch(`${API_BASE}/api/auth/${bootstrap ? 'bootstrap' : 'login'}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bootstrap ? { username, email, password } : { username, password }),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(errorText(data, 'Sign-in failed'))
      onAuthenticated(data.access_token, data.user)
    } catch (err) { setError(err instanceof Error ? err.message : 'Sign-in failed') } finally { setBusy(false) }
  }

  return (
    <div className="auth">
      <aside className="auth-art" aria-hidden>
        <div className="auth-art-inner">
          {tr(<p className="kn-display">The path to a home,<br />hope for a better life.</p>, <p className="kn-display" lang="kn">ಮನೆಗೆ ದಾರಿ,<br />ಬದುಕಿಗೆ ಭರವಸೆ</p>)}
          <VillageMap />
        </div>
      </aside>
      <section className="auth-panel">
        <div className="auth-top"><button className="link-btn" onClick={onBack}><ArrowLeft size={16} /> {tr('Mane Maarga', 'ಮನೆ ಮಾರ್ಗ')}</button><LanguageSwitch /></div>
        <div className="auth-form-wrap">
          <Mascot size={72} mood={mode === 'offline' ? 'calm' : 'guide'} />
          {mode === 'offline' ? (
            <>
              <h1>{tr('Explore Mane Maarga', 'ಮನೆ ಮಾರ್ಗವನ್ನು ನೋಡಿ')}</h1>
              <p className="lead">{tr("The demo runs on Karnataka's real PMAY-G figures, its real scheme rules and real villages. The families in it are invented, because real families' records are private. Everything stays in this browser tab.", 'ಡೆಮೊ ಕರ್ನಾಟಕದ ನಿಜವಾದ PMAY-G ಅಂಕಿಅಂಶ, ನಿಜವಾದ ಯೋಜನಾ ನಿಯಮ ಮತ್ತು ನಿಜವಾದ ಗ್ರಾಮಗಳ ಮೇಲೆ ನಡೆಯುತ್ತದೆ. ನಿಜವಾದ ಕುಟುಂಬಗಳ ದಾಖಲೆಗಳು ಖಾಸಗಿಯಾದ್ದರಿಂದ ಇದರಲ್ಲಿನ ಕುಟುಂಬಗಳು ಕಲ್ಪಿತ. ಎಲ್ಲವೂ ಈ ಬ್ರೌಸರ್ ಟ್ಯಾಬ್‌ನಲ್ಲೇ ಉಳಿಯುತ್ತದೆ.')}</p>
              <div className="auth-ctas">
                <button className="btn primary wide" onClick={onDemo}><BookOpen size={16} />{tr('Open the demo', 'ಡೆಮೊ ತೆರೆಯಿರಿ')}</button>
                <button className="btn ghost wide" onClick={onTour}>{tr('Follow one family, step by step', 'ಒಂದು ಕುಟುಂಬವನ್ನು ಹಂತ ಹಂತವಾಗಿ ಅನುಸರಿಸಿ')} <ArrowRight size={16} /></button>
              </div>
              <details className="auth-details">
                <summary>{tr('Running your own server?', 'ನಿಮ್ಮದೇ ಸರ್ವರ್ ನಡೆಸುತ್ತಿದ್ದೀರಾ?')}</summary>
                <p>{tr(<>The API at <code>{API_BASE}</code> isn't responding. Start it with <code>docker compose up --build</code>, then <button className="link-btn" onClick={onRetry}>try again</button>.</>, <><code>{API_BASE}</code> ನಲ್ಲಿನ API ಉತ್ತರಿಸುತ್ತಿಲ್ಲ. <code>docker compose up --build</code> ಮೂಲಕ ಆರಂಭಿಸಿ, ನಂತರ <button className="link-btn" onClick={onRetry}>ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ</button>.</>)}</p>
              </details>
            </>
          ) : (
            <>
              <h1>{bootstrap ? t('auth.setup') : t('auth.welcome')}</h1>
              <p className="lead">{bootstrap ? tr('Create the first administrator. Administrators add case workers and reviewers.', 'ಮೊದಲ ನಿರ್ವಾಹಕರನ್ನು ರಚಿಸಿ. ನಿರ್ವಾಹಕರು ಸಿಬ್ಬಂದಿ ಮತ್ತು ಪರಿಶೀಲಕರನ್ನು ಸೇರಿಸುತ್ತಾರೆ.') : tr('Sign in to the case workspace.', 'ಕಡತಗಳ ಕಾರ್ಯಕ್ಷೇತ್ರಕ್ಕೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.')}</p>
              <form onSubmit={submit} className="form">
                <label className="field"><span>{t('auth.username')}</span><input autoComplete="username" required minLength={3} value={username} onChange={e => setUsername(e.target.value)} /></label>
                {bootstrap && <label className="field"><span>{t('auth.email')}</span><input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>}
                <label className="field"><span>{t('auth.password')}</span><input type="password" autoComplete={bootstrap ? 'new-password' : 'current-password'} required minLength={bootstrap ? 12 : 1} value={password} onChange={e => setPassword(e.target.value)} />{bootstrap && <small>{tr('At least 12 characters.', 'ಕನಿಷ್ಠ ೧೨ ಅಕ್ಷರಗಳು.')}</small>}</label>
                {error && <Notice tone="error">{error}</Notice>}
                <button className="btn primary wide" disabled={busy}>{busy ? '…' : bootstrap ? t('auth.create') : t('auth.signin')}</button>
              </form>
              <button className="btn ghost wide" type="button" onClick={onDemo}><BookOpen size={16} />{tr('Open the demo instead', 'ಬದಲಿಗೆ ಡೆಮೊ ತೆರೆಯಿರಿ')}</button>
              <p className="auth-note"><LockKeyhole size={14} /> {tr('Sessions expire after 60 minutes. Use synthetic records until a production security review is complete.', 'ಸೆಷನ್ ೬೦ ನಿಮಿಷಗಳ ನಂತರ ಮುಗಿಯುತ್ತದೆ. ಭದ್ರತಾ ಪರಿಶೀಲನೆ ಮುಗಿಯುವವರೆಗೆ ಕಲ್ಪಿತ ದಾಖಲೆಗಳನ್ನು ಬಳಸಿ.')}</p>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
