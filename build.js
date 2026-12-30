import fs from 'node:fs'
import {build} from 'esbuild'
import sharp from 'sharp'
import * as fontkit from 'fontkit'
fs.mkdirSync('docs/brand',{recursive:true})
fs.cpSync('public','docs',{recursive:true})
fs.writeFileSync('docs/.nojekyll','')
let notices=''
for(const name of ['dm-sans','fraunces']){
 const dir='node_modules/@fontsource-variable/'+name
 fs.copyFileSync(dir+'/files/'+name+'-latin-wght-normal.woff2','docs/'+name+'.woff2')
 notices+=name+'\n'+fs.readFileSync(dir+'/LICENSE','utf8')+'\n'
}
for(const lib of ['lucide','papaparse'])notices+=lib+'\n'+fs.readFileSync('node_modules/'+lib+'/LICENSE','utf8')+'\n'
fs.writeFileSync('docs/NOTICES.txt',notices.replace(/[ \t]+$/gm,'').trimEnd()+'\n')
const font=fontkit.openSync('docs/fraunces.woff2').getVariation({wght:690})
const run=font.layout('Ladlio')
let x=0
const paths=run.glyphs.map((g,i)=>{
 const d='<path transform="translate('+x+')" d="'+g.path.toSVG()+'"/>'
 x+=run.positions[i].xAdvance-64
 return d
}).join('')
const symbol=(cream)=>`<path fill="#ef6639" d="M3 29h33L52 6q3-4 7-1t0 7L41 36Q36 55 21 55C9 55 2 44 3 29Z"/><path fill="${cream}" d="M13 24C5 14 12 10 17 5c-1 8 5 11-1 19Zm10 0c-3-10 3-14 11-16 0 8-3 14-11 16Z"/>`
const svg=(box,data)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box}" role="img" aria-label="Ladlio">${data}</svg>`
for(const dark of [true,false]){
 const ink=dark?'#fff7e9':'#163c32',suffix=dark?'-light':''
 for(const type of ['mark','ladlio']){
  const file='docs/brand/'+type+suffix
  const standalone=type==='mark'
  const data=svg(standalone?'64 64':Math.ceil(69+x*54/font.unitsPerEm+4)+' 64',symbol(ink)+(standalone?'':`<g fill="${ink}" transform="translate(69 51) scale(${54/font.unitsPerEm} ${-54/font.unitsPerEm})">${paths}</g>`))
  fs.writeFileSync(file+'.svg',data)
  await sharp(Buffer.from(data),{density:600}).resize(standalone?512:1200).png().toFile(file+'.png')
 }
}
await build({entryPoints:['src/app.js'],bundle:true,format:'esm',target:'es2022',minify:true,outfile:'docs/app.js'})
