import {chromium} from 'playwright'
import axe from 'axe-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {initial,validate,sale,today,shiftDate} from '../src/model.js'

const base=process.argv[2]||'http://127.0.0.1:48792/'
const out=process.env.OUT||'test-results'
fs.mkdirSync(out,{recursive:true})
const a=initial('Green Mango Test Kitchen')
a.menu.push({id:'chai',name:'Chai',price:70,cost:20,pack:5,recipe:[]})
for(const [qty,d] of [[17,0],[8,-1]])a.sales.push(sale(a,{date:shiftDate(today(),d),dish:'chai',qty,gross:qty*70,discount:0,fees:0,channel:'Dine-in',received:null}))
validate(a)
const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']})
const errors=[]
try{
 for(const width of [390,320,1360]){
 const p=await b.newPage({isMobile:width<700,hasTouch:width<700,viewport:{width,height:width===320?640:844},reducedMotion:width===320?'reduce':'no-preference'})
 p.on('pageerror',error=>{console.warn(error.message);errors.push(error.message)})
 const urls=[]
 p.on('request',r=>urls.push(r.url()))
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,180));errors.push(m.text().slice(0,180))}})
 p.setDefaultTimeout(12000)
 await p.addInitScript(({a,width})=>{
  if(!localStorage.getItem('ladlio.v1'))localStorage.setItem('ladlio.v1',JSON.stringify(a))
  window.heard=[];window.pcm=[];window.spoken=[]
  window.SpeechRecognition=class{
   start(){window.rec=this;heard.push(this.lang);this.onstart()}
   abort(){this.aborted=true}
   emit(transcript,isFinal){this.onresult({results:[{0:{transcript},isFinal}]})}
  }
  Object.defineProperty(window,'speechSynthesis',{value:{
   getVoices:()=>[{lang:'hi-IN',localService:true},{lang:'gu-IN',localService:false}],
   speak:u=>{spoken.push(u.lang);u.onstart()},cancel:()=>{}
  }})
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   let peak=0
   for(const x of this.buffer.getChannelData(0))peak=Math.max(peak,Math.abs(x))
   pcm.push([this.buffer.duration,peak])
   return start.apply(this,args)
  }
  if(width===320){
   const fn=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:fn.call(this,k,...args)}
  }
 },{a,width})
 const loc=s=>p.locator(s)
 const click=name=>loc('[data-chef="'+name+'"]').first().click()
 const lang=l=>loc('#chefLang').selectOption(l)
 const ask=async q=>{await loc('#chefInput').fill(q);await loc('#chefInput').press('Enter')}
 const answer=()=>loc('.chefReply p').last().innerText()
 const screen=async name=>{
  await p.screenshot({animations:'disabled',path:out+'/chat-'+name+'-'+width+'.png'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#chefForm').getBoundingClientRect().bottom<=innerHeight&&document.querySelector('.chefChat').getBoundingClientRect().bottom>innerHeight-80),name)
 }
 await p.goto(base,{timeout:100000})
 await loc('.chefLink').click()
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await loc('#chefStage canvas').count(),width===320?0:1)
 assert.match(await loc('.chefProfile').innerText(),/Green Mango/)
 await screen('intro')
 await lang('gu')
 await click('mic')
 assert.equal(await p.evaluate(()=>heard.length),0)
 await click('allow')
 await p.evaluate(()=>rec.emit('આજે',false))
 assert.equal(await loc('#chefInput').inputValue(),'આજે')
 await p.evaluate(()=>rec.emit('આજે કેટલું વેચાણ થયું?',true))
 assert.match(await answer(),/1,190/)
 await loc('[data-chef=ai]').waitFor()
 assert(!urls.some(s=>s.includes('/voice/')))
 await screen('gujarati')
 await lang('hi')
 await click('mic')
 await p.evaluate(()=>rec.emit('और कल?',true))
 assert.match(await answer(),/560/)
 assert.deepEqual(await p.evaluate(()=>spoken),['hi-IN'])
 await click('mic')
 await lang('en')
 await click('mic')
 await p.evaluate(()=>rec.onerror({error:'not-allowed'}))
 assert.match(await loc('#chefNote').innerText(),/blocked/)
 assert.deepEqual(await p.evaluate(()=>heard),['gu-IN','hi-IN','en-IN'])
 await click('mic')
 await lang('gu')
 await p.evaluate(()=>rec.emit('sales today',true))
 assert.equal(await loc('.chefReply').count(),2)
 await lang('en')
 await ask('What was my profit today?')
 assert.match(await answer(),/765/)
 await loc('.chefReply summary').last().click()
 await loc('.chefReply dl').last().waitFor()
 await screen('profit')
 await p.evaluate(axe.source)
 const issues=await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
 if(issues.length)errors.push([width,issues])
 await click('clear')
 assert.equal(await loc('.chefTurn').count(),0)
 await ask('<img alt="test" src=x onerror=alert(1)>')
 assert.equal(await loc('#chefLog img').count(),0)
 await click('clear')
 await ask('Which dish sold most today?')
 await ask('उसका मार्जिन कितना है?')
 assert.match(await answer(),/64.29/)
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('ladlio.v1'))),a)
 if(width===390){
  await ask('આજે કેટલું વેચાણ થયું?')
  await loc('#chefVoice').selectOption('ai')
  for(const [i,q] of ['','आज की बिक्री','Net sales today'].entries()){
   if(i){
    await ask(q)
    await loc('.chefTools button').last().click()
   }
   await p.waitForFunction(n=>pcm.length>n||document.querySelector('.chefView').dataset.status==='audioError',i,{timeout:175000})
   const readings=await p.evaluate(()=>pcm)
   console.log('Real synthesis',i,readings[i])
   assert.ok(readings[i]?.[0]>.3&&readings[i][1]>.005)
   await click('mic')
  }
  await p.context().setOffline(true)
  await p.goto(base+'#chef')
  await p.reload()
  await ask('આજે કેટલું વેચાણ થયું?')
  assert.match(await answer(),/1,190/)
  await loc('#chefVoice').selectOption('ai')
  await p.waitForFunction(()=>pcm.length>0,{timeout:40000})
  console.log('Offline voice and answers passed')
  await p.context().setOffline(false)
 }
 await click('back')
 await p.evaluate(()=>{delete window.SpeechRecognition;Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined})})
 await loc('.chefLink').click()
 await click('mic')
 assert.match(await loc('#chefNote').innerText(),/supported/)
 await ask('Sales today')
 assert.match(await answer(),/1,190/)
 await click('back')
 await loc('.chefLink').click()
 assert.equal(await loc('.chefTurn').count(),0)
 await p.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{key:'ladlio.v1'})))
 assert.equal(await loc('#chefInput').isDisabled(),true)
 assert(!urls.some(url=>new URL(url).origin!==new URL(base).origin||/Mango|Chai|1190/.test(url)))
 await p.close()
 console.log(width,'speech events, ledger, app navigation and stale data checks passed')
 }
}finally{await b.close()}
assert.deepEqual(errors,[])
