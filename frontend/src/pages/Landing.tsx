import { ArrowRight } from 'lucide-react'
import Mascot from '../components/Mascot'
import VillageScene, { Photo } from '../components/VillageScene'
import { LanguageSwitch, useI18n } from '../lib/i18n'
import VoiceConversation from '../components/VoiceConversation'
import BuildStory from '../components/BuildStory'
import { citeLabel, digits, num, tr } from '../lib/lang'
import KA from '../generated/public/ka_pmayg_progress.json'

const K = KA.latest.karnataka
const LS = KA.sources.LS3722
const UNFINISHED = K.sanctioned - K.completed

const refusals = () => [
  { no: tr('It never moves money without the family.', 'ಕುಟುಂಬವಿಲ್ಲದೆ ಹಣ ಎಂದೂ ಚಲಿಸದು.'),
    how: tr('Payments, loans and submissions wait for the family’s one-time code, on their own phone, in their own language. Staff cannot approve for them.', 'ಪಾವತಿ, ಸಾಲ ಮತ್ತು ಸಲ್ಲಿಕೆಗಳು ಕುಟುಂಬದ ಫೋನ್‌ಗೆ, ಅವರ ಭಾಷೆಯಲ್ಲಿ ಬರುವ ಒಂದು ಬಾರಿಯ ಸಂಕೇತಕ್ಕೆ ಕಾಯುತ್ತವೆ. ಸಿಬ್ಬಂದಿ ಅವರ ಪರವಾಗಿ ಅನುಮೋದಿಸಲು ಆಗದು.') },
  { no: tr('It never shows a figure it cannot cite.', 'ಆಧಾರವಿಲ್ಲದ ಅಂಕಿಯನ್ನು ಎಂದೂ ತೋರಿಸದು.'),
    how: tr('Every rupee traces to a rule clause or a record. An answer with an amount it cannot trace is withheld, not shown.', 'ಪ್ರತಿ ರೂಪಾಯಿಗೆ ನಿಯಮ ಅಥವಾ ದಾಖಲೆಯ ಆಧಾರ ಇರುತ್ತದೆ. ಆಧಾರ ಸಿಗದ ಮೊತ್ತವಿರುವ ಉತ್ತರವನ್ನು ತೋರಿಸುವುದಿಲ್ಲ, ತಡೆಹಿಡಿಯಲಾಗುತ್ತದೆ.') },
  { no: tr('It never decides who is eligible.', 'ಯಾರು ಅರ್ಹರು ಎಂದು ಎಂದೂ ತೀರ್ಮಾನಿಸದು.'),
    how: tr('The scheme’s rules run with their source attached. A missing fact gives “needs information”, never a guess, and a person makes the call.', 'ಯೋಜನೆಯ ನಿಯಮಗಳು ಅವುಗಳ ಮೂಲದೊಂದಿಗೆ ನಡೆಯುತ್ತವೆ. ಇಲ್ಲದ ಮಾಹಿತಿಗೆ ಊಹೆ ಅಲ್ಲ, “ಮಾಹಿತಿ ಬೇಕು” ಎಂಬ ಉತ್ತರ; ತೀರ್ಮಾನ ವ್ಯಕ್ತಿಯದು.') },
  { no: tr('It never forgets who did what.', 'ಯಾರು ಏನು ಮಾಡಿದರು ಎಂಬುದನ್ನು ಎಂದೂ ಮರೆಯದು.'),
    how: tr('Consent, uploads, checks and money entries are logged with a name and a time. The assistant’s steps are sealed in a hash chain, so an edit shows.', 'ಒಪ್ಪಿಗೆ, ದಾಖಲೆ, ಪರಿಶೀಲನೆ ಮತ್ತು ಹಣದ ನಮೂದುಗಳು ಹೆಸರು ಮತ್ತು ಸಮಯದೊಂದಿಗೆ ದಾಖಲಾಗುತ್ತವೆ. ಸಹಾಯಕನ ಹೆಜ್ಜೆಗಳು ಹ್ಯಾಶ್ ಸರಪಳಿಯಲ್ಲಿ ಮುದ್ರೆಯಾಗುತ್ತವೆ; ಬದಲಾವಣೆ ಕಾಣುತ್ತದೆ.') },
]

export default function Landing({ onEnter, onTour }: { onEnter: () => void; onTour: () => void }) {
  const { t, lang } = useI18n()
  return (
    <div className="landing">
      <header className="l-nav">
        <a className="l-brand" href="#top" aria-label={tr('Mane Maarga home', 'ಮನೆ ಮಾರ್ಗ ಮುಖಪುಟ')}>
          <Mascot size={40} />
          <span><b>{tr('Mane Maarga', 'ಮನೆ ಮಾರ್ಗ')}</b></span>
        </a>
        <nav className="l-links" aria-label={tr('Page sections', 'ಪುಟದ ಭಾಗಗಳು')}>
          <a href="#journey">{tr('The house', 'ಮನೆ')}</a><a href="#voice">{tr('Voice', 'ಧ್ವನಿ')}</a><a href="#trust">{tr('Safeguards', 'ಸುರಕ್ಷತೆ')}</a>
        </nav>
        <div className="l-nav-right"><LanguageSwitch /><button className="btn primary small" onClick={onEnter}>{t('landing.cta.access')}</button></div>
      </header>

      <section className="l-hero" id="top">
        <div className="l-hero-copy">
          {/* The Kannada tagline stays in English mode too: the one Kannada line the English page keeps. */}
          <p className="kn-tagline" lang="kn">ಮನೆಗೆ ದಾರಿ, ಬದುಕಿಗೆ ಭರವಸೆ</p>
          {lang === 'en' && <p className="kn-tagline-en">The path to a home. Hope for a better life.</p>}
          <h1 className="display" lang={lang === 'kn' ? 'kn' : undefined}>{t('landing.headline')}</h1>
          <p className="l-lead">{t('landing.sub')}</p>
          <div className="l-actions">
            <a className="btn primary" href="#journey">{t('landing.cta.explore')} <ArrowRight size={16} /></a>
            <button className="btn ghost" onClick={onEnter}>{t('landing.cta.access')}</button>
          </div>
          <button className="l-tour" onClick={onTour}>{t('landing.cta.tour')} <ArrowRight size={15} /></button>
        </div>
        <figure className="l-hero-art">
          <Photo src="/images/hero.jpg" alt={tr('A single-storey home with earthen walls and a sloped roof, set on a green lawn among trees at dusk', 'ಸಂಜೆಯ ಹೊತ್ತು ಮರಗಳ ನಡುವೆ ಹಸಿರು ಹುಲ್ಲಿನ ಮೇಲೆ, ಮಣ್ಣಿನ ಗೋಡೆ ಮತ್ತು ಇಳಿಜಾರು ಚಾವಣಿಯ ಒಂದು ಅಂತಸ್ತಿನ ಮನೆ')} className="l-hero-photo">
            <VillageScene className="l-hero-photo" />
          </Photo>
          <figcaption className="l-hero-plate">
            <span className="plate-num">{digits('01')}</span>
            <span><b>{tr('A home, finished', 'ಪೂರ್ಣಗೊಂಡ ಮನೆ')}</b><small>{tr('Earth walls, a sound roof, room to grow', 'ಮಣ್ಣಿನ ಗೋಡೆ, ಗಟ್ಟಿ ಚಾವಣಿ, ಬೆಳೆಯಲು ಜಾಗ')}</small></span>
          </figcaption>
          <div className="l-hero-mitra"><Mascot size={96} mood="guide" /></div>
        </figure>
      </section>

      <section className="l-stake" aria-labelledby="stake-title">
        <div className="l-stake-in">
          <div className="l-stake-num">
            <p className="l-stake-big" id="stake-title">{num(UNFINISHED)}</p>
            <p className="l-stake-what">{tr('houses sanctioned in Karnataka under PMAY-G are not finished yet.', 'ಕರ್ನಾಟಕದಲ್ಲಿ PMAY-G ಅಡಿ ಮಂಜೂರಾದ ಮನೆಗಳು ಇನ್ನೂ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ.')}</p>
            <p className="l-stake-cite">{tr(`${num(K.completed)} of ${num(K.sanctioned)} are finished.`, `${num(K.sanctioned)} ರಲ್ಲಿ ${num(K.completed)} ಮಾತ್ರ ಪೂರ್ಣ.`)} <a href={LS.url} target="_blank" rel="noreferrer">{citeLabel(LS.short)}</a></p>
          </div>
          <div className="l-stake-why">
            <p className="l-stake-lead">{tr('They stall in the same three places.', 'ಅವು ಅದೇ ಮೂರು ಜಾಗಗಳಲ್ಲಿ ನಿಲ್ಲುತ್ತವೆ.')}</p>
            <ul>
              <li><b>{tr('Papers that do not match.', 'ಹೊಂದದ ದಾಖಲೆಗಳು.')}</b> {tr('The land record names one village, the case file another, and nobody notices until a payment is refused.', 'ಭೂ ದಾಖಲೆಯಲ್ಲಿ ಒಂದು ಗ್ರಾಮ, ಕಡತದಲ್ಲಿ ಇನ್ನೊಂದು; ಪಾವತಿ ನಿರಾಕರಿಸುವವರೆಗೆ ಯಾರೂ ಗಮನಿಸುವುದಿಲ್ಲ.')}</li>
              <li><b>{tr('Money that arrives after the work.', 'ಕೆಲಸದ ನಂತರ ಬರುವ ಹಣ.')}</b> {tr('Each instalment comes once a stage is built, so the family pays for it first.', 'ಪ್ರತಿ ಕಂತು ಹಂತ ಕಟ್ಟಿದ ನಂತರ ಬರುತ್ತದೆ, ಹಾಗಾಗಿ ಕುಟುಂಬ ಮೊದಲು ಖರ್ಚು ಮಾಡಬೇಕು.')}</li>
              <li><b>{tr('Forms a family cannot read.', 'ಕುಟುಂಬ ಓದಲಾಗದ ಅರ್ಜಿಗಳು.')}</b> {tr('Decisions about their own house, written for an office.', 'ಅವರದೇ ಮನೆಯ ತೀರ್ಮಾನಗಳು, ಕಚೇರಿಗಾಗಿ ಬರೆದ ಭಾಷೆಯಲ್ಲಿ.')}</li>
            </ul>
            <p className="l-stake-close">{tr('Mane Maarga is built for those three places.', 'ಮನೆ ಮಾರ್ಗವನ್ನು ಆ ಮೂರು ಜಾಗಗಳಿಗಾಗಿಯೇ ಕಟ್ಟಲಾಗಿದೆ.')}</p>
          </div>
        </div>
      </section>

      <BuildStory />

      <VoiceConversation />

      <section className="l-never" id="trust" aria-labelledby="trust-title">
        <h2 id="trust-title" className="display-2">{tr('Technology that assists. People who decide.', 'ತಂತ್ರಜ್ಞಾನ ನೆರವಾಗುತ್ತದೆ. ಜನರು ತೀರ್ಮಾನಿಸುತ್ತಾರೆ.')}</h2>
        <ul>
          {refusals().map(r => <li key={r.no}><p className="l-never-no">{r.no}</p><p className="l-never-how">{r.how}</p></li>)}
        </ul>
      </section>

      <footer className="l-close">
        <div className="l-close-in">
          <p className="l-close-line">{tr('Every family deserves a safe home.', 'ಪ್ರತಿಯೊಂದು ಕುಟುಂಬಕ್ಕೂ ಒಂದು ಸುರಕ್ಷಿತ ಮನೆ.')}</p>
          <div className="l-close-actions">
            <button className="btn light" onClick={onEnter}>{t('landing.cta.access')} <ArrowRight size={16} /></button>
            <button className="l-close-tour" onClick={onTour}>{t('landing.cta.tour')} <ArrowRight size={15} /></button>
          </div>
        </div>
        <small>{tr('Mane Maarga · prototype for rural housing assistance in Karnataka · families in the demo are invented', 'ಮನೆ ಮಾರ್ಗ · ಕರ್ನಾಟಕದ ಗ್ರಾಮೀಣ ವಸತಿ ನೆರವಿಗಾಗಿ ಮಾದರಿ · ಡೆಮೊದ ಕುಟುಂಬಗಳು ಕಲ್ಪಿತ')} · <a href="https://github.com/SrijaMalhar/mane-maarga">{tr('Source on GitHub', 'GitHub ನಲ್ಲಿ ಮೂಲ ಕೋಡ್')}</a></small>
      </footer>
    </div>
  )
}
