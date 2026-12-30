import test from 'node:test'
import assert from 'node:assert/strict'
import {microphone,speaker} from '../src/chef-audio.js'
import {consult} from '../src/chef.js'
import {initial,sale,today} from '../src/model.js'

function capture(t){
 t.mock.timers.enable({apis:['setTimeout']})
 const events=[],heard=[],sent=[]
 let current
 global.window={SpeechRecognition:class{
  start(){current=this;this.onstart()}
  abort(){this.onend()}
  send(phrase,final){this.onresult({results:[{0:{transcript:phrase},isFinal:final}]})}
 }}
 const mic=microphone({change:k=>events.push(k),transcript:v=>heard.push(v),answer:q=>sent.push(q)})
 return {mic,events,heard,sent,rec:()=>current}
}
test('a corrected final replaces the draft and sends once, after the mic closes',async t=>{
 const {mic,sent,rec,events}=capture(t)
 await mic.listen('gu',true)
 const r=rec()
 r.send('આજે',false)
 r.send('આજે કેટલું',true)
 assert.deepEqual(sent,[])
 r.send('આજે કેટલું વેચાણ થયું',true)
 r.onend()
 t.mock.timers.tick(1200)
 assert.deepEqual(sent,['આજે કેટલું વેચાણ થયું'])
 assert.equal(events.at(-1),'idle')
})
test('silence, non-final speech and stale callbacks do not submit a question',async t=>{
 const {mic,rec,sent,events}=capture(t)
 await mic.listen('hi',true)
 const r=rec()
 r.send('बिक्री',false)
 r.onend()
 assert.equal(events.at(-1),'review')
 await mic.listen('en')
 const next=rec()
 next.send('profit today',true);mic.stop()
 r.send('कल',true)
 t.mock.timers.tick(30000)
 assert.deepEqual(sent,[])
})
test('recognition errors are actionable and a stopped player never opens the mic',async t=>{
 const {mic,rec,events}=capture(t)
 for(const [code,result] of [['network','network'],['language-not-supported','unsupportedLang'],['service-not-allowed','denied']]){
  await mic.listen('gu',true)
  rec().onerror({error:code})
  assert.equal(events.at(-1),result)
 }
 let u,completed=0
 global.SpeechSynthesisUtterance=class{}
 window.speechSynthesis={getVoices:()=>[{lang:'hi-IN',localService:true}],speak:v=>{u=v},cancel:()=>{}}
 const audio=speaker(()=>{})
 await audio.play({text:'नमस्ते',lang:'hi'},false,()=>completed++)
 audio.stop();u.onend();assert.equal(completed,0)
 await audio.play({text:'नमस्ते',lang:'hi'},false,()=>completed++)
 u.onend();u.onend()
 assert.equal(completed,1)
})
test('spoken summaries follow the ledger in all languages and keep the missing-cost warning',()=>{
 const a=initial('Kitchen')
 a.menu.push({id:'chai',name:'Chai',price:55,pack:0,cost:20,recipe:[]})
 a.sales.push(sale(a,{date:today(),dish:'chai',qty:3,gross:165,discount:0,fees:0,channel:'Store',received:null}))
 for(const [q,l] of [['Hey chef, how much did we sell today?','en'],['अच्छा शेफ आज कितनी बिक्री हुई','hi'],['શેફ આજે કેટલું વેચાણ થયું','gu']]){
  const r=consult(a,q)
  assert.equal(r.lang,l)
  assert.match(r.speech,/165/)
  const profit=consult(a,'profit today',{lang:l})
  assert.match(profit.speech,/105/)
  assert.match(profit.speech,/missing|छूटे|બાકી/)
  assert.doesNotMatch(profit.speech,/[·−]/)
 }
})
