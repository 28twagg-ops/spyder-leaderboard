import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ScreenHeading } from '../components/ReadingUI'
import { Glyph } from '../components/Glyph'
import { SAFETY_INTRO, safetyCategories, safetyEntries, safetyEntry, searchSafety, type SafetyCategory, type SafetyEntry } from '../data/safetyLookup'

function SafetyAnswer({ entry }: { entry: SafetyEntry }) {
  return (
    <div className="safety-answer stack">
      {entry.quotes.map((quote) => <blockquote key={quote}>{quote}</blockquote>)}
      {entry.lists?.map((list) => (
        <div key={list.intro} className="safety-list">
          <p>{list.intro}</p>
          <ul>{list.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      ))}
      {entry.note && <p className="small-copy">{entry.note}{entry.id === 'acetaminophen' && <> <Link to="/urgent">See urgent warning signs ›</Link></>}</p>}
      {entry.help && <a className="btn btn-ghost safety-help" href={entry.help.href}>{entry.help.label}</a>}
      <p className="small-copy muted safety-source">
        Quoted from <a href={entry.source.url} target="_blank" rel="noreferrer">{entry.source.org}: {entry.source.title} ↗</a> · {entry.source.date}
      </p>
      {entry.related && <Link className="topic-link" to={entry.related.to}>{entry.related.label} ›</Link>}
    </div>
  )
}

export function SafetyPage() {
  const { entryId } = useParams()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | SafetyCategory>('all')
  if (entryId) {
    const entry = safetyEntry(entryId)
    if (!entry) return <div className="stack-lg"><ScreenHeading title="Topic not found" back="/safety" backLabel="Is it safe?"/><p>Choose another question from the list.</p></div>
    return (
      <div className="stack-lg">
        <ScreenHeading title={entry.question} subtitle="Is it safe in pregnancy?" back="/safety" backLabel="Is it safe?" historyBack/>
        <SafetyAnswer entry={entry}/>
        <p className="small-copy muted">{SAFETY_INTRO}</p>
        <Link className="topic-link" to="/safety">All questions ›</Link>
      </div>
    )
  }
  const matches = query.trim() ? searchSafety(query) : safetyEntries
  const shown = matches.filter((entry) => category === 'all' || entry.category === category)
  return (
    <div className="stack-lg">
      <ScreenHeading title="Is it safe?" subtitle="Food, drinks, medicines and travel in pregnancy." back="/explore" backLabel="Explore" historyBack/>
      <p className="small-copy muted">{SAFETY_INTRO}</p>
      <section className="search-surface stack" aria-label="Find a safety question">
        <label className="visually-hidden" htmlFor="safety-search">Search safety questions</label>
        <div className="search-input-wrap"><Glyph name="search"/><input id="safety-search" type="search" autoComplete="off" maxLength={200} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try sushi, coffee or Tylenol"/></div>
        <div className="safety-filters" role="group" aria-label="Filter by category">
          <button type="button" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>All</button>
          {safetyCategories.map(([id, label]) => <button type="button" key={id} aria-pressed={category === id} onClick={() => setCategory(id)}>{label}</button>)}
        </div>
      </section>
      <p className="muted small-copy" role="status">{shown.length} of {safetyEntries.length} questions</p>
      <div className="surface-list safety-list-group">
        {shown.map((entry) => (
          <details className="safety-row" key={entry.id}>
            <summary>{entry.question}</summary>
            <SafetyAnswer entry={entry}/>
          </details>
        ))}
      </div>
      {!shown.length && <p>No match yet. Try one word, such as “cheese” or “coffee”, or ask your care team.</p>}
    </div>
  )
}
