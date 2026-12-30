import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const target=process.argv[2]||'http://127.0.0.1:49763/'
for(const engine of [chromium,webkit]){
 const b=await engine.launch(engine===webkit?{}:{channel:'chrome',args:['--disable-webgl']})
 try{
 for(const width of engine===webkit?[390]:[390,320,1280]){
  const p=await b.newPage({viewport:{width,height:844},isMobile:width<700,hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'})
  p.setDefaultTimeout(25000)
  p.on('pageerror',e=>console.log(e.message.slice(0,150)))
  await p.goto(target+'#menu')
  await p.locator('.tasteAdd').waitFor()
  const check=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await check()
  await p.screenshot({path:process.env.OUT+'/'+engine.name()+width+'.png'})
  if(width===320)assert.equal(await p.locator('.motionSwitch').textContent(),'▶')
  await p.locator('.nextDish').tap()
  await p.waitForFunction(()=>document.querySelector('#tasting h2').textContent==='Paneer Tikka')
  await p.locator('.tasteAdd').tap()
  await p.locator('.recipeInfo').tap()
  assert.match(await p.innerText('#answer'),/Paneer Tikka/)
  for(const lang of ['gu','hi','en']){await p.selectOption('#guestLang',lang);await check()}
  await p.locator('[data-waiter=review]').tap()
  assert.match(await p.innerText('#checkOrder'),/Paneer Tikka/)
  await p.locator('[data-waiter=confirm]').tap()
  assert.match(await p.innerText('#checkOrder'),/Nothing was sent/)
  await p.locator('[data-waiter=restart]').tap()
  assert.ok(await p.locator('#cartBar').isHidden())
  await p.locator('.tastingRail').evaluate(el=>el.scrollTo({left:el.scrollWidth,behavior:'instant'}))
  await p.waitForFunction(()=>document.querySelector('#tasting h2').textContent==='Paneer Butter Masala')
  await p.locator('.storyLink').tap()
  const chapter=p.locator('#chapter')
  assert.match(await chapter.innerText(),/Cut/)
  if(width!==320)await p.locator('.storyPlay').tap()
  const forward=p.locator('.storyHead button').last()
  for(const text of ['Stir','Finish','Ready']){
   await forward.press('Enter')
   await p.waitForFunction(text=>document.querySelector('#chapter').textContent.startsWith(text),text)
   await p.waitForTimeout(450)
   if(text==='Stir')await p.screenshot({path:process.env.OUT+'/story'+engine.name()+width+'.png'})
  }
  await forward.tap()
  await p.waitForFunction(()=>document.querySelector('#tasting h2').textContent==='Paneer Butter Masala')
  await p.locator('.tasteAdd').tap()
  assert.match(await p.innerText('#answer'),/Paneer Butter Masala/)
  console.log(engine.name(),width,'passed')
  await p.close()
 }
 }finally{await b.close()}
}
