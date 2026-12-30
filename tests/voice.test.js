import test from 'node:test'
import assert from 'node:assert/strict'
import {voiceFile} from '../docs/voice/download.mjs'

test('voice retries a stalled request once and keeps the new data',async()=>{
 let calls=0
 const mock=(url,{signal})=>{
  assert.equal(url,'./model.gz')
  if(++calls===1)return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('stalled'))))
  return new Response(new Uint8Array([1,2,3]))
 }
 assert.deepEqual(await voiceFile('model.gz',mock,[10,100]),new Uint8Array([1,2,3]))
 assert.equal(calls,2)
})
test('a truncated voice response retries and a permanent failure stops',async()=>{
 let calls=0
 const parsed=await voiceFile('meta.json',async()=>new Response(++calls===1?'{':'{"valid":true}'),[50,50])
 assert.equal(parsed.valid,true)
 calls=0
 await assert.rejects(voiceFile('model.gz',async()=>{calls++;return new Response('',{status:503})},[50,50]))
 assert.equal(calls,2)
})
