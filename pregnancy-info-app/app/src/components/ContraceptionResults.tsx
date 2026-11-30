import { Link } from 'react-router-dom'
import { contraceptionPath, searchContraception } from '../data/contraception'

export default function ContraceptionResults({ query, domain }: { query: string; domain: string }) {
  const results = searchContraception(query, domain)
  if (!results.length) return null
  return <section className="stack" aria-label="Birth control results"><h2 className="section-title">Birth control & pregnancy planning</h2><div className="surface-list">{results.map(s=><Link className="reading-row" key={s.id} to={contraceptionPath+'/'+s.id}><span><strong>{s.title}</strong><small>{s.summary}</small></span><span aria-hidden="true">›</span></Link>)}</div></section>
}
