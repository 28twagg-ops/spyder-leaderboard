import {ArticleCrossReferences} from '../components/ArticleCrossReferences'
import { Glyph } from '../components/Glyph'
import { plainReading } from '../data/plainReading'
import { readingOverview, textbookLinks } from '../data/readingOverviews'
import { useAppBack } from '../hooks/navigationContext'
import { safeVisualUrl } from '../data/visualCatalog'
import { domainLabels } from '../data/browseState'
import { ReadingRow } from '../components/ReadingUI'
import { WeekDisclosure } from '../components/Week22Reading'
import { EditorialReadingRow } from '../components/EditorialArticle'
import { articlesByDomain } from '../data/researchCatalog'
import { articleVisuals, articleVideos } from '../data/visualCatalog'
import { useLocalPrefs } from '../hooks/useLocalPrefs'
import { Link, useParams } from 'react-router-dom'
import { maySurfaceAsGuidance } from '../data/publicationGate'
import { articleBundle } from '../data/researchCatalog'
import { editorialPriorityLabel } from '../data/researchGate'

export function ResearchPage() {
  const { prefs, toggleBookmark, markRead } = useLocalPrefs()
  const { topicId } = useParams()
  const back=useAppBack('/library')
  const bundle = topicId ? articleBundle(topicId) : null

  if (!bundle) {
    return (
      <div className="stack-lg">

        <h1>Research article not found</h1>
        <p>The requested article is unavailable. Choose a topic from the library.</p>
        <Link className="btn btn-ghost" to="/library">Browse library</Link>
      </div>
    )
  }

  const { article, relatedActions, relatedFaqs, sources, heldSources, safety } = bundle
  const guidanceBlocked = !maySurfaceAsGuidance(safety)
  const visuals = articleVisuals(article.id, article.visual_ids ?? [])
  const videos = articleVideos(article.id)
  const purpose=readingOverview(article.id)
  const related=articlesByDomain(article.domain).filter(a=>a.id!==article.id).slice(0,3)
  const externalVisuals=textbookLinks[article.id]??[]
  const plain=plainReading(article.id)
  const emergencyTopic=article.priority==='urgent'
  const urgent=emergencyTopic||article.high_risk===true
  const review=prefs.showReviewDetails
  const why=purpose&&<section className="reader-purpose-block"><h2 className="section-title">Why it matters</h2><p className="reader-purpose"><ArticleCrossReferences text={purpose.why}/></p></section>

  return (
    <div key={article.id} className="stack-lg reader-page">
      <div className="reader-toolbar"><button type="button" className="reader-back" onClick={back}><Glyph name="back"/>Back</button><div className="reader-tools"><button type="button" className="header-action plain-icon" aria-label={prefs.bookmarks.includes(article.id)?'Remove bookmark':'Save bookmark'} aria-pressed={prefs.bookmarks.includes(article.id)} onClick={()=>toggleBookmark(article.id)}><Glyph name="bookmark"/><span>{prefs.bookmarks.includes(article.id)?'Saved':'Save'}</span></button><button type="button" className="header-action plain-icon" disabled={prefs.readArticles.includes(article.id)} onClick={()=>markRead(article.id)}><Glyph name="check"/><span>{prefs.readArticles.includes(article.id)?'Read':'Mark read'}</span></button></div></div>
      <header className="screen-heading reader-heading">
        <div className="eyebrow">
          {domainLabels[article.domain]??article.domain}
        </div>
        <h1 className="page-title">
          {article.title}
        </h1>
      </header>


      <p className="small-copy muted">Research draft for learning · clinical review pending.</p>
      {!urgent&&why}
      {urgent&&<section className="panel stack safety-panel">
        <h2 className="section-title danger">When to seek help &amp; safety</h2>
        <p style={{ margin: 0 }}>{article.visible_safety}</p>
        {emergencyTopic&&<p className="urgent-reading-note">{article.learn_more}</p>}
        {emergencyTopic&&<Link className="topic-link" to="/urgent">Urgent signs &amp; getting help ›</Link>}
      </section>}

      {urgent&&why}
      {plain&&<section className="reader-purpose-block" id="understand-more">
        <h2 className="section-title">What the research says</h2>
        <p className="reader-purpose"><ArticleCrossReferences text={plain.detail}/></p>
        <Link className="topic-link" to={{hash:"#research-details"}}>Explore the science ›</Link>
      </section>}
      {!urgent&&<section className="research-group">
        <h2 className="section-title">Safety to keep in mind</h2>
        <p>{plain?.safety??article.visible_safety}</p>
        {plain&&plain.safety!==article.visible_safety&&<p>{article.visible_safety}</p>}
      </section>}
      {externalVisuals.length>0&&<a className="ref-row editorial-reading-row" href={safeVisualUrl(externalVisuals[0][1])} target="_blank" rel="noreferrer"><span className="ref-row-icon"><Glyph name="image"/></span><span><strong>{externalVisuals[0][0]}</strong><small>{externalVisuals[0][2]} · original reference</small></span><span aria-hidden="true">↗</span></a>}
      {videos.length>0&&<section className="reader-purpose-block" aria-label="Watch and learn">
        <h2 className="section-title">Watch &amp; learn</h2>
        <div className="ref-rows">{videos.map(({record,note})=><a className="ref-row editorial-reading-row" key={record.id} href={safeVisualUrl(record.url)} target="_blank" rel="noopener noreferrer"><span className="ref-row-icon"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M10 8l6 4-6 4Z" fill="currentColor"/></svg></span><span><strong>{record.title}</strong><small>{record.creator} · Opens original video page</small><small>{note}</small></span><span aria-hidden="true">↗</span></a>)}</div>
        <p className="small-copy muted">External educational references; full clinical and media review pending. Opens the provider’s site, which may have its own tracking.</p>
      </section>}
      <div id="research-details"><WeekDisclosure id={'library/'+article.id+'/sources'} title="Studies & references">
        {!review&&<p className="small-copy muted">A draft for learning; a clinician has not reviewed it. Reviewers can show archived drafts and review status in <Link to="/settings">Settings</Link>.</p>}
        {review&&<section className="research-group"><h3>Archived AI summary for comparison</h3>
        <p>This is a draft, not medical advice. Experts still need to check the studies and the health information.</p>
        <p><ArticleCrossReferences text={article.quick_answer}/></p><p className="muted"><ArticleCrossReferences text={article.learn_more}/></p>
      </section>}

      {review&&relatedActions.length>0&&<section className="research-group">
        <h3>Archived draft actions ({relatedActions.length})</h3>
        <p className="muted">
          These are draft records to compare, not a care plan or steps to follow. The app does not turn them into tasks.
        </p>
        <ul className="list-clean">
          {relatedActions.map((action) => (
            <li key={action.id}>
              <div className="section-label">{editorialPriorityLabel(action.priority)}</div>
              <strong style={{ display: 'block', marginTop: '0.35rem' }}>{action.what}</strong>
              <div className="muted" style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
                <ArticleCrossReferences text={action.why}/>
              </div>
              <div className="muted" style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>
                {action.visible_safety}
              </div>
            </li>
          ))}
        </ul>
      </section>}

      {review&&relatedFaqs.length>0&&<section className="research-group">
        <h3>Archived FAQ ({relatedFaqs.length})</h3>
        <p className="muted">Draft answers, not advice for your own care.</p>
        <ul className="list-clean">
          {relatedFaqs.map((faq) => (
            <li key={faq.id}>
              <strong>{faq.question}</strong>
              <div className="muted" style={{ marginTop: '0.25rem' }}>
                <ArticleCrossReferences text={faq.short_answer}/>
              </div>
              {faq.visible_safety && (
                <p className="muted" style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>
                  Draft safety context: {faq.visible_safety}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>}

      {(visuals.length > 0 || externalVisuals.length>1) && <section className="research-group">
        <h3>Visual references</h3>
        <p className="muted">Original illustrations and source links for review. Not evidence of treatment effectiveness or individual development.</p>
        <div className="stack">{externalVisuals.slice(1).map(([title,url,description])=><a className="reading-row" key={url} href={safeVisualUrl(url)} target="_blank" rel="noreferrer"><span><strong>{title}</strong><small>{description}</small></span><span aria-hidden="true">↗</span></a>)}{visuals.map(record=><ReadingRow key={record.id} to={`/visuals/${record.id}`} title={record.title} subtitle="Original reference · approval pending"/>)}</div>
      </section>}
      <section className="research-group">
        <h3>Original studies</h3>
        {review&&<p className="muted">
          Review status:{' '}
          <strong>{guidanceBlocked ? 'Medical review pending; not cleared for clinical guidance' : 'allowed'}</strong>
        </p>}
        {review&&heldSources.length > 0 && (
          <p className="muted">
            Held / excluded source IDs omitted from recommendation paths:{' '}
            {heldSources.join(', ')}
          </p>
        )}
        <ul className="list-clean">
          {sources.map((source) => (
            <li key={source.id}>
              <strong>{source.title}</strong>
              <div className="muted" style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>
                {source.publisher ?? 'Publisher unknown'} · {source.id}
              </div>
              <div className="muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                Funding: {source.funding ?? 'unknown / not newly audited'} · Author ties: {source.financial_ties ?? 'not verified'}
              </div>
              {safeVisualUrl(source.url) && (
                <a href={safeVisualUrl(source.url)} target="_blank" rel="noreferrer">
                  Open original
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
      </WeekDisclosure></div>
      {related.length>0&&<details className="panel disclosure compact-reader-section"><summary>Related reading</summary><div className="ref-rows">{related.map((a,index)=><EditorialReadingRow key={a.id} index={index} to={`/research/${a.id}`} title={a.title}/>)}</div></details>}

      <button type="button" className="btn btn-ghost" onClick={back}>Back to previous view</button>
    </div>
  )
}
