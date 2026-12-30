import {buildSegments,mouthAt} from '../vendor/talking-avatar/coarticulation.ts'
import {approximate,wordShapes} from './chef-motion.js'
import {locale} from './chef.js'

// Device speech is limited to voices the browser marks as local. The optional
// neural voice runs in its own worker. Cancel tokens cover async playback too.
export function speaker(change){
 const synth=window.speechSynthesis
 const Audio=window.AudioContext||window.webkitAudioContext
 const supported=!!(Audio&&window.Worker&&window.DecompressionStream&&window.WebAssembly&&location.protocol!=='file:')
 let worker,ctx,timeout,seq=0,end=0,finished=false,utterance
 const playing=new Map()
 let device
 const rest={energy:0,weights:{}}
 function frame(){
  if(device)return approximate(device.shapes,performance.now()-device.start)
  if(!playing.size||ctx.state!=='running')return rest
  const stamp=ctx.getOutputTimestamp?.()
  const now=stamp?.performanceTime?Math.min(ctx.currentTime,stamp.contextTime+(performance.now()-stamp.performanceTime)/1000):ctx.currentTime
  for(const [node,{at,segments,shapes}] of playing){
   const ms=(now-at)*1000,index=Math.floor(ms*24)
   if(index<0||index>=node.buffer.length)continue
   const samples=node.buffer.getChannelData(0)
   let power=0
   for(let i=index;i<Math.min(index+720,samples.length);i+=6)power+=samples[i]*samples[i]
   const energy=Math.min(1,Math.sqrt(power/120)*12)
   if(segments.length)return {energy,weights:mouthAt(segments,ms)}
   return energy>.04?{energy,weights:approximate(shapes,ms).weights}:rest
  }
  return rest
 }
 const voice=l=>synth?.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(l)).sort((a,b)=>Number(b.lang===locale[l])-Number(a.lang===locale[l]))[0]
 synth?.getVoices()
 function stop(){
  seq++;device=null;clearTimeout(timeout)
  if(utterance){utterance=null;synth?.cancel()}
  for(const node of playing.keys())try{node.stop()}catch{}
  playing.clear();end=0;finished=false
  worker?.postMessage({id:seq})
  change('idle')
 }
 function fail(){
  stop();worker?.terminate();worker=null;change('audioError')
 }
 function unlock(){
  if(!supported)return
  try{ctx??=new Audio();ctx.resume().catch(()=>{})}catch{}
 }
 function timer(limit=65000){clearTimeout(timeout);timeout=setTimeout(fail,limit)}
 async function play({lang,text,speech},neural,completed=()=>{}){
  text=speech||text
  stop()
  const id=seq,v=voice(lang)
  function ended(){
   if(id!==seq)return
   utterance=null
   stop()
   completed()
  }
  if(!neural&&!v)return change(supported?'needVoice':'noVoice')
  change('loading')
  try{
   if(!neural){
    const u=utterance=new SpeechSynthesisUtterance(text)
    u.voice=v;u.lang=v.lang;u.rate=lang==='en'?.98:.94
    const align=i=>{if(seq===id)device={start:performance.now(),shapes:wordShapes(text.slice(i))}}
    u.onstart=()=>{if(seq===id){align(0);change('speaking')}}
    u.onboundary=e=>align(e.charIndex||0)
    u.onend=ended
    u.onerror=()=>{if(seq===id)fail()}
    timer();synth.speak(u)
    return
   }
   timer(160000);unlock()
   if(!ctx)throw Error()
   await ctx.resume()
   if(seq!==id)return
   worker??=new Worker('./voice/voice.mjs',{type:'module'})
   worker.onerror=()=>{if(seq===id)fail()}
   worker.onmessage=({data})=>{
    if(seq!==id||data.id!==id)return
    if(data.progress){
     change('loading',data.progress+'/'+data.count)
     return
    }
    if(data.error)return fail()
    if(data.done){finished=true;clearTimeout(timeout);if(!playing.size)ended();return}
    try{
     const buffer=ctx.createBuffer(1,data.audio.length,24000)
     buffer.copyToChannel(data.audio,0)
     const node=ctx.createBufferSource()
     node.buffer=buffer;node.connect(ctx.destination)
     node.onended=()=>{
      playing.delete(node)
      if(seq===id&&finished&&!playing.size)ended()
     }
     end=Math.max(end,ctx.currentTime+(end?.012:.18))
     const segments=buildSegments(data.events||[])
     playing.set(node,{at:end,segments,shapes:segments.length?null:wordShapes(text)})
     node.start(end);end+=buffer.duration
     change('speaking');timer()
    }catch{fail()}
   }
   worker.postMessage({id,text,lang,voice:neural})
  }catch{if(seq===id)fail()}
 }
 return {play,stop,unlock,supported,frame,dispose(){stop();worker?.terminate();ctx?.close().catch(()=>{})}}
}

export function microphone({change,transcript,answer}){
 const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition
 let recognition,timeout,settle,seq=0,consent=false
 function stop(){
  seq++;clearTimeout(timeout);clearTimeout(settle)
  const r=recognition;recognition=null
  try{r?.abort()}catch{}
 }
 async function listen(lang,allow=false,followup=false){
  stop()
  if(!Recognizer)return change('unsupported')
  const id=seq
  change('starting')
  let local=false
  if(Recognizer.available&&'processLocally' in Recognizer.prototype){
   try{
    local=await Promise.race([
     Recognizer.available({langs:[locale[lang]],processLocally:true}).then(v=>v==='available'),
     new Promise(resolve=>setTimeout(()=>resolve(false),1200))
    ])
   }catch{}
  }
  if(seq!==id)return
  if(allow)consent=true
  if(!local&&!consent)return change('consent')
  function finish(state){
   if(seq!==id)return
   stop();change(state)
  }
  try{
   const r=recognition=new Recognizer()
   let draft='',final=''
   // The recognizer can revise a result before ending, particularly on iOS.
   // Wait for the whole turn. Never dispatch an unfinished or aborted draft.
   function commit(){
    if(id!==seq)return
    if(!final)return finish(draft?'review':'noSpeech')
    finish('idle')
    answer(final)
   }
   r.lang=locale[lang];r.interimResults=true;r.continuous=false;r.maxAlternatives=1
   if(local)r.processLocally=true
   r.onstart=()=>{
    if(seq!==id)return
    clearTimeout(timeout)
    timeout=setTimeout(commit,followup?12000:30000)
    change('listening')
   }
   r.onresult=e=>{
    if(seq!==id)return
    const results=Array.from(e.results)
    if(!results.length)return
    draft=results.map(x=>x[0].transcript).join(' ').trim()
    final=results.every(x=>x.isFinal)?draft:''
    transcript(draft)
    clearTimeout(settle)
    if(final)settle=setTimeout(commit,620)
    else if(draft){
     clearTimeout(timeout)
     timeout=setTimeout(commit,14000)
    }
   }
   r.onerror=e=>{
    const error={'not-allowed':'denied','service-not-allowed':'denied','no-speech':draft?'review':'noSpeech',
     'language-not-supported':'unsupportedLang','audio-capture':'micError',network:'network'}[e.error]
    finish(error||'micError')
   }
   r.onend=()=>{
    if(id!==seq)return
    clearTimeout(settle)
    if(final)settle=setTimeout(commit,130)
    else finish(draft?'review':'noSpeech')
   }
   timeout=setTimeout(()=>finish('micError'),30000)
   r.start()
  }catch{finish('micError')}
 }
 return {listen,stop}
}
