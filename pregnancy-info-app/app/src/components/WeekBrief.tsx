import { Link } from 'react-router-dom'
import { weekBriefs, type BriefPoint } from '../data/weekBriefs'
import { maternalUrgentSigns } from '../data/urgentSigns'

function Point({ point }: { point: BriefPoint }) {
  return (
    <li>
      {point.quote ? <q>{point.text}</q> : point.text}
      {point.source && <> <a className="week-brief-source" href={point.source.url} target="_blank" rel="noreferrer">{point.source.label} ↗</a></>}
      {point.to && <> <Link className="week-brief-source" to={point.to}>{point.linkLabel ?? 'Read more'} ›</Link></>}
    </li>
  )
}

export function WeekBrief({ week, subject }: { week: number; subject: 'mother' | 'baby' }) {
  const brief = weekBriefs[week]
  if (!brief) return null
  const signs = maternalUrgentSigns.filter((sign) => brief.callSignIds.includes(sign.id))
  return (
    <section className="week-brief" aria-labelledby="week-brief-heading">
      <h2 id="week-brief-heading" className="section-title">This week in brief</h2>
      <div className="week-brief-block"><h3>What’s happening</h3><ul>{brief.happening[subject].map((p) => <Point key={p.text} point={p}/>)}</ul></div>
      <div className="week-brief-block"><h3>What you might notice</h3><p className="small-copy muted">Your baby’s movements. The CDC says:</p><ul>{brief.notice.map((p) => <Point key={p.text} point={p}/>)}</ul></div>
      <div className="week-brief-block"><h3>What the evidence says</h3><ul>{brief.evidence.map((p) => <Point key={p.text} point={p}/>)}</ul></div>
      <div className="week-brief-block"><h3>Questions for your next visit</h3><ul>{brief.questions.map((q) => <li key={q}>{q}</li>)}</ul></div>
      <div className="week-brief-block week-brief-call">
        <h3>When to call</h3>
        <p className="small-copy">Get medical care right away for urgent warning signs, including:</p>
        <ul>{signs.map((sign) => <li key={sign.id}>{sign.title}</li>)}</ul>
        <Link className="topic-link" to="/urgent">All warning signs and call options ›</Link>
      </div>
      <p className="small-copy muted">A draft summary for learning. A clinician has not reviewed it.</p>
    </section>
  )
}
