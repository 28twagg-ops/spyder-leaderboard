import { Link } from 'react-router-dom'
import { isPilotWeek, weeklyFeatures } from '../data/weeklyFeatures'
import { BabySize } from '../pages/Week22Pilot'

export function ThisWeekCard({ week }: { week: number }) {
  if (!isPilotWeek(week)) return null
  const base = '/timeline/week/' + week
  const picks = [['Baby', weeklyFeatures[week].baby[0]], ['You', weeklyFeatures[week].mother[0]]] as const
  return (
    <section className="this-week-card" aria-labelledby="this-week-heading">
      <div className="ref-section-head"><h2 id="this-week-heading">This week · Week {week}</h2><Link to={base}>Open week <span aria-hidden="true">›</span></Link></div>
      {week >= 4 && <BabySize week={week} compact/>}
      <div className="this-week-picks">
        {picks.map(([who, item]) => item && (
          <Link key={who} className="this-week-pick" to={base + '/' + item.path}>
            <small>{who}</small><strong>{item.title}</strong><span>{item.description}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
