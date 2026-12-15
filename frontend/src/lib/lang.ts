/**
 * The chosen language, readable outside React, plus the helpers that make every string and digit
 * follow it. In Kannada everything on screen is Kannada, digits included (೧,೨೦,೦೦೦); in English
 * nothing is Kannada except the landing page's tagline.
 */
export type Lang = 'en' | 'kn'

let current: Lang = (() => { try { return (localStorage.getItem('mm_lang') as Lang) || 'en' } catch { return 'en' } })()
export const getLang = () => current
export const setLangValue = (l: Lang) => { current = l }

const KN_DIGITS = '೦೧೨೩೪೫೬೭೮೯'
/** 0–9 → ೦–೯ when Kannada is chosen. */
export const digits = (s: string | number) => (current === 'kn' ? String(s).replace(/[0-9]/g, d => KN_DIGITS[Number(d)]) : String(s))
/** An English and a Kannada version of the same text; the chosen language wins. */
export const tr = <T>(en: T, kn: T): T => (current === 'kn' ? kn : en)
/** A number in the chosen digits, with Indian grouping. */
export const num = (n: number | null | undefined, opts: Intl.NumberFormatOptions = {}) => digits(Number(n ?? 0).toLocaleString('en-IN', opts))

/** Every status, action, field and tool name the app shows, in Kannada. */
const ENUM_KN: Record<string, string> = {
  // case journey
  intake: 'ನೋಂದಣಿ', verified: 'ಪರಿಶೀಲಿಸಲಾಗಿದೆ', planning: 'ಯೋಜನೆ', finance_review: 'ಹಣಕಾಸು ಪರಿಶೀಲನೆ', construction: 'ನಿರ್ಮಾಣ', completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
  // generic states
  pending: 'ಬಾಕಿ', pending_review: 'ಪರಿಶೀಲನೆಗೆ ಕಾಯುತ್ತಿದೆ', approved: 'ಅನುಮೋದಿಸಲಾಗಿದೆ', rejected: 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ', expired: 'ಅವಧಿ ಮುಗಿದಿದೆ', executing: 'ನಡೆಯುತ್ತಿದೆ', executed: 'ಕಳುಹಿಸಲಾಗಿದೆ',
  accepted: 'ಒಪ್ಪಲಾಗಿದೆ', retake: 'ಮತ್ತೆ ತೆಗೆಯಲು ಕೇಳಲಾಗಿದೆ', planned: 'ಯೋಜಿತ', in_progress: 'ನಡೆಯುತ್ತಿದೆ', blocked: 'ತಡೆಯಾಗಿದೆ', open: 'ತೆರೆದಿದೆ', done: 'ಮುಗಿದಿದೆ',
  proposed: 'ಪ್ರಸ್ತಾಪಿತ', confirmed: 'ದೃಢಪಡಿಸಲಾಗಿದೆ', received: 'ಸ್ವೀಕರಿಸಲಾಗಿದೆ', given: 'ನೀಡಲಾಗಿದೆ', withdrawn: 'ಹಿಂಪಡೆಯಲಾಗಿದೆ', asked: 'ಕೇಳಲಾಗಿದೆ',
  insufficient_data: 'ಮಾಹಿತಿ ಸಾಲದು', review_required: 'ಪರಿಶೀಲನೆ ಬೇಕು', step_limit: 'ಹಂತಗಳ ಮಿತಿ ತಲುಪಿದೆ', match: 'ಹೊಂದುತ್ತದೆ', mismatch: 'ಹೊಂದುವುದಿಲ್ಲ', missing: 'ಇಲ್ಲ',
  pay_any_amount: 'ಪಾವತಿ', accept_loan: 'ಸಾಲ ಒಪ್ಪುವುದು', request_tranche: 'ಕಂತು ಕೋರಿಕೆ', submit_to_portal: 'ಪೋರ್ಟಲ್‌ಗೆ ಸಲ್ಲಿಕೆ', change_case_status: 'ಕಡತದ ಸ್ಥಿತಿ ಬದಲಾವಣೆ',
  document_agent: 'ದಾಖಲೆಗಳು', finance_agent: 'ಹಣಕಾಸು', construction_agent: 'ನಿರ್ಮಾಣ', recovery_agent: 'ಅಡೆತಡೆಗಳು', central: 'ಕೇಂದ್ರ', state: 'ರಾಜ್ಯ',
  government_or_bank_submission: 'ಸರ್ಕಾರ ಅಥವಾ ಬ್ಯಾಂಕ್‌ಗೆ ಸಲ್ಲಿಕೆ', financial_offer_or_loan: 'ಹಣಕಾಸು ಕೊಡುಗೆ ಅಥವಾ ಸಾಲ', payment_or_disbursement: 'ಪಾವತಿ ಅಥವಾ ಬಿಡುಗಡೆ', case_status_change: 'ಕಡತದ ಸ್ಥಿತಿ ಬದಲಾವಣೆ',
  labor: 'ಕೂಲಿ', materials: 'ಸಾಮಗ್ರಿ', contingency: 'ಅನಿರೀಕ್ಷಿತ ಖರ್ಚು', follow_up: 'ಮುಂದಿನ ಕೆಲಸ', document: 'ದಾಖಲೆ',
  admin: 'ನಿರ್ವಾಹಕ', operator: 'ಸಿಬ್ಬಂದಿ', viewer: 'ವೀಕ್ಷಕ', case_processing: 'ಕಡತ ನಿರ್ವಹಣೆ', otp: 'OTP', high: 'ಹೆಚ್ಚು', medium: 'ಮಧ್ಯಮ', low: 'ಕಡಿಮೆ', 'agent:demo': 'ಡೆಮೊ ಸಹಾಯಕ', family: 'ಕುಟುಂಬ',
  // funding types
  subsidy: 'ಸಹಾಯಧನ', loan: 'ಸಾಲ', savings: 'ಉಳಿತಾಯ', wages: 'ಕೂಲಿ', grant: 'ಅನುದಾನ', other: 'ಇತರ',
  // audit actions
  agent_plan_generated: 'ಸಹಾಯಕ ಯೋಜನೆ ರಚಿಸಿತು', agent_run_finished: 'ಸಹಾಯಕನ ಕೆಲಸ ಮುಗಿಯಿತು', agent_run_replayed: 'ಸಹಾಯಕನ ಕೆಲಸ ಮರುಪರಿಶೀಲಿಸಲಾಯಿತು',
  approval_expired: 'ಒಪ್ಪಿಗೆ ಅವಧಿ ಮುಗಿಯಿತು', approval_requested: 'ಒಪ್ಪಿಗೆ ಕೇಳಲಾಯಿತು', approval_decided: 'ಒಪ್ಪಿಗೆ ನಿರ್ಧಾರ', budget_plan_created: 'ಬಜೆಟ್ ಯೋಜನೆ ರಚಿಸಲಾಯಿತು',
  case_created: 'ಕಡತ ರಚಿಸಲಾಯಿತು', case_deleted: 'ಕಡತ ಅಳಿಸಲಾಯಿತು', case_updated: 'ಕಡತ ನವೀಕರಿಸಲಾಯಿತು', consent_recorded: 'ಒಪ್ಪಿಗೆ ದಾಖಲಿಸಲಾಯಿತು', consent_withdrawn: 'ಒಪ್ಪಿಗೆ ಹಿಂಪಡೆಯಲಾಯಿತು',
  construction_evidence_reviewed: 'ಸ್ಥಳದ ಫೋಟೋ ಪರಿಶೀಲಿಸಲಾಯಿತು', construction_evidence_uploaded: 'ಸ್ಥಳದ ಫೋಟೋ ಸೇರಿಸಲಾಯಿತು', construction_stage_created: 'ನಿರ್ಮಾಣ ಹಂತ ಸೇರಿಸಲಾಯಿತು',
  construction_stage_status_updated: 'ನಿರ್ಮಾಣ ಹಂತದ ಸ್ಥಿತಿ ಬದಲಾಯಿತು', demo_record_edited: 'ಡೆಮೊ: ದಾಖಲೆ ಬದಲಾಯಿಸಲಾಯಿತು', document_extracted: 'ದಾಖಲೆ ಓದಲಾಯಿತು',
  document_uploaded: 'ದಾಖಲೆ ಸೇರಿಸಲಾಯಿತು', document_verification_updated: 'ದಾಖಲೆ ಪರಿಶೀಲನೆ ನವೀಕರಿಸಲಾಯಿತು', funding_source_added: 'ಹಣದ ಮೂಲ ಸೇರಿಸಲಾಯಿತು',
  gated_action_blocked: 'ಒಪ್ಪಿಗೆ ಇಲ್ಲದ ಕ್ರಿಯೆ ತಡೆಯಲಾಯಿತು', gated_action_executed: 'ಒಪ್ಪಿದ ಕ್ರಿಯೆ ನಡೆಸಲಾಯಿತು', recovery_task_created: 'ಸರಿಪಡಿಸುವ ಕೆಲಸ ರಚಿಸಲಾಯಿತು',
  recovery_task_updated: 'ಸರಿಪಡಿಸುವ ಕೆಲಸ ನವೀಕರಿಸಲಾಯಿತು', user_created: 'ಬಳಕೆದಾರ ರಚಿಸಲಾಯಿತು', login: 'ಸೈನ್ ಇನ್',
  // agent tools and errors
  get_case: 'ಕಡತ ಓದು', check_documents: 'ದಾಖಲೆಗಳ ಪರಿಶೀಲನೆ', build_money_ladder: 'ಹಣದ ಏಣಿ ರಚಿಸು', draft_message: 'ಸಂದೇಶ ಕರಡು', create_task: 'ಕೆಲಸ ರಚಿಸು',
  request_approval: 'ಒಪ್ಪಿಗೆ ಕೇಳು', missing_cost_estimate: 'ಖರ್ಚಿನ ಅಂದಾಜು ಇಲ್ಲ', case_not_found: 'ಕಡತ ಸಿಗಲಿಲ್ಲ', unknown_tool: 'ಗೊತ್ತಿಲ್ಲದ ಉಪಕರಣ',
  // fields and documents
  beneficiary_name: 'ಫಲಾನುಭವಿಯ ಹೆಸರು', name: 'ಹೆಸರು', village: 'ಗ್ರಾಮ', taluk: 'ತಾಲ್ಲೂಕು', district: 'ಜಿಲ್ಲೆ', survey_number: 'ಸರ್ವೆ ಸಂಖ್ಯೆ', extent: 'ವಿಸ್ತೀರ್ಣ',
  owner: 'ಮಾಲೀಕರು', aadhaar_last4: 'ಆಧಾರ್ ಕೊನೆಯ ೪ ಅಂಕೆ', document_type: 'ದಾಖಲೆಯ ವಿಧ', land_record: 'ಭೂ ದಾಖಲೆ', aadhaar: 'ಆಧಾರ್', sanction_order: 'ಮಂಜೂರಾತಿ ಆದೇಶ',
  bank_passbook: 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್', income_certificate: 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ', unknown: 'ಗೊತ್ತಿಲ್ಲ', housing_assistance: 'ವಸತಿ ನೆರವು',
  case_id: 'ಕಡತ ಸಂಖ್ಯೆ', kind: 'ವಿಧ', language: 'ಭಾಷೆ', document_count: 'ದಾಖಲೆಗಳ ಸಂಖ್ಯೆ', peak_cash_before_instalment: 'ಕಂತಿಗೆ ಮೊದಲು ಬೇಕಾದ ಗರಿಷ್ಠ ಹಣ',
  peak_timing_gap: 'ತಡವಾಗಿ ಬರುವ ಹಣ', funding_gap: 'ಯೋಜನೆ ಒದಗಿಸದ ಹಣ', sent: 'ಕಳುಹಿಸಲಾಗಿದೆ', cash_needed: 'ಬೇಕಾದ ಹಣ', ok: 'ಸರಿ', problems: 'ಸಮಸ್ಯೆಗಳು',
  documents: 'ದಾಖಲೆಗಳು', finance: 'ಹಣಕಾಸು', consent: 'ಒಪ್ಪಿಗೆ', planner: 'ಯೋಜಕ', mock: 'ಸ್ಕ್ರಿಪ್ಟ್ ಮಾಡಿದ ಸಹಾಯಕ', ollama: 'ಸ್ಥಳೀಯ ಮಾದರಿ',
}
/** snake_case enum → readable words, in the chosen language. */
export function human(s: string | null | undefined) {
  if (!s) return ''
  if (current === 'kn' && ENUM_KN[s]) return ENUM_KN[s]
  const t = s.replace(/_/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** The demo's families and villages in Kannada script. Real names are shown as they were entered. */
const NAME_KN: Record<string, string> = {
  'Lakshmamma': 'ಲಕ್ಷ್ಮಮ್ಮ', 'Nagaraju K': 'ನಾಗರಾಜು ಕೆ', 'Shivamma': 'ಶಿವಮ್ಮ', 'Manjunath G': 'ಮಂಜುನಾಥ್ ಜಿ', 'Gowramma': 'ಗೌರಮ್ಮ',
  'Ravi Kumar': 'ರವಿ ಕುಮಾರ್', 'Saroja B': 'ಸರೋಜಾ ಬಿ', 'Saroja': 'ಸರೋಜಾ', 'Thimmaiah': 'ತಿಮ್ಮಯ್ಯ', 'Kamala D': 'ಕಮಲಾ ಡಿ',
  'Hosahalli': 'ಹೊಸಹಳ್ಳಿ', 'Bidadi': 'ಬಿಡದಿ', 'Kudur': 'ಕುದೂರು', 'Harohalli': 'ಹಾರೋಹಳ್ಳಿ', 'Magadi': 'ಮಾಗಡಿ', 'Ramanagara': 'ರಾಮನಗರ', 'Kanakapura': 'ಕನಕಪುರ',
  ' acre': ' ಎಕರೆ', 'Grameena Bank': 'ಗ್ರಾಮೀಣ ಬ್ಯಾಂಕ್', '(sample)': '(ಮಾದರಿ)', 'demo_visitor': 'ಡೆಮೊ ಸಂದರ್ಶಕ', 'field_officer_magadi': 'ಮಾಗಡಿ ಕ್ಷೇತ್ರ ಅಧಿಕಾರಿ', 'field_supervisor': 'ಕ್ಷೇತ್ರ ಮೇಲ್ವಿಚಾರಕ',
  'Demo · Admin': 'ಡೆಮೊ · ನಿರ್ವಾಹಕ',
}
/** Sentences that arrive as data (engine warnings and notes, the demo's funding sources and
 *  audit lines), so they have no tr() pair in the code. Matched whole, longest first. */
const PHRASE_KN: Record<string, string> = {
  'Confirm roof material quote with mason': 'ಛಾವಣಿ ಸಾಮಗ್ರಿಯ ದರವನ್ನು ಮೇಸ್ತ್ರಿಯೊಂದಿಗೆ ಖಚಿತಪಡಿಸಿ',
  'Existing household loan is shown as a liability; do not treat it as construction funding unless its disbursement is explicitly verified.': 'ಈಗಿರುವ ಮನೆಯ ಸಾಲವನ್ನು ಹೊಣೆಗಾರಿಕೆಯಾಗಿ ತೋರಿಸಲಾಗಿದೆ; ಅದರ ಬಿಡುಗಡೆ ಸ್ಪಷ್ಟವಾಗಿ ಪರಿಶೀಲಿತವಾಗದ ಹೊರತು ನಿರ್ಮಾಣದ ಹಣವೆಂದು ಪರಿಗಣಿಸಬೇಡಿ.',
  'Proposed funding is not counted toward confirmed funds or affordability.': 'ಪ್ರಸ್ತಾಪಿತ ಹಣವನ್ನು ಖಚಿತ ಹಣ ಅಥವಾ ಮರುಪಾವತಿ ಸಾಮರ್ಥ್ಯದಲ್ಲಿ ಲೆಕ್ಕಿಸುವುದಿಲ್ಲ.',
  'The sanctioned amount on the case is counted as confirmed, because no payment has been recorded separately yet. Check it against the sanction order so it is not counted twice.': 'ಪಾವತಿಯನ್ನು ಇನ್ನೂ ಪ್ರತ್ಯೇಕವಾಗಿ ದಾಖಲಿಸದ ಕಾರಣ, ಕಡತದಲ್ಲಿನ ಮಂಜೂರಾದ ಮೊತ್ತವನ್ನು ಖಚಿತವೆಂದು ಲೆಕ್ಕಿಸಲಾಗಿದೆ. ಎರಡು ಬಾರಿ ಲೆಕ್ಕವಾಗದಂತೆ ಮಂಜೂರಾತಿ ಆದೇಶದೊಂದಿಗೆ ಹೋಲಿಸಿ.',
  'Recorded confirmed funding exceeds estimated cost; verify duplicate or restricted sources.': 'ದಾಖಲಾದ ಖಚಿತ ಹಣ ಅಂದಾಜು ಖರ್ಚನ್ನು ಮೀರಿದೆ; ನಕಲು ಅಥವಾ ನಿರ್ಬಂಧಿತ ಮೂಲಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
  'Requested loan exceeds the 30% cap; sized down. Offer the no-loan path (phase the build).': 'ಕೇಳಿದ ಸಾಲ ೩೦% ಮಿತಿಯನ್ನು ಮೀರುತ್ತದೆ; ಕಡಿಮೆ ಮಾಡಲಾಗಿದೆ. ಸಾಲವಿಲ್ಲದ ದಾರಿಯನ್ನು ಸೂಚಿಸಿ (ನಿರ್ಮಾಣವನ್ನು ಹಂತಗಳಲ್ಲಿ ಮಾಡಿ).',
  'Existing repayments already at or above the cap; no new loan.': 'ಈಗಿರುವ ಮರುಪಾವತಿಗಳು ಈಗಾಗಲೇ ಮಿತಿಯಲ್ಲಿ ಅಥವಾ ಅದರ ಮೇಲಿವೆ; ಹೊಸ ಸಾಲ ಇಲ್ಲ.',
  'PMAY-G unit assistance': 'PMAY-G ಘಟಕ ನೆರವು', 'Self-help group savings': 'ಸ್ವಸಹಾಯ ಗುಂಪಿನ ಉಳಿತಾಯ', 'PMAY-G scheme loan (applied)': 'PMAY-G ಯೋಜನೆಯ ಸಾಲ (ಅರ್ಜಿ ಸಲ್ಲಿಸಲಾಗಿದೆ)',
  'MGNREGA unskilled labour days': 'ನರೇಗಾ ಕೌಶಲ್ಯರಹಿತ ಕೂಲಿ ದಿನಗಳು', 'PMAY-G scheme loan': 'PMAY-G ಯೋಜನೆಯ ಸಾಲ',
  'Widow, two school-going children. Roof stage pending.': 'ವಿಧವೆ, ಶಾಲೆಗೆ ಹೋಗುವ ಇಬ್ಬರು ಮಕ್ಕಳು. ಚಾವಣಿ ಹಂತ ಬಾಕಿ.',
  'Daily-wage farm worker; savings of about ₹20,000.': 'ದಿನಗೂಲಿ ಕೃಷಿ ಕಾರ್ಮಿಕ; ಸುಮಾರು ₹೨೦,೦೦೦ ಉಳಿತಾಯ.',
  'Needs plan approval from the gram panchayat.': 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿಯಿಂದ ನಕ್ಷೆ ಅನುಮೋದನೆ ಬೇಕು.', 'Keys handed over.': 'ಕೀಲಿ ಹಸ್ತಾಂತರಿಸಲಾಗಿದೆ.',
  'First visit done; land record to be collected.': 'ಮೊದಲ ಭೇಟಿ ಮುಗಿದಿದೆ; ಭೂ ದಾಖಲೆ ಸಂಗ್ರಹಿಸಬೇಕಿದೆ.', 'Cost estimate not yet prepared.': 'ಖರ್ಚಿನ ಅಂದಾಜು ಇನ್ನೂ ಸಿದ್ಧವಾಗಿಲ್ಲ.',
  'Run extraction and review uploaded documents': 'ಸೇರಿಸಿದ ದಾಖಲೆಗಳನ್ನು ಓದಿಸಿ ಪರಿಶೀಲಿಸಿ', 'Resolve document mismatch flags': 'ದಾಖಲೆಯ ವ್ಯತ್ಯಾಸಗಳನ್ನು ಬಗೆಹರಿಸಿ',
  'Extraction indicates fields requiring human review.': 'ಓದಿದ ಕೆಲವು ಅಂಶಗಳನ್ನು ವ್ಯಕ್ತಿ ಪರಿಶೀಲಿಸಬೇಕು.', 'Collect required land and sanction documents': 'ಬೇಕಾದ ಭೂ ಮತ್ತು ಮಂಜೂರಾತಿ ದಾಖಲೆಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ',
  'No documents are attached to this case yet.': 'ಈ ಕಡತಕ್ಕೆ ಇನ್ನೂ ಯಾವ ದಾಖಲೆಯೂ ಸೇರಿಲ್ಲ.', 'Record a construction cost estimate': 'ನಿರ್ಮಾಣ ಖರ್ಚಿನ ಅಂದಾಜು ದಾಖಲಿಸಿ',
  'A funding gap cannot be estimated without a cost estimate.': 'ಖರ್ಚಿನ ಅಂದಾಜು ಇಲ್ಲದೆ ಹಣದ ಕೊರತೆಯನ್ನು ಲೆಕ್ಕಿಸಲು ಆಗದು.', 'Review funding gap and stage-wise cash needs': 'ಹಣದ ಕೊರತೆ ಮತ್ತು ಹಂತವಾರು ಹಣದ ಅಗತ್ಯ ಪರಿಶೀಲಿಸಿ',
  'Verify proposed funding sources': 'ಪ್ರಸ್ತಾಪಿತ ಹಣದ ಮೂಲಗಳನ್ನು ಪರಿಶೀಲಿಸಿ', 'Create a construction stage plan': 'ನಿರ್ಮಾಣ ಹಂತಗಳ ಯೋಜನೆ ರಚಿಸಿ',
  'No stages are recorded for this case.': 'ಈ ಕಡತಕ್ಕೆ ಯಾವ ಹಂತವೂ ದಾಖಲಾಗಿಲ್ಲ.', 'Review planned or delayed construction stages': 'ಯೋಜಿತ ಅಥವಾ ತಡವಾದ ನಿರ್ಮಾಣ ಹಂತಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
  'Create a recovery checklist with owner and due date': 'ಹೊಣೆಗಾರ ಮತ್ತು ಗಡುವಿನೊಂದಿಗೆ ಪರಿಹಾರ ಪಟ್ಟಿ ರಚಿಸಿ', 'Multiple unresolved blockers may delay the case.': 'ಬಗೆಹರಿಯದ ಹಲವು ಅಡೆತಡೆಗಳು ಕಡತವನ್ನು ತಡಮಾಡಬಹುದು.',
  'No external action was performed. Operator review and beneficiary consent are required.': 'ಯಾವ ಹೊರಗಿನ ಕ್ರಮವನ್ನೂ ಮಾಡಿಲ್ಲ. ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲನೆ ಮತ್ತು ಫಲಾನುಭವಿಯ ಒಪ್ಪಿಗೆ ಬೇಕು.',
  'no documents': 'ದಾಖಲೆಗಳಿಲ್ಲ', 'no cost estimate': 'ಖರ್ಚಿನ ಅಂದಾಜು ಇಲ್ಲ', 'funding gap': 'ಹಣದ ಕೊರತೆ', 'no construction stages': 'ನಿರ್ಮಾಣ ಹಂತಗಳಿಲ್ಲ',
  // Scheme reference (demo catalogue)
  'Pradhan Mantri Awaas Yojana - Gramin': 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಆವಾಸ್ ಯೋಜನೆ - ಗ್ರಾಮೀಣ', 'PMAY Urban 2.0 - Beneficiary Led Construction': 'PMAY ನಗರ ೨.೦ - ಫಲಾನುಭವಿ ನೇತೃತ್ವದ ನಿರ್ಮಾಣ',
  'Basava Vasati Yojana': 'ಬಸವ ವಸತಿ ಯೋಜನೆ', 'Dr. B.R. Ambedkar Nivas Yojana': 'ಡಾ. ಬಿ.ಆರ್. ಅಂಬೇಡ್ಕರ್ ನಿವಾಸ ಯೋಜನೆ',
  'rural housing assistance': 'ಗ್ರಾಮೀಣ ವಸತಿ ನೆರವು', 'urban housing assistance': 'ನಗರ ವಸತಿ ನೆರವು', 'Karnataka housing scheme': 'ಕರ್ನಾಟಕ ವಸತಿ ಯೋಜನೆ',
  'identity proof': 'ಗುರುತಿನ ಪುರಾವೆ', 'land/household records': 'ಭೂ/ಮನೆ ದಾಖಲೆಗಳು', 'bank details': 'ಬ್ಯಾಂಕ್ ವಿವರ', 'local verification records': 'ಸ್ಥಳೀಯ ಪರಿಶೀಲನಾ ದಾಖಲೆಗಳು',
  'land ownership/tenure proof': 'ಭೂ ಮಾಲೀಕತ್ವ/ಹಿಡುವಳಿ ಪುರಾವೆ', 'income documents': 'ಆದಾಯ ದಾಖಲೆಗಳು', 'residence records': 'ವಾಸಸ್ಥಳ ದಾಖಲೆಗಳು', 'income records': 'ಆದಾಯ ದಾಖಲೆಗಳು',
  'land/household details': 'ಭೂ/ಮನೆ ವಿವರ', 'category documents where applicable': 'ಅನ್ವಯವಾದಲ್ಲಿ ವರ್ಗದ ದಾಖಲೆಗಳು',
  'Reference catalogue only. Current eligibility, amount, availability and process must be verified with official sources and local authorities.': 'ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ. ಈಗಿನ ಅರ್ಹತೆ, ಮೊತ್ತ, ಲಭ್ಯತೆ ಮತ್ತು ಪ್ರಕ್ರಿಯೆಯನ್ನು ಅಧಿಕೃತ ಮೂಲಗಳು ಮತ್ತು ಸ್ಥಳೀಯ ಅಧಿಕಾರಿಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಬೇಕು.',
  'Reference catalogue only. Do not infer eligibility or benefit amounts from this prototype.': 'ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ. ಈ ಮಾದರಿಯಿಂದ ಅರ್ಹತೆ ಅಥವಾ ಸೌಲಭ್ಯದ ಮೊತ್ತ ಊಹಿಸಬೇಡಿ.',
  "State scheme reference. Verify active rules and availability with Karnataka's official housing department.": 'ರಾಜ್ಯ ಯೋಜನೆಯ ಮಾಹಿತಿ. ಚಾಲ್ತಿಯ ನಿಯಮ ಮತ್ತು ಲಭ್ಯತೆಯನ್ನು ಕರ್ನಾಟಕದ ಅಧಿಕೃತ ವಸತಿ ಇಲಾಖೆಯೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.',
  'Reference only; no caste/category inference or eligibility determination is performed.': 'ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ; ಜಾತಿ/ವರ್ಗದ ಊಹೆ ಅಥವಾ ಅರ್ಹತೆಯ ತೀರ್ಮಾನ ಮಾಡುವುದಿಲ್ಲ.',
  'These are workflow suggestions, not legal, scheme-eligibility, credit, or payment decisions. Verify evidence and obtain beneficiary approval before submissions or payments.': 'ಇವು ಕೆಲಸದ ಹರಿವಿನ ಸಲಹೆಗಳು; ಕಾನೂನು, ಯೋಜನೆ ಅರ್ಹತೆ, ಸಾಲ ಅಥವಾ ಪಾವತಿಯ ತೀರ್ಮಾನಗಳಲ್ಲ. ಸಲ್ಲಿಕೆ ಅಥವಾ ಪಾವತಿಗೆ ಮೊದಲು ಆಧಾರ ಪರಿಶೀಲಿಸಿ, ಫಲಾನುಭವಿಯ ಅನುಮೋದನೆ ಪಡೆಯಿರಿ.',
  'Demo visitor': 'ಡೆಮೊ ಸಂದರ್ಶಕ', 'Demo mode cannot read uploaded files. Text extraction runs on the API (pypdf + Tesseract).': 'ಡೆಮೊದಲ್ಲಿ ಸೇರಿಸಿದ ಕಡತಗಳನ್ನು ಓದಲು ಆಗದು. ಪಠ್ಯ ಓದುವಿಕೆ API ನಲ್ಲಿ ನಡೆಯುತ್ತದೆ (pypdf + Tesseract).', 'Beneficiary case created': 'ಫಲಾನುಭವಿ ಕಡತ ರಚಿಸಲಾಗಿದೆ', 'Beneficiary case deleted': 'ಫಲಾನುಭವಿ ಕಡತ ಅಳಿಸಲಾಗಿದೆ',
  'Deterministic prototype agent plan generated (demo)': 'ನಿಯಮಾಧಾರಿತ ಮಾದರಿ ಯೋಜನೆ ರಚಿಸಲಾಗಿದೆ (ಡೆಮೊ)', 'Indicative budget plan created': 'ಸೂಚಕ ಬಜೆಟ್ ಯೋಜನೆ ರಚಿಸಲಾಗಿದೆ',
}
/** Data sentences with a number or name inside them. */
const PATTERN_KN: Array<[RegExp, string | ((...m: string[]) => string)]> = [
  [/^(\d+) uploaded document\(s\) have no extraction record\.$/, '$1 ಸೇರಿಸಿದ ದಾಖಲೆಗಳಿಗೆ ಓದಿದ ದಾಖಲೆ ಇಲ್ಲ.'],
  [/^Estimated unfunded amount is (₹[\d,]+); proposed funding is not counted as confirmed\.$/, 'ಅಂದಾಜು ಕೊರತೆಯ ಮೊತ್ತ $1; ಪ್ರಸ್ತಾಪಿತ ಹಣವನ್ನು ಖಚಿತವೆಂದು ಲೆಕ್ಕಿಸಿಲ್ಲ.'],
  [/^(₹[\d,]+) is proposed and not treated as confirmed\/received\.$/, '$1 ಪ್ರಸ್ತಾಪಿತ, ಖಚಿತ/ಬಂದದ್ದು ಎಂದು ಪರಿಗಣಿಸಿಲ್ಲ.'],
  [/^(\d+) stage\(s\) need progress review\.$/, '$1 ಹಂತಗಳ ಪ್ರಗತಿ ಪರಿಶೀಲಿಸಬೇಕು.'],
  [/^Accepted by the family \(approval (\d+)\)$/, 'ಕುಟುಂಬ ಒಪ್ಪಿದೆ (ಅನುಮೋದನೆ $1)'],
  // Audit lines for gated actions, e.g. "approval 149: accept_loan (family) by agent:demo"
  [/^approval (\d+): (\w+) \((\w+)\) by (.+)$/, (_, id, act, who, by) => `ಅನುಮೋದನೆ ${id}: ${human(act)} (${human(who)}), ${human(by)} ಕೋರಿದ್ದು`],
  [/^approval (\d+): (\w+) via (\w+)$/, (_, id, act, how) => `ಅನುಮೋದನೆ ${id}: ${human(act)}, ${human(how)} ಮೂಲಕ`],
  [/^approval (\d+): (\w+) is (\w+)$/, (_, id, act, st) => `ಅನುಮೋದನೆ ${id}: ${human(act)} ${human(st)}`],
  [/^approval (\d+): payload changed$/, 'ಅನುಮೋದನೆ $1: ವಿವರ ಬದಲಾಗಿದೆ'],
  [/^approval (\d+): staff tried to approve a family action$/, 'ಅನುಮೋದನೆ $1: ಕುಟುಂಬದ ಕ್ರಮವನ್ನು ಸಿಬ್ಬಂದಿ ಅನುಮೋದಿಸಲು ಯತ್ನಿಸಿದರು'],
  [/^approval (\d+): (\w+)$/, (_, id, act) => `ಅನುಮೋದನೆ ${id}: ${human(act)}`],
  [/^approval (\d+)$/, 'ಅನುಮೋದನೆ $1'],
]
const REPLACE_KN = Object.entries({ ...NAME_KN, ...PHRASE_KN }).sort((a, b) => b[0].length - a[0].length)
/** A person's or place's name, or a known data sentence, in Kannada where the demo knows it. */
export function name(s: string | null | undefined) {
  if (!s || current !== 'kn') return s ?? ''
  let out = s
  for (const [re, kn] of PATTERN_KN) if (re.test(out.trim())) { const t = out.trim(); out = typeof kn === 'string' ? t.replace(re, kn) : t.replace(re, kn) }
  for (const [en, kn] of REPLACE_KN) if (out.includes(en)) out = out.split(en).join(kn)
  return out
}

const STAGE_KN: Record<string, string> = { Plinth: 'ತಳಪಾಯ', 'Walls to lintel': 'ಲಿಂಟಲ್‌ವರೆಗೆ ಗೋಡೆ', Lintel: 'ಲಿಂಟಲ್', Roof: 'ಚಾವಣಿ', 'Finishing + keys': 'ಅಂತಿಮ ಕೆಲಸ + ಕೀಲಿ', 'Finishing and keys': 'ಅಂತಿಮ ಕೆಲಸ ಮತ್ತು ಕೀಲಿ' }
/** A construction stage name in the chosen language; the stored name stays English. */
export function stage(s: string | null | undefined) {
  if (!s) return ''
  return current === 'kn' ? STAGE_KN[s] ?? s : s
}

const MONTH_KN: Record<string, string> = { Jan: 'ಜನವರಿ', Feb: 'ಫೆಬ್ರವರಿ', Mar: 'ಮಾರ್ಚ್', Apr: 'ಏಪ್ರಿಲ್', May: 'ಮೇ', Jun: 'ಜೂನ್', Jul: 'ಜುಲೈ', Aug: 'ಆಗಸ್ಟ್', Sep: 'ಸೆಪ್ಟೆಂಬರ್', Oct: 'ಅಕ್ಟೋಬರ್', Nov: 'ನವೆಂಬರ್', Dec: 'ಡಿಸೆಂಬರ್' }
/** "Lok Sabha Q. 3722, Aug 2025" → "ಲೋಕಸಭೆ ಪ್ರಶ್ನೆ ೩೭೨೨, ಆಗಸ್ಟ್ ೨೦೨೫" in Kannada. */
export function citeLabel(s: string) {
  if (current !== 'kn') return s
  return digits(s.replace('Lok Sabha Q.', 'ಲೋಕಸಭೆ ಪ್ರಶ್ನೆ').replace('Rajya Sabha Q.', 'ರಾಜ್ಯಸಭೆ ಪ್ರಶ್ನೆ').replace(/\bPIB\b/, 'ಪಿಐಬಿ').replace(/\bCAG\b/, 'ಸಿಎಜಿ').replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, m => MONTH_KN[m]))
}
