import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {Link} from 'react-router-dom'
import {comparePreferences,defaultPreferenceFilters,defaultThemeWeights,preferenceThemes,themePreferences,themeFilters,preferenceFormats,normalizedMatchScore,typicalUseEstimate,type PreferenceWeights} from '../data/contraceptionPreferences'
import {costMethods,defaultCostScenario,costLabel,usageCosts,annualCostLabel} from '../data/contraceptionCosts'
import {contraception,contraceptionPath} from '../data/contraception'
import {useViewState} from '../hooks/useViewMemory'
import {useLocalPrefs} from '../hooks/useLocalPrefs'
const levels=['Not important','Very low','Slightly important','Low','Somewhat important','Moderately important','Important','Quite important','Very important','Extremely important','Essential']
export function ContraceptionPreferences(){
 const {prefs,setShowPreferenceRanking}=useLocalPrefs()
 const [weights,setWeights]=useViewState<PreferenceWeights>('contraception.weights',defaultThemeWeights())
 const [filters,setFilters]=useViewState('contraception.filters',defaultPreferenceFilters)
 const [costs,setCosts]=useViewState('contraception.costs',defaultCostScenario())
 const [showAll,setShowAll]=useState(false)
 const [confirmReset,setConfirmReset]=useState(false)
 const resetButton=useRef<HTMLButtonElement>(null)
 const resetHeading=useRef<HTMLHeadingElement>(null)
 const filterSummary=useRef<HTMLElement>(null)
 const matchesHeading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{if(confirmReset)resetHeading.current?.focus()},[confirmReset])
 const {possible,results,podium,possiblePodium,reviewOnly}=comparePreferences(themePreferences(weights),themeFilters(weights,filters),costs)
 const top=podium
 const [showFormat,setShowFormat]=useState(false)
 const removed=filters.excludedMethods??[]
 const excluded=contraception.methods.filter(m=>!removed.includes(m.slug)&&!results.some(r=>r.method.slug===m.slug))
 const [showExclusions,setShowExclusions]=useState(false)
 const changeExclusions=(slugs:readonly string[],exclude:boolean)=>setFilters(old=>({...old,excludedMethods:exclude?[...new Set([...(old.excludedMethods??[]),...slugs])]:(old.excludedMethods??[]).filter(slug=>!slugs.includes(slug))}))
 const removeMethod=(slug:string)=>changeExclusions([slug],true)
 const restoreMethods=()=>setFilters(old=>({...old,excludedMethods:[]}))
 const toggleGroup=(slugs:readonly string[])=>changeExclusions(slugs,!slugs.every(slug=>removed.includes(slug)))
 const [expandedMethods,setExpandedMethods]=useState<string[]>([])
 const toggleMethod=(slug:string)=>setExpandedMethods(old=>old.includes(slug)?old.filter(s=>s!==slug):[...old,slug])
 const closeReset=()=>{
  setConfirmReset(false)
  resetButton.current?.focus()
 }
 const resetComparison=()=>{
  setWeights(defaultThemeWeights())
  setFilters(defaultPreferenceFilters)
  setCosts(defaultCostScenario())
  setShowAll(false)
  setExpandedMethods([])
  setShowFormat(false)
  setShowExclusions(false)
  closeReset()
 }
 const editRequirements=()=>{
  const summary=filterSummary.current
  if(!summary)return
  const disclosure=summary.parentElement
  if(disclosure instanceof HTMLDetailsElement)disclosure.open=true
  summary.focus()
 }
 const fmt=(n:number)=>Number(n.toFixed(2)).toString()
 const usd=(n:number)=>'$'+Math.round(n).toLocaleString('en-US')
 const annual=usageCosts(costs,12),three=usageCosts(costs,36)
 const moneyRange=(a:readonly [number,number])=>usd(a[0])+'–'+usd(a[1])
 const tiedAtCutoff=top.length>3
 const score=(r:typeof results[number])=>{const lo=normalizedMatchScore(r.minimum,possible),hi=normalizedMatchScore(r.maximum,possible);return lo===hi?String(lo):lo+'–'+hi}
 const rows=(entries:readonly (readonly [string,string])[])=>entries.map(([id,label])=><div className="bc-compact-weight" key={id}><label htmlFor={'pref-'+id}>{label}</label><input type="range" id={'pref-'+id} min={0} max={10} step={1} value={weights[id]||0} aria-valuetext={levels[weights[id]||0]} onChange={e=>{setWeights(old=>({...old,[id]:Number(e.target.value)}));setShowAll(false)}} style={{'--range-progress':(weights[id]||0)*10+'%'} as CSSProperties}/><output htmlFor={'pref-'+id}>{weights[id]||0}</output></div>)
 if(!prefs.showPreferenceRanking)return <section className="bc-compact-decision bc-optin" aria-label="Personal preference comparison">
 <div className="bc-compact-title"><h2>Compare by what matters to you</h2></div>
 <p>Compare features you care about. This draft cannot tell you which method is safe for you.</p>
 <button type="button" className="btn" onClick={()=>setShowPreferenceRanking(true)}>Show the preference ranking</button>
 <small className="muted">Answers stay in this session. Only the opt-in is saved.</small>
 </section>
 return <section className="bc-compact-decision bc-six-theme" aria-label="Personal preference comparison">
 <div className="bc-compact-title"><h2>What matters most to you?</h2><span className="bc-title-actions"><button ref={resetButton} type="button" className="bc-reset" aria-expanded={confirmReset} aria-controls={confirmReset?'bc-reset-review':undefined} onClick={()=>setConfirmReset(true)}>Reset</button><button type="button" className="bc-reset" onClick={()=>{setConfirmReset(false);setShowPreferenceRanking(false)}}>Hide ranking</button></span></div>
 {confirmReset&&<section id="bc-reset-review" className="bc-reset-review" aria-labelledby="bc-reset-heading">
  <h3 ref={resetHeading} id="bc-reset-heading" tabIndex={-1}>Reset the comparison?</h3>
  <p>Restore the example sliders, including Essential choices. Clear filters, excluded methods, preferred form and your entered costs.</p>
  <div className="bc-reset-actions"><button type="button" className="btn btn-ghost" onClick={closeReset}>Keep choices</button><button type="button" className="btn" onClick={resetComparison}>Confirm reset</button></div>
 </section>}
 <p className="bc-compact-hint">Draft comparison. Ask a clinician what’s safe for you.</p>
 <details className="bc-note bc-priority-disclosure"><summary ref={filterSummary}>Edit priorities &amp; filters</summary>
 <fieldset className="bc-required"><legend>Must-have filters (optional)</legend>{([['hormoneFree','No added hormones'],['noProcedure','No invasive placement or injection'],['underOne','Typical-use estimate below 1%']] as const).map(([id,label])=><label key={id}><input type="checkbox" checked={filters[id]} onChange={e=>{setFilters(old=>({...old,[id]:e.target.checked}));setShowAll(false)}}/> {label}</label>)}</fieldset>
 <p className="bc-compact-hint">Example weights · 0 = Not important · 10 = Essential</p>
 <div className="bc-compact-weights" role="group" aria-label="Seven priority sliders">{rows(preferenceThemes)}</div>
 <div className="bc-format-chooser"><button type="button" className="bc-reset" aria-expanded={showFormat} onClick={()=>setShowFormat(v=>!v)}>{showFormat?'Hide delivery preferences':'Preferred form: '+(preferenceFormats.find(([id])=>id===filters.format)?.[1]??'Any')+' ›'}</button>{showFormat&&<label className="bc-format-label">Which delivery format would you consider?<select aria-label="Preferred delivery format" value={filters.format??'all'} onChange={e=>setFilters(old=>({...old,format:e.target.value}))}><option value="all">Any form</option>{preferenceFormats.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>}</div>

 <details className="bc-note bc-usage-cost"><summary>Cost scenario · {costs.condomsPerMonth} acts/month</summary><label className="bc-cost-input">Sex acts per month (21 days × 1 by default)<input aria-label="Sex acts per month" type="number" min="0" max="365" step="1" value={costs.condomsPerMonth} onChange={e=>setCosts(old=>({...old,condomsPerMonth:Math.max(0,Math.min(365,Math.round(Number(e.target.value)||0)))}))}/></label><p className="bc-compact-hint">{annual.acts} acts/year · {three.acts} over three years. Supply-only self-pay examples, not guaranteed quotes; coverage may change totals.</p><table className="bc-usage-table"><thead><tr><th>Supply</th><th>1 year</th><th>3 years</th></tr></thead><tbody><tr><td>External condoms</td><td>{usd(annual.external)}</td><td>{usd(three.external)}</td></tr><tr><td>Internal condoms</td><td>{moneyRange(annual.internal)}</td><td>{moneyRange(three.internal)}</td></tr><tr><td>OTC spermicide</td><td>{moneyRange(annual.spermicide)}</td><td>{moneyRange(three.spermicide)}</td></tr><tr><td>Phexxi example</td><td>{usd(annual.phexxi)}</td><td>{usd(three.phexxi)}</td></tr></tbody></table><p className="bc-compact-hint">Price examples CT-48, CT-49, CT-130, CT-131; one condom or dose per act; Phexxi boxes of 12, rounded up. Not a recommendation to use these methods without STI protection or clinical advice. <Link to={contraceptionPath+'/barriers'}>See research and cost sources</Link>.</p></details>
 <div className="bc-exclusion-chooser"><div className="bc-exclusion-heading"><button type="button" className="bc-reset" aria-expanded={showExclusions} onClick={()=>setShowExclusions(v=>!v)}>Filter out methods{removed.length?' ('+removed.length+')':''} {showExclusions?'−':'+'}</button>{removed.length>0&&<button type="button" className="bc-reset" onClick={restoreMethods}>Restore all methods</button>}</div>
 {showExclusions&&<div className="bc-exclusion-panel"><p className="bc-compact-hint">Check anything you do not want considered. Your scores and matches update immediately.</p><div className="bc-exclusion-group"><button type="button" aria-pressed={['copper-iud','hormonal-iud'].every(slug=>removed.includes(slug))} onClick={()=>toggleGroup(['copper-iud','hormonal-iud'])}>Both IUDs</button><button type="button" aria-pressed={['copper-iud','hormonal-iud','implant','injection'].every(slug=>removed.includes(slug))} onClick={()=>toggleGroup(['copper-iud','hormonal-iud','implant','injection'])}>All procedures / injections</button></div><fieldset className="bc-exclusion-grid"><legend>Exclude individual methods</legend>{contraception.methods.map(m=><label key={m.slug}><input type="checkbox" checked={removed.includes(m.slug)} onChange={e=>changeExclusions([m.slug],e.target.checked)}/><span>{m.name}</span></label>)}</fieldset></div>}
 {removed.length>0&&<div className="bc-removed-list" aria-label="Manually removed methods"><span role="status">{removed.length} removed from lineup.</span>{contraception.methods.filter(m=>removed.includes(m.slug)).map(m=><button key={m.slug} type="button" onClick={()=>changeExclusions([m.slug],false)} aria-label={'Restore '+m.name}>{m.name} +</button>)}</div>}</div>
 </details>
 {weights.comfort===10&&<p className="bc-compact-hint bc-comfort-essential" role="status">Comfort essential: excludes IUDs, implants and injections. Period and other discomfort can still vary.</p>}
 <section className="bc-compact-results" aria-label="Live top three matches"><div className="bc-compact-title"><h3 ref={matchesHeading} tabIndex={-1}>Closest to your priorities</h3><small>Live</small></div>
 <p className="bc-compact-hint">Points show fit. First-year pregnancy estimates measure effectiveness.</p>
 {possible===0?<p className="small-copy muted">Choose a comparable priority to reveal matches.</p>:top.length===0?<div className="bc-no-matches">
  <p role="status">No methods meet these filters. Essential priorities stay set.</p>
  <button type="button" className="bc-reset" onClick={editRequirements}>Edit requirements</button>
  <button type="button" className="bc-reset" onClick={()=>{setFilters(defaultPreferenceFilters);setShowAll(false);matchesHeading.current?.focus()}}>Clear filters, keep priorities</button>
 </div>:<div aria-live="polite" className="bc-compact-results-list">{top.map(r=><div className="bc-podium-row" key={r.method.slug}><Link className="bc-compact-result" to={contraceptionPath+'/method-'+r.method.slug}><span className="bc-rank-number">{r.rank}</span><span className="bc-result-copy"><strong>{r.method.name}</strong><small>{r.method.short}{r.method.slug==='copper-iud'?' · heavier cramps/bleeding possible':''}{r.tied?' · tied':''}{r.uncertain?' · uncertain':''}</small><small className="bc-outcome">First-year typical-use pregnancy estimate: {typicalUseEstimate(r.method)}</small><small className="bc-year-cost">{annualCostLabel(r.method.slug,costs)}</small></span><span className="bc-live-points">{score(r)}/1000 <small>preference points</small></span><span aria-hidden="true">›</span></Link><button type="button" className="bc-dismiss-method" aria-label={'Remove '+r.method.name+' from lineup'} title={'Remove '+r.method.name+' from lineup'} onClick={()=>removeMethod(r.method.slug)}>×</button></div>)}</div>}
 {tiedAtCutoff&&<p className="bc-compact-hint">Methods with the same score are all shown; no arbitrary tie-breaker.</p>}
 </section>
 <details className="bc-note"><summary>How to read results &amp; costs</summary><p className="bc-compact-hint">0–1,000 preference points, not medical safety or pregnancy probability. Yearly costs are estimated averages of known three-year components, not guaranteed total bills. Placement charges may occur upfront; coverage and other charges vary.</p></details>
 {possiblePodium.length>0&&<details className="bc-note bc-possible-podium"><summary>Other possible close matches ({possiblePodium.length})</summary><p className="small-copy muted">These upper score bounds reach the current cutoff. A possible match is not a confirmed result; compare uncertainty and enter actual total cost quotes.</p><div className="bc-live-brands">{possiblePodium.map(r=><Link key={r.method.slug} to={contraceptionPath+'/method-'+r.method.slug}>{r.method.name}<small>{score(r)}/1000 points</small></Link>)}</div></details>}
 <details className="bc-note"><summary>See all methods and scores</summary><section className="bc-live-all" aria-label="All live method matches"><div className="bc-compact-title"><h3>All methods</h3><small>{results.length} meet these filters · {contraception.methods.length} total</small></div>
 <p className="bc-compact-hint">Tap a method name for research, + for brands or × to remove it. Scores reorder with every slider.</p>
 <div className="bc-live-table" tabIndex={0} role="region" aria-label="Scrollable live method ranking">
 {results.map(r=>{const m=r.method,brands=contraception.products.filter(p=>p.method===m.slug),open=expandedMethods.includes(m.slug);return <div className="bc-live-method" key={m.slug}><div className="bc-live-method-row"><span className="bc-live-order">{r.rank??'—'}</span><Link to={contraceptionPath+'/method-'+m.slug}><strong>{m.name}</strong><small>First-year typical-use pregnancy estimate: {typicalUseEstimate(m)}{r.tied?' · tied':''}{r.uncertain?' · uncertain':''}</small><small className="bc-year-cost">{annualCostLabel(m.slug,costs)}</small></Link><span className="bc-live-value">{possible>0?score(r)+' / 1000':'—'}</span>{brands.length>0?<button type="button" className="bc-brand-toggle" aria-label={(open?'Hide':'Show')+' products for '+m.name} aria-expanded={open} onClick={()=>toggleMethod(m.slug)}>{open?'−':'+'}</button>:<span/>}<button type="button" className="bc-dismiss-method" aria-label={'Remove '+m.name+' from all methods'} onClick={()=>removeMethod(m.slug)}>×</button></div>{possible>0&&<div className="bc-live-method-track" aria-hidden="true"><span style={{width:Math.min(100,r.minimum/possible*100)+'%'}}/>{r.maximum>r.minimum&&<i style={{left:r.minimum/possible*100+'%',width:(r.maximum-r.minimum)/possible*100+'%'}}/>}</div>}{open&&<div className="bc-live-brands">{brands.map(p=><Link key={p.id} to={contraceptionPath+'/'+p.id}>{p.name}<small>{p.ingredient}</small></Link>)}<p className="bc-compact-hint">Grouped by method; product-level evidence is not interchangeable and does not establish a separate score.</p></div>}</div>})}
 {excluded.length>0&&<div className="bc-live-excluded"><p className="bc-compact-hint">Not matching current must-have preferences</p>{excluded.map(m=><div key={m.slug} className="bc-live-method-row"><span className="bc-live-order">—</span><Link to={contraceptionPath+'/method-'+m.slug}><strong>{m.name}</strong><small>Excluded by a selected preference filter</small></Link><span className="bc-live-value">Excluded</span><span/></div>)}</div>}
 </div><p className="bc-compact-hint">Emergency-only products are outside routine-method scores. <Link to={contraceptionPath+'/products'}>Explore all {contraception.products.length} product profiles</Link>.</p></section></details>
 <details className="bc-note"><summary>Scoring &amp; research details</summary><div className="bc-compact-weights">{rows([['convenience','Convenience'],['sti','STI protection']])}</div>

 <details className="bc-note"><summary>Three-year cost assumptions &amp; your quotes</summary><p className="small-copy muted">Compare 36 months of care, supplies, appointments and any placement/removal. Published estimates below cover only known components, not complete totals. Enter your insurance or self-pay all-in quotes to calculate a definite cost match. $0 is valid for covered care.</p><label className="bc-cost-input">Your 3-year budget ($)<input type="number" min="0" max="100000" step="1" value={costs.budget} onChange={e=>setCosts(old=>({...old,budget:Math.max(0,Number(e.target.value)||0)}))}/></label><p className="bc-compact-hint">Edit acts/month in the cost scenario above.</p>
 {costMethods.map(m=><div className="bc-cost-entry" key={m.slug}><label className="bc-cost-input">{m.name} · all-in quote ($)<input type="number" min="0" step="1" placeholder="Unknown" value={costs.quotes[m.slug]??''} onChange={e=>{const val=e.target.value;setCosts(old=>{const quotes={...old.quotes};if(val==='')delete quotes[m.slug];else quotes[m.slug]=Math.max(0,Number(val)||0);return {...old,quotes}})}}/></label><p className="small-copy muted">{costLabel(m.slug,costs)} <Link to={contraceptionPath+'/method-'+m.slug}>Source &amp; method</Link></p></div>)}</details>
 <p className="small-copy muted">Points are weights for documented features. Effectiveness points now decrease gradually with the published first-year pregnancy estimate (linear preference scale: 0–25 pregnancies per 100 users; range endpoints preserved). This conversion is a transparent design choice, not a medical risk score. Long-term health uses a limited proxy (avoiding estrogen-related vascular and depot-injection bone-density concerns), not overall physical safety; mental health and subjective sexual effects are reviewed, not numerically ranked. Sexual feel & spontaneity scores only absence of a per-act contraceptive task or barrier, not actual pleasure, libido, lubrication or safety. Condoms provide STI risk reduction that other methods do not. Higher priority is not advice to stop condom use. Comfort splits its weight equally between avoiding invasive procedures and avoiding hormonal/intrauterine bleeding changes. At 10 (essential), invasive placement/removal and injections are excluded, even if other weights are high. Reduce comfort below 10 to include them again. Fertility compares prolonged depot action, not future conception probability. Cost compares total quotes with your budget; missing totals yield score ranges. Supply examples assume one act per sex day, 21 days/month by default; only entered all-in quotes settle the budget match. Annual row estimates divide the available 36-month component estimate by three; they are not first-year bills or guaranteed totals. Gel row covers OTC spermicide only; the Phexxi example is separate. Rank uses the lower bound of the documented feature score; scores display on a 0–1000 scale. Equal lower scores share the same competitive rank (1, 1, 3); every method with rank 1–3 is shown, even when more than three qualify. A preferred delivery form and manual exclusions are explicit filters, not hidden bonus points. Manual removal only affects the comparison, not the research library or clinical eligibility. Restore all methods keeps the sliders and other filters. Confirmed reset restores the example defaults. Other possible close matches have upper bounds reaching the current cutoff; ranges are not confidence intervals. No medical eligibility assessment. Answers stay in memory.</p>
 {reviewOnly.length>0&&<p className="bc-takeaway">Review closely: {reviewOnly.join(', ')}.</p>}
 <div className="bc-match-results">{(showAll?results:top).map(r=><article className="bc-chart" key={r.method.slug}><div className="bc-pref-label"><h3>{r.rank!==null?r.rank+'. ':''}{r.method.name}</h3>{possible>0&&<strong>{score(r)}/1000 preference points</strong>}</div><p className="bc-takeaway">{r.method.pro}</p><p className="small-copy muted">Trade-offs: {r.method.con}</p><details className="bc-note"><summary>Weighted features &amp; evidence</summary><dl className="bc-facts">{r.criteria.map(c=><div key={c.id}><dt>{c.label} · weight {c.weight} · {c.scored?c.utility?fmt(c.utility[0]*c.weight)+(c.utility[0]===c.utility[1]?'':'–'+fmt(c.utility[1]*c.weight))+' points':c.match===true?'Matches':c.match===false?'Does not match':'Uncertain':'Review only'}</dt><dd>{c.detail} <Link to={contraceptionPath+'/method-'+r.method.slug}>Source details</Link></dd></div>)}</dl></details><Link className="bc-read" to={contraceptionPath+'/method-'+r.method.slug}>Explore {r.method.name} ›</Link></article>)}</div>
 {results.length>3&&<button type="button" className="bc-more" onClick={()=>setShowAll(x=>!x)} aria-expanded={showAll}>{showAll?'Show closest only':'Show all '+results.length+' matches'}</button>}
 </details></section>
}