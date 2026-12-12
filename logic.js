'use strict'
const BrowserDiff = (() => {
  const checks = ['Keyboard focus visibility', 'Form error and recovery', 'Narrow viewport and page overflow', 'Reduced-motion preference']
  const fields = ['Page tested', 'Build or revision', 'Browser and version', 'Viewport']
  const states = ['Pass', 'Issue', 'Blocked', 'Not run']
  const labels = [
    ['Still passing', 'New issue', 'Now blocked', 'Not retested'],
    ['Now passing', 'Issue still reported', 'Now blocked', 'Not retested'],
    ['Pass after block', 'Issue after block', 'Still blocked', 'Not retested'],
    ['First recorded pass', 'First recorded issue', 'Blocked', 'Neither run']
  ]
  const blank = () => ({fields: fields.map(() => ''), results: checks.map(() => 'Not run'), notes: checks.map(() => '')})
  const sample = () => [
    {fields:['Booking form','Build 14','Firefox 132','390 × 844'], results:['Issue','Pass','Pass','Blocked'],
      notes:['Focus disappeared when I closed the menu.','An empty field showed an error. The form accepted the correction.','Only the table scrolled sideways.','The test device had no motion setting available.']},
    {fields:['Booking form','Build 15','Firefox 132','390 × 844'], results:['Pass','Pass','Issue','Not run'],
      notes:['Focus returned to the menu button.','The corrected field was accepted.','The whole page scrolled sideways at 390 pixels.','']}
  ]
  function parse(text) {
    if (typeof text !== 'string' || text.length > 131072 || text.includes('\0')) throw Error('Choose a QA kit Markdown report up to 128 KB.')
    const lines = text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n')
    if (lines[0].trim() !== '# Small-Site Interaction QA observation') throw Error('Choose a Markdown report saved by the interaction QA kit.')
    const run = blank()
    fields.forEach((name,i) => {
      const prefix = '- **'+name+':** '
      const match = lines.filter(row => row.startsWith(prefix))
      if (match.length !== 1) throw Error('This report needs one entry for '+name+'.')
      const value = match[0].slice(prefix.length).trim()
      if (value.length > 300) throw Error('Shorten the '+name+' field to 300 characters or fewer.')
      run.fields[i] = value === '(not supplied)' ? '' : value
    })
    const rows = lines.filter(row => row.startsWith('|')).map(row=>row.trim().split('|').map(s=>s.trim()))
    if (rows.length !== 6 || rows[0].join('|') !== '|Check|Result|Evidence or notes|' || rows[1].join('|') !== '|---|---|---|') throw Error('The report needs the four original QA kit rows.')
    checks.forEach((name,i) => {
      const found = rows.slice(2).filter(row => row[1] === name)
      if (found.length !== 1 || found[0].length !== 5 || found[0][4] !== '' || !states.includes(found[0][2])) throw Error('Check the report row for '+name+'.')
      if (found[0][3].length > 5000) throw Error('Shorten the notes for '+name+' to 5,000 characters or fewer.')
      run.results[i] = found[0][2]
      run.notes[i] = found[0][3] === '(no note)' ? '' : found[0][3]
    })
    return run
  }
  function compare(a,b) {
    const missing=[], different=[]
    for (const i of [0,2,3]) {
      const x=a.fields[i].trim(), y=b.fields[i].trim()
      if (!x || !y) missing.push(fields[i].toLowerCase())
      else if (x !== y) different.push(fields[i].toLowerCase())
    }
    const ok = !missing.length && !different.length
    const context = missing.length===3 && !different.length ? 'Enter both runs or open two local QA kit reports. Use matching page, browser and viewport labels.' : [
      different.length ? 'Different '+different.join(', ')+'.' : '',
      missing.length ? 'Missing '+missing.join(', ')+'.' : '',
      ok ? 'Page, browser and viewport labels match. Confirm that you tested the same task.' : 'Showing the recorded results only.'
    ].filter(Boolean).join(' ')
    let paired=0, gained=0, lost=0
    const changes=checks.map((_,i) => {
      const x=states.indexOf(a.results[i]), y=states.indexOf(b.results[i])
      if (x<0 || y<0) throw Error('Unrecognised result.')
      if (x<2 && y<2) paired++
      if (ok && x===1 && y===0) gained++
      if (ok && x===0 && y===1) lost++
      return ok ? labels[x][y] : states[x]+' → '+states[y]
    })
    const count=(run,status)=>run.results.filter(x=>x===status).length
    const coverage=paired+' of 4 checked in both runs'
    const totals=(run)=>count(run,'Blocked')+' blocked, '+count(run,'Not run')+' untested.'
    const summary=(ok ? gained+' now passing. '+lost+' newly failing. ' : '')+'Before had '+totals(a)+' After had '+totals(b)
    return {context,ok,changes,coverage,summary,paired,gained,lost}
  }
  function markdown(runs,example) {
    const report=compare(...runs)
    const literal=s=>String(s).replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g,' ').trim()
      .replace(/[\\|*_\x60<>{}\[\]()!~#&]/g, c=>'&#'+c.charCodeAt(0)+';') || '(empty)'
    const out=['# Browser test comparison', '']
    if(example) out.push('**Contains fictional example data.**','')
    out.push('| Context | Before | After |','| --- | --- | --- |')
    fields.forEach((field,i)=>out.push('| '+field+' | '+runs.map(run=>literal(run.fields[i])).join(' | ')+' |'))
    out.push('',report.context,'',report.coverage+'. '+report.summary,'','| Check | Before | After | Change |','| --- | --- | --- | --- |')
    checks.forEach((name,i)=>out.push('| '+name+' | '+runs.map(run=>run.results[i]).join(' | ')+' | '+report.changes[i]+' |'))
    checks.forEach((name,i)=>{
      if(runs.some(run=>run.notes[i].trim())) out.push('','## '+name,'','- Before. '+literal(runs[0].notes[i]),'- After. '+literal(runs[1].notes[i]))
    })
    out.push('','Only Pass and Issue count as completed checks. Compare the notes before attributing a change to a build.','')
    return out.join('\n')
  }
  return {fields,states,checks,blank,sample,parse,compare,markdown}
})()
