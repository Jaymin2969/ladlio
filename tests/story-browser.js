// Owner preview, menu language changes and interrupted downloads in a clean browser.
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const base=process.argv[2]||'http://127.0.0.1:49765/'
for(const engine of [chromium,webkit]){
 const b=await engine.launch(engine===webkit?{}:{channel:'chrome',args:['--disable-webgl']})
 try{
  const page=await b.newPage({viewport:{width:360,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,120)))
  const get=s=>page.locator(s)
  await page.goto(base,{timeout:90000})
  await get('#ownerStory').tap()
  assert.equal(await get('#storyName').innerText(),'Paneer Butter Masala')
  assert.equal(await get('.storyLens video[src]').count(),0)
  await get('.storyScroll').press('ArrowDown')
  await get('#chapter').getByText('Stir the gravy').waitFor()
  await page.screenshot({path:process.env.OUT+'/'+engine.name()+'-owner.png'})
  await get('.storyHead button').first().tap()
  await get('#loadDish').selectOption({label:'Masala Chai'})
  await get('#ownerStory').tap()
  assert.equal(await get('#storyName').innerText(),'Masala Chai')
  await get('.storyPlay').tap()
  await page.waitForFunction(()=>document.querySelector('.storyLens video').currentTime>.1)
  await get('.storyHead button').first().tap()
  await get('#p-name').fill('Chef special')
  await get('#p-name').blur()
  await get('#ownerStory').waitFor({state:'hidden'})
  assert.equal(await get('#plateArt video').getAttribute('data-art'),'7')
  await page.goto('about:blank')
  await page.goto(base+'#menu',{timeout:90000})
  for(const [lang,pattern] of [['gu',/ચિકન/],['hi',/चिकन/],['en',/chicken/]]){
   await get('#guestLang').selectOption(lang)
   await get('.storyLink').tap()
   assert.match(await get('#chapter').innerText(),pattern)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await get('.storyHead button').first().tap()
  }
  await page.route('**/motion/masala.mp4*',route=>route.abort())
  await get('.storyLink').tap()
  await get('.storyPlay').tap()
  await get('.storyStatus').getByText(/unavailable/).waitFor()
  await page.unroute('**/motion/masala.mp4*')
  await get('.storyPlay').tap()
  await page.waitForFunction(()=>document.querySelector('.storyLens video').currentTime>.1)
  assert.equal(await get('.storyStatus').textContent(),'')
  await get('.storyHead button').first().tap()
  for(const q of ['Show me masala chai','मसाला चाय दिखाओ','મસાલા ચા બતાવો']){
   await get('#spoken').fill(q)
   await get('#spoken').press('Enter')
   await get('.storyBook[open]').waitFor()
   assert.equal(await get('#storyName').innerText(),'Masala Chai')
   await get('.storyHead button').first().tap()
   assert.ok(await get('#cartBar').isHidden())
  }
  await get('.tasteAdd').tap()
  assert.match(await get('#answer').innerText(),/Masala Chai/)
  assert.deepEqual(errors,[])
  console.log(engine.name(),'owner preview, custom dish, language switching and retry passed')
 }finally{await b.close()}
}
