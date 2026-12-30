import test from 'node:test'
import assert from 'node:assert/strict'
import {menuScenes,clips} from '../src/motion.js'

test('every available dish can be presented without inventing a recipe',()=>{
 const items=['Dal Makhani','Paneer Butter Masala','House special','Masala Chai'].map(name=>({name}))
 items[0].sold=true
 assert.deepEqual(menuScenes(items),[{index:1,art:6},{index:2,art:7},{index:3,art:5}])
 assert.deepEqual(menuScenes([{name:'Sold',sold:true}]),[])
 assert.equal(new Set(clips).size,11)
})
