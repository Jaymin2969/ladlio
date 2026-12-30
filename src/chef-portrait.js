import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Scene,Group,WebGLRenderer,PerspectiveCamera,DirectionalLight,HemisphereLight} from 'three'
import {actor} from './chef-rig.js'

function dispose(model){
 const textures=new Set()
 model.traverse(o=>{
  if(!o.isMesh)return
  o.geometry.dispose()
  o.skeleton?.dispose()
  for(const entry of Object.values(o.material))if(entry?.isTexture)textures.add(entry)
  o.material.dispose()
 })
 for(const texture of textures){texture.source.data?.close?.();texture.dispose()}
}

export function chefPortrait(host){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)return
 canvas.setAttribute('aria-hidden','true')
 const renderer=new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 host.append(canvas)
 const scene=new Scene(),pivot=new Group(),camera=new PerspectiveCamera(22,1,.2,6)
 const key=new DirectionalLight(0xfff2e0,1.83)
 key.position.set(-3,4,5)
 const rim=new DirectionalLight(0xffd2a0,2.3)
 rim.position.set(3,2,-4)
 const fill=new HemisphereLight(0xfff8f0,0xe1cec1,1.43)
 scene.add(pivot,key,rim,fill)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let model,animate,audio,lost=false,frame=0,last=0,closed=false,mode='idle',since=0,yaw=0,drag,restTimer
 function draw(){
  pivot.position.x=-.156*Math.sin(pivot.rotation.y)
  if(!closed&&animate&&host.clientWidth&&host.clientHeight)renderer.render(scene,camera)
 }
 function resize(){
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h||closed)return
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,1080/Math.max(h,w)))
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  const height=Math.max(.67,.57/camera.aspect)
  const top=1.79,center=top-height/2
  camera.position.set(0,center+.055,height/(2*Math.tan(camera.fov*Math.PI/360)))
  camera.lookAt(0,center,0)
  camera.updateProjectionMatrix();draw()
 }
 function queue(){
  if(!closed&&animate&&!frame&&!document.hidden&&!lost&&!reduced.matches)frame=requestAnimationFrame(tick)
 }
 function tick(now){
  frame=0
  if(closed||lost||document.hidden||!animate||reduced.matches)return
  const dt=(now-last)/1000
  const active=mode==='speaking'||drag||Math.abs(yaw-pivot.rotation.y)>.01
  if(dt<(active?.028:.052)){queue();return}
  last=now
  pivot.rotation.y+=(yaw-pivot.rotation.y)*(1-Math.exp(-12*dt))
  animate(now/1000,Math.min(dt,.1),mode,Math.max(0,now-since)/1000,audio?.())
  draw();queue()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(host);resize()
 const update=()=>{
  if(reduced.matches){
   pivot.rotation.y=yaw
   animate?.(0,0,'idle',0,null,true);draw()
  }else queue()
 }
 const recenter=()=>{
  clearTimeout(restTimer)
  if(!reduced.matches)restTimer=setTimeout(()=>{yaw=0},2400)
  update()
 }
 const lose=()=>{lost=true;if(!closed)host.dataset.model='fallback'}
 const restore=()=>{lost=false;if(!closed&&animate){host.dataset.model='ready';draw();queue()}}
 canvas.addEventListener('webglcontextlost',lose)
 canvas.addEventListener('webglcontextrestored',restore)
 host.dataset.model='loading'
 async function load(){
  const data=atob('__CHEF_GLB__')
  const bytes=new Uint8Array(data.length)
  for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
  const asset=await new GLTFLoader().parseAsync(bytes.buffer,'')
  if(closed)return dispose(asset.scene)
  model=asset.scene;pivot.add(model)
  animate=actor(model,pivot)
  animate(0,0,'idle',0,null,true)
  resize();draw()
  if(!lost){host.dataset.model='ready';queue()}
 }
 load().catch(()=>{animate=null;lose()})
 canvas.onpointerdown=e=>{
  clearTimeout(restTimer)
  drag=[e.clientX,yaw];canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=Math.min(.62,Math.max(-.62,drag[1]+(e.clientX-drag[0])*.008));update()
 }
 canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;recenter()}
 document.addEventListener('visibilitychange',queue)
 reduced.addEventListener('change',recenter)
 function release(){
  closed=true
  observer.disconnect();cancelAnimationFrame(frame);clearTimeout(restTimer)
  document.removeEventListener('visibilitychange',queue)
  reduced.removeEventListener('change',recenter)
  if(model)dispose(model)
  renderer.dispose();renderer.forceContextLoss()
 }
 release.turn=()=>{yaw=yaw>.2?-.48:yaw<-.2?0:.48;recenter()}
 release.mood=value=>{if(mode!==value){mode=value;since=performance.now();queue()}}
 release.meter=fn=>{audio=fn}
 return release
}
