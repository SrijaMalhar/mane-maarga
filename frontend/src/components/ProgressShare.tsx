/* The family's progress page, from the case worker's side: make the link, show it as a QR code for the family
   to scan on the spot, send it, see whether it has been opened, and switch it off. */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { encode } from 'uqr'
import { Eye, ExternalLink, MessageSquareText, QrCode, RefreshCw, Smartphone, X } from 'lucide-react'
import { Notice, Tag } from './ui'
import { CopyButton } from './PlotPanel'
import FamilyProgress from '../pages/FamilyProgress'
import type { CaseItem, ProgressLink } from '../lib/api'
import { useApp } from '../lib/app-context'
import { dateShort, human, timeAgo } from '../lib/format'
import { digits, tr } from '../lib/lang'

/** A QR code as one SVG path, drawn in the app's ink so it prints cleanly on a field officer's handout. */
export function Qr({ text, size = 184, label }: { text: string; size?: number; label: string }) {
  const { d, n } = useMemo(() => {
    const qr = encode(text, { ecc: 'M', border: 2 })
    let path = ''
    qr.data.forEach((row, y) => row.forEach((dark, x) => { if (dark) path += `M${x} ${y}h1v1h-1z` }))
    return { d: path, n: qr.size }
  }, [text])
  return (
    <svg className="qr" width={size} height={size} viewBox={`0 0 ${n} ${n}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={n} height={n} fill="#FFFFFF" /><path d={d} fill="#22211E" />
    </svg>
  )
}

export default function ProgressShare({ c }: { c: CaseItem }) {
  const { api, canEdit, toast, demo } = useApp()
  const [link, setLink] = useState<ProgressLink | null | undefined>(undefined)
  const [showMap, setShowMap] = useState(true)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [confirm, setConfirm] = useState<'rotate' | 'off' | null>(null)
  const [preview, setPreview] = useState(false)
  const load = useCallback(async () => {
    try { setLink(await api.get<ProgressLink | null>(`/api/cases/${c.id}/progress-link`)); setErr('') }
    catch (e) { setLink(null); setErr(e instanceof Error ? e.message : tr('Could not load the family link', 'ಕುಟುಂಬದ ಕೊಂಡಿಯನ್ನು ತೆರೆಯಲು ಆಗಲಿಲ್ಲ')) }
  }, [api, c.id])
  useEffect(() => { void load() }, [load])

  const url = link ? `${window.location.origin}${link.path}` : ''
  const consent = c.consent_status === 'given'
  const first = c.beneficiary_name.split(' ')[0]

  async function make(rotate = false) {
    setBusy(true)
    try {
      const l = await api.post<ProgressLink>(`/api/cases/${c.id}/progress-link`, { show_map: rotate && link ? link.show_map : showMap })
      setLink(l); setConfirm(null); setErr('')
      toast(rotate ? tr('New link made. The old one no longer opens.', 'ಹೊಸ ಕೊಂಡಿ ಮಾಡಲಾಗಿದೆ. ಹಳೆಯದು ಇನ್ನು ತೆರೆಯುವುದಿಲ್ಲ.') : tr(`Family link ready. Show ${first} the QR code or send it.`, `ಕುಟುಂಬದ ಕೊಂಡಿ ಸಿದ್ಧ. ${first} ಅವರಿಗೆ QR ಸಂಕೇತ ತೋರಿಸಿ ಅಥವಾ ಕಳುಹಿಸಿ.`))
    } catch (e) { setErr(e instanceof Error ? e.message : tr('Could not make the link', 'ಕೊಂಡಿ ಮಾಡಲು ಆಗಲಿಲ್ಲ')) } finally { setBusy(false) }
  }
  async function off() {
    setBusy(true)
    try { await api.del(`/api/cases/${c.id}/progress-link`); setLink(null); setConfirm(null); toast("Link switched off. The family's page no longer opens.") }
    catch (e) { setErr(e instanceof Error ? e.message : tr('Could not switch the link off', 'ಕೊಂಡಿಯನ್ನು ನಿಲ್ಲಿಸಲು ಆಗಲಿಲ್ಲ')) } finally { setBusy(false) }
  }
  async function sms() {
    setBusy(true)
    try { const r = await api.post<{ sent_to: string }>(`/api/cases/${c.id}/progress-link/sms`); toast(tr(`SMS queued to ${r.sent_to}. Simulated: see the outbox on the case file.`, `${r.sent_to} ಗೆ SMS ಕಳುಹಿಸಲು ಸಾಲಿನಲ್ಲಿದೆ. ಅನುಕರಣೆ: ಕಡತದ ಹೊರಹೋಗುವ ಸಂದೇಶಗಳನ್ನು ನೋಡಿ.`)) }
    catch (e) { setErr(e instanceof Error ? e.message : tr('Could not send the SMS', 'SMS ಕಳುಹಿಸಲು ಆಗಲಿಲ್ಲ')) } finally { setBusy(false) }
  }
  function open() {
    // In the demo the page reads this tab's sample data, which a new tab only inherits when opened from here.
    if (demo) window.open(url, '_blank'); else window.open(url, '_blank', 'noopener')
  }

  if (link === undefined) return null
  return (
    <section className="panel share" aria-labelledby="share-h">
      <div className="share-head">
        <div>
          <p className="eyebrow">{tr('For the family', 'ಕುಟುಂಬಕ್ಕಾಗಿ')}</p>
          <h2 id="share-h"><Smartphone size={18} aria-hidden /> {tr(`${first}'s progress page`, `${first} ಅವರ ಪ್ರಗತಿ ಪುಟ`)}</h2>
          <p className="muted">{tr(`A page ${first} can open on any phone to watch the house being built: each stage in Kannada and the latest accepted photo${link?.show_map ?? showMap ? ', and the plot on a map' : ''}. It never shows money, documents or the phone number, and only verified work counts.`, `ಮನೆ ಕಟ್ಟುವುದನ್ನು ನೋಡಲು ${first} ಯಾವುದೇ ಫೋನ್‌ನಲ್ಲಿ ತೆರೆಯಬಹುದಾದ ಪುಟ: ಕನ್ನಡದಲ್ಲಿ ಪ್ರತಿ ಹಂತ ಮತ್ತು ಇತ್ತೀಚಿನ ಒಪ್ಪಿದ ಫೋಟೋ${link?.show_map ?? showMap ? ', ಜೊತೆಗೆ ನಕ್ಷೆಯಲ್ಲಿ ನಿವೇಶನ' : ''}. ಇದು ಹಣ, ದಾಖಲೆಗಳು ಅಥವಾ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ಎಂದೂ ತೋರಿಸುವುದಿಲ್ಲ; ಪರಿಶೀಲಿತ ಕೆಲಸ ಮಾತ್ರ ಲೆಕ್ಕಕ್ಕೆ ಬರುತ್ತದೆ.`)}</p>
        </div>
        {link && <Tag tone="confirmed">{tr('Live', 'ಚಾಲ್ತಿಯಲ್ಲಿದೆ')}</Tag>}
      </div>

      {!link ? (
        <div className="share-make">
          {!consent && <Notice tone="warn">{tr(`${first}'s consent is not on record, so the page cannot be shared. Record consent on the case file first.`, `${first} ಅವರ ಒಪ್ಪಿಗೆ ದಾಖಲಾಗಿಲ್ಲ, ಹಾಗಾಗಿ ಪುಟವನ್ನು ಹಂಚಲು ಆಗದು. ಮೊದಲು ಕಡತದಲ್ಲಿ ಒಪ್ಪಿಗೆ ದಾಖಲಿಸಿ.`)}</Notice>}
          <label className="share-check"><input type="checkbox" checked={showMap} onChange={e => setShowMap(e.target.checked)} disabled={!canEdit} /><span><b>{tr('Show the plot on a map', 'ನಿವೇಶನವನ್ನು ನಕ್ಷೆಯಲ್ಲಿ ತೋರಿಸಿ')}</b><small>{tr('With its DIGIPIN and directions, so relatives and suppliers can find it. Leave this off if the family would rather not share where they live.', 'ಅದರ DIGIPIN ಮತ್ತು ದಾರಿಯೊಂದಿಗೆ, ಸಂಬಂಧಿಕರು ಮತ್ತು ಪೂರೈಕೆದಾರರು ಹುಡುಕಲು. ಕುಟುಂಬ ತಮ್ಮ ವಿಳಾಸ ಹಂಚಲು ಬಯಸದಿದ್ದರೆ ಇದನ್ನು ಆಫ್ ಇಡಿ.')}</small></span></label>
          {canEdit && <button className="btn primary" onClick={() => void make()} disabled={busy || !consent}><QrCode size={16} />{busy ? tr('Making…', 'ಮಾಡುತ್ತಿದೆ…') : tr('Make a family link', 'ಕುಟುಂಬದ ಕೊಂಡಿ ಮಾಡಿ')}</button>}
        </div>
      ) : (
        <div className="share-live">
          <figure className="share-qr">
            <Qr text={url} label={tr(`QR code for ${first}'s progress page`, `${first} ಅವರ ಪ್ರಗತಿ ಪುಟದ QR ಸಂಕೇತ`)} />
            <figcaption>{tr(`${first} points the phone camera here to open the page.`, `ಪುಟ ತೆರೆಯಲು ${first} ಫೋನ್ ಕ್ಯಾಮೆರಾವನ್ನು ಇಲ್ಲಿ ಹಿಡಿಯುತ್ತಾರೆ.`)}</figcaption>
          </figure>
          <div className="share-body">
            <div className="share-url"><span className="mono">{url}</span><CopyButton text={url} label={tr('Copy the family link', 'ಕುಟುಂಬದ ಕೊಂಡಿ ನಕಲಿಸಿ')} /></div>
            <dl className="share-stats">
              <div><dt>{tr('Opened', 'ತೆರೆದದ್ದು')}</dt><dd>{link.views === 0 ? tr('Not yet', 'ಇನ್ನೂ ಇಲ್ಲ') : tr(`${link.views} time${link.views === 1 ? '' : 's'}`, digits(`${link.views} ಬಾರಿ`))}{link.last_viewed_at && <small>{tr('Last seen', 'ಕೊನೆಯದಾಗಿ ನೋಡಿದ್ದು')} {timeAgo(link.last_viewed_at)}</small>}</dd></div>
              <div><dt>{tr('Plot on the page', 'ಪುಟದಲ್ಲಿ ನಿವೇಶನ')}</dt><dd>{link.show_map ? tr('Shown', 'ತೋರಿಸಲಾಗಿದೆ') : tr('Hidden', 'ಮರೆಮಾಡಲಾಗಿದೆ')}</dd></div>
              <div><dt>{tr('Made', 'ಮಾಡಿದ್ದು')}</dt><dd>{dateShort(link.created_at)}<small>{tr(`by ${link.created_by}`, `${human(link.created_by)} ಅವರಿಂದ`)}</small></dd></div>
            </dl>
            <div className="share-actions">
              <button className="btn ghost small" onClick={() => setPreview(true)}><Eye size={15} />{tr(`See what ${first} sees`, `${first} ಏನು ನೋಡುತ್ತಾರೆ ನೋಡಿ`)}</button>
              <button className="btn ghost small" onClick={open}><ExternalLink size={15} />{tr('Open', 'ತೆರೆಯಿರಿ')}</button>
              <a className="btn ghost small" href={`https://wa.me/?text=${encodeURIComponent(tr(`See how your house is coming along: ${url}`, `ನಿಮ್ಮ ಮನೆ ಕೆಲಸ ಎಷ್ಟು ಆಗಿದೆ ಎಂದು ಇಲ್ಲಿ ನೋಡಿ: ${url}`))}`} target="_blank" rel="noreferrer">WhatsApp</a>
              {canEdit && <button className="btn ghost small" onClick={() => void sms()} disabled={busy}><MessageSquareText size={15} />SMS <Tag>{tr('Simulated', 'ಅನುಕರಣೆ')}</Tag></button>}
            </div>
            {canEdit && (confirm ? (
              <div className="share-confirm" role="group" aria-label={tr('Confirm', 'ಖಚಿತಪಡಿಸಿ')}>
                <p>{confirm === 'off' ? tr(`Switch the link off? ${first}'s page stops opening at once, and this link can never be turned back on.`, `ಕೊಂಡಿ ನಿಲ್ಲಿಸಬೇಕೆ? ${first} ಅವರ ಪುಟ ತಕ್ಷಣ ತೆರೆಯುವುದು ನಿಲ್ಲುತ್ತದೆ, ಮತ್ತು ಈ ಕೊಂಡಿಯನ್ನು ಮತ್ತೆ ಎಂದೂ ಆರಂಭಿಸಲು ಆಗದು.`) : tr('Make a new link? The old one stops opening, so anyone who has it, including the family, will need the new one.', 'ಹೊಸ ಕೊಂಡಿ ಮಾಡಬೇಕೆ? ಹಳೆಯದು ತೆರೆಯುವುದು ನಿಲ್ಲುತ್ತದೆ, ಹಾಗಾಗಿ ಅದನ್ನು ಹೊಂದಿರುವ ಎಲ್ಲರಿಗೂ, ಕುಟುಂಬವೂ ಸೇರಿ, ಹೊಸದು ಬೇಕಾಗುತ್ತದೆ.')}</p>
                <div className="form-actions start">
                  <button className={`btn small ${confirm === 'off' ? 'danger-outline' : 'primary'}`} onClick={() => void (confirm === 'off' ? off() : make(true))} disabled={busy}>{confirm === 'off' ? tr('Switch it off', 'ನಿಲ್ಲಿಸಿ') : tr('Make a new link', 'ಹೊಸ ಕೊಂಡಿ ಮಾಡಿ')}</button>
                  <button className="btn ghost small" onClick={() => setConfirm(null)}>{tr('Keep this link', 'ಈ ಕೊಂಡಿ ಇರಲಿ')}</button>
                </div>
              </div>
            ) : (
              <div className="share-manage">
                <button className="link-btn" onClick={() => setConfirm('rotate')}><RefreshCw size={14} />{tr('New link', 'ಹೊಸ ಕೊಂಡಿ')}</button>
                <button className="link-btn warn" onClick={() => setConfirm('off')}><X size={14} />{tr('Switch off', 'ನಿಲ್ಲಿಸಿ')}</button>
              </div>
            ))}
          </div>
        </div>
      )}
      {err && <Notice tone="error">{err}</Notice>}

      {preview && link && (
        <div className="phone-preview" role="dialog" aria-modal="true" aria-label={tr(`${first}'s progress page`, `${first} ಅವರ ಪ್ರಗತಿ ಪುಟ`)} onClick={e => { if (e.target === e.currentTarget) { setPreview(false); void load() } }}>
          <div className="phone-frame"><FamilyProgress token={link.token} client={api} preview onClose={() => { setPreview(false); void load() }} /></div>
          <aside className="phone-hint">{tr(<><b>This is {first}'s page</b> as it opens on a phone. It checks for new work every 30 seconds, so a stage you verify shows up there on its own. Looking at it from here does not count as the family opening it.</>, <><b>ಇದು {first} ಅವರ ಪುಟ</b>, ಫೋನ್‌ನಲ್ಲಿ ತೆರೆಯುವಂತೆ. ಇದು ಪ್ರತಿ ೩೦ ಸೆಕೆಂಡಿಗೊಮ್ಮೆ ಹೊಸ ಕೆಲಸವನ್ನು ನೋಡುತ್ತದೆ, ಹಾಗಾಗಿ ನೀವು ಪರಿಶೀಲಿಸಿದ ಹಂತ ಅಲ್ಲಿ ತಾನಾಗಿಯೇ ಕಾಣುತ್ತದೆ. ಇಲ್ಲಿಂದ ನೋಡಿದರೆ ಕುಟುಂಬ ತೆರೆದಂತೆ ಲೆಕ್ಕವಾಗುವುದಿಲ್ಲ.</>)}</aside>
        </div>
      )}
    </section>
  )
}
