import test from 'node:test'
import assert from 'node:assert/strict'
import {features} from '../src/showcase.js'
test('Illustrate exact menu matches and retain original order indexes',()=>{
 const list=features([{name:'Chai cake'},{name:'  PANEER   TIKKA '},{name:'Butter Chicken',sold:true},{name:'Chicken Biryani'},{name:'Butter Chicken pizza'}])
 assert.deepEqual(list,[{index:1,art:1},{index:3,art:2}])
 assert.deepEqual(features([]),[])
})
