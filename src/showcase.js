import {mountFilm} from './live-film.js'
import {kitchenStory} from './kitchen-story.js'
import {icon} from './icons.js'
import {menuScenes,playClip,sceneTag} from './motion.js'

export function showcase(host,items,cash,add,details,onWatch){
 const slides=menuScenes(items)
 if(!slides.length){host.hidden=true;return}
 const hasStories=slides.some(s=>s.art!==7)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let current=0,playing=!reduce.matches,visible=false,storyOpen=false,lang,finished=false,qty
 host.innerHTML=`<div class="tastingRail" role="group" tabindex="0">${slides.map(({art})=>sceneTag(art)).join('')}</div>
 <button class="motionSwitch"></button>
 <div class="tastingFoot"><div class="tastingNav"><button class="backDish">${icon('ArrowLeft')}</button><span></span><button class="nextDish">${icon('ArrowRight')}</button></div>
 <small></small><h2></h2><div class="tastingActions"><button class="recipeInfo"></button><button class="tasteAdd"></button></div></div>`
 let story,stopStory
 if(hasStories){
  story=document.createElement('button')
  story.className='storyLink'
  host.append(story)
  stopStory=kitchenStory(story,()=>({art:slides[current].art,dish:items[slides[current].index],name:items[slides[current].index].name}),open=>{storyOpen=open;if(open)onWatch?.();sync()})
 }
 const get=s=>host.querySelector(s),rail=get('.tastingRail'),motion=get('.motionSwitch')
 const previous=get('.backDish'),next=get('.nextDish'),order=get('.tasteAdd')
 // Decode only the active dish and its neighbours on long menus.
 function prepare(){
  for(let i=Math.max(0,current-1);i<=Math.min(current+1,slides.length-1);i++){
   const {art,index}=slides[i],el=rail.children[i]
   if(art===-1&&!el.play)mountFilm(el,items[index])
  }
 }
 const active=()=>rail.children[current]
 function sync(){
  prepare()
  const run=visible&&playing&&!storyOpen&&!document.hidden&&!host.hidden
  for(const v of rail.children){
   if(!v.play)continue
   playClip(v,run&&v===active(),()=>{
    if(v===active()&&playing&&!storyOpen){playing=false;update()}
   })
  }
 }
 function update(){
  const {index}=slides[current],d=items[index],n=qty.get(index)
  host.hidden=finished
  if(story)story.hidden=slides[current].art===7
  if(story)story.innerHTML=icon("CookingPot",18)+lang("story")+icon("ArrowRight",16)
  get('small').textContent=lang('illustration')
  get('h2').textContent=d.name
  get('.tastingNav span').textContent=(current+1)+' / '+slides.length
  previous.disabled=current===0;next.disabled=current===slides.length-1
  previous.setAttribute('aria-label',lang('previousDish'));next.setAttribute('aria-label',lang('nextDish'))
  rail.setAttribute('aria-label',lang('gallery'))
  get('.recipeInfo').textContent=lang('info')
  order.textContent=lang('add')+' · '+cash(d.price)+(n?'  ('+n+')':'')
  order.setAttribute('aria-label',order.textContent+' '+d.name)
  motion.setAttribute('aria-label',lang(playing?'freeze':'animate'))
  motion.textContent=playing?'Ⅱ':'▶'
  sync()
 }
 function move(i){
  rail.scrollTo({left:rail.clientWidth*i,behavior:reduce.matches?'instant':'smooth'})
 }
 previous.onclick=()=>move(current-1)
 next.onclick=()=>move(current+1)
 rail.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(current+(e.key==='ArrowRight'?1:-1))}
 }
 rail.onscroll=()=>{
  const i=Math.min(slides.length-1,Math.max(0,Math.round(rail.scrollLeft/rail.clientWidth)))
  if(Number.isInteger(i)&&i!==current){current=i;update()}
 }
 motion.onclick=()=>{playing=!playing;update()}
 order.onclick=()=>add(slides[current].index)
 get('.recipeInfo').onclick=()=>details(slides[current].index)
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()})
 observer.observe(host)
 const preference=()=>{playing=!reduce.matches;update()}
 reduce.addEventListener('change',preference)
 document.addEventListener('visibilitychange',sync)
 function watch(index){
  const i=slides.findIndex(s=>s.index===index)
  if(i<0||finished||!story||slides[i].art===7)return false
  current=i
  rail.scrollTo({left:rail.clientWidth*i,behavior:'instant'})
  update()
  host.scrollIntoView({block:'center',behavior:'instant'})
  story.click()
  return true
 }
 return {watch,paint(t,counts,done){lang=t;qty=counts;finished=done;update()},
 dispose(){stopStory?.();observer.disconnect();visible=false;sync();reduce.removeEventListener('change',preference);document.removeEventListener('visibilitychange',sync)}}
}
