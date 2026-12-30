import {icon} from './icons.js'
import {sceneTag,playClip} from './motion.js'
const captions=[
 ['Cut the paneer','पनीर काटें','પનીર કાપો'],
 ['Stir the gravy','ग्रेवी चलाएँ','ગ્રેવી હલાવો'],
 ['Finish with coriander','हरा धनिया डालें','કોથમીર ભભરાવો'],
 ['Ready to serve','परोसने के लिए तैयार','પીરસવા માટે તૈયાર']
]
export function kitchenStory(link,finish,onOpen){
 const dialog=document.createElement('dialog')
 dialog.className='storyBook'
 dialog.setAttribute('aria-labelledby','chapter')
 dialog.innerHTML=`<div class="storyHead"><strong></strong><button>${icon('X')}</button></div>
 <button type="button" class="storyPlay"></button>
 <div class="storyScroll" tabindex="0" role="group">
 <div class="storyFrames"><div class="storyLens">
 ${[8,9,10,6].map(sceneTag).join('')}
 </div></div></div>
 <div class="storyHead"><button>${icon('ArrowLeft')}</button><div><small></small><h2 id="chapter" aria-live="polite"></h2></div><button>${icon('ArrowRight')}</button></div>`
 link.after(dialog)
 const [close,play,prev,next]=dialog.querySelectorAll('button')
 const scroll=dialog.querySelector('.storyScroll'),frames=dialog.querySelector('.storyLens').children
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')

 let index=0,locale=0,running=false
 function sync(){
  for(let i=0;i<4;i++)playClip(frames[i],i===index&&dialog.open&&running&&!frames[i].ended&&!document.hidden,()=>autoplay(false))
 }
 // Advance after actual playback, including on slow connections.
 for(const frame of frames){
  frame.loop=false
  frame.onended=()=>{
   if(!running||frame!==frames[index])return
   if(index===3)autoplay(false)
   else move(index+1)
  }
  frame.onerror=()=>{if(frame===frames[index])autoplay(false)}
 }
 function autoplay(on){
  running=on
  if(on&&index===3&&frames[index].ended){scroll.scrollTop=0;show()}
  sync()
  play.textContent=on?['Pause','रोकें','રોકો'][locale]:['Play story','कहानी देखें','વાર્તા જુઓ'][locale]
 }
 play.onclick=()=>autoplay(!running)
 for(const event of ['touchstart','wheel','keydown','pointerdown'])scroll.addEventListener(event,()=>autoplay(false),{passive:true})
 function show(){
  const p=Math.max(0,Math.min(3,scroll.scrollTop*3/(scroll.scrollHeight-scroll.clientHeight||1)))
  const previous=index
  index=Math.round(p)
  if(index!==previous&&frames[index].readyState)frames[index].currentTime=0
  for(let i=0;i<4;i++){
   const mix=reduce.matches?Number(i===index):Math.min(1,Math.max(0,(p-i+.82)*1.6))
   frames[i].style.opacity=i===0?1:mix
  }
  sync()
  const title=dialog.querySelector('h2')
  if(title.textContent!==captions[index][locale])title.textContent=captions[index][locale]
  dialog.querySelector('small').textContent=(index+1)+' / 4'
  prev.disabled=!index
  next.innerHTML=icon(index===3?'Check':'ArrowRight')
  next.setAttribute('aria-label',index===3?['View dish','व्यंजन देखें','વાનગી જુઓ'][locale]:['Next','आगे','આગળ'][locale])
 }
 const move=i=>scroll.scrollTo({top:(scroll.scrollHeight-scroll.clientHeight)*i/3,behavior:reduce.matches?'instant':'smooth'})
 scroll.onscroll=show
 close.onclick=()=>dialog.close()
 prev.onclick=()=>{autoplay(false);move(index-1)}
 next.onclick=()=>{autoplay(false);if(index!==3)return move(index+1);dialog.close();finish()}
 dialog.onclose=()=>{autoplay(false);onOpen(false)}
 link.onclick=()=>{
  locale=['en','hi','gu'].indexOf(document.documentElement.lang)
  dialog.querySelector('strong').textContent=link.textContent
  scroll.setAttribute('aria-label',link.textContent)
  close.setAttribute('aria-label',['Close','बंद करें','બંધ કરો'][locale])
  prev.setAttribute('aria-label',['Previous','पीछे','પાછળ'][locale])
  for(const frame of frames)if(frame.readyState)frame.currentTime=0
  onOpen(true);dialog.showModal();scroll.scrollTop=0;show();scroll.focus();autoplay(!reduce.matches)
 }
 const preference=()=>{if(reduce.matches)autoplay(false)}
 reduce.addEventListener('change',preference)
 document.addEventListener('visibilitychange',sync)
 return ()=>{
  autoplay(false)
  reduce.removeEventListener('change',preference)
  document.removeEventListener('visibilitychange',sync)
 }
}
