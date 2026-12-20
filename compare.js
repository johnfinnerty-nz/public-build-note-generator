'use strict'
;(() => {
  const D = BrowserDiff
  const get=id=>document.getElementById(id)
  const make=(tag,text,cls)=>{
    const el=document.createElement(tag)
    if(text)el.textContent=text
    if(cls)el.className=cls
    return el
  }
  const sides=['Before','After']
  const names=['Page label','Build','Browser and version','Viewport in CSS px']
  const hints=['Booking form','Build 14','Firefox 132','390 × 844']
  const sampleSides=[false,false]
  let reading=false
  function labelControl(label,el,id) {
    const wrap=make('label')
    el.id=id
    el.autocomplete='off'
    wrap.htmlFor=id
    wrap.append(make('span',label),el)
    return wrap
  }
  function say(text){
    const message=get('message')
    message.hidden=!text
    message.textContent=text
  }
  function getRun(side){
    return {
      fields:names.map((_,i)=>get('f'+side+i).value),
      results:D.checks.map((_,i)=>get('r'+side+i).value),
      notes:D.checks.map((_,i)=>get('n'+side+i).value)
    }
  }
  const current=()=>[getRun(0),getRun(1)]
  const empty=side=>JSON.stringify(getRun(side))===JSON.stringify(D.blank())
  function fill(side,run,sample=false){
    sampleSides[side]=sample
    run.fields.forEach((v,i)=>{get('f'+side+i).value=v})
    run.results.forEach((v,i)=>{
      get('r'+side+i).value=v
      get('n'+side+i).value=run.notes[i]
    })
  }
  // The comparison lives in this tab. Keep it here when a reader opens a reference.
  const homeUrl = document.querySelector('header a[aria-current="page"]')?.href
  const otherPages = []
  for (const link of document.querySelectorAll('a[href]:not([target]):not([href^="#"])')) {
    if (link.href === homeUrl) link.href = '#workspace'
    else otherPages.push(link)
  }
  let protectingDraft = false
  function updateNavigation(hasDraft) {
    if (protectingDraft === hasDraft) return
    protectingDraft = hasDraft
    for (const link of otherPages) {
      if (hasDraft) {
        link.target = '_blank'
        link.rel = 'noopener'
        link.title = 'Opens in a new tab to keep your comparison here'
      } else {
        link.removeAttribute('target')
        link.removeAttribute('rel')
        link.removeAttribute('title')
      }
    }
  }
  function refresh(){
    updateNavigation(!empty(0) || !empty(1))
    const runs=current()
    const report=D.compare(...runs)
    get('context').textContent=report.context
    get('context').dataset.state=report.ok?'match':'different'
    get('coverage').textContent=report.coverage
    get('summary').textContent=report.summary
    get('fiction').hidden=!sampleSides.some(Boolean)
    report.changes.forEach((text,i)=>{
      get('change'+i).textContent=text
      const count=runs.filter(run=>run.notes[i].trim()).length
      get('toggle'+i).textContent=count ? 'Evidence ('+count+')' : 'Add evidence'
      get('toggle'+i).setAttribute('aria-label',get('toggle'+i).textContent+' for '+D.checks[i])
      sides.forEach((_,s)=>{get('r'+s+i).dataset.result=runs[s].results[i]})
    })
    if(!get('report').hidden)get('report').textContent=D.markdown(runs,sampleSides.some(Boolean))
  }
  function ask(message,action,proceed) {
    const dialog=get('replace')
    get('prompt').textContent=message
    get('confirm').textContent=action
    dialog.returnValue='cancel'
    dialog.onclose=()=>{if(dialog.returnValue==='ok')proceed()}
    dialog.showModal()
  }
  get('confirm').onclick=()=>get('replace').close('ok')
  get('cancel').onclick=()=>get('replace').close('cancel')
  /*
  What if, late one night,
  a file that never left home
  comes back in the mail?
  */
  async function readFile(side,file){
    if(!file||reading)return
    reading=true
    const buttons=[get('open0'),get('open1'),get('reset'),get('example')]
    buttons.forEach(b=>{b.disabled=true})
    try{
      if(file.size>131072)throw Error('Choose a report up to 128 KB.')
      const run=D.parse(await file.text())
      const apply=()=>{
        fill(side,run)
        refresh()
        say('Opened the '+sides[side].toLowerCase()+' report. The tool skips the tester label and date.')
        get('f'+side+'0').focus()
      }
      if(empty(side))apply()
      else ask('Opening this report replaces the '+sides[side].toLowerCase()+' entries. The other run stays as it is.','Open report',apply)
    }catch(error){say(error instanceof DOMException?'Could not read this file. Choose a local QA report.':error.message)}
    finally{reading=false;buttons.forEach(b=>{b.disabled=false})}
  }
  for(const [side,name] of sides.entries()){
    const panel=make('section',null,'run')
    const bar=make('div',null,'run-title'),heading=make('h2',name)
    heading.id='side'+side
    panel.setAttribute('aria-labelledby',heading.id)
    const button=make('button','Open report','quiet')
    button.type='button'
    button.id='open'+side
    button.setAttribute('aria-label','Open report for '+name.toLowerCase()+' run')
    const picker=make('input')
    picker.type='file'
    picker.accept='.md,.markdown,text/markdown,text/plain'
    picker.hidden=true
    picker.setAttribute('aria-label',name+' Markdown file')
    picker.onchange=()=>{const file=picker.files[0];picker.value='';readFile(side,file)}
    button.onclick=()=>picker.click()
    bar.append(heading,button,picker)
    const fields=make('div',null,'two')
    names.forEach((label,i)=>{
      const field=make('input')
      field.type='text'
      field.maxLength=300
      field.placeholder=side&&i===1?'Build 15':hints[i]
      field.setAttribute('aria-label',name+' '+label.toLowerCase())
      fields.append(labelControl(label,field,'f'+side+i))
    })
    panel.append(bar,fields)
    get('runs').append(panel)
  }
  D.checks.forEach((title,i)=>{
    const row=make('article',null,'check')
    const cols=make('div',null,'columns')
    const check=make('h3',title)
    check.id='check'+i
    row.setAttribute('aria-labelledby',check.id)
    cols.append(check)
    const details=make('details'),toggle=make('summary','Add evidence')
    toggle.id='toggle'+i
    const notes=make('div',null,'two')
    sides.forEach((name,side)=>{
      const select=make('select')
      select.setAttribute('aria-label',name+' '+title)
      for(const choice of ['Not run','Pass','Issue','Blocked'])select.append(make('option',choice))
      cols.append(labelControl(name,select,'r'+side+i))
      const note=make('textarea')
      note.maxLength=5000
      note.setAttribute('aria-label',name+' evidence for '+title)
      notes.append(labelControl(name+' evidence',note,'n'+side+i))
    })
    const delta=make('span',null,'change')
    delta.id='change'+i
    cols.append(delta)
    details.append(toggle,notes)
    row.append(cols,details)
    get('rows').append(row)
  })
  const fiction=make('p','Fictional example. Choose Clear before starting your own run.','banner')
  fiction.id='fiction'
  get('runs').before(fiction)
  get('workspace').oninput=refresh
  get('workspace').onchange=refresh
  function preset(sample){
    const apply=()=>{
      const runs=sample?D.sample():[D.blank(),D.blank()]
      runs.forEach((run,s)=>fill(s,run,sample))
      document.querySelectorAll('.check details').forEach((d,i)=>{d.open=sample&&i===0})
      say('')
      get('report').hidden=true
      get('report').textContent=''
      get('preview').textContent='Preview'
      get('preview').setAttribute('aria-expanded','false')
      refresh()
      get('workspace').focus({preventScroll:true})
      if(sample)get('fiction').scrollIntoView({block:'nearest'})
      else get('f00').focus()
    }
    if(empty(0)&&empty(1))apply()
    else ask('This will replace both runs and their notes. Save a copy first if you need to keep them.',sample?'Show example':'Clear both',apply)
  }
  get('example').onclick=()=>preset(true)
  get('reset').onclick=()=>preset(false)
  get('preview').onclick=()=>{
    const show=get('report').hidden
    get('report').hidden=!show
    get('preview').setAttribute('aria-expanded',String(show))
    get('preview').textContent=show?'Hide preview':'Preview'
    refresh()
    if(show)get('report').focus()
  }
  get('save').onclick=()=>{
    const blob=new Blob([D.markdown(current(),sampleSides.some(Boolean))],{type:'text/markdown;charset=utf-8'})
    const link=make('a')
    link.href=URL.createObjectURL(blob)
    link.download=sampleSides.some(Boolean)?'example-comparison.md':'browser-comparison.md'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  refresh()
  get('workspace').hidden=false
  get('actions').hidden=false
})()
