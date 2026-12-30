// Worker-only. Analyze the outgoing speech buffer, never microphone input.
import {VisemeDetector,type VisemeEvent} from '../vendor/talking-avatar/visemeDetector'
import {parseVisemeModel} from '../vendor/talking-avatar/visemeModel'

export function lipReader(bytes:ArrayBuffer){
 const model=parseVisemeModel(bytes)
 if(model.classes!==22||model.SR!==16000)throw Error('Unexpected lip model')
 return (samples:Float32Array)=>{
  const events:VisemeEvent[]=[]
  const detector=new VisemeDetector(model,24000,0,event=>{
   if(event.ms>=0&&event.ms<=samples.length/24)events.push(event)
  })
  detector.push(samples)
  detector.flush()
  return events
 }
}
