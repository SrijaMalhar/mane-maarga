import { useState, type FormEvent } from 'react'
import { Dialog, Notice } from './ui'
import { STATUSES, type CaseItem, type Status } from '../lib/api'
import { useApp } from '../lib/app-context'
import { useI18n } from '../lib/i18n'
import { tr } from '../lib/lang'

export default function CaseForm({ existing, onClose }: { existing?: CaseItem; onClose: () => void }) {
  const { api, reloadCases, toast, go } = useApp()
  const { t } = useI18n()
  const [form, setForm] = useState({
    beneficiary_name: existing?.beneficiary_name ?? '', village: existing?.village ?? '', taluk: existing?.taluk ?? '',
    phone_last4: existing?.phone_last4 ?? '', status: (existing?.status ?? 'intake') as Status,
    estimated_cost: String(existing?.estimated_cost ?? ''), sanctioned_amount: String(existing?.sanctioned_amount ?? ''),
    existing_loan: String(existing?.existing_loan ?? ''), notes: existing?.notes ?? '',
    plot: existing?.plot_lat != null && existing?.plot_lon != null ? `${existing.plot_lat}, ${existing.plot_lon}` : '',
  })
  const [locating, setLocating] = useState(false)
  function here() {
    if (!navigator.geolocation) { setError(tr('This browser cannot share its location.', 'ಈ ಬ್ರೌಸರ್ ಸ್ಥಳವನ್ನು ಹಂಚಲು ಆಗದು.')); return }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(p => { setForm(f => ({ ...f, plot: `${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}` })); setLocating(false) }, () => { setError(tr('Location was not shared. Type the pin instead.', 'ಸ್ಥಳ ಹಂಚಲಿಲ್ಲ. ಬದಲಿಗೆ ಗುರುತನ್ನು ಟೈಪ್ ಮಾಡಿ.')); setLocating(false) }, { enableHighAccuracy: true, timeout: 15000 })
  }
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm(f => ({ ...f, [k]: e.target.value }))

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    const pin = form.plot.trim() ? form.plot.split(',').map(x => Number(x.trim())) : null
    if (pin && (pin.length !== 2 || !pin.every(Number.isFinite) || Math.abs(pin[0]) > 90 || Math.abs(pin[1]) > 180)) { setBusy(false); setError(tr('Plot pin: give latitude, longitude, e.g. 12.7960, 77.3905', 'ನಿವೇಶನದ ಗುರುತು: ಅಕ್ಷಾಂಶ, ರೇಖಾಂಶ ನೀಡಿ, ಉದಾ. 12.7960, 77.3905')); return }
    const { plot: _plot, ...rest } = form; void _plot
    const body = { ...rest, estimated_cost: Number(form.estimated_cost || 0), sanctioned_amount: Number(form.sanctioned_amount || 0), existing_loan: Number(form.existing_loan || 0), plot_lat: pin ? pin[0] : null, plot_lon: pin ? pin[1] : null }
    try {
      if (existing) {
        await api.patch(`/api/cases/${existing.id}`, body)
        toast(tr('Case updated', 'ಕಡತ ನವೀಕರಿಸಲಾಗಿದೆ'))
      } else {
        const created = await api.post<CaseItem>('/api/cases', body)
        await api.post(`/api/cases/${created.id}/consent`, { consent_given: true, consent_scope: 'case_processing', consent_text_version: 'v1' })
        toast(tr('Family added and consent recorded', 'ಕುಟುಂಬ ಸೇರಿಸಲಾಗಿದೆ ಮತ್ತು ಒಪ್ಪಿಗೆ ದಾಖಲಾಗಿದೆ'))
        go({ name: 'case', id: created.id })
      }
      await reloadCases(); onClose()
    } catch (err) { setError(err instanceof Error ? err.message : tr('Could not save', 'ಉಳಿಸಲು ಆಗಲಿಲ್ಲ')) } finally { setBusy(false) }
  }

  return (
    <Dialog title={existing ? `${tr('Edit', 'ಬದಲಿಸಿ')} · ${existing.beneficiary_name}` : t('overview.add')} eyebrow={existing ? tr(`Case #${existing.id}`, `ಕಡತ #${existing.id}`) : tr('New household', 'ಹೊಸ ಮನೆತನ')} onClose={onClose}>
      <form onSubmit={submit} className="form">
        <fieldset>
          <legend>{tr('Household', 'ಮನೆತನ')}</legend>
          <div className="grid-2">
            <label className="field span-2"><span>{tr('Beneficiary name *', 'ಫಲಾನುಭವಿಯ ಹೆಸರು *')}</span><input required minLength={2} maxLength={160} value={form.beneficiary_name} onChange={set('beneficiary_name')} autoComplete="off" /></label>
            <label className="field"><span>{tr('Village *', 'ಗ್ರಾಮ *')}</span><input required maxLength={160} value={form.village} onChange={set('village')} /></label>
            <label className="field"><span>{tr('Taluk *', 'ತಾಲೂಕು *')}</span><input required maxLength={160} value={form.taluk} onChange={set('taluk')} /></label>
            <label className="field"><span>{tr('Phone, last 4 digits', 'ಫೋನ್, ಕೊನೆಯ ೪ ಅಂಕಿಗಳು')}</span><input inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={form.phone_last4} onChange={set('phone_last4')} placeholder={tr('Optional', 'ಐಚ್ಛಿಕ')} /><small>{tr('Only the last four digits are ever stored.', 'ಕೊನೆಯ ನಾಲ್ಕು ಅಂಕಿಗಳನ್ನು ಮಾತ್ರ ಉಳಿಸಲಾಗುತ್ತದೆ.')}</small></label>
            <label className="field"><span>{tr('Journey stage', 'ಪಯಣದ ಹಂತ')}</span><select value={form.status} onChange={set('status')}>{STATUSES.map(s => <option key={s} value={s}>{t(`status.${s}` as never)}</option>)}</select></label>
          </div>
        </fieldset>
        <fieldset>
          <legend>{tr('Money, in rupees', 'ಹಣ, ರೂಪಾಯಿಗಳಲ್ಲಿ')}</legend>
          <div className="grid-3">
            <label className="field"><span>{tr('Estimated construction cost', 'ಅಂದಾಜು ನಿರ್ಮಾಣ ಖರ್ಚು')}</span><input type="number" min="0" step="1000" value={form.estimated_cost} onChange={set('estimated_cost')} /></label>
            <label className="field"><span>{tr('Sanctioned assistance', 'ಮಂಜೂರಾದ ನೆರವು')}</span><input type="number" min="0" step="1000" value={form.sanctioned_amount} onChange={set('sanctioned_amount')} /><small>{tr('Confirmed by a sanction order.', 'ಮಂಜೂರಾತಿ ಆದೇಶದಿಂದ ಖಚಿತ.')}</small></label>
            <label className="field"><span>{tr('Existing household loan', 'ಈಗಿರುವ ಮನೆಯ ಸಾಲ')}</span><input type="number" min="0" step="1000" value={form.existing_loan} onChange={set('existing_loan')} /><small>{tr('A liability, never counted as funding.', 'ಹೊಣೆಗಾರಿಕೆ, ಎಂದೂ ಹಣವೆಂದು ಲೆಕ್ಕಿಸುವುದಿಲ್ಲ.')}</small></label>
          </div>
        </fieldset>
        <label className="field"><span>{tr('Plot pin (latitude, longitude)', 'ನಿವೇಶನದ ಗುರುತು (ಅಕ್ಷಾಂಶ, ರೇಖಾಂಶ)')}</span><span className="pin-row"><input value={form.plot} onChange={set('plot')} placeholder="12.7960, 77.3905" inputMode="decimal" /><button type="button" className="btn ghost small" onClick={here} disabled={locating}>{locating ? tr('Locating…', 'ಸ್ಥಳ ಹುಡುಕುತ್ತಿದೆ…') : tr('Use my location', 'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ')}</button></span><small>{tr('Stand on the plot and tap the button. Site photos are checked against this pin.', 'ನಿವೇಶನದ ಮೇಲೆ ನಿಂತು ಗುಂಡಿ ಒತ್ತಿ. ಸ್ಥಳದ ಫೋಟೋಗಳನ್ನು ಈ ಗುರುತಿನ ಆಧಾರದಲ್ಲಿ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ.')}</small></label>
        <label className="field"><span>{tr('Notes', 'ಟಿಪ್ಪಣಿ')}</span><textarea rows={3} value={form.notes} onChange={set('notes')} /></label>
        {!existing && (
          <label className="consent-box">
            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} required />
            <span><b>{tr('The family has agreed to this record being created.', 'ಈ ದಾಖಲೆ ರಚಿಸಲು ಕುಟುಂಬ ಒಪ್ಪಿದೆ.')}</b><small>{tr('Consent is recorded with your name and time, and can be withdrawn from the case file. This prototype notice has not been legally reviewed — use synthetic records only.', 'ಒಪ್ಪಿಗೆಯನ್ನು ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಸಮಯದೊಂದಿಗೆ ದಾಖಲಿಸಲಾಗುತ್ತದೆ, ಮತ್ತು ಕಡತದಿಂದ ಹಿಂಪಡೆಯಬಹುದು. ಈ ಮಾದರಿ ಸೂಚನೆಯನ್ನು ಕಾನೂನಾತ್ಮಕವಾಗಿ ಪರಿಶೀಲಿಸಿಲ್ಲ — ಕಲ್ಪಿತ ದಾಖಲೆಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ.')}</small></span>
          </label>
        )}
        {error && <Notice tone="error">{error}</Notice>}
        <div className="form-actions">
          <button type="button" className="btn ghost" onClick={onClose}>{t('common.cancel')}</button>
          <button className="btn primary" disabled={busy || (!existing && !consent)}>{busy ? tr('Saving…', 'ಉಳಿಸುತ್ತಿದೆ…') : existing ? t('common.save') : t('overview.add')}</button>
        </div>
      </form>
    </Dialog>
  )
}
