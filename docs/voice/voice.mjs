// Optional same-origin voice. Only the static files named here are requested.
import * as ort from './ort.wasm.min.mjs'
import {MithiEngine} from './engine.mjs'
import {voiceFile} from './download.mjs'
let engine,lex,ready,latest,readLips
// Optional. Speech starts as soon as the voice is ready, even if this
// independent download stalls or a device has a partial offline cache.
Promise.all([import('./lips.mjs'),voiceFile('viseme-model.bin')])
 .then(([{lipReader},bytes])=>{readLips=lipReader(bytes.buffer)})
 .catch(()=>{})
async function init(){
 ort.env.wasm.numThreads=1
 ort.env.wasm.wasmPaths={mjs:new URL('./ort-wasm-simd-threaded.mjs',import.meta.url).href}
 const files={}
 let loaded=0
 const names=['runtime.gz','lexicon.json','word_encoder.onnx.gz','reader.onnx.gz','writer_mem.onnx.gz','writer_kv.onnx.gz','decoder.onnx.gz','depth.bin.gz','voices.json','mithi.json','depth.json']
 await Promise.all(names.map(async name=>{
  const data=await voiceFile(name)
  postMessage({id:latest,progress:++loaded,count:names.length})
  if(name==='runtime.gz')ort.env.wasm.wasmBinary=data
  else if(name==='lexicon.json')lex=data
  else files[name.replace(/\.gz$/,'')]=data
 }))
 engine=new MithiEngine(ort,files)
 await engine.init()
}
function* chunks(text,lang){
 const words=[],names=lex.names[lang]
 function word(w){
  const phones=Object.hasOwn(lex.terms,w)&&lex.terms[w]
  if(phones)words.push([w,phones])
  else for(const c of w)if(lex.terms[c])words.push([c,lex.terms[c]])
 }
 function integer(n){
  for(const [i,base] of [[3,10000000],[2,100000],[1,1000],[0,100]])if(n>=base){
   integer(Math.floor(n/base));word(names[i])
   if(n%base)integer(n%base)
   return
  }
  words.push([String(n),lex.digits[lang][n]])
 }
 // Mithi token 3 is a short comma pause. Preserve punctuation on the
 // preceding word, so the word encoder stays aligned with the phonemes.
 const normalized=text.toLowerCase().replace(/[-‑](?=\p{L})/gu,' ').replace(/(?<=\p{L})['’](?=\p{L})/gu,'').replace(/(\d),(?=\d)/g,'$1').replace(/([₹$£€])\s*(\d+(?:\.\d+)?)/g,'$2 $1')
 for(const token of normalized.match(/\d+(?:\.\d+)?|[\p{L}\p{M}]+|[,.?!।%₹$£€+−-]/gu)||[]){
  if(/[,.?!।]/u.test(token)){
   if(words.length)words.at(-1)[2]=token===','?3:lex.dot
   continue
  }
  const i='%−₹$£€+'.indexOf(token)
  if(i>=0)word(names[i+5])
  else if(token==='-')word(names[6])
  else if(/^\d/.test(token)){
   const [n,d]=token.split('.')
   if(n.length>11)for(const c of n)integer(+c)
   else integer(+n)
   if(d){word(names[4]);for(const digit of d)integer(+digit)}
  }else word(token)
 }
 if(!words.length)throw Error('No readable words')
 while(words.length){
  const p={ids:[0],tok_word:[-1],words:[],n_groups:0}
  while(words.length&&p.ids.length+words[0][1].length<155){
   const [w,phones,pause]=words.shift()
   if(p.n_groups){p.ids.push(lex.space);p.tok_word.push(-1)}
   p.ids.push(...phones);p.tok_word.push(...phones.map(()=>p.n_groups))
   if(pause&&words.length){p.ids.push(pause);p.tok_word.push(p.n_groups)}
   p.words.push(w);p.n_groups++
  }
  if(!p.n_groups)throw Error('Word too long')
  p.ids.push(lex.dot,0);p.tok_word.push(p.n_groups-1,-1)
  yield p
 }
}
let chain=Promise.resolve()
self.onmessage=({data:{id,text,lang,voice}})=>{
 latest=id
 if(!text)return
 chain=chain.then(async()=>{
  await (ready??=init())
  for(const p of chunks(text,lang)){
   if(latest!==id)return
   let delivered=false
   await engine.synthPieceStream(p,lang,voice==='charvi'?'charvi':'satvik',{speed:1.01,stream_first:28},samples=>{
    if(latest!==id||!samples.length)return
    if(!samples.every(Number.isFinite))throw Error('Invalid audio')
    delivered=true
    const audio=samples.slice()
    let events
    try{events=readLips?.(audio)}catch{readLips=null}
    postMessage({id,audio,events},[audio.buffer])
   },()=>latest!==id)
   if(!delivered&&latest===id)throw Error('Empty audio')
  }
  if(latest===id)postMessage({id,done:true})
 }).catch(error=>{postMessage({id,error:String(error.message)})})
}
