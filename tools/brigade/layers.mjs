// Bake transparent frames and the tray socket for browser-side photo compositing.
import sharp from 'sharp'
import {execFileSync} from 'node:child_process'
import {writeFileSync,mkdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
const out='../../assets/brigade'
mkdirSync(out,{recursive:true})
const binary=process.env.W+'/chef'
execFileSync('clang++',['-std=c++17','-O3','-ffast-math','render.cpp','-o',binary])
for(const [name,dish] of Object.entries({serve:17,stir:6,brush:4,finish:2,pour:5})){
 const count=dish===17?48:32
 const {stdout,stderr,status}=spawnSync(binary,[String(dish),String(count),dish===17?'2.85':'0'],{maxBuffer:60e6})
 const bytes=608*336*4
 if(status||stdout.length!==bytes*count)throw Error('Layer render failed')
 if(dish===17)writeFileSync(out+'/tray.json',JSON.stringify(stderr.toString().trim().split('\n').map(line=>line.split(' ').map(Number)))+'\n')
 const layers=[]
 for(let i=0;i<count;i++){
  const input=await sharp(stdout.subarray(i*bytes,(i+1)*bytes),{raw:{width:608,height:336,channels:4}}).resize(380,210).png().toBuffer()
  layers.push({input,left:i%8*380,top:Math.floor(i/8)*210})
 }
 const sheet=sharp({create:{width:3040,height:210*count/8,channels:4,background:'#00000000'}})
 const info=await sheet.composite(layers).webp({quality:84,alphaQuality:85}).toFile(out+'/'+name+'.webp')
 console.log(name,info.size)
}
