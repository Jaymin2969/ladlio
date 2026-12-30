import {Euler,Matrix4,Quaternion,Vector3} from 'three'
import {createHead} from './chef-head.js'
import {attention,facialPose,gesture} from './chef-motion.js'
const v=(...args)=>new Vector3(...args)
const q=()=>new Quaternion()
const point=b=>b.getWorldPosition(v())
const rotation=b=>b.getWorldQuaternion(q())
const turn=(x,y,z)=>q().setFromEuler(new Euler(x,y,z,'YXZ'))
function basis(forward,across){
 const x=forward.normalize(),z=v().crossVectors(x,across).normalize()
 return q().setFromRotationMatrix(new Matrix4().makeBasis(x,v().crossVectors(z,x),z))
}

// Keep the original skin bind pose. Use the elbow's plane of flexion to resolve
// twist, and the row of knuckles to orient the palm independently of the wrist.
function armRig(bones,pivot,side){
 const prefix=side===1?'L':'R',bone=name=>bones[prefix+name]
 const upper=bone('UpperArm'),forearm=bone('Forearm'),hand=bone('Hand')
 const u=point(forearm).sub(point(upper)),f=point(hand).sub(point(forearm))
 const palm=point(bone('Finger2')).sub(point(hand))
 const row=point(bone('Finger1')).sub(point(bone('Finger4')))
 const forePlane=v().crossVectors(u,f)
 function orient(joint,x,y){
  const rest=basis(x.clone(),y).invert().multiply(rotation(joint))
  return (a,b,weight)=>{
   const target=rotation(joint.parent).invert().multiply(pivot.quaternion).multiply(basis(a,b)).multiply(rest)
   joint.quaternion.slerp(target,weight)
  }
 }
 const poseUpper=orient(upper,u,forePlane),poseLower=orient(forearm,f,forePlane),poseHand=orient(hand,palm,row)
 const fingers=[]
 for(let i=1;i<=4;i++)for(const suffix of ['','1','2']){
  const joint=bone('Finger'+i+suffix)
  const axis=row.clone().applyQuaternion(rotation(joint).invert()).normalize().multiplyScalar(-side)
  fingers.push({joint,axis,rest:joint.quaternion.clone(),gain:(.75+i*.14)*(suffix==='2'?.62:1)})
 }
 return function pose(time,mode,energy,blend){
  const {lift,spread,beat,curl}=gesture(side,time,mode,energy)
  const drift=.009*Math.sin(time*1.8+side)
  const offer=side<0?lift:lift*spread*.55
  const a=v(side*(.034+.018*spread),-.244+.06*lift,.068+.083*lift+drift)
  const b=v(side*(-.117+.064*spread),-.038+.174*lift+.015*beat-.035*offer,.19+.009*beat)
  const normal=v().crossVectors(a,b)
  poseUpper(a,normal,blend)
  poseLower(b,normal,blend)
  const reach=v(side*(-.63+.15*spread),-.26+1.03*lift-.42*offer,.68+.11*spread)
  const palmFacing=v(side*(-.42-.24*lift),-.20+.73*lift+.67*offer,-.55+.50*lift+.78*offer)
  const across=v().crossVectors(palmFacing,reach).multiplyScalar(side)
  poseHand(reach,across,blend)
  for(const {joint,axis,rest,gain} of fingers)joint.quaternion.slerp(q().setFromAxisAngle(axis,(curl+.08*lift+.08*offer)*gain).premultiply(rest),blend)
 }
}

export function actor(model,pivot,atlas){
 model.updateMatrixWorld(true)
 const bones={}
 model.traverse(o=>{
  if(o.isBone)bones[o.name]=o
  if(!o.isSkinnedMesh)return
  o.frustumCulled=false
  const skin=o.material.name==='face'
  if(skin)o.visible=false
  else{
   // Body and head came from one mesh. Empty face targets on the coat waste GPU bandwidth.
   o.geometry.morphAttributes={}
   o.morphTargetInfluences=undefined
   o.morphTargetDictionary=undefined
  }
  o.material.normalScale.y*=-1
  o.material.normalScale.multiplyScalar(skin?.48:.78)
  o.material.roughness=skin?.69:.82
  o.material.map.anisotropy=2
 })
 const arms=[armRig(bones,pivot,1),armRig(bones,pivot,-1)]
 const aim=bone=>{
  const parent=rotation(bone.parent)
  const inverse=parent.clone().invert(),bind=rotation(bone)
  return (angles,speed)=>bone.quaternion.slerp(inverse.clone().multiply(angles).multiply(bind),speed)
 }
 const head=aim(bones.Head),neck=aim(bones.Neck),torso=aim(bones.Spine2)
 // Attach the new skull in bind space; the original shoulder and finger rig
 // stays independent of the facial topology and portrait texture.
 const {root,pose}=createHead(atlas)
 root.position.set(0,1.534,-.048)
 root.scale.setScalar(.00047)
 pivot.add(root);bones.Head.attach(root)
 let lastSound=-1,look=0,pitch=0
 const smooth={}
 return (t,dt,mode,elapsed,audio,snap=false,x=0,y=0)=>{
  const blend=rate=>snap?1:1-Math.exp(-dt*rate)
  const speaking=mode==='speaking',listening=mode==='listening'||mode==='next',thinking=mode==='loading'
  const energy=audio?.energy||0
  const weights=facialPose(t,mode,elapsed,audio||{})
  for(const [name,value] of Object.entries(weights)){
   const old=smooth[name]||0
   smooth[name]=old+(value-old)*blend(name.startsWith('mouth_')||name.includes('Blink')?44:12)
  }
  if(speaking&&energy>.045)lastSound=t
  if(!speaking)lastSound=-1
  const talking=speaking&&lastSound>=0&&t-lastSound<.42
  const emphasis=talking?Math.sin(5.6*elapsed)*.028+energy*.046:0
  const nod=listening?.062*Math.sin(Math.min(2*Math.PI,elapsed*6.1)):0
  const breath=Math.sin(t*1.57)
  torso(turn(.012*breath+(listening?.042:0),.027*Math.sin(t*.91),.007*breath),blend(5))
  neck(turn(-.009*breath,.015*Math.sin(t*.94),listening?.04:0),blend(6))
  const focus=attention(x,y,mode)
  head(turn(emphasis+nod+focus.tilt+(thinking?.055:-.014),focus.turn+.024*Math.sin(t*1.15)+(thinking?-.06:0),.018*Math.sin(t*1.54)+(listening?.05:0)),blend(7))
  const glance=Math.sin(t*2.49)>.93?.035:0
  look+=(focus.look-.035*Math.sin(t*1.12)+glance-look)*blend(19)
  pitch+=(focus.pitch-emphasis*.53+(thinking?.055:0)-pitch)*blend(19)
  pose(smooth,look,pitch)
  for(const pose of arms)pose(elapsed,talking?'speaking':'idle',energy,blend(7))
 }
}
