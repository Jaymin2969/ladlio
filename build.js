import {clips} from './src/motion.js'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import sharp from 'sharp'
import * as fontkit from 'fontkit'
fs.mkdirSync('docs/brand',{recursive:true})

fs.writeFileSync('docs/.nojekyll','')
let notices=''
for(const name of ['dm-sans','fraunces']){
 const dir='node_modules/@fontsource-variable/'+name

 notices+=name+'\n'+fs.readFileSync(dir+'/LICENSE','utf8')+'\n'
}
for(const lib of ['lucide','papaparse','three','tailwindcss','chart.js','@kurkle/color'])notices+=lib+'\n'+fs.readFileSync('node_modules/'+lib+(lib==='chart.js'?'/LICENSE.md':'/LICENSE'),'utf8')+'\n'
notices+='\njsQR, Apache 2.0\n'+fs.readFileSync('node_modules/jsqr/LICENSE','utf8')
notices+='\nQR Code Generator for JavaScript, Kazuhiko Arase\n'+fs.readFileSync('assets/QR.LICENSE','utf8')
notices+='\nRocketbox chef, browser adaptation\n'+fs.readFileSync('assets/Rocketbox.LICENSE','utf8')
notices+='\nTalking Avatar lip sync\n'+fs.readFileSync('vendor/talking-avatar/LICENSE','utf8')
notices+='\nRestaurant environment: Warm Restaurant, Poly Haven (CC0).\n'
fs.writeFileSync('docs/NOTICES.txt',notices.replace(/[ \t]+$/gm,'').trimEnd()+'\n')
// Outline the type once so the signature renders identically offline and in image previews.
const font=fontkit.openSync('node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2').getVariation({wght:615})
const run=font.layout('KesarBell')
const tracking=[-100,-57,-48,-59,-36,-72,-58,-38,0]
let x=0
const paths=run.glyphs.map((g,i)=>{
 const d='<path transform="translate('+x+')" d="'+g.path.toSVG()+'"/>'
 x+=run.positions[i].xAdvance+tracking[i]
 return d
}).join('')
const charcoal='#211f1b',ivory='#fff9ed',gold='#edaa37',saffron='#bf630a'
// Three saffron petals crown a service bell. The highlight cuts through to the surface below.
const symbol=(ink,accent)=>`
 <g fill="${accent}">
  <path d="M32 17C26 11 28 5 32 1C36 5 38 11 32 17Z"/>
  <path d="M25.8 18.8C19 19 14.6 15 13 8.1C20.2 8.7 24.6 12.1 25.8 18.8ZM38.2 18.8C45 19 49.4 15 51 8.1C43.8 8.7 39.4 12.1 38.2 18.8Z"/>
 </g>
 <path fill="${ink}" fill-rule="evenodd" d="M6 48C6.7 35.1 15.4 25.3 28.8 23.6V22.5a3.2 3.2 0 0 1 6.4 0V23.6C48.6 25.3 57.3 35.1 58 48ZM14.1 42.6C15.7 35 21.6 30.3 28 29.6C22.8 32.2 20.4 37.1 19.3 42.6Z"/>
 <path fill="${ink}" d="M3 52h58a2 2 0 0 1 1.5 3.3L60 58a6 6 0 0 1-4.5 2h-47A6 6 0 0 1 4 58l-2.5-2.7A2 2 0 0 1 3 52Z"/>`
const svg=(box,data)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box}" role="img" aria-label="KesarBell">${data}</svg>`
const scale=56/font.unitsPerEm
const wordWidth=Math.ceil(74+x*scale)
const signature=(ink,accent)=>symbol(ink,accent)+`<g fill="${ink}" transform="translate(74 52) scale(${scale} ${-scale})">${paths}</g>`
const png=(data,width,file)=>sharp(Buffer.from(data),{density:600}).resize(width).png().toFile('docs/brand/'+file+'.png')
for(const dark of [true,false]){
 const ink=dark?ivory:charcoal,accent=dark?gold:saffron,suffix=dark?'-light':''
 for(const type of ['mark','kesarbell']){
  const file=type+suffix
  const standalone=type==='mark'
  const data=standalone?svg('64 64',symbol(ink,accent)):svg(wordWidth+' 64',signature(ink,accent))
  fs.writeFileSync('docs/brand/'+file+'.svg',data)
  await png(data,standalone?512:1200,file)
 }
}
// Use a fixed background to keep a strong silhouette in both browser themes.
const tile=radius=>svg('64 64',`<rect width="64" height="64" rx="${radius}" fill="${charcoal}"/><g transform="translate(6.4 7.2) scale(.8)">${symbol(ivory,gold)}</g>`)
fs.writeFileSync('docs/brand/favicon.svg',tile(14))
await png(tile(0),180,'touch')
await png(svg('600 315',`<rect width="600" height="315" fill="${charcoal}"/><g transform="translate(${(600-wordWidth*1.3)/2} 116) scale(1.3)">${signature(ivory,gold)}</g>`),1200,'share')
const embed=(f,mime='image/svg+xml')=>'data:'+mime+';base64,'+fs.readFileSync(f).toString('base64')
await build({entryPoints:['src/chef-lips.ts'],bundle:true,format:'esm',target:'es2022',minify:true,outfile:'docs/voice/lips.mjs'})
const code=(await build({entryPoints:['src/app.js'],bundle:true,format:'iife',target:'es2022',minify:true,write:false,legalComments:'inline'})).outputFiles[0].text
// Keep the main document small. The portable build can also embed every film.
const portable=process.env.KESARBELL_PORTABLE
const motion=Object.fromEntries(clips.map(name=>{
 const path='motion/'+name+'.mp4'
 const poster=embed('assets/motion/'+name+'.webp','image/webp')
 const tag=createHash('sha256').update(fs.readFileSync('docs/'+path)).digest('hex').slice(0,12)
 const movie=portable||name==='paneer'?embed('docs/'+path,'video/mp4'):path+'?v='+tag
 return [name,{poster,movie}]
}))
const layers=Object.fromEntries(['stir','pour','finish','brush','serve','pot','glass'].map(name=>[name,embed('assets/brigade/'+name+'.webp','image/webp')]))
const script=code.replace(/["']__LAYERS__["']/,()=>JSON.stringify(JSON.stringify(layers))).replace(/["']__CLIPS__["']/,()=>JSON.stringify(JSON.stringify(motion))).replace('__CHEF_ATLAS__',embed('assets/chef-atlas.webp','image/webp')).replace('__CHEF_GLB__',()=>fs.readFileSync('assets/chef.glb').toString('base64')).replace(/^[ \t]+/gm,indent=>indent.replaceAll('\t','  ')).replace(/[ \t]+$/gm,'').replace('__WORDMARK__',embed('docs/brand/kesarbell.svg')).replace(/<\/script/gi,'<\\/script')
let css=fs.readFileSync('public/style.css','utf8')+'\n'+execFileSync('node_modules/.bin/tailwindcss',['-i','public/owner.css','--minify'],{encoding:'utf8'})
for(const name of ['dm-sans','fraunces'])css=css.replace(name+'.woff2',embed('node_modules/@fontsource-variable/'+name+'/files/'+name+'-latin-wght-normal.woff2','font/woff2'))
css=css.replace('__STILL__',()=>embed('assets/chef-poster.webp','image/webp')).replace('__ROOM__',()=>embed('assets/restaurant.webp','image/webp'))
const hash=txt=>createHash('sha256').update(txt).digest('base64')
const page=fs.readFileSync('public/index.html','utf8').replace('__CSS__',()=>css).replace('__ICON__',embed('docs/brand/favicon.svg')).replace('__PNG__',embed('docs/brand/touch.png','image/png')).replace('__HASH__',hash(script)).replace('__NOTICES__',()=>notices.replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/[ \t]+$/gm,'')).replace('__APP__',()=>script)
if(portable){fs.writeFileSync(portable,page);process.exit(0)}
fs.writeFileSync('docs/index.html',page)
fs.writeFileSync('docs/sw.js',fs.readFileSync('public/sw.js','utf8').replace('__VERSION__',hash(page).slice(0,14)))
