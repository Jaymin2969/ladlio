import {test} from 'node:test'
import assert from 'node:assert/strict'
import {methodFor,photoOK} from '../src/recipe-film.js'
import {initial,validate} from '../src/model.js'
import {publicMenu,makeInvite,readInvite} from '../src/table.js'
const jpg='data:image/jpeg;base64,/9j/AA=='
test('photo stories use conservative recipe cues and owner overrides',()=>{
 assert.equal(methodFor({name:'House bowl',ingredients:['Lentils','Garlic']}),'stir')
 assert.equal(methodFor({name:'મસાલા ચા'}),'pour')
 assert.equal(methodFor({name:'फ्रूट सलाद',ingredients:['Milk']}),'finish')
 assert.equal(methodFor({name:'Grilled corn'}),'brush')
 assert.equal(methodFor({name:'House soup',method:'finish'}),'finish')
 assert.equal(methodFor({name:'Unknown'}),'finish')
})
test('only approved photo formats and animation choices survive restore and sharing',async()=>{
 const a=initial('Test','INR',true)
 assert.equal(photoOK('https://bad.example/x'),false)
 assert.equal(photoOK(jpg+'"'),false)
 const d=a.menu[0]
 d.photo=jpg;d.method='stir'
 validate(a)
 assert.equal(publicMenu(a).items[0].photo,jpg)
 const {fragment}=await makeInvite(a,1)
 assert.equal((await readInvite(fragment)).menu.items[0].photo,jpg)
 d.availability='Hidden'
 assert.ok(!JSON.stringify(publicMenu(a)).includes(jpg))
 d.method='bad'
 assert.throws(()=>validate(a))
 d.method='finish';d.photo='data:image/svg+xml,no'
 assert.throws(()=>validate(a))
})

test('ingredient-only extras stay public without changing cost and duplicate stock names',()=>{
 const a=initial('Test','INR',true)
 a.menu[0].extraIngredients='Cream, ginger, lime'
 assert.deepEqual(publicMenu(a).items[0].ingredients,['Chicken','Cream','Tomato','ginger','lime'])
})
test('oversized photos leave a usable order link without a misleading sample film',async()=>{
 const a=initial('Test','INR',true)
 a.menu[0].photo=jpg.slice(0,-2)+'A'.repeat(60000)
 const {compact}=await makeInvite(a,1)
 const {menu}=await readInvite(compact)
 assert.equal(menu.items[0].photo,undefined)
 assert.equal(menu.items[0].custom,true)
})
