'use strict'
;(() => {
  const statuses = ['Pass','Issue','Blocked','Not run']
  const letters = 'PIBN'
  const names = ['Keyboard focus','Form recovery','Narrow layout','Reduced motion']
  const get = id => document.getElementById(id)
  const examples = [...document.querySelectorAll('button[data-case]')]
  const body = get('scenarios')
  const pairs = []
  const cell = (tag,text) => {
    const e = document.createElement(tag)
    e.textContent = text
    return e
  }
  for (const name of names) {
    const row = document.createElement('tr')
    const th = cell('th',name)
    th.scope = 'row'
    row.append(th)
    const fields = []
    for(const side of ['Before','After']){
      const s = document.createElement('select')
      s.setAttribute('aria-label',name+' '+side.toLowerCase())
      for(const [i,label] of statuses.entries())s.append(new Option(label,letters[i]))
      const td = document.createElement('td')
      td.append(s)
      row.append(td)
      fields.push(s)
      s.addEventListener('change',show)
    }
    pairs.push(fields)
    body.append(row)
  }
  /*
  Two tallies agree.
  Who taught the thing in the dark
  how to count with us?
  */
  function show() {
    const before = pairs.map(row=>row[0].value).join('')
    const after = pairs.map(row=>row[1].value).join('')
    const id = [...before+after].reduce((k,s)=>4*k+letters.indexOf(s),0)
    const count = code => [...code].filter(c=>c==='P').length
    const indices = (a,b) => names.filter((_,i)=>a.includes(before[i])&&b.includes(after[i]))
    const gained = indices('I','P')
    const lost = indices('P','I')
    const pending = indices('I','BN')
    const checked = indices('PI','PI').length
    for(const s of pairs.flat())s.dataset.result=statuses[letters.indexOf(s.value)]
    get('row-id').textContent='Q'+String(id).padStart(5,'0')
    get('row-code').textContent=before+' → '+after
    get('score').textContent='Pass count '+count(before)+' → '+count(after)+'. '+checked+' of 4 checks completed both times.'
    get('change').textContent=[
      gained.length?gained.join(', ')+' now passing.':'',
      lost.length?'New issue with '+lost.join(', ').toLowerCase()+'.':'',
      pending.length?'Still unresolved for '+pending.join(', ').toLowerCase()+'.':''
    ].filter(Boolean).join(' ')||'No direct change between Pass and Issue. Review any checks that were skipped or blocked.'
    for(const b of examples)b.setAttribute('aria-pressed',String(Number(b.dataset.case)===id))
  }
  function loadCase(n) {
    const code=n.toString(4).padStart(8,'0')
    pairs.forEach((inputs,i)=>inputs.forEach((el,j)=>{el.value=letters[Number(code[4*j+i])]}))
    show()
  }
  for(const button of examples)button.addEventListener('click',()=>loadCase(Number(button.dataset.case)))
  loadCase(16903)
  get('picker').hidden=false
})()
