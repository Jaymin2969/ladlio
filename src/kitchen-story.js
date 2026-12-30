import {mountFilm} from './live-film.js'
import {recipeSteps} from './recipe-film.js'
import {icon} from './icons.js'
import {chapters,sceneTag,playClip} from './motion.js'

// Create media only when a guest or owner opens the current dish.
export function kitchenStory(link,selection,onOpen){
 const dialog=document.createElement('dialog')
 dialog.className='storyBook'
 dialog.setAttribute('aria-labelledby','storyName')
 dialog.innerHTML=`<div class="storyHead"><strong id="storyName"></strong><button type="button">${icon('X')}</button></div>
 <button class="storyPlay" type="button"></button>
 <div class="storyScroll" tabindex="0" role="group">
 <div class="storyFrames"><div class="storyLens"></div></div></div>
 <div class="storySteps" aria-hidden="true"></div>
 <div class="storyHead"><button type="button">${icon('ArrowLeft')}</button><div><small></small><h2 id="chapter" aria-live="polite"></h2></div><button type="button">${icon('ArrowRight')}</button></div>
 <div role="status" class="storyStatus"></div>`
 link.after(dialog)
 const [close,play,prev,next]=dialog.querySelectorAll('button')
 const get=s=>dialog.querySelector(s)
 const scroll=get('.storyScroll'),lens=get('.storyLens'),frames=lens.children
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let index=0,locale=0,running=false,steps=[],failed=false
 const last=()=>steps.length-1
 function sync(){
  for(const frame of frames){
   const active=frame===frames[index]&&dialog.open&&running&&!frame.ended&&!document.hidden
   playClip(frame,active,()=>{if(frame===frames[index]&&running)stopForError()})
  }
 }
 function stopForError(){
  failed=true
  get('.storyStatus').textContent=['Video unavailable. You can still browse the steps.','वीडियो उपलब्ध नहीं है। आप चरण देख सकते हैं।','વિડિયો ઉપલબ્ધ નથી. તમે પગલાં જોઈ શકો છો.'][locale]
  autoplay(false)
 }
 function clearError(){
  failed=false
  get('.storyStatus').textContent=''
 }
 function autoplay(on){
  if(on)clearError()
  running=on
  if(on&&frames[index]?.ended){
   if(index===last()){scroll.scrollTop=0;show()}
   else move(index+1)
  }
  sync()
  play.textContent=(on?['Pause','रोकें','રોકો']:failed?['Retry','फिर कोशिश करें','ફરી પ્રયાસ કરો']:['Play story','कहानी देखें','વાર્તા જુઓ'])[locale]
 }
 play.onclick=()=>autoplay(!running)
 for(const event of ['touchstart','wheel','pointerdown'])scroll.addEventListener(event,()=>autoplay(false),{passive:true})
 scroll.onkeydown=e=>{
  if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  autoplay(false)
  move(index+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))
 }
 function show(){
  if(!dialog.open)return
  const p=Math.max(0,Math.min(last(),scroll.scrollTop*last()/(scroll.scrollHeight-scroll.clientHeight||1)))
  const previous=index
  index=Math.round(p)
  if(index!==previous){
   if(frames[index].readyState)frames[index].currentTime=0
   if(failed){clearError();autoplay(false)}
  }
  for(let i=0;i<steps.length;i++){
   const mix=reduce.matches?Number(i===index):Math.min(1,Math.max(0,(p-i+.82)*1.6))
   frames[i].style.opacity=i===0?1:mix
   get('.storySteps').children[i].classList.toggle('reached',i<=index)
  }
  sync()
  const title=get('h2'),caption=steps[index].labels[locale]
  if(title.textContent!==caption)title.textContent=caption
  get('small').textContent=(index+1)+' / '+steps.length
  prev.disabled=!index
  next.innerHTML=icon(index===last()?'Check':'ArrowRight')
  next.setAttribute('aria-label',index===last()?['View dish','व्यंजन देखें','વાનગી જુઓ'][locale]:['Next','आगे','આગળ'][locale])
 }
 const move=i=>scroll.scrollTo({top:(scroll.scrollHeight-scroll.clientHeight)*i/last(),behavior:reduce.matches?'instant':'smooth'})
 scroll.onscroll=show
 close.onclick=()=>dialog.close()
 prev.onclick=()=>{autoplay(false);move(index-1)}
 next.onclick=()=>{autoplay(false);if(index!==last())return move(index+1);dialog.close()}
 dialog.onclose=()=>{
  autoplay(false)
  lens.replaceChildren()
  onOpen(false)
 }
 link.onclick=()=>{
  const {art,name,dish}=selection()
  steps=dish?.photo?recipeSteps(dish):chapters(art)
  if(!steps.length)return
  index=0
  clearError()
  locale=Math.max(0,['en','hi','gu'].indexOf(document.documentElement.lang))
  get('strong').textContent=name
  scroll.setAttribute('aria-label',link.textContent)
  close.setAttribute('aria-label',['Close','बंद करें','બંધ કરો'][locale])
  prev.setAttribute('aria-label',['Previous','पीछे','પાછળ'][locale])
  lens.innerHTML=steps.map(s=>sceneTag(dish?.photo?-1:s.art)).join('')
  if(dish?.photo)steps.forEach((step,i)=>mountFilm(frames[i],dish,step.art))
  get('.storySteps').innerHTML='<span></span>'.repeat(steps.length)
  lens.parentNode.style.height=steps.length*100+'%'
  lens.style.height=100/steps.length+'%'
  for(const frame of frames){
   frame.loop=false
   frame.onended=()=>{
    if(!running||frame!==frames[index])return
    if(index===last())autoplay(false)
    else move(index+1)
   }
   frame.onerror=()=>{if(frame===frames[index])stopForError()}
  }
  onOpen(true);dialog.showModal();scroll.scrollTop=0;show();scroll.focus();autoplay(!reduce.matches)
 }
 const preference=()=>{if(reduce.matches&&dialog.open)autoplay(false)}
 reduce.addEventListener('change',preference)
 document.addEventListener('visibilitychange',sync)
 return ()=>{
  running=false;sync()
  dialog.onclose=null
  dialog.remove()
  link.onclick=null
  reduce.removeEventListener('change',preference)
  document.removeEventListener('visibilitychange',sync)
 }
}
