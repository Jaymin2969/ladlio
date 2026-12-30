import * as T from 'three'
export function say(text,language='en-IN'){
 const voice=window.speechSynthesis?.getVoices().filter(v=>v.localService&&v.lang.startsWith(language.slice(0,2))).sort((a,b)=>Number(b.lang===language)-Number(a.lang===language))[0]
 if(!voice)return false
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(text)
 u.voice=voice;u.lang=voice.lang;u.rate=.95;speechSynthesis.speak(u)
 return true
}
export function stage(host,mode,items=[],select=()=>{}){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl){
  host.classList.add('no3d')
  host.insertAdjacentHTML('afterbegin',mode==='dish'?'<div class="flatDish"></div>':'<p>3D unavailable on this device. Use the controls below.</p>')
  return
 }
 host.prepend(canvas)
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),root=new T.Group()
 scene.add(root)
 const cam=new T.OrthographicCamera(-2,2,2,-2,.01,80)
 const table=mode==='floor',dish=mode==='dish'
 cam.position.set(table?5:0,dish?7:table?10:1,10)
 cam.lookAt(0,0,0)
 const key=new T.DirectionalLight(0xfff5e3,2.65)
 key.position.set(-3,7,5);key.castShadow=true
 key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:25})
 key.shadow.bias=-.0005
 key.shadow.normalBias=.011
 const rim=new T.DirectionalLight(0xffdec5,1.55)
 rim.position.set(3,3,-5)
 scene.add(key,rim,new T.HemisphereLight(0xfff8ee,0xc79473,1.55))
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16),disc=new T.CylinderGeometry(1,1,1,48)
 const materials=new Map(),targets=[],layers=[]
 function obj(g,c,x,y,z,w,h,d,parent=root){
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:c===0xb65d1c?.25:.65}))
  const o=new T.Mesh(g,materials.get(c))
  o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=o.castShadow=true;parent.add(o)
  return o
 }
 const box=(...v)=>obj(cube,...v),orb=(...v)=>obj(ball,...v),round=(...v)=>obj(disc,...v)
 let seed=67
 const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
 function layer(n,label){
  const g=new T.Group();root.add(g);layers.push({g,n});g.userData.id=label;return g
 }
 let hand,head,mouth,meter,mood='idle'
 const eyes=[]
 if(dish){
  const bowl=layer(-.46,'Dish'),sauce=layer(-.2,'Sauce'),food=layer(.22,'Main'),leaves=layer(.68,'Garnish')
  const profile=[[.03,-.66],[.78,-.66],[.85,-.61],[.86,-.54],[1.13,-.44],[1.41,-.22],[1.56,.06],[1.55,.12],[1.51,.14],[1.46,.09],[1.33,-.16],[.94,-.42],[0,-.5]]
  obj(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),80),0xfff2d8,0,0,0,1,1,1,bowl)
  obj(new T.TorusGeometry(1.52,.019,10,72),0xd59748,0,.14,0,1,1,1,bowl).rotation.x=Math.PI/2
  round(0xb64c16,0,-.08,0,1.414,.21,1.414,sauce)
  for(let j=0;j<21;j++){
   const a=j*2.4,r=.25*Math.sqrt(j),x=r*Math.cos(a),z=r*Math.sin(a)
   const o=box([0xe7862b,0xf2ad55,0xef993b,0xfec36a][j%4],x,.12+rand()*.12,z,.34,.29,.36,food)
   o.rotation.set(rand()*.55,rand()*3,rand()*.35)
  }
  for(let i=0;i<32;i++){
   const z=rand()*2-1,x=rand()*1.8-.9
   orb(i%2?0x98300f:0xe97821,x,.05,z,.12,.07,.11,sauce)
  }
  for(let i=0;i<12;i++){
   const a=i*2.4,r=.09*Math.sqrt(i)
   const leaf=orb(i%2?0x46832a:0x79a937,r*Math.cos(a),.46+rand()*.07,r*Math.sin(a),.11,.028,.2,leaves)
   leaf.rotation.set(.4,a,.35)
  }
  for(let j=0;j<6;j++){
   const a=j*2.4
   orb(0xb82f17,Math.cos(a),.32,Math.sin(a),.07,.055,.18,leaves).rotation.y=a
  }
  root.rotation.y=.45
 }else if(table){
  const n=Math.max(1,items.length),cols=Math.min(3,Math.ceil(Math.sqrt(n))),rows=Math.ceil(n/cols)
  box(0xd6bb91,0,-.56,0,cols*2.25,.18,rows*2.25)
  box(0xf3e3bf,0,-.04,-rows*1.125,cols*2.25,1,.12)
  box(0x72917d,-cols*1.125,-.04,0,.12,1,rows*2.25)
  items.forEach((t,i)=>{
   const g=layer(0,t.id);targets.push(g);g.position.set((i%cols-(cols-1)/2)*2.25,0,(Math.floor(i/cols)-(rows-1)/2)*2.25)
   round(0x644530,0,-.09,0,.1,.8,.1,g)
   round({Ready:0x1b8661,Served:0x47629c,'In kitchen':0xcf5123}[t.status]||0xaaa79d,0,.33,0,.72,.13,.72,g)
   for(const side of [-1,1]){
    box(0x774521,side*.86,-.23,0,.38,.5,.5,g)
    box(0x935628,side*1.03,.1,0,.06,.58,.5,g)
    round(0xfef3d9,side*.41,.425,0,.19,.04,.19,g)
   }
   round(0xeab874,0,.52,0,.09,.23,.09,g)
   orb(0x356b46,0,.72,0,.16,.17,.16,g)
  })
 }else{
  head=layer(0);hand=layer(0)
  const skin=0xc8784f
  const fill=new T.DirectionalLight(0xfff8ea,1.1)
  fill.position.set(2,1,5);scene.add(fill)
  orb(0xffedd1,0,-.75,0,.87,.91,.56)
  box(0x18644f,0,-.97,.45,1.06,.98,.22)
  orb(skin,0,.25,0,.73,.78,.66,head)
  // A tied scarf and a curved smile stay legible even on the small portrait.
  for(const side of [-1,1]){
   orb(0xd9522a,side*.25,-.48,.55,.29,.076,.086).rotation.z=side*.34
   orb(0xf2c78a,side*.4,-.72,.58,.04,.04,.04)
   orb(0x4c2c1c,side*.155,.006,.64,.073,.024,.031,head).rotation.z=side*.47
  }
  orb(0xe46635,0,-.58,.59,.095,.09,.074)
  orb(0xe46635,.05,-.74,.6,.077,.15,.04).rotation.z=.4
  box(0xfff1d5,0,-1.05,.575,.35,.035,.015)
  orb(0xfff1d5,0,-1.05,.58,.09,.09,.02)
  orb(0xe46635,0,-1.05,.596,.049,.049,.02)
  for(const s of [-1,1]){
   eyes.push(orb(0x402920,s*.26,.29,.62,.061,.085,.05,head))
   orb(0x402920,s*.26,.46,.61,.115,.021,.03,head).rotation.z=-s*.12
   orb(skin,s*.71,.22,0,.14,.18,.11,head)
   orb(0xfffbeb,s*.39,1.17,0,.44,.42,.48,head)
  }
  orb(0xfffbea,0,1.32,0,.53,.48,.53,head)
  round(0xfff5e3,0,.88,0,.72,.31,.72,head)
  mouth=orb(0x4c2c1c,0,-.019,.636,.144,.029,.04,head)
  orb(skin,0,.13,.68,.115,.09,.11,head)
  orb(0xffeed9,-.89,-.72,0,.28,.55,.32)
  hand.position.set(.78,-.64,.12)
  orb(0xffeed9,.2,.23,0,.23,.51,.26,hand).rotation.z=-.49
  orb(skin,.44,.67,0,.2,.25,.19,hand)
  for(let i=0;i<4;i++)orb(skin,.295+i*.092,.86,.02,.048,.135+rand()*.06,.06,hand)
 }
 let lastFrame=-100,active=true,frame=0,step=0,destination=0,rx=0,ry=0,down
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function draw(){
  if(!active)return
  renderer.render(scene,cam)
 }
 function animate(t=0){
  frame=0
  if(!active||document.hidden)return
  if(head&&!reduced&&t-lastFrame<32){start();return}
  lastFrame=t
  step=reduced?destination:step+(destination-step)*.15
  if(dish)for(const {g,n} of layers)g.position.y=n*step
  if(head&&!reduced){
   const listening=mood==='listening',speaking=mood==='speaking'
   hand.rotation.z=listening?.52:.16*Math.sin(t/550)
   head.rotation.y=.115*Math.sin(t/960)
   head.rotation.z=listening?-.14:.025*Math.sin(t/740)
   head.rotation.x=speaking?.04*Math.sin(t/220):0
   const opening=meter?.()??Math.abs(Math.sin(t/93)*Math.cos(t/157))
   mouth.scale.y+=((speaking?.029+.095*opening:.029)-mouth.scale.y)*.72
   for(const eye of eyes)eye.scale.y=t%4100>3970?.012:.085
  }
  draw()
  if((head&&!reduced)||Math.abs(step-destination)>.002)frame=requestAnimationFrame(animate)
 }
 function start(){if(!frame)frame=requestAnimationFrame(animate)}
 function resize(){
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  renderer.setSize(w,h,false)
  const ratio=w/h,s=table?Math.max(2,Math.ceil(Math.sqrt(items.length))*1.58):dish?1.83:2.08
  cam.top=Math.max(s,s/ratio);cam.bottom=-cam.top;cam.left=-cam.top*ratio;cam.right=-cam.left;cam.updateProjectionMatrix()
  draw()
 }
 const observer=new ResizeObserver(resize);observer.observe(host);resize();start()
 const ray=new T.Raycaster()
 canvas.onpointerdown=e=>{down=[e.clientX,e.clientY,root.rotation.y];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(!down)return
  rx=e.clientX-down[0];ry=e.clientY-down[1]
  if(Math.abs(rx)>5){root.rotation.y=down[2]+rx*.014;draw()}
 }
 canvas.onpointerup=e=>{
  if(!down)return
  if(Math.abs(rx)+Math.abs(ry)<7){
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
   const hit=ray.intersectObjects(targets.length?targets:layers.map(v=>v.g),true)[0]
   if(hit)select(hit.object.parent.userData.id)
  }
  down=null;rx=ry=0
 }
 canvas.onpointercancel=()=>{down=null;rx=ry=0}
 document.addEventListener('visibilitychange',start)
 function release(){
  active=false;observer.disconnect();cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',start)
  const geometries=new Set([cube,disc,ball])
  scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry)})
  for(const g of geometries)g.dispose()
  for(const m of materials.values())m.dispose()
  key.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
 }
 release.explode=()=>{destination=destination?0:1;start()}
 release.meter=read=>{meter=read}
 release.mood=value=>{mood=value;start()}
 release.turn=()=>{root.rotation.y+=Math.PI/4;draw()}
 return release
}
