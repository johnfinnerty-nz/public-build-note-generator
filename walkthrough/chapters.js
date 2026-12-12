'use strict'
const player=document.getElementById('video')
const marks=[...document.querySelectorAll('[data-seconds]')]
function highlight(){
 const at=player.currentTime
 for(const [index,mark] of marks.entries()){
   const here=at>=Number(mark.dataset.seconds)&&(!marks[index+1]||at<Number(marks[index+1].dataset.seconds))
   if(here)mark.setAttribute('aria-current','step')
   else mark.removeAttribute('aria-current')
 }
}
for(const mark of marks)mark.addEventListener('click',e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button!==0)return
  e.preventDefault()
  player.currentTime=Number(mark.dataset.seconds)
  if(player.getBoundingClientRect().top<0)player.scrollIntoView({block:'center'})
  player.play().catch(()=>player.focus())
})
player.addEventListener('timeupdate',highlight)
player.addEventListener('seeked',highlight)
player.addEventListener('loadedmetadata',highlight)
