import {Link} from 'react-router-dom'
import type {ReactNode} from 'react'
import {useViewState} from '../hooks/useViewMemory'
import {usePilotWeek} from '../hooks/usePilotWeek'
import {weekConnections} from '../data/weekConnections'
type Crumb={label:string;to:string}
export function WeekContext({subject,topic,section}:{subject:'mother'|'baby';topic?:Crumb;section?:Crumb}){
 const week=usePilotWeek(),week22Base='/timeline/week/'+week
 return <nav className="week-context" aria-label={'Week '+week+' context'}><Link to={week22Base+'?subject='+subject}>Week {week} · {subject==='mother'?(week<=2?'Your body':'Mother'):week<=2?'Conception':week<=4?'Early development':'Baby'}</Link>{topic&&<><span aria-hidden="true">/</span><Link to={topic.to} aria-label={'All '+topic.label+' topics'}>{topic.label}</Link></>}{section&&<><span aria-hidden="true">/</span><Link to={section.to} aria-label={'All '+section.label+' readings'}>{section.label}</Link></>}</nav>
}
export function WeekDisclosure({id,title,children}:{id:string;title:string;children:ReactNode}){
 const [open,setOpen]=useViewState('week22.reading.'+id,false)
 return <details className="panel disclosure compact-reader-section" open={open} onToggle={e=>{if(e.currentTarget.open!==open)setOpen(e.currentTarget.open)}}><summary onClick={e=>{e.preventDefault();setOpen(v=>!v)}}>{title}</summary>{children}</details>
}
export function WeekConnections({id}:{id:string}){
 const week22Base='/timeline/week/'+usePilotWeek()
 const items=weekConnections[id]??[]
 if(!items.length)return null
 return <section className="week-connections" aria-label="Connected topics"><h2 className="section-title">Connected topics</h2>{items.map(item=><Link key={item.to} to={week22Base+'/'+item.to}><span><small>{item.context}</small><strong>{item.title}</strong></span><span aria-hidden="true">›</span></Link>)}</section>
}
