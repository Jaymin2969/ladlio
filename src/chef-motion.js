// Motion is evaluated in seconds. Audio is read from a playback clock, never from the mic.
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const bump=(x,c,width)=>Math.exp(-(((x-c)/width)**2))
const gains={PP:1,FF:1,DD:.65,TH:.65,KK:.55,nn:.68,RR:.74,SS:.7,CH:.69,aa:.49,E:.82,I:.77,O:.71,U:.97}
export function facialPose(t,mode,elapsed,audio={}){
 const speaking=mode==='speaking',listening=mode==='listening'||mode==='next'
 const thinking=mode==='loading',active=speaking&&audio.energy>.05
 const accent=active?clamp(audio.energy)*(.48+.52*Math.sin(elapsed*4.5)):0
 const phase=t%14.9
 const blink=Math.max(...[2.13,6.55,9.43,9.79,13.56].map(c=>bump(phase,c,.062)))
 const smile=speaking?.12:listening?.38:thinking?.09:.60+.06*Math.sin(t*1.22)
 const raise=listening?.34:thinking?.055:.105+accent*.26
 const w=speaking?audio.weights||{}:{}
 const p={BrowInnerUp:raise*.7,BrowDownLeft:thinking?.22:.016,BrowDownRight:thinking?.19:.01,
  BrowOuterUpLeft:raise+.045*Math.sin(t*.9),BrowOuterUpRight:raise*.8,
  EyeBlinkLeft:blink,EyeBlinkRight:blink**1.1,EyeSquintLeft:smile*.23,EyeSquintRight:smile*.18,
  EyeWideLeft:listening?.07:0,EyeWideRight:listening?.065:0,
  CheekSquintLeft:smile*.45,CheekSquintRight:smile*.4,
  MouthSmileLeft:smile,MouthSmileRight:smile*.92,
  MouthFunnel:(w.O||0)*.62+(w.U||0)*.25,
  MouthPucker:(w.U||0)*.92+(w.O||0)*.45+(w.CH||0)*.36+(w.RR||0)*.35,
  MouthPressLeft:(w.PP||0)*.4,MouthPressRight:(w.PP||0)*.4}
 for(const [key,gain] of Object.entries(gains))p['mouth_'+key]=clamp(w[key==='KK'?'kk':key]||0)*gain
 for(const key in p)p[key]=clamp(p[key])
 return p
}

export function gesture(side,time,mode,energy){
 if(mode!=='speaking')return {lift:0,spread:0,beat:0,curl:.18}
 const phase=(time+(side===1?0:3.08))%6.16
 const envelope=smooth(time/.42)*smooth(phase/.56)*smooth((3.18-phase)/.89)
 const beat=bump(phase,.85,.28)+.73*bump(phase,1.96,.32)
 return {
  lift:envelope*(.68+beat*.21+clamp(energy)*.10),
  spread:envelope*(.25+.65*bump(phase,1.62,.59)),
  beat:envelope*beat,curl:.18-envelope*.10+beat*.06
 }
}

// Native SpeechSynthesis exposes word boundaries on some devices, but no PCM.
// Time an approximate articulation between those events in all three scripts.
export function wordShapes(text){
 const shapes=[]
 for(const c of text.toLowerCase()){
  const v=/[bmpबभपमબભપમ]/.test(c)?'PP':/[fvफ़वફવ]/.test(c)?'FF':
   /[uूुऊઉઊૂુ]/.test(c)?'U':/[oोौओઓોૌ]/.test(c)?'O':/[iीिईઇિી]/.test(c)?'I':
   /[eेैएએેૈ]/.test(c)?'E':/[aअआाઅઆા0-9]/.test(c)?'aa':/[sशसસશ]/.test(c)?'SS':
   /[kgકગकग]/.test(c)?'kk':/[chचछચછ]/.test(c)?'CH':/[rરर]/.test(c)?'RR':
   /[\s.,?!।]/.test(c)?'sil':'DD'
  if(v!==shapes.at(-1))shapes.push(v)
 }
 return shapes
}
export function approximate(shapes,ms){
 if(!shapes.length)return {weights:{},energy:0}
 const offset=Math.max(0,ms/88)
 const weights={}
 const i=Math.floor(offset)%shapes.length
 for(const [v,w] of [[shapes[i],1-offset%1],[shapes[(i+1)%shapes.length],offset%1]]){
  if(v!=='sil')weights[v]=(weights[v]||0)+w*.78
 }
 return {weights,energy:Object.keys(weights).length?.6:0}
}

// A brief look at the pointer yields to eye contact during a conversation.
export function attention(x,y,mode){
 if(mode!=='idle'&&mode!=='ready')return {look:0,turn:0,tilt:0,pitch:0}
 x=Math.min(1,Math.max(-1,x));y=Math.min(1,Math.max(-1,y))
 return {look:.165*x,turn:.11*x,tilt:.055*y,pitch:.085*y}
}

export function articulation(w){
 const jaw=clamp((w.mouth_aa||0)*1.7+(w.mouth_E||0)*.65+(w.mouth_O||0)*.92+
  (w.mouth_U||0)*.32+(w.mouth_I||0)*.38+(w.mouth_KK||0)*.5+
  (w.mouth_DD||0)*.32+(w.mouth_FF||0)*.24+(w.mouth_SS||0)*.27+
  (w.mouth_RR||0)*.4+(w.mouth_TH||0)*.3+(w.mouth_CH||0)*.35+(w.mouth_nn||0)*.32)
 return {jaw:jaw*(1-clamp(w.mouth_PP||0)),round:clamp(w.MouthPucker||0)}
}
