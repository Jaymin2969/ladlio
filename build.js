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
const font=fontkit.openSync('node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2').getVariation({wght:690})
const run=font.layout('PlatePulse')
let x=0
const paths=run.glyphs.map((g,i)=>{
 const d='<path transform="translate('+x+')" d="'+g.path.toSVG()+'"/>'
 x+=run.positions[i].xAdvance-64
 return d
}).join('')
const symbol=ink=>`<circle cx="31" cy="32" r="26" fill="none" stroke="${ink}" stroke-width="6"/><circle cx="31" cy="32" r="18" fill="#ec6337"/><path d="M12 33h11l5-11 6 20 5-12 3 3h9" stroke="#fff9ed" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
const svg=(box,data)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box}" role="img" aria-label="PlatePulse">${data}</svg>`
for(const dark of [true,false]){
 const ink=dark?'#fff7e9':'#163c32',suffix=dark?'-light':''
 for(const type of ['mark','platepulse']){
  const file='docs/brand/'+type+suffix
  const standalone=type==='mark'
  const data=svg(standalone?'64 64':Math.ceil(69+x*54/font.unitsPerEm+4)+' 64',symbol(ink)+(standalone?'':`<g fill="${ink}" transform="translate(69 51) scale(${54/font.unitsPerEm} ${-54/font.unitsPerEm})">${paths}</g>`))
  fs.writeFileSync(file+'.svg',data)
  await sharp(Buffer.from(data),{density:600}).resize(standalone?512:1200).png().toFile(file+'.png')
 }
}
const embed=(f,mime='image/svg+xml')=>'data:'+mime+';base64,'+fs.readFileSync(f).toString('base64')
await build({entryPoints:['src/chef-lips.ts'],bundle:true,format:'esm',target:'es2022',minify:true,outfile:'docs/voice/lips.mjs'})
const code=(await build({entryPoints:['src/app.js'],bundle:true,format:'iife',target:'es2022',minify:true,write:false,legalComments:'inline'})).outputFiles[0].text
const script=code.replace('__CHEF_GLB__',()=>fs.readFileSync('assets/chef.glb').toString('base64')).replace(/^[ \t]+/gm,indent=>indent.replaceAll('\t','  ')).replace(/[ \t]+$/gm,'').replace('__WORDMARK__',embed('docs/brand/platepulse.svg')).replace(/<\/script/gi,'<\\/script')
let css=fs.readFileSync('public/style.css','utf8')+'\n'+execFileSync('node_modules/.bin/tailwindcss',['-i','public/owner.css','--minify'],{encoding:'utf8'})
for(const name of ['dm-sans','fraunces'])css=css.replace(name+'.woff2',embed('node_modules/@fontsource-variable/'+name+'/files/'+name+'-latin-wght-normal.woff2','font/woff2'))
css=css.replace('__STILL__',()=>embed('assets/chef-poster.webp','image/webp')).replace('__ROOM__',()=>embed('assets/restaurant.webp','image/webp'))
const hash=txt=>createHash('sha256').update(txt).digest('base64')
const page=fs.readFileSync('public/index.html','utf8').replace('__CSS__',()=>css).replace('__ICON__',embed('docs/brand/mark.svg')).replace('__PNG__',embed('docs/brand/mark.png','image/png')).replace('__HASH__',hash(script)).replace('__NOTICES__',()=>notices.replaceAll('&','&amp;').replaceAll('<','&lt;').replace(/[ \t]+$/gm,'')).replace('__APP__',()=>script)
fs.writeFileSync('docs/index.html',page)
fs.writeFileSync('docs/sw.js',fs.readFileSync('public/sw.js','utf8').replace('__VERSION__',hash(page).slice(0,14)))
