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
  window.draws=0
  const render=WebGL2RenderingContext.prototype.drawElements
  WebGL2RenderingContext.prototype.drawElements=function(...args){
   if(this.canvas.parentNode?.id==='chefStage')draws++
   return render.apply(this,args)
  }
  window.moves=[]
  window.Worker=class extends Worker{
   constructor(...args){
    super(...args)
    this.addEventListener('message',({data})=>{
     if(data.audio)moves.push({events:data.events||[],duration:data.audio.length/24})
    })
   }
  }
  window.heard=[];window.pcm=[];window.spoken=[];window.finishedAt=0
  window.SpeechRecognition=class{
   start(){window.rec=this;window.reopened=performance.now();heard.push(this.lang);this.onstart()}
   abort(){this.aborted=true}
   emit(transcript,isFinal){this.onresult({results:[{0:{transcript},isFinal}]})}
  }
  Object.defineProperty(window,'speechSynthesis',{value:{
   getVoices:()=>[{lang:'hi-IN',localService:true},{lang:'gu-IN',localService:false}],
   speak:u=>{window.playback=u;spoken.push(u.lang);u.onstart()},cancel:()=>{}
  }})
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   let peak=0
   for(const x of this.buffer.getChannelData(0))peak=Math.max(peak,Math.abs(x))
   const at=args[0],gap=at-finishedAt
   pcm.push([this.buffer.duration,peak,Math.round(gap*1000)])
   window.finishedAt=at+this.buffer.duration
   const node=this
   node.addEventListener('ended',()=>{window.lastEnded=performance.now()})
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
 await loc('#chefStage[data-model='+(width===320?'fallback':'ready')+']').waitFor()
 assert.match(await loc('.chefProfile').innerText(),/Green Mango/)
 await screen('intro')
 if(width<700){
  const portrait=loc('.chefPortrait')
  const height=(await portrait.boundingBox()).height
  await loc('[data-chef=expand]').tap()
  await p.waitForTimeout(340)
  assert.ok((await portrait.boundingBox()).height>height+30)
  await screen('large')
  if(width===390){
   await p.waitForFunction(()=>draws>4)
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
   const still=await p.evaluate(()=>draws)
   await p.waitForTimeout(350)
   assert.equal(await p.evaluate(()=>draws),still)
   await loc('[data-chef=rotate]').press('Enter')
   assert.ok(await p.evaluate(()=>draws)>still)
   await p.emulateMedia({reducedMotion:'no-preference'})
  }else{
   assert.match(await loc('#chefStage').evaluate(e=>getComputedStyle(e).backgroundImage.slice(0,30)),/image\/webp/)
  }
  await click('expand')
 }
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
 await loc('.chefTurn').nth(1).waitFor()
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
 await lang('hi')
 await click('talk')
 await loc('#chefPermission').waitFor()
 await click('allow')
 assert.equal(await loc('.chefView').getAttribute('data-status'),'listening')
 await p.evaluate(()=>rec.emit('आज कितनी बिक्री हुई',true))
 await loc('.chefTurn').first().waitFor()
 assert.match(await answer(),/1,190/)
 const turns=await p.evaluate(()=>heard.length)
 await screen('speaking')
 await p.evaluate(()=>playback.onend())
 await p.waitForFunction(n=>heard.length>n,turns)
 await p.evaluate(()=>rec.emit('और कल',true))
 await loc('.chefTurn').nth(1).waitFor()
 assert.match(await answer(),/560/)
 await click('interrupt')
 assert.equal(await loc('.chefView').getAttribute('data-status'),'listening')
 await p.evaluate(()=>rec.emit('रुक जाओ',true))
 await p.waitForFunction(()=>document.querySelector('.chefView').dataset.status==='idle')
 assert.equal(await loc('.chefTurn').count(),2)
 assert.equal(await loc('[data-chef=talk]').getAttribute('aria-pressed'),'false')
 await click('talk');await click('allow')
 await p.evaluate(()=>rec.emit('कल कितना मुनाफा हुआ',true))
 await loc('.chefTurn').nth(2).waitFor()
 await p.evaluate(()=>playback.onend())
 const canceled=await p.evaluate(()=>heard.length)
 await click('talk')
 await p.waitForTimeout(750)
 assert.equal(await p.evaluate(()=>heard.length),canceled)
 await lang('en')
 await click('clear')
 await ask('<img alt="test" src=x onerror=alert(1)>')
 assert.equal(await loc('#chefLog img').count(),0)
 await click('clear')
 await ask('Which dish sold most today?')
 await ask('उसका मार्जिन कितना है?')
 assert.match(await answer(),/64.29/)
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('ladlio.v1'))),a)
 if(width===390){
  await ask('આજે કેટલું વેચાણ થયું?')
  let sent=0
  await loc('#chefVoice').selectOption('ai')
  for(const [i,q] of ['','आज की बिक्री','Net sales today'].entries()){
   if(i){
    await ask(q)
    if(i===2)await loc('#chefVoice').selectOption('charvi')
    else await loc('.chefTools button').last().click()
   }
   await p.waitForFunction(n=>pcm.length>n||document.querySelector('.chefView').dataset.status==='audioError',sent,{timeout:175000})
   if(!i){
    await loc('[data-chef=expand]').tap()
    await p.waitForTimeout(820)
    await screen('articulation')
    assert.ok(await loc('#chefLog').evaluate(el=>el.scrollHeight-el.scrollTop-el.clientHeight<=2))
    await click('expand')
   }
   await p.waitForFunction(()=>['idle','audioError'].includes(document.querySelector('.chefView').dataset.status),null,{timeout:60000})
   const readings=await p.evaluate(n=>pcm.slice(n),sent)
   const duration=readings.reduce((sum,[seconds])=>sum+seconds,0)
   console.log('Streaming voice',i,readings.length,'chunks',duration,'seconds, gaps in ms',readings.slice(1).map(v=>v[2]))
   assert.ok(duration>2&&readings.length>=2&&readings.some(([,peak])=>peak>.005))
   const tracks=await p.evaluate(n=>moves.slice(n),sent)
   assert.equal(tracks.length,readings.length)
   const ids=new Set(tracks.flatMap(t=>t.events.map(e=>e.id)))
   console.log('Sound classes detected',ids.size)
   assert.ok(ids.size>=4)
   for(const {events,duration} of tracks)for(const [j,e] of events.entries()){
    assert.ok(e.ms>=0&&e.ms<=duration&&(!j||e.ms>=events[j-1].ms))
   }
   sent+=readings.length
  }
  await lang('gu')
  await click('talk');await click('allow')
  const count=await p.evaluate(()=>heard.length)
  await p.evaluate(()=>rec.emit('આજે કેટલું વેચાણ થયું?',true))
  await p.waitForFunction(n=>heard.length>n,count,{timeout:45000})
  const pause=await p.evaluate(()=>reopened-lastEnded)
  console.log('Listening resumed',Math.round(pause),'ms after audible reply ended')
  assert.ok(pause>=400)
  await click('talk')
  await p.context().setOffline(true)
  await p.goto(base+'#chef')
  await p.reload()
  await ask('આજે કેટલું વેચાણ થયું?')
  assert.match(await answer(),/1,190/)
  await loc('#chefVoice').selectOption('ai')
  await loc('#chefStage[data-model=ready]').waitFor()
  await p.waitForFunction(()=>pcm.length>0||document.querySelector('.chefView').dataset.status==='audioError',null,{timeout:40000})
  assert.ok(await p.evaluate(()=>moves[0]?.events.length>0))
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
