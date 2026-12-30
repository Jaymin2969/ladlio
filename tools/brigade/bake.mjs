import sharp from 'sharp'
import {execFileSync,spawn} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
const dir=resolve(process.env.W||'cache')
mkdirSync(dir,{recursive:true})
for(const sub of ['docs','assets'])mkdirSync('../../'+sub+'/motion',{recursive:true})
import {clips as names} from '../../src/motion.js'
const size={width:768,height:336,channels:3}
for(const n of process.argv.slice(2)){
 const i=Number(n),j=i>=11?i-11:i%6
 const input=await sharp((i<6||i>=11)?'food.webp':'more.webp').extract({left:768*(j%2)+3,top:Math.floor(j/2)*341+3,width:762,height:335}).resize(size.width,size.height,{fit:'fill'}).removeAlpha().raw().toBuffer()
 const chef=join(dir,'chef')
 if(process.env.POSES){
  for(const f of process.env.POSES.split(',')){
   const buf=execFileSync(chef,[n,f],{input})
   await sharp(buf,{raw:size}).png().toFile(join(dir,n+'-'+f+'.png'))
  }
  continue
 }
 const still=execFileSync(chef,[n,'14'],{input})
 await sharp(still,{raw:size}).resize(576).webp({quality:82}).toFile('../../assets/motion/'+names[i]+'.webp')
 if(process.env.STILLS)continue
 const output='../../docs/motion/'+names[i]
 const processFrame=spawn(chef,[n,'-1'])
 const ff=spawn(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','768x336','-r','20','-i','-','-an','-c:v','libx264','-crf','18','-threads','2','-preset','veryfast','-movflags','+faststart','-pix_fmt','yuv420p',output+'.mp4'],{stdio:['pipe','ignore','inherit']})
 processFrame.stdout.pipe(ff.stdin)
 processFrame.stdin.end(input)
 const results=await Promise.all([ff,processFrame].map(p=>new Promise(resolve=>p.on('close',resolve))))
 if(results.some(x=>x!==0))throw Error('Failed '+n)
 console.log('Baked',names[i])
}
