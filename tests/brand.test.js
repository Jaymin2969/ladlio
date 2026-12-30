import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import sharp from 'sharp'

const text=file=>readFileSync(file,'utf8')
test('the standalone page embeds the KesarBell wordmark and both installation icons',()=>{
 const page=text('docs/index.html')
 assert.equal(page.includes('<title>KesarBell · AI Restaurant Profit Doctor</title>'),true)
 for(const [file,mime] of [['kesarbell.svg','svg+xml'],['favicon.svg','svg+xml'],['touch.png','png']]){
  const url='data:image/'+mime+';base64,'+readFileSync('docs/brand/'+file).toString('base64')
  assert.ok(page.includes(url),file)
 }
 assert.match(text('src/app.js'),/alt="KesarBell"/)
 assert.ok(page.includes('https://jaymin2969.github.io/ladlio/brand/share.png'))
})
test('both versions of the symbol and the wordmark scale and have transparent exports',async()=>{
 for(const name of ['mark','mark-light','kesarbell','kesarbell-light']){
  const file='docs/brand/'+name
  assert.match(text(file+'.svg'),/viewBox="0 0 [\d.]+ 64" role="img" aria-label="KesarBell"/)
  const img=await sharp(file+'.png').metadata()
  assert.ok(img.hasAlpha)
  assert.equal(img.width,name.startsWith('mark')?512:1200)
 }
 const share=await sharp('docs/brand/share.png').metadata()
 assert.deepEqual([share.width,share.height],[1200,630])
 assert.ok(readdirSync('docs/brand').every(file=>/^(kesarbell|mark|share|touch|favicon)/.test(file)))
})
