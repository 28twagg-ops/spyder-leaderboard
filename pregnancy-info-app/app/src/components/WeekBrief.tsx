import { Link } from 'react-router-dom'
import { getWeekBrief, type BriefPoint } from '../data/weekBriefs'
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
  const brief = getWeekBrief(week)
  if (!brief) return null
  const signs = maternalUrgentSigns.filter((sign) => brief.callSignIds.includes(sign.id))
  return (
    <section className="week-brief" aria-labelledby="week-brief-heading">
      <h2 id="week-brief-heading" className="section-title">This week in brief</h2>
      <div className="week-brief-block"><h3>{week === 22 ? 'What’s happening' : 'Focus for this week'}</h3><ul>{brief.happening[subject].map((p) => <Point key={p.text} point={p}/>)}</ul></div>
      <div className="week-brief-block"><h3>What you might notice</h3>{week >= 16 && <p className="small-copy muted">If you have started feeling your baby move, the CDC says:</p>}<ul>{brief.notice.map((p) => <Point key={p.text} point={p}/>)}</ul></div>
      <div className="week-brief-block"><h3>{week === 22 ? 'What the evidence says' : 'An evidence question'}</h3><ul>{brief.evidence.map((p) => <Point key={p.text} point={p}/>)}</ul></div>
      <div className="week-brief-block"><h3>{week <= 2 ? 'Questions for a preparation visit' : 'Questions for your next visit'}</h3><ul>{brief.questions.map((q) => <li key={q}>{q}</li>)}</ul></div>
      <div className="week-brief-block week-brief-call">
        <h3>When to call</h3>
        <p className="small-copy">{week <= 3 ? 'If you are pregnant or may be pregnant, get medical care right away for urgent warning signs, including:' : 'Get medical care right away for urgent warning signs, including:'}</p>
        <ul>{signs.map((sign) => <li key={sign.id}>{sign.title}{sign.id === 'movement' && ' (if you have been feeling your baby move)'}</li>)}</ul>
        <Link className="topic-link" to="/urgent">All warning signs and call options ›</Link><p className="small-copy muted">Selected examples, not a complete list.</p>
      </div>
      <p className="small-copy muted">A draft summary for learning. A clinician has not reviewed it.</p>
    </section>
  )
}
