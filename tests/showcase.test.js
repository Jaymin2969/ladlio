import test from 'node:test'
import assert from 'node:assert/strict'
import {menuScenes as features} from '../src/motion.js'
test('Use generic service for non-matches and retain original order indexes',()=>{
 const list=features([{name:'Chai cake'},{name:'  PANEER   TIKKA '},{name:'Butter Chicken',sold:true},{name:'Chicken Biryani'},{name:'Butter Chicken pizza'}])
 assert.deepEqual(list,[{index:0,art:7},{index:1,art:1},{index:3,art:2},{index:4,art:7}])
 assert.deepEqual(features([]),[])
})
