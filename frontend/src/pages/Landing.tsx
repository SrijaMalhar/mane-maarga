import { ArrowRight, ShieldCheck, Scale, Eye } from 'lucide-react'
import Mascot from '../components/Mascot'
import House from '../components/House'
import VillageScene, { Photo } from '../components/VillageScene'
import { LanguageSwitch, useI18n } from '../lib/i18n'
import { inr } from '../lib/format'
import VoiceConversation from '../components/VoiceConversation'
import { digits, tr } from '../lib/lang'

// Built when shown, so the journey follows the chosen language.
const steps = () => [
  { key: 'identify', title: tr('Identify the family', 'ಕುಟುಂಬವನ್ನು ಗುರುತಿಸಿ'), text: tr("A field worker records the household, village and what they need — with the family's consent, in Kannada or English.", 'ಕ್ಷೇತ್ರ ಸಿಬ್ಬಂದಿ ಕುಟುಂಬದ ಒಪ್ಪಿಗೆಯೊಂದಿಗೆ, ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ, ಮನೆತನ, ಗ್ರಾಮ ಮತ್ತು ಅವರ ಅಗತ್ಯವನ್ನು ದಾಖಲಿಸುತ್ತಾರೆ.') },
  { key: 'need', title: tr('Understand the need', 'ಅಗತ್ಯವನ್ನು ತಿಳಿಯಿರಿ'), text: tr('Land, household size and the help needed first: documents, scheme guidance, money or construction.', 'ಜಮೀನು, ಮನೆತನದ ಗಾತ್ರ ಮತ್ತು ಮೊದಲು ಬೇಕಾದ ನೆರವು: ದಾಖಲೆಗಳು, ಯೋಜನೆಯ ಮಾರ್ಗದರ್ಶನ, ಹಣ ಅಥವಾ ನಿರ್ಮಾಣ.') },
  { key: 'documents', title: tr('Verify documents', 'ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ'), text: tr('Land records and sanction letters are read and compared with the case. A reviewer confirms every field.', 'ಭೂ ದಾಖಲೆಗಳು ಮತ್ತು ಮಂಜೂರಾತಿ ಪತ್ರಗಳನ್ನು ಓದಿ ಕಡತದೊಂದಿಗೆ ಹೋಲಿಸಲಾಗುತ್ತದೆ. ಪ್ರತಿ ಅಂಶವನ್ನು ಪರಿಶೀಲಕರು ಖಚಿತಪಡಿಸುತ್ತಾರೆ.') },
  { key: 'assist', title: tr('Evaluate assistance', 'ನೆರವನ್ನು ಅಂದಾಜಿಸಿ'), text: tr('Scheme references are shown with their official sources. Eligibility is never guessed.', 'ಯೋಜನೆಗಳ ಮಾಹಿತಿಯನ್ನು ಅವುಗಳ ಅಧಿಕೃತ ಮೂಲಗಳೊಂದಿಗೆ ತೋರಿಸಲಾಗುತ್ತದೆ. ಅರ್ಹತೆಯನ್ನು ಎಂದೂ ಊಹಿಸುವುದಿಲ್ಲ.') },
  { key: 'money', title: tr('Plan the money', 'ಹಣವನ್ನು ಯೋಜಿಸಿ'), text: tr('Confirmed, proposed and estimated money are kept apart, so a family sees the true gap before each stage.', 'ಖಚಿತ, ಪ್ರಸ್ತಾಪಿತ ಮತ್ತು ಅಂದಾಜು ಹಣವನ್ನು ಬೇರೆಯಾಗಿ ಇಡಲಾಗುತ್ತದೆ, ಹಾಗಾಗಿ ಪ್ರತಿ ಹಂತದ ಮೊದಲು ಕುಟುಂಬಕ್ಕೆ ನಿಜವಾದ ಕೊರತೆ ಕಾಣುತ್ತದೆ.') },
  { key: 'build', title: tr('Track construction', 'ನಿರ್ಮಾಣವನ್ನು ಗಮನಿಸಿ'), text: tr('Plinth, walls, roof, finishing — each stage with its cost and photo evidence for review.', 'ತಳಪಾಯ, ಗೋಡೆ, ಚಾವಣಿ, ಅಂತಿಮ ಕೆಲಸ — ಪ್ರತಿ ಹಂತ ಅದರ ಖರ್ಚು ಮತ್ತು ಪರಿಶೀಲನೆಗಾಗಿ ಫೋಟೋ ಆಧಾರದೊಂದಿಗೆ.') },
  { key: 'home', title: tr('Complete the home', 'ಮನೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ'), text: tr('The keys are handed over. The record shows how every rupee and decision got the family there.', 'ಕೀಲಿ ಹಸ್ತಾಂತರವಾಗುತ್ತದೆ. ಪ್ರತಿ ರೂಪಾಯಿ ಮತ್ತು ತೀರ್ಮಾನ ಕುಟುಂಬವನ್ನು ಅಲ್ಲಿಗೆ ಹೇಗೆ ತಲುಪಿಸಿತು ಎಂದು ದಾಖಲೆ ತೋರಿಸುತ್ತದೆ.') },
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
          <a href="#journey">{tr('Journey', 'ಪಯಣ')}</a><a href="#voice">{tr('Voice', 'ಧ್ವನಿ')}</a><a href="#money">{tr('Money', 'ಹಣ')}</a><a href="#trust">{tr('Responsible AI', 'ಜವಾಬ್ದಾರಿಯುತ AI')}</a>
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

      <section className="l-journey" id="journey" aria-labelledby="journey-title">
        <div className="section-intro">
          <p className="eyebrow">{tr('How it works', 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ')}</p>
          <h2 id="journey-title" className="display-2">{t('landing.story.title')}</h2>
          <p>{tr('Housing assistance passes through many hands and many offices. Mane Maarga keeps one honest record of the whole path, so nobody loses their place.', 'ವಸತಿ ನೆರವು ಹಲವು ಕೈಗಳು ಮತ್ತು ಕಚೇರಿಗಳ ಮೂಲಕ ಸಾಗುತ್ತದೆ. ಯಾರೂ ತಮ್ಮ ಸ್ಥಾನ ಕಳೆದುಕೊಳ್ಳದಂತೆ ಮನೆ ಮಾರ್ಗ ಇಡೀ ದಾರಿಯ ಒಂದು ಪ್ರಾಮಾಣಿಕ ದಾಖಲೆ ಇಡುತ್ತದೆ.')}</p>
        </div>
        <ol className="path">
          {steps().map((s, i) => (
            <li key={s.key} className="path-step" style={{ ['--i' as string]: i }}>
              <div className="path-house"><House level={Math.min(5, Math.max(0, i - 1))} size={96} label={s.title} /></div>
              <div className="path-text">
                <span className="path-num">{digits(String(i + 1).padStart(2, '0'))}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <VoiceConversation />

      <section className="l-money" id="money" aria-labelledby="money-title">
        <div className="l-money-copy">
          <p className="eyebrow">{tr('Transparent money', 'ಪಾರದರ್ಶಕ ಹಣ')}</p>
          <h2 id="money-title" className="display-2">{tr('The subsidy arrives after each stage. The bills arrive before it.', 'ಸಹಾಯಧನ ಪ್ರತಿ ಹಂತದ ನಂತರ ಬರುತ್ತದೆ. ಬಿಲ್ಲುಗಳು ಅದಕ್ಕಿಂತ ಮೊದಲೇ ಬರುತ್ತವೆ.')}</h2>
          <p>{tr(<>Under PMAY-G a family in the plains receives {inr(120000)}, released in instalments as construction is verified. Mane Maarga shows the cash each family must find <em>before</em> each instalment lands — the timing gap — separately from the money the scheme never covers.</>, <>PMAY-G ಅಡಿ ಬಯಲು ಪ್ರದೇಶದ ಕುಟುಂಬಕ್ಕೆ {inr(120000)} ಸಿಗುತ್ತದೆ, ನಿರ್ಮಾಣ ಪರಿಶೀಲಿತವಾದಂತೆ ಕಂತುಗಳಲ್ಲಿ. ಪ್ರತಿ ಕಂತು ಬರುವ <em>ಮೊದಲು</em> ಕುಟುಂಬ ಹೊಂದಿಸಬೇಕಾದ ಹಣವನ್ನು — ಸಮಯದ ಕೊರತೆ — ಯೋಜನೆ ಎಂದೂ ಭರಿಸದ ಹಣದಿಂದ ಬೇರೆಯಾಗಿ ಮನೆ ಮಾರ್ಗ ತೋರಿಸುತ್ತದೆ.</>)}</p>
          <ul className="ledger-keys">
            <li><span className="key confirmed" />{tr('Confirmed — backed by a sanction order or receipt', 'ಖಚಿತ — ಮಂಜೂರಾತಿ ಆದೇಶ ಅಥವಾ ರಸೀದಿಯ ಆಧಾರ')}</li>
            <li><span className="key proposed" />{tr('Proposed — promised, not yet counted', 'ಪ್ರಸ್ತಾಪಿತ — ಭರವಸೆ ಮಾತ್ರ, ಇನ್ನೂ ಲೆಕ್ಕಕ್ಕಿಲ್ಲ')}</li>
            <li><span className="key gap" />{tr('Gap — what is still missing', 'ಕೊರತೆ — ಇನ್ನೂ ಇಲ್ಲದ್ದು')}</li>
          </ul>
          <p className="fine">{tr('Illustrative stage split. Verify instalments against current PMAY-G guidelines before relying on them.', 'ಹಂತಗಳ ಹಂಚಿಕೆ ಉದಾಹರಣೆ ಮಾತ್ರ. ನಂಬುವ ಮೊದಲು ಕಂತುಗಳನ್ನು ಈಗಿನ PMAY-G ಮಾರ್ಗಸೂಚಿಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.')}</p>
        </div>
        <div className="l-money-art" aria-hidden>
          {[{ l: tr('Plinth', 'ತಳಪಾಯ'), c: 25, i: 0 }, { l: tr('Lintel', 'ಲಿಂಟಲ್'), c: 30, i: 25 }, { l: tr('Roof', 'ಚಾವಣಿ'), c: 30, i: 35 }, { l: tr('Finishing', 'ಅಂತಿಮ ಕೆಲಸ'), c: 15, i: 25 }].map((r, idx) => (
            <div className="rung" key={r.l}>
              <span className="rung-label">{r.l}</span>
              <span className="rung-bar"><i className="cost" style={{ width: `${r.c * 2.4}%` }} /><i className="inst" style={{ width: `${r.i * 2.4}%` }} /></span>
              <span className="rung-step">{digits(idx + 1)}</span>
            </div>
          ))}
          <p className="rung-legend"><span><i className="cost" />{tr('Stage cost', 'ಹಂತದ ಖರ್ಚು')}</span><span><i className="inst" />{tr('Instalment already received', 'ಈಗಾಗಲೇ ಬಂದ ಕಂತು')}</span></p>
        </div>
      </section>

      <section className="l-trust" id="trust" aria-labelledby="trust-title">
        <h2 id="trust-title" className="display-2">{tr('Technology that assists. People who decide.', 'ತಂತ್ರಜ್ಞಾನ ನೆರವಾಗುತ್ತದೆ. ಜನರು ತೀರ್ಮಾನಿಸುತ್ತಾರೆ.')}</h2>
        <div className="trust-cols">
          <div><Eye size={22} /><h3>{tr('Every suggestion shows its evidence', 'ಪ್ರತಿ ಸಲಹೆ ತನ್ನ ಆಧಾರ ತೋರಿಸುತ್ತದೆ')}</h3><p>{tr('Case insights list the documents and figures they were drawn from. Extracted text is labelled as unverified until a reviewer confirms it.', 'ಕಡತದ ಒಳನೋಟಗಳು ಅವು ಬಂದ ದಾಖಲೆಗಳು ಮತ್ತು ಅಂಕಿಗಳನ್ನು ಪಟ್ಟಿ ಮಾಡುತ್ತವೆ. ಓದಿದ ಪಠ್ಯವನ್ನು ಪರಿಶೀಲಕರು ಖಚಿತಪಡಿಸುವವರೆಗೆ ಪರಿಶೀಲಿಸದ್ದು ಎಂದು ಗುರುತಿಸಲಾಗುತ್ತದೆ.')}</p></div>
          <div><Scale size={22} /><h3>{tr('No automated eligibility or credit decisions', 'ಯಂತ್ರ ಅರ್ಹತೆ ಅಥವಾ ಸಾಲದ ತೀರ್ಮಾನ ಮಾಡುವುದಿಲ್ಲ')}</h3><p>{tr('Scheme information is reference material with official links. Financial gaps are indicative and never presented as approvals.', 'ಯೋಜನೆಯ ಮಾಹಿತಿ ಅಧಿಕೃತ ಕೊಂಡಿಗಳೊಂದಿಗಿನ ಉಲ್ಲೇಖ ಮಾತ್ರ. ಹಣದ ಕೊರತೆಗಳು ಸೂಚಕ, ಎಂದೂ ಅನುಮೋದನೆಯಂತೆ ತೋರಿಸುವುದಿಲ್ಲ.')}</p></div>
          <div><ShieldCheck size={22} /><h3>{tr('Consent and an audit trail', 'ಒಪ್ಪಿಗೆ ಮತ್ತು ಲೆಕ್ಕಪರಿಶೋಧನೆ ದಾಖಲೆ')}</h3><p>{tr('Consent is recorded per case and can be withdrawn. Uploads, verifications and money entries are logged with who did them.', 'ಪ್ರತಿ ಕಡತಕ್ಕೆ ಒಪ್ಪಿಗೆ ದಾಖಲಾಗುತ್ತದೆ ಮತ್ತು ಹಿಂಪಡೆಯಬಹುದು. ಸೇರಿಸಿದ ದಾಖಲೆ, ಪರಿಶೀಲನೆ ಮತ್ತು ಹಣದ ನಮೂದುಗಳನ್ನು ಮಾಡಿದವರ ಹೆಸರಿನೊಂದಿಗೆ ದಾಖಲಿಸಲಾಗುತ್ತದೆ.')}</p></div>
        </div>
      </section>

      <footer className="l-footer">
        <div>
          {tr(<p className="kn-display small">Every family deserves a safe home.</p>, <p className="kn-display small" lang="kn">ಪ್ರತಿಯೊಂದು ಕುಟುಂಬಕ್ಕೂ ಒಂದು ಸುರಕ್ಷಿತ ಮನೆ.</p>)}
        </div>
        <div className="l-footer-end">
          <button className="btn light" onClick={onEnter}>{t('landing.cta.access')} <ArrowRight size={16} /></button>
          <small>{tr('Mane Maarga · prototype for rural housing assistance in Karnataka', 'ಮನೆ ಮಾರ್ಗ · ಕರ್ನಾಟಕದ ಗ್ರಾಮೀಣ ವಸತಿ ನೆರವಿಗಾಗಿ ಮಾದರಿ')} · <a href="https://github.com/SrijaMalhar/mane-maarga">{tr('Source on GitHub', 'GitHub ನಲ್ಲಿ ಮೂಲ ಕೋಡ್')}</a></small>
        </div>
      </footer>
    </div>
  )
}
