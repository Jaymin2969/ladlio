import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ingredientKind,foodState} from '../src/cooking.js'
import {notebook} from '../src/reel.js'

test('ingredient families guide the cooking surface and keep unknown foods neutral',()=>{
 for(const [name,kind] of [['Basmati rice','grain'],['ચોખા','grain'],['टमाटर','tomato'],['Coriander','leaf'],['House special','other']])assert.equal(ingredientKind(name),kind)
})
test('cooking progresses monotonically through two chef cycles before the plate reveal',()=>{
 const states=[0,1,2,3,3.99].map(foodState)
 assert.equal(states[0].heat,0)
 assert.ok(states[4].heat===1&&states[4].reveal>.98)
 assert.ok(states[3].fill>states[1].fill)
 assert.ok(states.every((s,i)=>!i||s.heat>=states[i-1].heat))
})
test('notebook exports only the selected dish and frames as inert data',()=>{
 const name='Soup"); raise Exception() #'
 const project=notebook({name,ingredients:['Tomato'],cost:1234567,method:'stir'},Array(5).fill('data:image/jpeg;base64,AA=='))
 const data=JSON.parse(atob(project.cells[2].source[0].split('b64decode("')[1].split('"')[0]))
 assert.equal(data.name,name)
 assert.equal(data.frames.length,5)
 assert.ok(!JSON.stringify(project).includes('1234567'))
 assert.ok(!project.cells.some(c=>c.source.join('').includes(name)))
})
