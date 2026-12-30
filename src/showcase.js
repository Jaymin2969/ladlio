import {film,kitchenStory} from './kitchen-story.js'
import {icon} from './icons.js'

const tiles=['butter chicken','paneer tikka','chicken biryani','dal makhani','garlic naan','masala chai','paneer butter masala']
export function features(items){
 return items.flatMap((d,index)=>{
  const art=tiles.indexOf(d.name.toLowerCase().trim().replace(/\s+/g,' '))
  return d.sold||art<0?[]:[{index,art}]
 })
}

// In the illustrated scenes, emit the garnish from the chef's utensil.
// Use wall time for gravity, so a slow device doesn't slow down the pour.
function garnish(canvas,art,t){
 const c=canvas.getContext('2d')
 c.clearRect(0,0,768,340)
 const [x,y,endX,endY]=[[550,117,514,174],[562,132,530,173],[548,37,447,166],[525,69,517,125],[540,123,505,164],[465,47,404,126]][art]
 const cream=art===0||art===3,grain=art===2||art===5
 c.lineCap='round'
 if(cream){
  c.strokeStyle='#ffe9bb'
  c.lineWidth=3+Math.sin(5*t)
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(endX,y+14,endX,endY);c.stroke()
 }
 for(let j=0;j<(grain?24:5);j++){
  const phase=(t*(grain?1.15:1.55)+j*.618)%1
  const spread=Math.sin(37*j+t)*32
  const u=x+(endX-x+(grain?spread:0))*phase
  const v=y+(endY-y)*phase*phase
  c.save()
  c.translate(u,v);c.rotate(phase*9+j)
  c.globalAlpha=Math.sin(phase*Math.PI)
  c.fillStyle=cream?'#fff7d7':art===2?'#ef9634':'#ffc057'
  c.beginPath();c.ellipse(0,0,art===2?6:2,art===5?1:2,0,0,Math.PI*2);c.fill()
  c.restore()
 }
}
export function showcase(host,items,cash,add,details){
 const slides=features(items)
 if(!slides.length){host.hidden=true;return}
 const paneer=slides.findIndex(s=>s.art===6)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let current=0,playing=!reduce.matches,visible=false,frame,last=0,lang,finished=false,qty
 host.innerHTML=`<div class="tastingRail" role="group" tabindex="0">${slides.map(({art})=>art===6?
 '<video muted playsinline loop preload="metadata" src="' + film + '"></video>':
 '<div aria-hidden="true" class="tastingPhoto" style="background-position:'+(art%2*100)+'% '+(Math.floor(art/2)*50)+'%"><canvas width="768" height="340"></canvas></div>').join('')}</div>
 <button class="motionSwitch"></button>
 <div class="tastingFoot"><div class="tastingNav"><button class="backDish">${icon('ArrowLeft')}</button><span></span><button class="nextDish">${icon('ArrowRight')}</button></div>
 <small></small><h2></h2><div class="tastingActions"><button class="recipeInfo"></button><button class="tasteAdd"></button></div></div>`
 let story,stopStory
 if(paneer>=0){
  story=document.createElement('button')
  story.className='storyLink'
  host.append(story)
  stopStory=kitchenStory(story,()=>move(paneer))
 }
 const get=s=>host.querySelector(s),rail=get('.tastingRail'),motion=get('.motionSwitch')
 const previous=get('.backDish'),next=get('.nextDish'),order=get('.tasteAdd')
 const active=()=>rail.children[current]
 function sync(){
  cancelAnimationFrame(frame)
  const run=visible&&playing&&!document.hidden&&!host.hidden
  for(const v of rail.querySelectorAll('video')){
   if(run&&v===active()){v.muted=true;v.play().catch(()=>{})}else v.pause()
  }
  const canvas=active().querySelector('canvas')
  if(run&&canvas){
   const draw=now=>{
    if(now-last>40){last=now;garnish(canvas,slides[current].art,now/1000)}
    frame=requestAnimationFrame(draw)
   }
   frame=requestAnimationFrame(draw)
  }
 }
 function update(){
  const {index}=slides[current],d=items[index],n=qty.get(index)
  host.hidden=finished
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
 return {paint(t,counts,done){lang=t;qty=counts;finished=done;update()},
 dispose(){stopStory?.();observer.disconnect();visible=false;sync();reduce.removeEventListener('change',preference);document.removeEventListener('visibilitychange',sync)}}
}
