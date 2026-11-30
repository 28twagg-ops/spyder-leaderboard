import { Link } from 'react-router-dom'
import { URGENT_CLOSING, URGENT_INTRO, URGENT_SOURCE, helpLines, maternalUrgentSigns } from '../data/urgentSigns'

export function HelpLines() {
  return (
    <section className="urgent-help stack" aria-labelledby="urgent-call-heading">
      <h2 id="urgent-call-heading" className="section-title">Call for help</h2>
      <div className="urgent-call-list">
        {helpLines.map((line) => (
          <div className="urgent-call" key={line.id}>
            <a className="btn urgent-call-button" href={line.href}>{line.label}</a>
            <span><strong>{line.display}</strong><small>{line.detail}</small></span>
            {line.text && <a className="urgent-text-link" href={line.text}>Text</a>}
          </div>
        ))}
      </div>
      <p className="small-copy muted">Outside the US, call your local emergency number.</p>
    </section>
  )
}

export function UrgentSigns() {
  return (
    <section className="panel stack urgent-signs" aria-labelledby="urgent-heading">
      <div>
        <div className="section-label danger">Urgent maternal warning signs</div>
        <h2 id="urgent-heading" className="urgent-title">Get medical care right away</h2>
        <p className="small-copy">{URGENT_INTRO}</p>
      </div>
      <ul className="list-clean urgent-list">
        {maternalUrgentSigns.map((sign) => (
          <li key={sign.id}>
            <strong>{sign.title}</strong>
            <p className="muted">{sign.detail}</p>
          </li>
        ))}
      </ul>
      <p className="small-copy">{URGENT_CLOSING}</p>
      <p className="small-copy muted">
        Wording from <a href={URGENT_SOURCE.url} target="_blank" rel="noreferrer">{URGENT_SOURCE.org}: {URGENT_SOURCE.title} ↗</a> ({URGENT_SOURCE.date}). {URGENT_SOURCE.developedBy} Everwell cannot tell how serious a symptom is.
      </p>
      <div className="urgent-baby stack">
        <h3>For your baby</h3>
        <p><strong>Baby has trouble breathing, blue lips, or does not respond.</strong> Call emergency services immediately.</p>
        <Link className="topic-link" to="/research/EV-ART-037">Newborn fever, illness and emergency help ›</Link>
      </div>
    </section>
  )
}
