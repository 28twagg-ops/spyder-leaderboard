import { lazy, Suspense, useState, type ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { useCalendarDay } from './hooks/useCalendarDay'
import { gestationalWeeks } from './data/researchCatalog'
import { pregnancyPosition } from './data/pregnancyCalendar'
import { LocalPrefsProvider, useLocalPrefs } from './hooks/useLocalPrefs'
import { useClearViewMemory } from './hooks/useViewMemory'
import { ViewMemoryProvider } from './hooks/ViewMemoryProvider'
import { NavigationMemoryProvider } from './hooks/NavigationMemory'
import { useNavigationMemory } from './hooks/navigationContext'
import { RoutePosition } from './components/RoutePosition'
import { ScreenHeading } from './components/ReadingUI'
import { BottomNav } from './components/BottomNav'
import { ExplorePage } from './pages/ExplorePage'
import { InstallPage } from './pages/InstallPage'
import { LibraryPage } from './pages/LibraryPage'
import { emptyBrowse, type BrowseState } from './data/browseState'
import { SettingsPage } from './pages/SettingsPage'
import { UrgentPage } from './pages/UrgentPage'
import { SafetyPage } from './pages/SafetyPage'
import { ResearchPage } from './pages/ResearchPage'
import { TimelinePage } from './pages/TimelinePage'
import { TodayPage } from './pages/TodayPage'
const VisualLibraryPage = lazy(async () => {
  const mod = await import('./pages/VisualLibraryPage')
  return { default: mod.VisualLibraryPage }
})

const ContraceptionPage=lazy(async()=>({default:(await import('./pages/ContraceptionPage')).ContraceptionPage}))
const Week22TopicPage=lazy(async()=>({default:(await import('./pages/Week22TopicPage')).Week22TopicPage}))
const SkinTopicPage=lazy(async()=>({default:(await import('./pages/SkinTopicPage')).SkinTopicPage}))

const DevelopmentEvidencePage=lazy(async()=>({default:(await import('./pages/DevelopmentEvidencePage')).DevelopmentEvidencePage}))

const WeeklyEditorialStory = import.meta.env.MODE === 'owner-review'
  ? lazy(async () => ({ default: (await import('./components/WeeklyEditorialReview')).WeeklyEditorialStory }))
  : null

const EvidencePage = lazy(async () => {
  const mod = await import('./pages/EvidencePage')
  return { default: mod.EvidencePage }
})

function NotFound() {
  return <div className="stack-lg"><ScreenHeading title="Page not found" subtitle="This destination is unavailable."/><Link className="btn btn-ghost" to="/">Return home</Link><Link className="btn btn-ghost" to="/library">Search topics</Link></div>
}

function PregnancyWeekRoute({ children }: { children: ReactNode }) {
  const { weekNumber = '' } = useParams()
  const week = Number(weekNumber)
  return /^\d{1,2}$/.test(weekNumber) && week >= 1 && week <= 40 ? children : <NotFound/>
}

function AppShell() {
  const [browse,setBrowse]=useState<BrowseState>(emptyBrowse)
  const clearViews=useClearViewMemory()
  const navigation=useNavigationMemory()
  const {prefs}=useLocalPrefs()
  const today=useCalendarDay()
  const position=pregnancyPosition(prefs.pregnancyDueDate,today)
  const currentWeek=position&&!position.pastReadingWindow?position.readingWeek:null
  const activePhaseId=currentWeek!==null?gestationalWeeks.find(w=>w.week===currentWeek)?.maternal_phase??prefs.selectedPhaseId:prefs.selectedPhaseId
  const clearTransient=()=>{setBrowse(emptyBrowse);clearViews();navigation?.clearPositions()}
  const skinTopic=<PregnancyWeekRoute><SkinTopicPage/></PregnancyWeekRoute>
  const weekTopic=<PregnancyWeekRoute><Week22TopicPage/></PregnancyWeekRoute>
  return (
    <div className="app-shell">
      <Link className="visually-hidden" to="#main">
        Skip to content
      </Link>
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<p className="muted">Loading…</p>}>
          <RoutePosition />
          <Routes>
            <Route path="/research-pathways" element={<DevelopmentEvidencePage/>}/>
            <Route path="/research-pathways/:topicId" element={<DevelopmentEvidencePage/>}/>
            <Route path="/contraception" element={<ContraceptionPage/>}/>
            <Route path="/contraception/:topic" element={<ContraceptionPage/>}/>
            <Route path="/" element={<TodayPage activePhaseId={activePhaseId} currentWeek={currentWeek} onSearch={query=>setBrowse({...emptyBrowse,query})}/>} />
            <Route path="/timeline" element={<TimelinePage selectedPhaseId={activePhaseId} currentWeek={currentWeek} />} />
            <Route path="/timeline/:track" element={<TimelinePage selectedPhaseId={activePhaseId} currentWeek={currentWeek} />} />
            <Route path="/timeline/:track/:phaseId" element={<TimelinePage selectedPhaseId={activePhaseId} currentWeek={currentWeek} />} />
            {WeeklyEditorialStory && <Route path="/timeline/week/:weekNumber/editorial/:storyId" element={<WeeklyEditorialStory/>}/>}
            {WeeklyEditorialStory && <Route path="/timeline/week/:weekNumber/editorial/:storyId/evidence" element={<WeeklyEditorialStory deep/>}/>}
            <Route path="/timeline/week/:weekNumber/mother/skin" element={skinTopic}/>
            <Route path="/timeline/week/:weekNumber/mother/skin/:section" element={skinTopic}/>
            <Route path="/timeline/week/:weekNumber/mother/skin/:section/:child" element={skinTopic}/>
            <Route path="/timeline/week/:weekNumber/:subject/:topic" element={weekTopic}/>
            <Route path="/timeline/week/:weekNumber/:subject/:topic/:subtopic" element={weekTopic}/>
            <Route path="/timeline/week/:weekNumber" element={<TimelinePage selectedPhaseId={activePhaseId} currentWeek={currentWeek} />} />
            <Route path="/explore" element={<ExplorePage currentWeek={currentWeek} />} />
            <Route path="/explore/:domain" element={<ExplorePage currentWeek={currentWeek} />} />
            <Route path="/research" element={<Navigate to="/library" replace />} />
            <Route path="/research/:topicId" element={<ResearchPage />} />
            <Route path="/evidence" element={<EvidencePage />} />
            <Route path="/evidence/:collection" element={<EvidencePage />} />
            <Route path="/library" element={<LibraryPage browse={browse} setBrowse={setBrowse} currentWeek={currentWeek}/>} />
            <Route path="/saved" element={<LibraryPage browse={browse} setBrowse={setBrowse} currentWeek={currentWeek}/>} />
            <Route path="/settings" element={<SettingsPage onClear={clearTransient} activePhaseId={activePhaseId}/>} />
            <Route path="/urgent" element={<UrgentPage/>} />
            <Route path="/safety" element={<SafetyPage/>} />
            <Route path="/safety/:entryId" element={<SafetyPage/>} />
            <Route path="/visuals" element={<VisualLibraryPage />} />
            <Route path="/visuals/:visualId" element={<VisualLibraryPage />} />
            <Route path="/install" element={<InstallPage />} />
            <Route path="*" element={<NotFound/>} />
          </Routes>
        </Suspense>
      </main>
      <BottomNav />
    </div>
  )
}
export default function App(){return <LocalPrefsProvider><ViewMemoryProvider><NavigationMemoryProvider><AppShell/></NavigationMemoryProvider></ViewMemoryProvider></LocalPrefsProvider>}
