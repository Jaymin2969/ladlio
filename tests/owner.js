import {chromium} from 'playwright'
import axe from 'axe-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const base=process.argv[2]||'http://127.0.0.1:48792/'
const out=process.env.OUT||'test-results'
fs.mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const issues=[]
try{
 for(const width of [1440,390,320,768,1080]){
 const p=await b.newPage({isMobile:width<700,hasTouch:width<700,viewport:{width,height:width>900?980:844},reducedMotion:'reduce'})
 const loc=s=>p.locator(s)
 p.setDefaultTimeout(7500)
 p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Content Security Policy'))issues.push([width,m.text().slice(0,100)])})
 p.on('pageerror',e=>issues.push([width,e.message]))
 const data=()=>p.evaluate(()=>JSON.parse(localStorage['ladlio.v1']))
 const go=k=>loc('[data-tool="'+k+'"]').first().click()
 const fill=async values=>{for(const [k,v] of Object.entries(values))await loc('#p-'+k).fill(String(v))}
 const submit=id=>loc('#'+id+' button[type=submit]').click()
 const screen=async name=>{
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForTimeout(160)
  await p.screenshot({path:out+'/'+name+'-'+width+'.png'})
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))issues.push([width,name,'overflow'])
 }
 await p.goto(base,{timeout:100000})
 await loc('#plateTotal').waitFor()
 assert.equal(await loc('#plateTotal').innerText(),'₹75.35')
 const checkHeader=async()=>{
  assert.ok((await p.title()).endsWith(' · KesarBell'))
  assert.ok(await loc('.ppBrand img[alt="KesarBell"]').evaluate(img=>img.naturalWidth>0))
  assert.ok((await loc('.chefLink').boundingBox()).width>=44)
  if(width>940)assert.ok(await loc('.ppHead nav span,.chefLink span').evaluateAll(labels=>
   labels.every(label=>label.offsetHeight<=Math.ceil(parseFloat(getComputedStyle(label).lineHeight)))))
 }
 await screen('owner')
 await checkHeader()
 assert.equal(await loc('#plateArt video').count(),1)
 assert.equal(await loc('#plateArt video').evaluate(v=>v.paused),true)
 await go('explode');await go('mode-direct')
 assert.equal(await loc('#plateTotal').innerText(),'₹170')
 await go('mode-delivery')
 if([390,1440].includes(width)){
  await p.evaluate(axe.source)
  for(const section of ['dish','close','bills','history','more']){
   await go('tab-'+section)
   const f=await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target]))
   if(f.length)issues.push([section,width,f])
  }
 }
 await go('tab-dish')
 for(const l of ['gu','hi']){
  await loc('#language').selectOption(l)
  assert.equal(await loc('html').getAttribute('lang'),l)
  await screen(l)
  await checkHeader()
 }
 await loc('#language').selectOption('en')
 if(![390,320,1440].includes(width)){await p.close();continue}
 await go('setup');await fill({company:'My test restaurant'});await submit('setupForm')
 await fill({name:'Sample',price:300,food:100,discount:30,pack:15,tax:18,commission:25})
 assert.equal(await loc('#plateTotal').innerText(),'₹75.35')
 await submit('dishForm')
 assert.equal((await data()).owner.plates.length,1)
 await go('tab-close');await fill({opening:100,cash:800,collect:50,out:140,removed:310,counted:480,upi:500,bank:450,credit:200,delivery:300,book:1820,card:0})
 assert.match(await loc('#closeResult').innerText(),/-₹50/)
 await submit('closeForm')
 await fill({counted:495});await submit('closeForm')
 assert.equal((await data()).owner.events[0].before.counted,480)
 await go('tab-bills')
 await fill({reserve:1000});await submit('funds')
 await fill({payee:'Rent',amount:1200});await submit('billForm')
 assert.match(await loc('#cashPlan').innerText(),/-₹200/)
 await screen('bills')
 await go('settle-'+(await data()).owner.bills[0].id)
 assert.equal((await data()).owner.bills[0].done,true)
 await go('tab-history')
 assert.equal(await loc('#trend').count(),1)
 await go('tab-more')
 const [download]=await Promise.all([p.waitForEvent('download'),go('backup')])
 assert.match(download.suggestedFilename(),/^kesarbell-.*\.json$/)
 const backup=await download.path()
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await p.context().setOffline(true)
 await p.reload({timeout:15000})
 await go('tab-history')
 assert.match(await loc('.ppGrid').innerText(),/Sample/)
 await p.evaluate(()=>localStorage.removeItem('ladlio.v1'))
 await p.reload()
 await go('tab-more')
 await loc('#restoreBook').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:fs.readFileSync(backup)})
 await go('doRestore')
 assert.equal((await data()).owner.closes[0].counted,495)
 await go('tab-more');await go('demo')
 await go('review')
 await screen('review')
 await loc('[data-act="countStock"]').click()
 await loc('#f-actual').fill('10');await submit('popup')
 assert.match(await loc('#content').innerText(),/Paneer/)
 await p.reload()
 await go('scene');await screen('floor')
 await loc('[data-act="view3d:dish"]').click();await loc('[data-act="explode"]').click()
 await loc('[data-act="view3d:host"]').click();await loc('#chefInput').fill('Prime cost');await loc('#chefInput').press('Enter')
 assert.match(await loc('#chefLog').innerText(),/Prime cost|प्राइम कॉस्ट|પ્રાઇમ કોસ્ટ/)
 await screen('chef')
 await p.close()
 console.log(width,'offline reload, restore, history, dish, billing, close, stock, studio, assistant passed')
 }
 const p=await b.newPage()
 await p.addInitScript(()=>{const fn=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:fn.call(this,k,...args)}})
 await p.goto(pathToFileURL(resolve('docs/index.html')).href)
 assert.equal(await p.locator('#plateTotal').innerText(),'₹75.35')
 await p.waitForFunction(()=>document.querySelector('#plateArt video')?.readyState>=2)
 assert.equal(await p.locator('#plateArt video').evaluate(v=>v.duration),6)
 console.log('Standalone file, WebGL fallback passed')
}finally{await b.close()}
console.log(JSON.stringify(issues))
assert.deepEqual(issues,[])
