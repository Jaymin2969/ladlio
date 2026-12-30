import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {facialPose,gesture,wordShapes} from '../src/chef-motion.js'
const file=fs.readFileSync('assets/chef.glb')
const rig=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
test('actual shipped rig contains every face channel and both articulated hands',()=>{
 const shapes=rig.meshes[0].extras.targetNames
 for(const name of Object.keys(facialPose(1,'speaking',.3,{weights:{PP:1},energy:.8})))assert.ok(shapes.includes(name),name)
 for(const side of ['L','R'])for(const part of ['Hand','Forearm','UpperArm','Finger0','Finger11','Finger42']){
  assert.ok(rig.nodes.some(n=>n.name===side+part))
 }
})
test('mouth closes at pauses, rounds for vowels, and can blink independently of speech',()=>{
 const pose=(mode,weights,time=0)=>facialPose(time,mode,1,{weights,energy:.65})
 const rounded=pose('speaking',{U:.9}),open=pose('speaking',{aa:.9})
 assert.ok(rounded.MouthPucker>open.MouthPucker)
 assert.ok(open.mouth_aa>.2)
 assert.equal(pose('listening',{aa:.9}).mouth_aa,0)
 assert.equal(pose('speaking',{}).mouth_aa,0)
 const blinks=Array.from({length:600},(_,i)=>pose('idle',{},i/60).EyeBlinkLeft)
 assert.ok(Math.max(...blinks)>.96&&blinks.filter(x=>x>.7).length<35)
})
test('left and right gestures alternate and stop at rest',()=>{
 const lifts=[1,-1].map(side=>Array.from({length:90},(_,i)=>gesture(side,i/10,'speaking',.8).lift))
 for(const side of lifts)assert.ok(Math.max(...side)>.68&&Math.min(...side)<.15)
 assert.ok(lifts[0].some((v,i)=>v-lifts[1][i]>.4))
 assert.equal(gesture(1,2,'idle',1).lift,0)
})
test('device speech has a multilingual approximation when no PCM is available',()=>{
 for(const word of ['profit','मुनाफा','પૈસા']){
  const shapes=wordShapes(word)
  assert.ok(shapes.includes('PP')&&shapes.length>=2,word)
 }
})
