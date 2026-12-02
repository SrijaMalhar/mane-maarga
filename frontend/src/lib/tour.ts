/**
 * The guided tour: one family's path from a first visit to the keys, step by step.
 * Rules and amounts are read from the cited Karnataka rule pack and the public PMAY-G dataset,
 * so every figure on the tour carries the clause or record it came from.
 */
import KA_PMAYG from '../generated/rules/KA__pmayg__2024-25.json'
import KA from '../generated/public/ka_pmayg_progress.json'
import type { TourArtKey } from '../components/TourArt'
import { digits, tr } from './lang'

export type Fact = { value: string; label: string; cite: string; url: string; title: string }
export type TourStep = {
  id: string; art: TourArtKey; kn: string; title: string; who: string; body: string; facts: Fact[]
  show: { hash: string; selector: string; hint: string }
}

type Clause = { id: string; value?: number; text_en: string; source: { title: string; url: string } }
const pack = KA_PMAYG as unknown as { amounts: Clause[]; timelines: Clause[]; eligibility_rules: Clause[]; exclusion_rules: Clause[] }
const all: Clause[] = [...pack.amounts, ...pack.timelines, ...pack.eligibility_rules, ...pack.exclusion_rules]
const inr = (v: number) => `₹${v.toLocaleString('en-IN')}`
function clause(id: string, value: (c: Clause) => string, label?: string): Fact {
  const c = all.find(x => x.id === id)
  if (!c) throw new Error(`Tour cites a clause the rule pack does not have: ${id}`)
  return { value: digits(value(c)), label: label ?? tr(c.text_en, (c as Clause & { text_kn?: string }).text_kn ?? c.text_en), cite: id.split(':')[1], url: c.source.url, title: c.source.title }
}
const LS = KA.sources.LS3722
const k = KA.latest.karnataka
const record = (value: string, label: string): Fact => ({ value: digits(value), label, cite: LS.short, url: LS.url, title: LS.title })

export const sampleNote = () => tr('The family in this tour (Saroja B, Bidadi) is invented to protect real families. The figures, rules and villages are real and cited.', 'ನಿಜವಾದ ಕುಟುಂಬಗಳನ್ನು ರಕ್ಷಿಸಲು ಈ ಪ್ರವಾಸದ ಕುಟುಂಬ (ಸರೋಜಾ ಬಿ, ಬಿಡದಿ) ಕಲ್ಪಿತ. ಅಂಕಿಅಂಶ, ನಿಯಮ ಮತ್ತು ಗ್ರಾಮಗಳು ನಿಜ ಮತ್ತು ಉಲ್ಲೇಖಿತ.')

/** Built when shown, so every line follows the chosen language. `kn` is the step's short Kannada name. */
export const tour = (): TourStep[] => [
  {
    id: 'problem', art: 'problem', kn: 'ಸಮಸ್ಯೆ', title: tr('Sanctioned is not the same as built', 'ಮಂಜೂರಾದದ್ದು ಕಟ್ಟಿದ್ದಲ್ಲ'), who: tr('Karnataka, 7 Aug 2025', 'ಕರ್ನಾಟಕ, ೭ ಆಗಸ್ಟ್ ೨೦೨೫'),
    body: tr('Lakhs of families in Karnataka have a house sanctioned under PMAY-G that is still not finished. Most stall in the same places: missing papers, money that arrives after the work, and families who cannot read the forms.', 'ಕರ್ನಾಟಕದ ಲಕ್ಷಾಂತರ ಕುಟುಂಬಗಳಿಗೆ PMAY-G ಅಡಿ ಮನೆ ಮಂಜೂರಾಗಿದೆ, ಆದರೆ ಇನ್ನೂ ಮುಗಿದಿಲ್ಲ. ಹೆಚ್ಚಿನವು ಅದೇ ಜಾಗಗಳಲ್ಲಿ ನಿಲ್ಲುತ್ತವೆ: ಇಲ್ಲದ ದಾಖಲೆಗಳು, ಕೆಲಸದ ನಂತರ ಬರುವ ಹಣ, ಮತ್ತು ಅರ್ಜಿಗಳನ್ನು ಓದಲಾಗದ ಕುಟುಂಬಗಳು.'),
    facts: [
      record(k.sanctioned.toLocaleString('en-IN'), tr('houses sanctioned in Karnataka', 'ಕರ್ನಾಟಕದಲ್ಲಿ ಮಂಜೂರಾದ ಮನೆಗಳು')),
      record(`${((100 * k.completed) / k.sanctioned).toFixed(1)}%`, tr(`finished (${k.completed.toLocaleString('en-IN')})`, digits(`ಪೂರ್ಣ (${k.completed.toLocaleString('en-IN')})`))),
      record((k.sanctioned - k.completed).toLocaleString('en-IN'), tr('sanctioned but not finished', 'ಮಂಜೂರಾಗಿದೆ, ಆದರೆ ಮುಗಿದಿಲ್ಲ')),
    ],
    show: { hash: '#/overview', selector: '.pf-line', hint: tr('These Karnataka figures sit under every overview, linked to the answer in Parliament.', 'ಈ ಕರ್ನಾಟಕದ ಅಂಕಿಅಂಶಗಳು ಪ್ರತಿ ಸಾರಾಂಶದ ಕೆಳಗಿವೆ, ಸಂಸತ್ತಿನ ಉತ್ತರಕ್ಕೆ ಕೊಂಡಿಯೊಂದಿಗೆ.') },
  },
  {
    id: 'voice', art: 'voice', kn: 'ಕೇಳು', title: tr('A first visit, in Kannada', 'ಮೊದಲ ಭೇಟಿ, ಕನ್ನಡದಲ್ಲಿ'), who: tr('Field officer, at the family’s home', 'ಕ್ಷೇತ್ರ ಅಧಿಕಾರಿ, ಕುಟುಂಬದ ಮನೆಯಲ್ಲಿ'),
    body: tr('The officer asks eight intake questions aloud in Kannada, in a recorded human voice, and types the answers. Eligibility is checked against the scheme’s own rules, not guessed.', 'ಅಧಿಕಾರಿ ಎಂಟು ನೋಂದಣಿ ಪ್ರಶ್ನೆಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ, ಧ್ವನಿಮುದ್ರಿತ ಮಾನವ ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ, ಉತ್ತರಗಳನ್ನು ಬರೆಯುತ್ತಾರೆ. ಅರ್ಹತೆಯನ್ನು ಊಹಿಸದೆ ಯೋಜನೆಯ ನಿಯಮಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ.'),
    facts: [clause('KA-PMAYG-2024-25:EL-01', () => tr('Eligible', 'ಅರ್ಹ'), undefined), clause('KA-PMAYG-2024-25:EX-01', () => tr('Excluded', 'ಹೊರಗಿಡಲಾಗಿದೆ'), undefined)],
    show: { hash: '#/intelligence?case=7&tab=intake', selector: '.intel-tools', hint: tr('Open the Kannada intake here and press play: each question is spoken, then answered by voice or by typing.', 'ಇಲ್ಲಿ ಕನ್ನಡ ನೋಂದಣಿ ತೆರೆದು ಆರಂಭಿಸಿ: ಪ್ರತಿ ಪ್ರಶ್ನೆ ಕೇಳಿಸುತ್ತದೆ, ನಂತರ ಧ್ವನಿಯಲ್ಲಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ಉತ್ತರಿಸಬಹುದು.') },
  },
  {
    id: 'consent', art: 'consent', kn: 'ಒಪ್ಪಿಗೆ', title: tr('Consent before anything else', 'ಎಲ್ಲಕ್ಕಿಂತ ಮೊದಲು ಒಪ್ಪಿಗೆ'), who: tr('Family and officer', 'ಕುಟುಂಬ ಮತ್ತು ಅಧಿಕಾರಿ'),
    body: tr('The consent text is read out and recorded with its scope and version. Until it is given, the case cannot move to the next stage, and a withdrawal stops processing.', 'ಒಪ್ಪಿಗೆಯ ಪಠ್ಯವನ್ನು ಓದಿ ಹೇಳಿ, ಅದರ ವ್ಯಾಪ್ತಿ ಮತ್ತು ಆವೃತ್ತಿಯೊಂದಿಗೆ ದಾಖಲಿಸಲಾಗುತ್ತದೆ. ಒಪ್ಪಿಗೆ ನೀಡುವವರೆಗೆ ಕಡತ ಮುಂದಿನ ಹಂತಕ್ಕೆ ಸಾಗದು; ಹಿಂಪಡೆದರೆ ಕೆಲಸ ನಿಲ್ಲುತ್ತದೆ.'),
    facts: [],
    show: { hash: '#/case/7?tab=consent', selector: '.cf-consent', hint: tr('Saroja’s consent record: who recorded it, for what, and which version of the text.', 'ಸರೋಜಾ ಅವರ ಒಪ್ಪಿಗೆ ದಾಖಲೆ: ಯಾರು ದಾಖಲಿಸಿದರು, ಯಾವುದಕ್ಕೆ, ಮತ್ತು ಪಠ್ಯದ ಯಾವ ಆವೃತ್ತಿ.') },
  },
  {
    id: 'papers', art: 'papers', kn: 'ಪರಿಶೀಲನೆ', title: tr('Papers checked against the case', 'ದಾಖಲೆಗಳನ್ನು ಕಡತದೊಂದಿಗೆ ಹೋಲಿಕೆ'), who: tr('Reviewer at the taluk office', 'ತಾಲೂಕು ಕಚೇರಿಯ ಪರಿಶೀಲಕರು'),
    body: tr('Uploaded documents are read field by field and compared with the case file. Anything that differs is struck through in red pen. The software suggests; the reviewer approves, asks for a correction or rejects.', 'ಸೇರಿಸಿದ ದಾಖಲೆಗಳನ್ನು ಒಂದೊಂದೇ ಅಂಶವಾಗಿ ಓದಿ ಕಡತದೊಂದಿಗೆ ಹೋಲಿಸಲಾಗುತ್ತದೆ. ಭಿನ್ನವಾದದ್ದನ್ನು ಕೆಂಪು ಶಾಯಿಯಲ್ಲಿ ಹೊಡೆಯಲಾಗುತ್ತದೆ. ತಂತ್ರಾಂಶ ಸೂಚಿಸುತ್ತದೆ; ಪರಿಶೀಲಕರು ಒಪ್ಪುತ್ತಾರೆ, ತಿದ್ದುಪಡಿ ಕೇಳುತ್ತಾರೆ ಅಥವಾ ತಿರಸ್ಕರಿಸುತ್ತಾರೆ.'),
    facts: [],
    show: { hash: '#/verification', selector: '.vd', hint: tr('Pick the land record and press Read document: a village that does not match shows in red pen.', 'ಭೂ ದಾಖಲೆ ಆರಿಸಿ ದಾಖಲೆ ಓದಿ ಒತ್ತಿ: ಹೊಂದದ ಗ್ರಾಮ ಕೆಂಪು ಶಾಯಿಯಲ್ಲಿ ಕಾಣುತ್ತದೆ.') },
  },
  {
    id: 'money', art: 'money', kn: 'ಲೆಕ್ಕ', title: tr('The cash needed before each instalment', 'ಪ್ರತಿ ಕಂತಿನ ಮೊದಲು ಬೇಕಾದ ಹಣ'), who: tr('Computed in code from cited rules', 'ಉಲ್ಲೇಖಿತ ನಿಯಮಗಳಿಂದ ಕೋಡ್\u200cನಲ್ಲಿ ಲೆಕ್ಕ'),
    body: tr('Assistance comes in instalments after each stage is built, so a family must spend first. The money ladder shows, stage by stage, how much cash they need in hand before the next instalment arrives.', 'ನೆರವು ಪ್ರತಿ ಹಂತ ಕಟ್ಟಿದ ನಂತರ ಕಂತುಗಳಲ್ಲಿ ಬರುತ್ತದೆ, ಹಾಗಾಗಿ ಕುಟುಂಬ ಮೊದಲು ಖರ್ಚು ಮಾಡಬೇಕು. ಮುಂದಿನ ಕಂತು ಬರುವ ಮೊದಲು ಕೈಯಲ್ಲಿ ಎಷ್ಟು ಹಣ ಬೇಕು ಎಂದು ಹಣದ ಏಣಿ ಹಂತವಾರು ತೋರಿಸುತ್ತದೆ.'),
    facts: [
      clause('KA-PMAYG-2024-25:AM-01', c => inr(c.value!), tr('unit assistance in plain areas', 'ಬಯಲು ಪ್ರದೇಶದಲ್ಲಿ ಘಟಕ ನೆರವು')),
      clause('KA-PMAYG-2024-25:TM-01', c => tr(`${c.value} working days`, `${c.value} ಕೆಲಸದ ದಿನಗಳು`), tr('for the first instalment to reach the bank account after sanction', 'ಮಂಜೂರಾತಿಯ ನಂತರ ಮೊದಲ ಕಂತು ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ತಲುಪಲು')),
      clause('KA-PMAYG-2024-25:AM-02', c => inr(c.value!), tr('institutional loan, at most', 'ಸಂಸ್ಥೆಯ ಸಾಲ, ಗರಿಷ್ಠ')),
      clause('KA-PMAYG-2024-25:AM-03', c => tr(`${c.value} points`, `${c.value} ಅಂಶ`), tr('lower interest on that loan', 'ಆ ಸಾಲದ ಮೇಲೆ ಕಡಿಮೆ ಬಡ್ಡಿ')),
    ],
    show: { hash: '#/finance?case=7', selector: '.fin-ladder-wide', hint: tr('Type a different amount in Own savings and watch every rung of the ladder change.', 'ಸ್ವಂತ ಉಳಿತಾಯದಲ್ಲಿ ಬೇರೆ ಮೊತ್ತ ಬರೆದು ಏಣಿಯ ಪ್ರತಿ ಮೆಟ್ಟಿಲು ಬದಲಾಗುವುದನ್ನು ನೋಡಿ.') },
  },
  {
    id: 'approve', art: 'approve', kn: 'ಒಪ್ಪಿಗೆ ಕೋಡ್', title: tr('The family says yes, on their own phone', 'ಕುಟುಂಬ ತಮ್ಮದೇ ಫೋನ್\u200cನಲ್ಲಿ ಒಪ್ಪುತ್ತದೆ'), who: tr('Family, by one-time code', 'ಕುಟುಂಬ, ಒಂದು ಬಾರಿಯ ಸಂಕೇತದಿಂದ'),
    body: tr('A loan request or an instalment claim is only drafted. It goes out after the family reads it in Kannada and confirms with a one-time code: valid five minutes, three tries, used once.', 'ಸಾಲದ ಕೋರಿಕೆ ಅಥವಾ ಕಂತಿನ ಬೇಡಿಕೆಯನ್ನು ಕರಡು ಮಾತ್ರ ಮಾಡಲಾಗುತ್ತದೆ. ಕುಟುಂಬ ಅದನ್ನು ಕನ್ನಡದಲ್ಲಿ ಓದಿ ಒಂದು ಬಾರಿಯ ಸಂಕೇತದಿಂದ ಖಚಿತಪಡಿಸಿದ ಮೇಲೆ ಮಾತ್ರ ಹೋಗುತ್ತದೆ: ಐದು ನಿಮಿಷ ಮಾನ್ಯ, ಮೂರು ಪ್ರಯತ್ನ, ಒಮ್ಮೆ ಮಾತ್ರ ಬಳಕೆ.'),
    facts: [clause('KA-PMAYG-2024-25:AM-02', c => inr(c.value!), tr('the loan a family can be asked to approve', 'ಕುಟುಂಬದಿಂದ ಅನುಮೋದನೆ ಕೇಳಬಹುದಾದ ಸಾಲ'))],
    show: { hash: '#/case/1?tab=consent', selector: '.cf-approvals', hint: tr('Press Open the family’s phone, then I agree, and type the code the SMS shows.', 'ಕುಟುಂಬದ ಫೋನ್ ನೋಟ ತೆರೆಯಿರಿ, ನಂತರ ಒಪ್ಪುತ್ತೇನೆ ಒತ್ತಿ, SMS ತೋರಿಸುವ ಸಂಕೇತ ಬರೆಯಿರಿ.') },
  },
  {
    id: 'photo', art: 'photo', kn: 'ಫೋಟೋ', title: tr('Each stage proven by a site photo', 'ಪ್ರತಿ ಹಂತಕ್ಕೆ ಸ್ಥಳದ ಫೋಟೋ ಆಧಾರ'), who: tr('Field officer, then reviewer', 'ಕ್ಷೇತ್ರ ಅಧಿಕಾರಿ, ನಂತರ ಪರಿಶೀಲಕರು'),
    body: tr('A stage counts only after a reviewer accepts a site photo. Each photo is checked for where it was taken (distance from the plot pin), when, and whether the same picture was already filed for another family.', 'ಪರಿಶೀಲಕರು ಸ್ಥಳದ ಫೋಟೋ ಒಪ್ಪಿದ ಮೇಲೆ ಮಾತ್ರ ಹಂತ ಲೆಕ್ಕಕ್ಕೆ ಬರುತ್ತದೆ. ಪ್ರತಿ ಫೋಟೋವನ್ನು ಎಲ್ಲಿ ತೆಗೆದದ್ದು (ನಿವೇಶನದ ಗುರುತಿನಿಂದ ದೂರ), ಯಾವಾಗ, ಮತ್ತು ಅದೇ ಚಿತ್ರ ಬೇರೆ ಕುಟುಂಬಕ್ಕೆ ಈಗಾಗಲೇ ಸೇರಿದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ.'),
    facts: [],
    show: { hash: '#/construction?case=7', selector: '.stage-track', hint: tr('On Walls to lintel, press Problem photo, then open it: three warnings, with the original photo beside it.', 'ಲಿಂಟಲ್\u200cವರೆಗೆ ಗೋಡೆ ಹಂತದಲ್ಲಿ ಸಮಸ್ಯೆಯ ಫೋಟೋ ಒತ್ತಿ ತೆರೆಯಿರಿ: ಮೂರು ಎಚ್ಚರಿಕೆಗಳು, ಪಕ್ಕದಲ್ಲಿ ಮೂಲ ಫೋಟೋ.') },
  },
  {
    id: 'recorder', art: 'recorder', kn: 'ದಾಖಲೆ', title: tr('The assistant is recorded, step by step', 'ಸಹಾಯಕನ ಪ್ರತಿ ಹೆಜ್ಜೆ ದಾಖಲು'), who: tr('Agent, citation guard, flight recorder', 'ಸಹಾಯಕ, ಆಧಾರ ಕಾವಲು, ಕಾರ್ಯ ದಾಖಲೆಗಾರ'),
    body: tr('An agent drafts the next steps for a case. Every rupee in its answer must trace to a tool result or a rule clause, and every step is sealed in a hash chain, so an edited record is caught at the exact step.', 'ಸಹಾಯಕ ಕಡತದ ಮುಂದಿನ ಹೆಜ್ಜೆಗಳನ್ನು ಕರಡು ಮಾಡುತ್ತಾನೆ. ಅದರ ಉತ್ತರದ ಪ್ರತಿ ರೂಪಾಯಿಗೆ ಸಾಧನದ ಫಲಿತಾಂಶ ಅಥವಾ ನಿಯಮದ ಆಧಾರ ಇರಬೇಕು, ಮತ್ತು ಪ್ರತಿ ಹೆಜ್ಜೆ ಹ್ಯಾಶ್ ಸರಪಳಿಯಲ್ಲಿ ಮುದ್ರೆಯಾಗುತ್ತದೆ; ಬದಲಿಸಿದ ದಾಖಲೆ ಅದೇ ಹೆಜ್ಜೆಯಲ್ಲಿ ಸಿಕ್ಕಿಬೀಳುತ್ತದೆ.'),
    facts: [],
    show: { hash: '#/intelligence?case=7&tab=agent', selector: 'section[aria-labelledby="ar-h"]', hint: tr('Press Run the agent, then open the run in the flight recorder and play it back.', 'ಸಹಾಯಕನನ್ನು ಓಡಿಸಿ, ನಂತರ ಆ ಓಟವನ್ನು ಕಾರ್ಯ ದಾಖಲೆಗಾರದಲ್ಲಿ ತೆರೆದು ಮತ್ತೆ ಚಲಾಯಿಸಿ.') },
  },
  {
    id: 'keys', art: 'keys', kn: 'ಕೀಲಿ', title: tr('Keys handed over', 'ಕೀಲಿ ಹಸ್ತಾಂತರ'), who: tr('Gowramma, Kudur (sample family)', 'ಗೌರಮ್ಮ, ಕುಡೂರು (ಮಾದರಿ ಕುಟುಂಬ)'),
    body: tr('The house is finished when its last stage is verified against an accepted photo. The case closes with every rupee, document and decision on record.', 'ಕೊನೆಯ ಹಂತ ಒಪ್ಪಿದ ಫೋಟೋದ ಆಧಾರದಲ್ಲಿ ಪರಿಶೀಲಿತವಾದಾಗ ಮನೆ ಪೂರ್ಣ. ಪ್ರತಿ ರೂಪಾಯಿ, ದಾಖಲೆ ಮತ್ತು ತೀರ್ಮಾನ ದಾಖಲೆಯಲ್ಲಿರುವಂತೆ ಕಡತ ಮುಚ್ಚುತ್ತದೆ.'),
    facts: [
      clause('KA-PMAYG-2024-25:AM-05', c => tr(`${c.value} sq m`, `${c.value} ಚ.ಮೀ`), tr('minimum house size', 'ಮನೆಯ ಕನಿಷ್ಠ ಗಾತ್ರ')),
      clause('KA-PMAYG-2024-25:AM-04', c => inr(c.value!), tr('for a toilet, through Swachh Bharat Mission (Gramin)', 'ಶೌಚಾಲಯಕ್ಕೆ, ಸ್ವಚ್ಛ ಭಾರತ ಮಿಷನ್ (ಗ್ರಾಮೀಣ) ಮೂಲಕ')),
    ],
    show: { hash: '#/construction?case=5', selector: '.build-hero', hint: tr('Gowramma’s house: all four stages verified, each against its own photo.', 'ಗೌರಮ್ಮ ಅವರ ಮನೆ: ನಾಲ್ಕೂ ಹಂತಗಳು ತಮ್ಮದೇ ಫೋಟೋದ ಆಧಾರದಲ್ಲಿ ಪರಿಶೀಲಿತ.') },
  },
]

/* Tour position, kept per browser tab so the bar can follow the visitor across pages. */
const KEY = 'mm_tour_step'
export function tourStep(): number | null { try { const v = sessionStorage.getItem(KEY); return v === null ? null : Number(v) } catch { return null } }
export function setTourStep(n: number | null) {
  try { if (n === null) sessionStorage.removeItem(KEY); else sessionStorage.setItem(KEY, String(n)) } catch { /* private mode */ }
  window.dispatchEvent(new Event('mm-tour'))
}
