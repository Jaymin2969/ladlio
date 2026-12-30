import {BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,
 SphereGeometry,MeshStandardMaterial} from 'three'
import {articulation} from './chef-motion.js'

// Cross sections in portrait texels: height down from the crown, half width,
// depth at the midline and at the back of the skull. The ears sit at z=0.
const skull=[
 [114,1,0,-8],[122,64,74,-68],[142,114,120,-130],[180,149,168,-188],
 [220,179,194,-220],[260,198,205,-235],[300,206,209,-242],[334,206,211,-240],
 [370,193,211,-230],[400,181,207,-226],[430,168,217,-216],[460,157,225,-205],
 [490,148,222,-186],[520,139,223,-156],[550,130,221,-115],[570,118,217,-68],
 [590,99,209,8],[615,69,206,67],[636,40,192,126],[644,18,177,152],[645,1,165,164]
]
const square=x=>x*x
const bell=(x,w)=>Math.exp(-square(x/w))
const clamp=n=>Math.max(0,Math.min(1,n))
const point=(x,y,z)=>[x,550-y,z]
const tex=(x,y)=>[x/1024,1-y/820]
function section(y){
 const i=Math.max(1,skull.findIndex(row=>row[0]>=y))
 const a=skull[i-1],b=skull[i],f=clamp((y-a[0])/(b[0]-a[0]))
 return [1,2,3].map(i=>a[i]+(b[i]-a[i])*f)
}
const eyeRadius=45,eyeZ=153
function surface(x,y){
 const [width,front]=section(y),r=Math.abs(x),u=clamp(r/width)
 const arch=Math.sqrt(1-u*u)
 const nose=bell(x,23)*bell(y-456,63)*28+bell(x,30)*bell(y-492,19)*32+bell(x,45)*bell(y-499,11)*13
 const cheek=bell(r-92,51)*bell(y-469,42)*16
 const brow=bell(r-74,66)*bell(y-372,21)*9
 const lips=bell(x,51)*(bell(y-544,9)*13+bell(y-564,10)*14-bell(y-586,10)*6)
 const skin=front*arch+arch*(nose+cheek+brow+lips)
 const distance=Math.hypot(r-71,y-411)
 const globe=eyeZ+Math.sqrt(Math.max(0,eyeRadius**2-distance**2))
 const socket=clamp((distance-32)/16)
 return (globe+1.6)*(1-socket)+Math.max(skin,distance<eyeRadius?globe+1:0)*socket
}

// One indexed surface with separate upper and lower loops at the eyes and lips.
// Morph offsets are computed once and interpolated on the GPU during speech.
function faceGeometry(){
 const positions=[],uv=[],indices=[],targets=Array.from({length:5},()=>[])
 const columns=112,rows=94
 for(let i=0;i<=columns;i++){
  const u=Math.sin((i/columns-.5)*Math.PI)
  const r=Math.abs(u)*176,eye=clamp((r-38)/67)
  const arc=Math.sin(Math.PI*eye)
  const lid=421-10*eye,top=lid-17*arc**.78,bottom=lid+6*arc**.78
  const edge=clamp(Math.abs(u)*130/68)
  const seam=554-15*edge**1.65
  const bands=[[0,114],[31,360],[43,top],[44,bottom],[60,510],[70,seam],[71,seam],[82,597],[94,645]]
  for(let j=0;j<=rows;j++){
   const end=Math.max(1,bands.findIndex(b=>j<=b[0]))
   const [start,h]=bands[end-1],[finish,k]=bands[end]
   const y=h+(k-h)*(j-start)/(finish-start)
   const width=section(y)[0],x=u*width,z=surface(x,y)
   positions.push(...point(x,y,z));uv.push(...tex(510+x,y))
   const upper=j<=43,open=bottom-top
   const blink=(upper?-.77:.23)*open*bell(y-(upper?top:bottom),upper?20:14)
   // The lid follows the cornea as it closes instead of cutting through it.
   const shut=surface(x,y-blink)
   targets[0].push(0,blink,Math.max(0,shut-z)+Math.abs(blink)*.14)
   const lower=j>=71
   const mouth=bell(x,66)*bell(y-552,37)
   const inner=Math.cos(edge*Math.PI/2)**.8
   const drop=lower?18*clamp((y-554)/34)+inner*32*bell(y-550,39):0
   targets[1].push(0,lower?-drop:inner*4*mouth,lower?-drop*.19:0)
   targets[2].push(-x*.52*bell(x,115)*bell(y-552,44),(lower?-5:4)*inner*mouth,13*mouth)
   const grin=bell(Math.abs(x)-62,30)*bell(y-539,29)
   targets[3].push(5*Math.sign(x)*grin,16*grin,0)
   targets[4].push(0,14*bell(Math.abs(x)-70,63)*bell(y-367,19),0)
   if(!i||!j||j===44||j===71)continue
   const d=i*(rows+1)+j,a=d-rows-2
   indices.push(a,a+1,d,a,d,d-1)
  }
 }
 const g=new BufferGeometry()
 g.addGroup(0,indices.length,0)
 // Join the lip contours to a recessed lining that shares their exact
 // animation. At oblique angles the corners stay closed even on a tight U.
 const start=indices.length
 let previous
 for(let i=0;i<=columns;i++){
  const lip=i*(rows+1)+70
  if(Math.abs(positions[lip*3])>73)continue
  const inside=positions.length/3
  for(const row of [lip,lip+1]){
   const at=row*3
   positions.push(positions[at],positions[at+1],positions[at+2]-43)
   uv.push(0,0)
   for(const target of targets)target.push(target[at],target[at+1],target[at+2])
  }
  const current=[lip,inside,inside+1,lip+1]
  if(previous)for(let j=0;j<3;j++){
   indices.push(previous[j],previous[j+1],current[j+1],previous[j],current[j+1],current[j])
  }
  previous=current
 }
 g.addGroup(start,indices.length-start,1)
 g.setAttribute('position',new Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.morphTargetsRelative=true
 g.morphAttributes.position=targets.map(a=>new Float32BufferAttribute(a,3))
 return g
}

function shade(geo,light){
 const p=geo.attributes.position,colors=[]
 for(let i=0;i<p.count;i++){
  const value=light(p.getX(i),p.getY(i))
  colors.push(value,value,value)
 }
 geo.setAttribute('color',new Float32BufferAttribute(colors,3))
}
function globe(map){
 // A separate spherical cap keeps the pupil sharp. No interpolation across
 // the boundary between the rotating iris and the white of the eye.
 const sphere=new SphereGeometry(eyeRadius,40,32)
 shade(sphere,(x,y)=>.92-.49*clamp((y+6)/17)-.29*clamp((Math.abs(x)-10)/22))
 const eye=new Mesh(sphere,new MeshBasicMaterial({color:0xe5d4ca,vertexColors:true}))
 const iris=new SphereGeometry(eyeRadius+.15,40,10,0,Math.PI*2,0,.331)
 iris.rotateX(Math.PI/2)
 const {position,uv}=iris.attributes
 for(let i=0;i<uv.count;i++){
  uv.setXY(i,...tex(440+position.getX(i)*.85,410-position.getY(i)*.66))
 }
 eye.add(new Mesh(iris,new MeshBasicMaterial({map})))
 return eye
}

export function createHead(map){
 const root=new Group(),skin=new MeshBasicMaterial({map,side:DoubleSide})
 const lining=new MeshBasicMaterial({color:0x391318,side:DoubleSide})
 const face=new Mesh(faceGeometry(),[skin,lining])
 face.name='Face';root.add(face)
 function oval(name,x,y,z,w,h,d,mat,sample){
  const geo=new SphereGeometry(1,36,28)
  const {position,uv}=geo.attributes
  if(sample)for(let i=0;i<uv.count;i++){
   const [u,v,du,dv]=sample
   uv.setXY(i,...tex(u+position.getX(i)*du,v-position.getY(i)*dv))
  }
  const mesh=new Mesh(geo,mat)
  mesh.name=name;mesh.scale.set(w,h,d);mesh.position.set(...point(x,y,z))
  root.add(mesh);return mesh
 }
 oval('Bun',0,124,-111,139,110,128,skin,[511,89,124,62])
 oval('Hair',0,331,-44,188,212,189,skin,[508,180,115,36])
 const neck=oval('Neck',0,628,-21,102,190,91,new MeshBasicMaterial({map,vertexColors:true}),[510,673,72,38])
 shade(neck.geometry,(x,y)=>.85-.47*clamp((y+.33)*2.4)-.15*x*x)
 const brass=new MeshStandardMaterial({color:0xe9a944,roughness:.27,metalness:.3})
 const eyes=[]
 for(const side of [-1,1]){
  oval('Ear',side*166,449,6,31,63,25,skin,[510+side*167,447,25,53])
  oval('Stud',side*165,497,28,7,7,7,brass)
  const eye=globe(map);eye.name=side<0?'Left eye':'Right eye'
  eye.position.set(...point(side*71,411,eyeZ-1.5));root.add(eye);eyes.push(eye)
 }
 const teeth=oval('Teeth',0,548,163,51,14,49,new MeshBasicMaterial({color:0xe6cabb,vertexColors:true}))
 shade(teeth.geometry,(x,y)=>.88-.66*x*x-.34*Math.abs(y))
 const tongue=oval('Tongue',0,582,157,47,14,51,new MeshBasicMaterial({color:0xa55452}))
 return {root,pose(w,look,pitch){
  const {jaw,round}=articulation(w)
  const morph=face.morphTargetInfluences
  morph[0]=w.EyeBlinkLeft||0
  morph[1]=jaw
  morph[2]=round
  morph[3]=(w.MouthSmileLeft??.6)-.55
  morph[4]=(w.BrowOuterUpLeft??.1)-.1
  for(const eye of eyes)eye.rotation.set(pitch,look,0,'YXZ')
  teeth.visible=tongue.visible=jaw+round>.01
  tongue.position.y=-23-jaw*11
  teeth.position.y=-3+round*10
  const width=1-round*.46
  teeth.scale.x=51*width
  tongue.scale.x=47*width
 }}
}
