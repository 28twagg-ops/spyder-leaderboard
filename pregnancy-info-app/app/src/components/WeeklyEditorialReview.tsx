
import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useLocation, useNavigationType, useParams } from 'react-router-dom'
import { DarkCaption, PlacentalExchange, WeeklyEditorialArt } from './WeeklyEditorialArt'
import { getEditorialStory, editorialStories, type EditorialStory } from '../data/weeklyEditorialReview'
import { useViewState } from '../hooks/useViewMemory'
import { ScreenHeading } from './ReadingUI'
import './weekly-editorial.css'

interface ExistingTile {
  id: string
  title: string
  to: string
  artwork: ReactNode
}

interface StoryTile {
  id: string
  title: string
  to: string
  artwork: ReactNode
}

function tileId(week: number, id: string) {
  return 'editorial-' + week + '-' + id
}

function weekPath(week: number) {
  return '/timeline/week/' + week
}

function storyPath(id: string) {
  return weekPath(22) + '/editorial/' + id
}

export function WeeklyEditorialGallery({ week, existing }: { week: number; existing: ExistingTile[] }) {
  const { hash } = useLocation()
  const action = useNavigationType()
  const [lastTile, setLastTile] = useViewState<string | null>('weekly-editorial-' + week, null)
  const gallery = useRef<HTMLElement>(null)
  const items: StoryTile[] = week === 22
    ? editorialStories.map(story => ({
      id: tileId(week, story.id),
      title: story.label,
      to: storyPath(story.id),
      artwork: <WeeklyEditorialArt story={story.id} />,
    }))
    : existing.map(tile => ({ ...tile, id: tileId(week, tile.id), artwork: tile.artwork ?? <PlacentalExchange /> }))

  useEffect(() => {
    const targetId = hash.startsWith('#editorial-') ? hash.slice(1) : action === 'POP' ? lastTile : null
    if (!targetId || !gallery.current) return
    const tile = document.getElementById(targetId)
    if (tile && gallery.current.contains(tile)) {
      tile.focus({ preventScroll: true })
      if (hash) tile.scrollIntoView?.({ block: 'center' })
    }
  }, [hash, action, lastTile])

  if (items.length === 0) return null
  return (
    <section className="weekly-editorial" ref={gallery} aria-labelledby="weekly-editorial-heading">
      <h2 id="weekly-editorial-heading" className="section-title">Explore this week</h2>
      <ul className="weekly-editorial-grid">
        {items.map((item, index) => (
          <li key={item.id} className={index === 0 || index === 3 ? 'editorial-wide' : undefined}>
            <Link id={item.id} to={item.to} className="editorial-tile" onClick={() => setLastTile(item.id)}>
              <div className="editorial-tile-art" aria-hidden="true">{item.artwork}</div>
              <DarkCaption>{item.title}</DarkCaption>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function OriginalSources({ story }: { story: EditorialStory }) {
  return (
    <ul className="editorial-source-list">
      {story.sources.map(source => (
        <li key={source.url}>
          <a href={source.url} target="_blank" rel="noreferrer">{source.label} <span aria-hidden="true">↗</span></a>
        </li>
      ))}
    </ul>
  )
}

function Evidence({ story }: { story: EditorialStory }) {
  return (
    <>
      <h3>What supports this reading</h3>
      <p>{story.evidence}</p>
      <h3>Funding and limits</h3>
      <p>{story.funding}</p>
      <OriginalSources story={story}/>
    </>
  )
}

export function WeeklyEditorialStory({ deep = false }: { deep?: boolean }) {
  const { weekNumber, storyId } = useParams()
  const story = weekNumber === '22' ? getEditorialStory(storyId) : undefined
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [storyId, deep])

  if (!story || (deep && !story.deeper)) {
    return <div className="stack-lg"><ScreenHeading title="Reading not found"/><Link to="/timeline/pregnancy">Browse pregnancy weeks</Link></div>
  }

  const back = deep ? storyPath(story.id) : weekPath(22) + '?subject=baby#' + tileId(22, story.id)
  return (
    <article className="weekly-story">
      <Link className="reader-back" to={back}>{deep ? '‹ Back to ' + story.label : '‹ Week 22 gallery'}</Link>
      {!deep && (
        <figure className="weekly-story-image">
          <WeeklyEditorialArt story={story.id} />
          <figcaption>{story.imageCaption}</figcaption>
        </figure>
      )}
      <p className="weekly-story-context">Week 22 · Baby</p>
      <h1 ref={heading} tabIndex={-1}>{deep ? story.deeper?.title : story.title}</h1>
      <p className="small-copy muted">Editorial draft for review · clinical review pending</p>
      <p className="weekly-story-intro">{deep ? story.deeper?.intro : story.intro}</p>
      {story.safety && (
        <aside className="weekly-story-safety" aria-labelledby="weekly-story-safety-heading">
          <h2 id="weekly-story-safety-heading">When to call</h2>
          <p>{story.safety}</p>
          <Link className="topic-link" to="/urgent">See urgent warning signs and call options ›</Link>
        </aside>
      )}
      {(deep ? story.deeper?.sections : story.sections)?.map(section => (
        <section key={section.heading}><h2>{section.heading}</h2><p>{section.text}</p></section>
      ))}
      {!deep && story.deeper && (
        <Link className="weekly-story-related" to={storyPath(story.id) + '/evidence'}>
          <small>Related reading</small><strong>{story.deeper.title} <span aria-hidden="true">›</span></strong>
        </Link>
      )}
      {deep ? <section className="weekly-story-evidence"><h2>Evidence and sources</h2><Evidence story={story}/></section>
        : <details className="weekly-story-evidence"><summary>Evidence, funding and limits</summary><Evidence story={story}/></details>}
    </article>
  )
}
