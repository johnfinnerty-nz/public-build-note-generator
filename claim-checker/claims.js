'use strict'
const element = id => document.getElementById(id)
const pairs = [...document.querySelectorAll('.pair')]
const topics = [...document.querySelectorAll('.topic')]
const groups = [...document.querySelectorAll('fieldset')]
const choices = ['Supported', 'Contradicted', 'Untested']
const steps = []
let current = 0
let all = false

function updateProgress() {
  const answered = groups.filter(group => group.querySelector(':checked')).length
  element('count').textContent = answered + ' of ' + groups.length + ' answered'
  pairs.forEach((pair, i) => {
    const done = pair.querySelectorAll(':checked').length === 2
    steps[i].classList.toggle('answered', done)
    steps[i].setAttribute('aria-label', pair.querySelector('h3').textContent + (done ? ', answered' : ''))
  })
}

function display(index, scroll = true) {
  current = index
  pairs.forEach((pair, i) => {
    pair.hidden = !all && i !== index
    if (i === index && !all) steps[i].setAttribute('aria-current', 'step')
    else steps[i].removeAttribute('aria-current')
  })
  topics.forEach(topic => { topic.hidden = !topic.querySelector('.pair:not([hidden])') })
  element('practice').classList.toggle('all', all)
  element('turn').hidden = all
  element('mode').textContent = all ? 'One pair at a time' : 'Show all pairs'
  element('back').disabled = index === 0
  element('next').textContent = index === pairs.length - 1 ? 'Read the build note' : 'Next pair'
  if (scroll) {
    const section = all ? pairs[index] : pairs[index].closest('.topic')
    const heading = section.querySelector('h2, h3')
    heading.tabIndex = -1
    heading.focus({preventScroll: true})
    section.scrollIntoView({block: 'start'})
  }
}

pairs.forEach((pair, i) => {
  const step = document.createElement('button')
  step.type = 'button'
  step.className = 'quiet'
  step.textContent = i + 1
  step.addEventListener('click', () => display(i))
  element('numbers').append(step)
  steps.push(step)
})

groups.forEach((group, i) => {
  const explanation = group.querySelector('details p')
  const answer = explanation.querySelector('strong').textContent.slice(0, -1)
  const options = document.createElement('div')
  options.className = 'options'
  const feedback = document.createElement('p')
  feedback.setAttribute('role', 'status')
  feedback.id = 'result-' + i
  feedback.className = 'feedback'
  group.setAttribute('aria-describedby', feedback.id)
  for (const choice of choices) {
    const label = document.createElement('label')
    const input = document.createElement('input')
    input.type = 'radio'
    input.name = 'sentence-' + i
    input.value = choice
    input.autocomplete = 'off'
    input.addEventListener('change', () => {
      const matches = answer === input.value
      feedback.classList.toggle('revise', !matches)
      if (matches) feedback.textContent = 'Correct.' + explanation.lastChild.textContent
      else feedback.replaceChildren('The answer is ', ...explanation.cloneNode(true).childNodes)
      updateProgress()
    })
    label.append(input, choice)
    options.append(label)
  }
  group.querySelector('details').before(options, feedback)
})

element('mode').addEventListener('click', () => {
  all = !all
  display(current, false)
})
element('back').addEventListener('click', () => display(current - 1))
element('next').addEventListener('click', () => {
  if (current < pairs.length - 1) display(current + 1)
  else element('note').focus()
})
updateProgress()
display(0, false)
element('tools').hidden = false

let folded = []
window.addEventListener('beforeprint', () => {
  folded = [...document.querySelectorAll('details:not([open])')]
  folded.forEach(item => { item.open = true })
})
window.addEventListener('afterprint', () => folded.forEach(item => { item.open = false }))
