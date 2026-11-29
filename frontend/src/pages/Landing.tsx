import { ArrowRight } from 'lucide-react'
import Mascot from '../components/Mascot'
import VillageScene, { Photo } from '../components/VillageScene'
import { LanguageSwitch, useI18n } from '../lib/i18n'
import { inr } from '../lib/format'
import VoiceConversation from '../components/VoiceConversation'
import { citeLabel, digits, num, tr } from '../lib/lang'
import KA from '../generated/public/ka_pmayg_progress.json'

const K = KA.latest.karnataka
const LS = KA.sources.LS3722
const UNFINISHED = K.sanctioned - K.completed

// Real photographs of village houses in laterite, ordered by stage (urbzoo, CC BY 2.0).
// Each frame stands a little taller than the last, the way the house rises.
const house = () => [
  { img: '/demo/families/manjunath-plot.jpg', at: '50% 70%', stage: tr('The plot', 'ನಿವೇಶನ'),
    does: tr('A first visit in Kannada. Eight questions asked aloud, and consent recorded before anything else.', 'ಕನ್ನಡದಲ್ಲಿ ಮೊದಲ ಭೇಟಿ. ಎಂಟು ಪ್ರಶ್ನೆಗಳನ್ನು ಗಟ್ಟಿಯಾಗಿ ಕೇಳಲಾಗುತ್ತದೆ; ಎಲ್ಲಕ್ಕಿಂತ ಮೊದಲು ಒಪ್ಪಿಗೆ ದಾಖಲಾಗುತ್ತದೆ.') },
  { img: '/demo/families/gowramma-walls.jpg', at: '30% 60%', stage: tr('Stones on site', 'ಸ್ಥಳದಲ್ಲಿ ಕಲ್ಲು'),
    does: tr('The land record is read and checked against the case, field by field. A person decides every mismatch.', 'ಭೂ ದಾಖಲೆಯನ್ನು ಓದಿ ಕಡತದೊಂದಿಗೆ ಒಂದೊಂದೇ ಅಂಶ ಹೋಲಿಸಲಾಗುತ್ತದೆ. ಪ್ರತಿ ವ್ಯತ್ಯಾಸವನ್ನು ವ್ಯಕ್ತಿ ತೀರ್ಮಾನಿಸುತ್ತಾರೆ.') },
  { img: '/demo/families/saroja-plinth.jpg', at: '50% 65%', stage: tr('Plinth', 'ತಳಪಾಯ'),
    does: tr('The money ladder shows the cash the family must find before the first instalment lands.', 'ಮೊದಲ ಕಂತು ಬರುವ ಮೊದಲು ಕುಟುಂಬ ಹೊಂದಿಸಬೇಕಾದ ಹಣವನ್ನು ಹಣದ ಏಣಿ ತೋರಿಸುತ್ತದೆ.') },
  { img: '/demo/families/saroja-walls.jpg', at: '55% 60%', stage: tr('Walls', 'ಗೋಡೆ'),
    does: tr('A site photo proves the stage: where it was taken, when, and whether it was filed before.', 'ಸ್ಥಳದ ಫೋಟೋ ಹಂತವನ್ನು ಸಾಬೀತುಪಡಿಸುತ್ತದೆ: ಎಲ್ಲಿ, ಯಾವಾಗ ತೆಗೆದದ್ದು, ಮತ್ತು ಹಿಂದೆ ಸೇರಿತ್ತೇ.') },
  { img: '/demo/families/lakshmamma-roof.jpg', at: '45% 50%', stage: tr('Roof', 'ಚಾವಣಿ'),
    does: tr('A loan for the gap waits for the family’s own yes, by a one-time code on their phone.', 'ಕೊರತೆಯ ಸಾಲ ಕುಟುಂಬದ ಒಪ್ಪಿಗೆಗೆ ಕಾಯುತ್ತದೆ, ಅವರ ಫೋನ್‌ಗೆ ಬರುವ ಒಂದು ಬಾರಿಯ ಸಂಕೇತದಿಂದ.') },
  { img: '/demo/families/gowramma-finishing.jpg', at: '45% 55%', stage: tr('Keys', 'ಕೀಲಿ'),
    does: tr('The case closes with every rupee, paper and decision on record.', 'ಪ್ರತಿ ರೂಪಾಯಿ, ದಾಖಲೆ ಮತ್ತು ತೀರ್ಮಾನ ದಾಖಲೆಯಲ್ಲಿರುವಂತೆ ಕಡತ ಮುಚ್ಚುತ್ತದೆ.') },
]

// Illustrative split of ₹1,20,000: share of the cost each stage needs, and the instalment already in hand.
const ASSIST = 120000
const rungs = () => [
  { l: tr('Plinth', 'ತಳಪಾಯ'), c: 25, i: 0 }, { l: tr('Lintel', 'ಲಿಂಟಲ್'), c: 30, i: 25 },
  { l: tr('Roof', 'ಚಾವಣಿ'), c: 30, i: 35 }, { l: tr('Finishing', 'ಅಂತಿಮ ಕೆಲಸ'), c: 15, i: 25 },
]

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
          <a href="#journey">{tr('The house', 'ಮನೆ')}</a><a href="#voice">{tr('Voice', 'ಧ್ವನಿ')}</a><a href="#money">{tr('Money', 'ಹಣ')}</a><a href="#trust">{tr('Safeguards', 'ಸುರಕ್ಷತೆ')}</a>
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

      <section className="l-house" id="journey" aria-labelledby="house-title">
        <header className="l-house-head">
          <h2 id="house-title" className="display-2">{tr('From an empty plot to the keys.', 'ಖಾಲಿ ನಿವೇಶನದಿಂದ ಕೀಲಿಯವರೆಗೆ.')}</h2>
          <p>{tr('Housing assistance passes through many hands and many offices. Mane Maarga keeps one honest record of the whole path, and at every stage it does one specific job.', 'ವಸತಿ ನೆರವು ಹಲವು ಕೈಗಳು ಮತ್ತು ಕಚೇರಿಗಳ ಮೂಲಕ ಸಾಗುತ್ತದೆ. ಮನೆ ಮಾರ್ಗ ಇಡೀ ದಾರಿಯ ಒಂದು ಪ್ರಾಮಾಣಿಕ ದಾಖಲೆ ಇಡುತ್ತದೆ, ಮತ್ತು ಪ್ರತಿ ಹಂತದಲ್ಲಿ ಒಂದು ನಿರ್ದಿಷ್ಟ ಕೆಲಸ ಮಾಡುತ್ತದೆ.')}</p>
        </header>
        <ol className="l-rise">
          {house().map((h, i) => (
            <li key={h.img} style={{ ['--i' as string]: i }}>
              <figure><img src={h.img} alt="" loading="lazy" style={{ objectPosition: h.at }} /></figure>
              <h3>{h.stage}</h3>
              <p>{h.does}</p>
            </li>
          ))}
        </ol>
        <p className="l-house-credit">{tr('Real village houses in laterite, by stage. Photos: urbzoo, CC BY 2.0, Wikimedia Commons.', 'ಹಂತವಾರು, ಲ್ಯಾಟರೈಟ್ ಕಲ್ಲಿನ ನಿಜವಾದ ಹಳ್ಳಿ ಮನೆಗಳು. ಫೋಟೋ: urbzoo, CC BY 2.0, ವಿಕಿಮೀಡಿಯಾ ಕಾಮನ್ಸ್.')}</p>
      </section>

      <VoiceConversation />

      <section className="l-money" id="money" aria-labelledby="money-title">
        <div className="l-money-copy">
          <h2 id="money-title" className="display-2">{tr('The subsidy arrives after each stage. The bills arrive before it.', 'ಸಹಾಯಧನ ಪ್ರತಿ ಹಂತದ ನಂತರ ಬರುತ್ತದೆ. ಬಿಲ್ಲುಗಳು ಅದಕ್ಕಿಂತ ಮೊದಲೇ ಬರುತ್ತವೆ.')}</h2>
          <p>{tr(<>A family in the plains receives {inr(ASSIST)} under PMAY-G, released in instalments as construction is verified. The hardest month is the first: the plinth has to be paid for before any money arrives. Mane Maarga shows that timing gap, stage by stage, apart from the money the scheme never covers.</>, <>PMAY-G ಅಡಿ ಬಯಲು ಪ್ರದೇಶದ ಕುಟುಂಬಕ್ಕೆ {inr(ASSIST)} ಸಿಗುತ್ತದೆ, ನಿರ್ಮಾಣ ಪರಿಶೀಲಿತವಾದಂತೆ ಕಂತುಗಳಲ್ಲಿ. ಕಷ್ಟದ ತಿಂಗಳು ಮೊದಲನೆಯದು: ಯಾವ ಹಣ ಬರುವ ಮೊದಲೇ ತಳಪಾಯಕ್ಕೆ ಖರ್ಚು ಮಾಡಬೇಕು. ಈ ಸಮಯದ ಕೊರತೆಯನ್ನು ಮನೆ ಮಾರ್ಗ ಹಂತವಾರು, ಯೋಜನೆ ಎಂದೂ ಭರಿಸದ ಹಣದಿಂದ ಬೇರೆಯಾಗಿ ತೋರಿಸುತ್ತದೆ.</>)}</p>
          <dl className="l-money-keys">
            <div><dt><span className="key confirmed" />{tr('Confirmed', 'ಖಚಿತ')}</dt><dd>{tr('backed by a sanction order or a receipt', 'ಮಂಜೂರಾತಿ ಆದೇಶ ಅಥವಾ ರಸೀದಿಯ ಆಧಾರ')}</dd></div>
            <div><dt><span className="key proposed" />{tr('Proposed', 'ಪ್ರಸ್ತಾಪಿತ')}</dt><dd>{tr('promised, not counted yet', 'ಭರವಸೆ ಮಾತ್ರ, ಇನ್ನೂ ಲೆಕ್ಕಕ್ಕಿಲ್ಲ')}</dd></div>
            <div><dt><span className="key gap" />{tr('Gap', 'ಕೊರತೆ')}</dt><dd>{tr('what is still missing', 'ಇನ್ನೂ ಇಲ್ಲದ್ದು')}</dd></div>
          </dl>
        </div>
        <figure className="l-ladder">
          <figcaption>{tr('Cash the family must find before each instalment', 'ಪ್ರತಿ ಕಂತಿನ ಮೊದಲು ಕುಟುಂಬ ಹೊಂದಿಸಬೇಕಾದ ಹಣ')}</figcaption>
          {rungs().map(r => {
            const gap = Math.max(0, r.c - r.i) * ASSIST / 100
            return (
              <div className="rung" key={r.l}>
                <span className="rung-label">{r.l}</span>
                <span className="rung-bar"><i className="cost" style={{ width: `${r.c * 2.4}%` }} /><i className="inst" style={{ width: `${r.i * 2.4}%` }} /></span>
                <span className={`rung-gap${gap ? '' : ' none'}`}>{gap ? inr(gap) : tr('covered', 'ಭರಿಸಿದೆ')}</span>
              </div>
            )
          })}
          <p className="rung-legend"><span><i className="cost" />{tr('Stage cost', 'ಹಂತದ ಖರ್ಚು')}</span><span><i className="inst" />{tr('Instalment already received', 'ಈಗಾಗಲೇ ಬಂದ ಕಂತು')}</span></p>
          <p className="rung-note">{tr('Illustrative split. Check instalments against the current PMAY-G guidelines.', 'ಹಂಚಿಕೆ ಉದಾಹರಣೆ ಮಾತ್ರ. ಕಂತುಗಳನ್ನು ಈಗಿನ PMAY-G ಮಾರ್ಗಸೂಚಿಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.')}</p>
        </figure>
      </section>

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
