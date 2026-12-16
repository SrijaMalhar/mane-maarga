import { ArrowRight } from 'lucide-react'
import Mascot from '../components/Mascot'
import { LanguageSwitch, useI18n } from '../lib/i18n'
import VoiceConversation from '../components/VoiceConversation'
import BuildStory from '../components/BuildStory'
import DecisionDemo from '../components/landing/DecisionDemo'
import LiveSun from '../components/landing/LiveSun'
import ShadowGame from '../components/landing/ShadowGame'
import { tr } from '../lib/lang'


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
          <a href="#journey">{tr('The house', 'ಮನೆ')}</a><a href="#trust">{tr('The decision', 'ತೀರ್ಮಾನ')}</a><a href="#voice">{tr('Voice', 'ಧ್ವನಿ')}</a><a href="#/log">{tr('Public record', 'ಸಾರ್ವಜನಿಕ ದಾಖಲೆ')}</a>
        </nav>
        <div className="l-nav-right"><LanguageSwitch /><button className="btn primary small" onClick={onEnter}>{t('landing.cta.access')}</button></div>
      </header>

      <section className="l-hero" id="top">
        {/* The Kannada tagline is the one Kannada line the English page keeps: here it is the picture itself. */}
        <p className="l-mark" lang="kn" role="img" aria-label="ಮನೆಗೆ ದಾರಿ, ಬದುಕಿಗೆ ಭರವಸೆ">
          <span className="l-mark-photo" aria-hidden>ಮನೆಗೆ ದಾರಿ,</span>
          <span className="l-mark-ink" aria-hidden>ಬದುಕಿಗೆ ಭರವಸೆ</span>
        </p>
        <div className="l-hero-copy">
          {lang === 'en' && <p className="kn-tagline-en">The path to a home. Hope for a better life.</p>}
          <h1 className="l-h1" lang={lang === 'kn' ? 'kn' : undefined}>{t('landing.headline')}</h1>
          <p className="l-lead">{t('landing.sub')}</p>
          <div className="l-actions">
            <button className="btn primary" onClick={onEnter}>{t('landing.cta.access')} <ArrowRight size={16} /></button>
            <button className="btn ghost" onClick={onTour}>{t('landing.cta.tour')}</button>
          </div>
          <LiveSun />
        </div>
        <div className="l-hero-mitra" aria-hidden><Mascot size={84} mood="guide" /></div>
      </section>

      <BuildStory />

      <DecisionDemo />

      <ShadowGame />

      <VoiceConversation />

      <footer className="l-close">
        <div className="l-close-in">
          <p className="l-close-line">{tr('Every family deserves a safe home.', 'ಪ್ರತಿಯೊಂದು ಕುಟುಂಬಕ್ಕೂ ಒಂದು ಸುರಕ್ಷಿತ ಮನೆ.')}</p>
          <div className="l-close-actions">
            <button className="btn light" onClick={onEnter}>{t('landing.cta.access')} <ArrowRight size={16} /></button>
            <button className="l-close-tour" onClick={onTour}>{t('landing.cta.tour')} <ArrowRight size={15} /></button>
          </div>
        </div>
        <small>{tr('Mane Maarga · prototype for rural housing assistance in Karnataka · families in the demo are invented', 'ಮನೆ ಮಾರ್ಗ · ಕರ್ನಾಟಕದ ಗ್ರಾಮೀಣ ವಸತಿ ನೆರವಿಗಾಗಿ ಮಾದರಿ · ಡೆಮೊದ ಕುಟುಂಬಗಳು ಕಲ್ಪಿತ')} · <a href="#/log">{tr('Public record', 'ಸಾರ್ವಜನಿಕ ದಾಖಲೆ')}</a> · <a href="https://github.com/SrijaMalhar/mane-maarga">{tr('Source on GitHub', 'GitHub ನಲ್ಲಿ ಮೂಲ ಕೋಡ್')}</a></small>
      </footer>
    </div>
  )
}
