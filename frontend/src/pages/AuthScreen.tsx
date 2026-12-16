import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, LockKeyhole, BookOpen } from 'lucide-react'
import Mascot from '../components/Mascot'
import RoleArt, { type Role } from '../components/RoleArt'
import { Notice } from '../components/ui'
import { API_BASE, errorText, type AuthUser } from '../lib/api'
import { LanguageSwitch, useI18n } from '../lib/i18n'
import { tr } from '../lib/lang'

type Props = { mode: 'signin' | 'bootstrap' | 'offline'; onAuthenticated: (token: string, user: AuthUser) => void; onRetry: () => void; onBack: () => void; onDemo: () => void; onTour: () => void }

// Three ways into the demo, each landing on the screen where that person's work happens.
const roles = (): Array<{ id: Role; who: string; does: string; hash: string; caption: string }> => [
  { id: 'officer', who: tr('Field officer', 'ಕ್ಷೇತ್ರ ಅಧಿಕಾರಿ'), does: tr('Walk Saroja’s plot and send in the walls photo', 'ಸರೋಜಾ ಅವರ ನಿವೇಶನಕ್ಕೆ ಹೋಗಿ, ಗೋಡೆಯ ಫೋಟೋ ಕಳುಹಿಸಿ'), hash: '#/construction?case=7',
    caption: tr('Every site photo is checked for where it was taken, when, and whether it was used before.', 'ಪ್ರತಿ ಸ್ಥಳದ ಫೋಟೋವನ್ನು ಎಲ್ಲಿ, ಯಾವಾಗ ತೆಗೆದದ್ದು, ಮತ್ತು ಹಿಂದೆ ಬಳಸಲಾಗಿತ್ತೇ ಎಂದು ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ.') },
  { id: 'reviewer', who: tr('Reviewer', 'ಪರಿಶೀಲಕರು'), does: tr('Check a land record against the case, in red pen', 'ಭೂ ದಾಖಲೆಯನ್ನು ಕಡತದೊಂದಿಗೆ ಕೆಂಪು ಶಾಯಿಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ'), hash: '#/verification?case=2',
    caption: tr('The software reads the document and marks what differs. A person decides.', 'ತಂತ್ರಾಂಶ ದಾಖಲೆಯನ್ನು ಓದಿ ಭಿನ್ನವಾದದ್ದನ್ನು ಗುರುತಿಸುತ್ತದೆ. ತೀರ್ಮಾನ ವ್ಯಕ್ತಿಯದು.') },
  { id: 'family', who: tr('Family', 'ಕುಟುಂಬ'), does: tr('Say yes to a loan on Lakshmamma’s phone', 'ಲಕ್ಷ್ಮಮ್ಮ ಅವರ ಫೋನ್‌ನಲ್ಲಿ ಸಾಲಕ್ಕೆ ಒಪ್ಪಿಗೆ ನೀಡಿ'), hash: '#/case/1?tab=consent',
    caption: tr('No money moves until the family agrees, with a one-time code on their own phone.', 'ಕುಟುಂಬ ತಮ್ಮ ಫೋನ್‌ನ ಒಂದು ಬಾರಿಯ ಸಂಕೇತದಿಂದ ಒಪ್ಪುವವರೆಗೆ ಯಾವ ಹಣವೂ ಚಲಿಸದು.') },
]

export default function AuthScreen({ mode, onAuthenticated, onRetry, onBack, onDemo, onTour }: Props) {
  const { t } = useI18n()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const bootstrap = mode === 'bootstrap'
  const [role, setRole] = useState<Role>('officer')
  const list = roles()
  const current = list.find(r => r.id === role)!
  const enter = (hash: string) => { window.location.hash = hash; onDemo() }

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
          {mode === 'offline' && (
            <figure className="auth-role-art">
              <RoleArt role={role} />
              <figcaption key={role}>{current.caption}</figcaption>
            </figure>
          )}
        </div>
      </aside>
      <section className="auth-panel">
        <div className="auth-top"><button className="link-btn" onClick={onBack}><ArrowLeft size={16} /> {tr('Mane Maarga', 'ಮನೆ ಮಾರ್ಗ')}</button><LanguageSwitch /></div>
        <div className="auth-form-wrap">
          <Mascot size={72} mood={mode === 'offline' ? 'calm' : 'guide'} />
          {mode === 'offline' ? (
            <>
              <h1>{tr('Step into the demo as…', 'ಡೆಮೊದಲ್ಲಿ ನೀವು…')}</h1>
              <p className="lead">{tr('Real Karnataka figures, rules and villages. The families are invented, and everything stays in this browser tab.', 'ನಿಜವಾದ ಕರ್ನಾಟಕದ ಅಂಕಿಅಂಶ, ನಿಯಮ ಮತ್ತು ಗ್ರಾಮಗಳು. ಕುಟುಂಬಗಳು ಕಲ್ಪಿತ; ಎಲ್ಲವೂ ಈ ಬ್ರೌಸರ್ ಟ್ಯಾಬ್‌ನಲ್ಲೇ ಉಳಿಯುತ್ತದೆ.')}</p>
              <ul className="auth-roles">
                {list.map(r => (
                  <li key={r.id}>
                    <button className={r.id === role ? 'on' : undefined} onClick={() => enter(r.hash)} onMouseEnter={() => setRole(r.id)} onFocus={() => setRole(r.id)}>
                      <span><b>{r.who}</b><small>{r.does}</small></span>
                      <ArrowRight size={20} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="auth-more">
                <button className="link-btn" onClick={onTour}>{tr('Follow one family, step by step', 'ಒಂದು ಕುಟುಂಬವನ್ನು ಹಂತ ಹಂತವಾಗಿ ಅನುಸರಿಸಿ')}</button>
                <span aria-hidden> · </span>
                <button className="link-btn" onClick={onDemo}>{tr('Open everything', 'ಎಲ್ಲವನ್ನೂ ತೆರೆಯಿರಿ')}</button>
              </p>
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
