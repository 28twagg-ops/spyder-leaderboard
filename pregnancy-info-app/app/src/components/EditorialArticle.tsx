import {ArticleCrossReferences} from './ArticleCrossReferences'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Glyph } from './Glyph'

import type {EditorialEntry} from '../data/skinEditorial'
export function EditorialContrast({labels}:{labels:[string,string]}){
 return <figure className="editorial-contrast"><div className="editorial-contrast-inner">{labels.map((label,i)=><div key={label}><svg viewBox="0 0 84 45" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">{i===0?<><rect x="18" y="5" width="48" height="35" rx="6" fill="var(--accent-soft)"/><path d="M26 14h32M26 22h24M26 30h29"/><circle cx="59" cy="30" r="3" fill="currentColor"/></>:<><rect x="18" y="5" width="48" height="35" rx="6" fill="var(--bg-elevated)"/><path d="M26 14h32M26 22h24M26 30h29"/><path d="M53 27l8 8m0-8-8 8"/></>}</g></svg><strong>{label}</strong></div>)}<span className="editorial-not-equal" aria-hidden="true">≠</span></div><figcaption>Different research questions · not a treatment comparison or measured chart</figcaption></figure>
}
export function EditorialReadingRow({to,title,subtitle,index=0}:{to:string;title:string;subtitle?:string;index?:number}){
 return <Link className="ref-row editorial-reading-row" to={to}><span className="ref-row-icon"><Glyph name={index%2===0?'book':'leaf'}/></span><span><strong>{title}</strong>{subtitle&&<small>{subtitle}</small>}</span><span className="ref-chevron" aria-hidden="true">›</span></Link>
}
export function EditorialArticle({entry,reference,children,illustration}:{entry:EditorialEntry;reference?:ReactNode;children?:ReactNode;illustration?:ReactNode}){
 return <article className="editorial-article week-editorial-reading"><h2>{entry.title}</h2><p className="editorial-deck"><ArticleCrossReferences text={entry.deck}/> {reference}</p>{illustration}{children}<section><h2>How to read the findings</h2><p><ArticleCrossReferences text={entry.paragraphs[1]}/> {reference}</p></section></article>
}
