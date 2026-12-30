import {chromium,webkit} from 'playwright'
import {initial} from '../src/model.js'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const base=process.argv[2]||'http://127.0.0.1:49765/'
for(const engine of [chromium,webkit].filter(e=>!process.env.ENGINE||e.name()===process.env.ENGINE)){
 const b=await engine.launch(engine===webkit?{}:{channel:'chrome',args:['--disable-webgl']})
 try{
  const p=await b.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true})
  p.setDefaultTimeout(75000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message.slice(0,130)))
  const get=s=>p.locator(s)
  await p.addInitScript(a=>{if(!localStorage.getItem('ladlio.v1'))localStorage.setItem('ladlio.v1',JSON.stringify(a))},initial('Test','INR',true))
  await p.goto(base)
  await get('[data-tool=menu]').tap()
  await get('[data-act="add:menu"]:visible').first().tap()
  await get('#f-name').fill('Rice bowl')
  await get('#f-price').fill('180')
  await get('#f-extraIngredients').fill('Rice, tomato, lentils, coriander')
  const buffer=await sharp('tools/brigade/food.webp').extract({left:12,top:360,width:435,height:302}).jpeg().toBuffer()
  await get('#dishPhoto').setInputFiles({name:'dish.jpg',mimeType:'image/jpeg',buffer})
  const film=get('#filmPreview .customFilm')
  const ready=()=>p.waitForFunction(()=>document.querySelector('#filmPreview .customFilm')?.readyState===4)
  await ready()
  await get('#filmPreview').tap()
  const capture=async t=>film.evaluate((el,t)=>{
   el.currentTime=t
   return el.querySelector('canvas').toDataURL('image/jpeg',.9).split(',')[1]
  },t)
  const dir=process.env.OUT+'/'+engine.name()
  for(const mode of ['brush','finish','pour','stir']){
   await get('#chefAction').selectOption(mode)
   await ready()
   const pics=[]
   for(const t of [.2,2.9,3.99]){
    const src=Buffer.from(await capture(t),'base64')
    pics.push({input:await sharp(src).resize(384).png().toBuffer(),left:0,top:pics.length*168})
   }
   assert.ok(!pics[0].input.equals(pics[1].input))
   await sharp({create:{width:384,height:504,channels:3,background:'#000'}}).composite(pics).png().toFile(dir+mode+'.png')
  }
  console.log(engine.name(),'all four actions captured')
  await get('#reelTools summary').tap()
  const download=p.waitForEvent('download')
  await get('#getNotebook').tap()
  const path=dir+'.ipynb'
  await (await download).saveAs(path)
  const nb=JSON.parse(readFileSync(path))
  assert.equal(nb.nbformat,4)
  execFileSync('python3',['-c',`import ast,sys,json
for c in json.load(open(sys.argv[1]))["cells"][2:]:ast.parse("".join(c["source"]))`,path])
  const data=JSON.parse(atob(nb.cells[2].source[0].split('b64decode("')[1].split('"')[0]))
  assert.equal(data.frames.length,5)
  assert.equal(data.name,'Rice bowl')
  for(const frame of data.frames)assert.equal((await sharp(Buffer.from(frame.split(',')[1],'base64')).metadata()).width,768)
  console.log(engine.name(),'notebook frames and Python syntax passed')
  await get('#reelFile').setInputFiles('docs/motion/chai.mp4')
  await get('#approveReel').tap()
  await p.waitForFunction(()=>/Approved|Could not/.test(document.querySelector('#reelMessage').textContent))
  assert.match(await get('#reelMessage').innerText(),/Approved/)
  await get('#popup [type=submit]').tap()
  await p.goto(base+'?verify')
  await get('#loadDish').selectOption({label:'Rice bowl'})
  await get('#ownerStory').tap()
  await p.waitForFunction(()=>document.querySelector('.storyLens .customFilm')?.currentTime>1)
  const movie=await get('.storyLens video').evaluate(v=>[v.readyState,v.currentTime,v.style.opacity,v.error?.message])
  console.log(engine.name(),'approved video state',movie)
  assert.ok(movie[0]>=2&&movie[1]>0&&movie[2]==='1')
  await get('.storyBook').screenshot({path:dir+'review.png'})
  await get('.storyHead button').first().tap()
  await get('[data-tool=menu]').tap()
  await get('[data-act^="edit:menu:"]:visible').first().tap()
  await get('#reelTools summary').tap()
  await get('#removeReel').tap()
  await get('#reelMessage').getByText(/removed/).waitFor()
  assert.deepEqual(errors,[])
  console.log(engine.name(),'import, persistence, preview and removal passed')
 }finally{await b.close()}
}
