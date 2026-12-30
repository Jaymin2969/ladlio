import test from 'node:test'
import assert from 'node:assert/strict'
import {menuScenes,clips} from '../src/motion.js'

test('every available dish can be presented without inventing a recipe',()=>{
 const items=['Dal Makhani','Paneer Butter Masala','House special','Masala Chai'].map(name=>({name}))
 items[0].sold=true
 assert.deepEqual(menuScenes(items),[{index:1,art:6},{index:2,art:7},{index:3,art:5}])
 assert.deepEqual(menuScenes([{name:'Sold',sold:true}]),[])
 assert.equal(new Set(clips).size,17)
})

test('each sample has its own preparation and matching service in all languages',async()=>{
 const {chapters}=await import('../src/motion.js')
 const unique=new Set()
 for(let art=0;art<7;art++){
  const steps=chapters(art)
  assert.ok(steps.length>=2)
  assert.equal(steps.at(-1).art,art)
  unique.add(steps[0].art)
  for(const step of steps){
   assert.ok(clips[step.art])
   assert.equal(step.labels.length,3)
   assert.ok(step.labels.every(x=>x.length>0))
  }
 }
 assert.equal(unique.size,7)
 assert.deepEqual(chapters(7),[])
})
