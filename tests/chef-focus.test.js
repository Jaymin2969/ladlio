import {test} from 'node:test'
import assert from 'node:assert/strict'
import {attention,articulation} from '../src/chef-motion.js'
import {createHead} from '../src/chef-head.js'
import {Texture,Box3,Raycaster,Vector3} from 'three'

test('eyes lead the head, recenter, and preserve eye contact when listening',()=>{
 const {look,turn}=attention(1,-1,'idle')
 assert.ok(look>turn&&turn>0&&look<=.3)
 assert.equal(attention(30,0,'idle').look,look)
 assert.equal(attention(1,1,'listening').turn,0)
 assert.equal(attention(1,1,'speaking').look,0)
 assert.equal(attention(0,0,'idle').tilt,0)
})
test('speech opens the jaw, rounds vowels and closes at pauses and bilabials',()=>{
 assert.equal(articulation({}).jaw,0)
 assert.ok(articulation({mouth_aa:.48}).jaw>.7)
 assert.ok(articulation({mouth_aa:.42,mouth_PP:1}).jaw<.05)
 assert.ok(articulation({MouthPucker:.8}).round>.5)
})
test('chef is a volumetric head with independently animated lids, eyes and lips',()=>{
 const {root,pose}=createHead(new Texture())
 const box=new Box3().setFromObject(root)
 assert.ok(box.max.z-box.min.z>350)
 const face=root.getObjectByName('Face')
 assert.ok(face.geometry.index.count>5000)
 pose({EyeBlinkLeft:1,EyeBlinkRight:1,mouth_aa:.48},.16,0)
 assert.equal(face.morphTargetInfluences[0],1)
 assert.ok(face.morphTargetInfluences[1]>.7)
 assert.ok(root.getObjectByName('Left eye').rotation.y>0)
 root.traverse(o=>{
  if(o.geometry)for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
 })
})
test('closed lids cover both eyes and rounded vowels stay inside the lip contours',()=>{
 const {root,pose}=createHead(new Texture())
 const face=root.getObjectByName('Face')
 function front(x,y){
  root.updateMatrixWorld(true)
  return new Raycaster(new Vector3(x,y,400),new Vector3(0,0,-1))
   .intersectObject(root,true).find(hit=>hit.object.visible)
 }
 pose({},0,0)
 for(const side of [-1,1])assert.notEqual(front(side*71,139).object,face)
 pose({EyeBlinkLeft:1,EyeBlinkRight:1,mouth_U:.97,MouthPucker:.92},0,0)
 for(const side of [-1,1]){
  for(const y of [132,139,149,157])assert.ok(front(side*71,y).object===face)
  const cheek=front(side*52,-8)
  assert.ok(cheek.object===face&&cheek.face.materialIndex===0)
 }
 const center=front(0,-8)
 assert.ok(center.object===face&&center.face.materialIndex===1)
})
