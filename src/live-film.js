import tray from '../assets/brigade/tray.json' with {type:'json'}
import {methodFor} from './recipe-film.js'

// Only the five reusable, locally rendered layers are shared between dishes.
let sheets
const images=new Map()
function load(src){
 return new Promise((resolve,reject)=>{
  const img=new Image()
  img.onload=()=>resolve(img)
  img.onerror=reject
  img.src=src
 })
}
function layer(name){
 sheets??=JSON.parse('__LAYERS__')
 if(!images.has(name))images.set(name,load(sheets[name]))
 return images.get(name)
}
function crop(ctx,img,x,y,w,h){
 const scale=Math.max(w/img.width,h/img.height)
 const sw=w/scale,sh=h/scale
 ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h)
}
function backdrop(photo){
 const bg=document.createElement('canvas')
 bg.width=768;bg.height=336
 const c=bg.getContext('2d')
 c.fillStyle='#211409';c.fillRect(0,0,768,336)
 c.filter='blur(26px)'
 crop(c,photo,-48,-48,864,432)
 c.filter='none'
 c.fillStyle='#130a04b8';c.fillRect(0,0,768,336)
 const scale=Math.min(488/photo.width,336/photo.height)
 const w=photo.width*scale,h=photo.height*scale,x=239-w/2,y=168-h/2
 c.save()
 c.shadowColor='#120a04cc';c.shadowBlur=23;c.shadowOffsetY=11
 c.beginPath();c.roundRect(x,y,w,h,16);c.fill()
 c.clip()
 c.drawImage(photo,x,y,w,h)
 c.restore()
 const shade=c.createRadialGradient(231,125,98,235,150,345)
 shade.addColorStop(0,'#13090000');shade.addColorStop(1,'#170a0085')
 c.fillStyle=shade;c.fillRect(0,0,768,336)
 const floor=c.createRadialGradient(0,0,0,0,0,1)
 floor.addColorStop(0,'#0b0502ed');floor.addColorStop(1,'#10070000')
 c.scale(132,18);c.translate(585/132,299/18);c.fillStyle=floor;c.fillRect(-1,-1,2,2)
 return bg
}
function draw(ctx,bg,img,sprite,frame,mode,t){
 ctx.drawImage(bg,0,0)
 if(mode==='stir'){
  ctx.save()
  for(let i=0;i<9;i++){
   const f=(t*.4+i*.31)%1
   ctx.globalAlpha=.13*Math.sin(f*Math.PI)
   ctx.fillStyle='#fff2df'
   ctx.beginPath();ctx.ellipse(162+22*i+10*Math.sin(f*8+i),151-f*137,5+12*f,10+20*f,.22*Math.sin(f*9),0,Math.PI*2);ctx.fill()
  }
  ctx.restore()
 }
 ctx.drawImage(sprite,frame%8*380,Math.floor(frame/8)*210,380,210,160,0,608,336)
 if(mode==='serve'){
  const [x,y,s]=tray[frame]
  ctx.save()
  ctx.translate(x,y);ctx.scale(s,s)
  ctx.beginPath();ctx.ellipse(0,-23,73,27,0,0,Math.PI*2);ctx.clip()
  crop(ctx,img,-73,-50,146,54)
  const g=ctx.createLinearGradient(0,-50,0,4)
  g.addColorStop(0,'#fff0c544');g.addColorStop(.6,'#0000');g.addColorStop(1,'#2a0e00aa')
  ctx.fillStyle=g;ctx.fillRect(-73,-50,146,54)
  ctx.restore()
 }
}

// One media interface for the menu rail, editor and chapter player.
export function mountFilm(el,dish,chapter){
 const canvas=el.querySelector('canvas')
 const ctx=canvas.getContext('2d')
 const action=methodFor(dish)
 const duration=chapter?(chapter==='serve'?3:4):7
 let time=0,raf=0,last=0,ready=false,frameKey='',img,bg,prep,serve
 el.paused=true;el.ended=false;el.loop=true;el.readyState=0
 function paint(){
  if(!ready)return
  const mode=chapter||(time<4?action:'serve')
  const serving=chapter?Math.min(time,1.8):time-4
  const frame=mode==='serve'?Math.min(47,Math.floor(serving*16)):Math.floor(time*16)%32
  if(frameKey===mode+frame)return
  frameKey=mode+frame
  draw(ctx,bg,img,mode==='serve'?serve:prep,frame,mode,time)
 }
 Object.defineProperty(el,'currentTime',{configurable:true,get:()=>time,set:v=>{time=v;el.ended=false;paint()}})
 function tick(now){
  if(el.paused||!el.isConnected)return
  if(ready&&!document.hidden){
   // A callback scheduled during scrolling can share an earlier frame timestamp.
   time+=Math.max(0,Math.min(.25,(now-last)/1000))
   if(time>=duration){
    if(!el.loop){el.ended=true;el.pause();el.dispatchEvent(new Event('ended'));return}
    time=0
   }
   paint()
  }
  last=now
  raf=requestAnimationFrame(tick)
 }
 el.pause=()=>{
  if(el.paused)return
  cancelAnimationFrame(raf);el.paused=true;el.dispatchEvent(new Event('pause'))
 }
 el.play=()=>{
  if(!el.paused)return
  el.paused=false;last=performance.now();raf=requestAnimationFrame(tick);el.dispatchEvent(new Event('play'))
 }
 Promise.all([load(dish.photo),layer(action),layer('serve')]).then(([photo,first,second])=>{
  if(!el.isConnected)return
  img=photo;bg=backdrop(img);prep=first;serve=second;ready=true;el.readyState=4;paint()
 }).catch(()=>{el.pause();el.dispatchEvent(new Event('error'))})
}
