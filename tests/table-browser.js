import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {initial,validate} from '../src/model.js'
import axe from 'axe-core'
import fs from 'node:fs'
import sharp from 'sharp'
import jsQR from 'jsqr'
const base=process.argv[2]||'http://127.0.0.1:48792/'
const out=(process.env.OUT||'test-results')+'/table'
fs.mkdirSync(out,{recursive:true})
const restaurant=initial('Pepper House','INR',true)
restaurant.menu[1].guestInfo='Grilled with spices.'
restaurant.menu[2].availability='Sold out'
validate(restaurant)
const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']})
const errors=[]
async function device(width,staff=false){
 const p=await b.newPage({viewport:{width,height:width===320?660:844},deviceScaleFactor:1.5,isMobile:width<700,hasTouch:true,reducedMotion:'reduce'})
 p.on('pageerror',e=>{errors.push(e.message.slice(0,170));console.log(e.message.slice(0,160))})
 p.on('request',r=>{if(r.url().startsWith('http')&&new URL(r.url()).origin!==new URL(base).origin)errors.push('external request')})
 p.setDefaultTimeout(16000)
 await p.addInitScript(a=>{
  if(a&&!localStorage.getItem('ladlio.v1'))localStorage.setItem('ladlio.v1',JSON.stringify(a))
  window.turn=0
  window.SpeechRecognition=class{
   start(){window.rec=this;turn++;this.onstart()}
   emit(transcript){this.onresult({results:[{0:{transcript},isFinal:true}]});this.onend()}
   abort(){}
  }
  Object.defineProperty(window,'speechSynthesis',{value:{
   getVoices:()=>['gu','hi','en'].map(s=>({lang:s+'-IN',localService:true})),
   speak:u=>{window.last=u.text;u.onstart();setTimeout(()=>u.onend(),240)},cancel(){}
  }})
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
 },staff?restaurant:null)
 return p
}
async function screen(p,name,check=true){
 await p.screenshot({path:out+'/'+name+'.png',scale:'css',fullPage:true})
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 if(check){
  await p.evaluate(axe.source)
  const failures=await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  if(failures.length){console.log(name,JSON.stringify(failures).slice(0,420));errors.push(...failures)}
 }
}
const service=(p,k)=>p.locator('[data-service="'+k+'"]').click()
const guest=(p,k)=>p.locator('[data-waiter="'+k+'"]').click()
async function say(p,t){
 const n=await p.evaluate(()=>turn)
 await p.evaluate(v=>rec.emit(v),t)
 return n
}
async function next(p,t){
 const n=await say(p,t)
 await p.waitForFunction(n=>turn>n,n)
}
async function ask(p,t){
 await p.locator('#spoken').fill(t);await p.locator('#spoken').press('Enter')
}
const db=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('ladlio.v1')))
try{
 const staff=await device(390,true)
 await staff.goto(base+'#tables',{timeout:70000})
 await staff.locator('#tableNumber').fill('7')
 await screen(staff,'staff')
 await service(staff,'phone')
 const url=await staff.locator('#tableURL').inputValue()
 assert.ok(url.startsWith(base+'#table='))
 const qr=await staff.locator('#handoff .tableQR').screenshot()
 const {data,info}=await sharp(qr).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 assert.equal(jsQR(new Uint8ClampedArray(data),info.width,info.height)?.data,url)
 const diner=await device(320)
 await diner.goto(url,{timeout:70000})
 await diner.locator('#chefStage[data-model=ready]').waitFor()
 await screen(diner,'phone')
 assert.equal(await db(diner),null)
 await ask(diner,'Revenue today')
 assert.equal(await diner.locator('.revCard').count(),0)
 assert.match(await diner.locator('#answer').innerText(),/menu/)
 await ask(diner,'What is in paneer tikka?')
 assert.match(await diner.locator('#answer').innerText(),/Grilled with spices/)
 await diner.locator('#guestLang').selectOption('hi')
 await guest(diner,'mic');await guest(diner,'allow')
 await diner.waitForFunction(()=>window.turn>0)
 await say(diner,'दो नंबर २ और एक नंबर ६')
 await diner.locator('#cartBar:not([hidden])').waitFor()
 assert.match(await diner.locator('#answer').innerText(),/Paneer Tikka/)
 await diner.locator('#guestLang').selectOption('en')
 await ask(diner,'confirm order')
 assert.equal(await diner.locator('#myCode').count(),0)
 await guest(diner,'minus1')
 assert.equal(await diner.locator('#checkOrder').isVisible(),false)
 await ask(diner,'review order')
 await guest(diner,'confirm')
 await screen(diner,'order')
 const photo=await diner.locator('#checkOrder .tableQR').screenshot()
 const code=await diner.locator('#myCode').inputValue()
 assert.equal((await db(staff)).orders.length,0)
 await staff.locator('#scanOrder').setInputFiles({name:'order.png',mimeType:'image/png',buffer:photo})
 await staff.locator('[data-service=send]').waitFor()
 assert.match(await staff.locator('#reviewTicket').innerText(),/390/)
 await service(staff,'send')
 assert.equal((await db(staff)).orders.length,1)
 await diner.close()
 await staff.reload()
 await staff.goto(base+'#tables')
 await staff.reload()
 await staff.locator('#returnCode').fill(code)
 await staff.locator('#receive button').click()
 assert.match(await staff.locator('#serviceError').innerText(),/already been used/)
 console.log('Phone QR round-trip, ingredients, corrections and duplicate protection passed')
 await staff.locator('#tableNumber').fill('8')
 await service(staff,'tablet')
 await staff.locator('#tablePin').fill('1234')
 await staff.locator('#staffGate button').click()
 await staff.locator('#spoken').waitFor()
 await staff.reload()
 await staff.locator('#chefStage[data-model=ready]').waitFor()
 await screen(staff,'tablet')
 await staff.locator('#guestLang').selectOption('gu')
 await guest(staff,'hands')
 await guest(staff,'allow')
 await staff.waitForFunction(()=>window.turn>0)
 await next(staff,'પનીર ટિક્કામાં શું છે')
 assert.match(await staff.locator('#answer').innerText(),/Grilled/)
 await next(staff,'બે પનીર ટિક્કા અને એક મસાલા ચા')
 await next(staff,'ઓર્ડર બતાવો')
 await screen(staff,'review')
 assert.equal((await db(staff)).orders.length,1)
 await say(staff,'ઓર્ડર પાક્કો કરો')
 await staff.waitForFunction(()=>JSON.parse(localStorage.getItem('ladlio.v1')).orders.length===2)
 await ask(staff,'confirm order')
 const a=await db(staff)
 assert.equal(a.sales.length,restaurant.sales.length)
 assert.deepEqual(a.orders.map(o=>o.label),['Table 7','Table 8'])
 await guest(staff,'staff')
 await staff.locator('#returnPin').fill('1111');await staff.locator('#staffReturn button').click()
 await staff.locator('#pinError:not(:empty)').waitFor()
 await staff.locator('#returnPin').fill('1234');await staff.locator('#staffReturn button').click()
 await staff.locator('.tickets').waitFor()
 console.log('Tablet guard, hands-free order, confirmation, kitchen ticket and unchanged sales passed')
 await staff.goto(base+'#chef');await staff.reload()
 await staff.locator('[data-chef=mic]').click()
 await staff.locator('[data-chef=allow]').click()
 await staff.waitForFunction(()=>window.turn>0)
 await say(staff,'What is the revenue of seven days?')
 await staff.locator('.revCard').waitFor()
 assert.equal(await staff.locator('.revLine').count(),7)
 await screen(staff,'revenue')
 await staff.locator('[data-chef=clear]').click()
 await staff.locator('[data-chef=tables]').click()
 await staff.locator('#tableNumber').waitFor()
 await staff.close()
 const invalid=await device(390,true)
 await invalid.goto(base+'#table=bogus')
 await invalid.getByText('Menu unavailable').waitFor()
 assert.equal(await invalid.locator('.chefLink').count(),0)
 await invalid.close()
 assert.deepEqual(errors,[])
 console.log('Owner revenue, malformed menu link, accessibility and mobile width checks passed')
}finally{await b.close()}
