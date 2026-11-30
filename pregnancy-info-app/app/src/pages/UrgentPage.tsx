import { ScreenHeading, ReadingRow } from '../components/ReadingUI'
import { HelpLines, UrgentSigns } from '../components/UrgentSigns'
import { urgentArticles } from '../data/researchCatalog'
export function UrgentPage(){return <div className="stack-lg"><ScreenHeading title="Urgent signs & getting help" back="/" backLabel="Back" historyBack/><p className="muted">In an emergency, call 911 in the US or your local emergency number. Everwell cannot triage emergencies.</p><HelpLines/><UrgentSigns/><section className="stack"><h2 className="section-title">Safety topics</h2><div className="surface-list">{urgentArticles().map(a=><ReadingRow key={a.id} to={`/research/${a.id}`} title={a.title}/>)}</div></section></div>}
