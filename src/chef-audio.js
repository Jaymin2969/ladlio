import {locale} from './chef.js'

// Device speech is limited to voices the browser marks as local. The optional
// neural voice runs in its own worker. Cancel tokens cover async playback too.
export function speaker(change){
 const synth=window.speechSynthesis
 const Audio=window.AudioContext||window.webkitAudioContext
 const supported=!!(Audio&&window.Worker&&window.DecompressionStream&&window.WebAssembly&&location.protocol!=='file:')
 let worker,ctx,timeout,seq=0,end=0,finished=false,utterance
 const playing=new Set()
 const voice=l=>synth?.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(l)).sort((a,b)=>Number(b.lang===locale[l])-Number(a.lang===locale[l]))[0]
 synth?.getVoices()
 function stop(){
  seq++;clearTimeout(timeout)
  if(utterance){utterance=null;synth?.cancel()}
  for(const node of playing)try{node.stop()}catch{}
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
 async function play({lang,text},neural){
  stop()
  const id=seq,v=voice(lang)
  if(!neural&&!v)return change(supported?'needVoice':'noVoice')
  change('loading')
  try{
   if(!neural){
    const u=utterance=new SpeechSynthesisUtterance(text)
    u.voice=v;u.lang=v.lang;u.rate=.95
    u.onstart=()=>{if(seq===id)change('speaking')}
    u.onend=()=>{if(seq===id){utterance=null;stop()}}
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
    if(data.done){finished=true;clearTimeout(timeout);if(!playing.size)stop();return}
    try{
     const buffer=ctx.createBuffer(1,data.audio.length,24000)
     buffer.copyToChannel(data.audio,0)
     const node=ctx.createBufferSource()
     node.buffer=buffer;node.connect(ctx.destination)
     playing.add(node)
     node.onended=()=>{
      playing.delete(node)
      if(seq===id&&finished&&!playing.size)stop()
     }
     end=Math.max(end,ctx.currentTime+.025)
     node.start(end);end+=buffer.duration
     change('speaking');timer()
    }catch{fail()}
   }
   worker.postMessage({id,text,lang})
  }catch{if(seq===id)fail()}
 }
 return {play,stop,unlock,supported,dispose(){stop();worker?.terminate();ctx?.close().catch(()=>{})}}
}

export function microphone({change,transcript,answer}){
 const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition
 let recognition,timeout,seq=0,consent=false
 function stop(){
  seq++;clearTimeout(timeout)
  const r=recognition;recognition=null
  try{r?.abort()}catch{}
 }
 async function listen(lang,allow=false){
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
   r.lang=locale[lang];r.interimResults=true;r.continuous=false;r.maxAlternatives=1
   if(local)r.processLocally=true
   r.onstart=()=>{if(seq===id)change('listening')}
   r.onresult=e=>{
    if(seq!==id)return
    const results=Array.from(e.results)
    const value=results.map(x=>x[0].transcript).join(' ').trim()
    transcript(value)
    if(value&&results.every(x=>x.isFinal)){
     finish('idle');answer(value)
    }
   }
   r.onerror=e=>finish(['not-allowed','service-not-allowed'].includes(e.error)?'denied':e.error==='no-speech'?'noSpeech':'micError')
   r.onend=()=>finish('noSpeech')
   timeout=setTimeout(()=>finish('noSpeech'),30000)
   r.start()
  }catch{finish('micError')}
 }
 return {listen,stop}
}
