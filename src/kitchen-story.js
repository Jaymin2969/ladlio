import {icon} from './icons.js'
export const film='__PANEER__'
const captions=[
 ['Cut the paneer','पनीर काटें','પનીર કાપો'],
 ['Stir the gravy','ग्रेवी चलाएँ','ગ્રેવી હલાવો'],
 ['Finish with coriander','हरा धनिया डालें','કોથમીર ભભરાવો'],
 ['Ready to serve','परोसने के लिए तैयार','પીરસવા માટે તૈયાર']
]
export function kitchenStory(link,finish){
 const dialog=document.createElement('dialog')
 dialog.className='storyBook'
 dialog.setAttribute('aria-labelledby','chapter')
 dialog.innerHTML=`<div class="storyHead"><strong></strong><button>${icon('X')}</button></div>
 <button type="button" class="storyPlay"></button>
 <div class="storyScroll" tabindex="0" role="group">
 <div class="storyFrames"><div class="storyLens">
 <div class="storyStill"></div><div class="storyStill"></div><div class="storyStill"></div>
 <video muted playsinline loop preload="none" src="${film}"></video>
 </div></div></div>
 <div class="storyHead"><button>${icon('ArrowLeft')}</button><div><small></small><h2 id="chapter" aria-live="polite"></h2></div><button>${icon('ArrowRight')}</button></div>`
 link.after(dialog)
 const [close,play,prev,next]=dialog.querySelectorAll('button')
 const scroll=dialog.querySelector('.storyScroll'),frames=dialog.querySelector('.storyLens').children
 const video=frames[3],reduce=matchMedia('(prefers-reduced-motion: reduce)')
 video.muted=true
 let index=0,locale=0,timer
 function autoplay(on){
  clearInterval(timer);timer=null
  if(on){
   if(index===3)move(0)
   timer=setInterval(()=>{
    if(index===3){autoplay(false);return}
    if(!document.hidden)move(index+1)
   },2400)
  }
  play.textContent=on?['Pause','रोकें','રોકો'][locale]:['Play story','कहानी देखें','વાર્તા જુઓ'][locale]
 }
 play.onclick=()=>autoplay(!timer)
 for(const event of ['touchstart','wheel','keydown','pointerdown'])scroll.addEventListener(event,()=>autoplay(false),{passive:true})
 function show(){
  const p=Math.max(0,Math.min(3,scroll.scrollTop*3/(scroll.scrollHeight-scroll.clientHeight||1)))
  index=Math.round(p)
  for(let i=0;i<4;i++){
   const mix=reduce.matches?Number(i===index):Math.min(1,Math.max(0,(p-i+.82)*1.6))
   frames[i].style.opacity=i===0?1:mix
  }
  if(index===3&&!reduce.matches&&dialog.open){if(video.paused)video.play().catch(()=>{})}
  else video.pause()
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
 dialog.onclose=()=>{autoplay(false);video.pause()}
 link.onclick=()=>{
  locale=['en','hi','gu'].indexOf(document.documentElement.lang)
  dialog.querySelector('strong').textContent=link.textContent
  scroll.setAttribute('aria-label',link.textContent)
  close.setAttribute('aria-label',['Close','बंद करें','બંધ કરો'][locale])
  prev.setAttribute('aria-label',['Previous','पीछे','પાછળ'][locale])
  dialog.showModal();scroll.scrollTop=0;show();scroll.focus();autoplay(!reduce.matches)
 }
 return ()=>{autoplay(false);video.pause()}
}
