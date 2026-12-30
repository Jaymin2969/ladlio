// Run against a static build, with no staff login or live order submission.
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const base=process.argv[2]||'http://127.0.0.1:49763/'
const dir=process.env.OUT||'test-results'
mkdirSync(dir,{recursive:true})
for(const engine of [chromium,webkit].filter(b=>!process.env.ENGINE||b.name()===process.env.ENGINE)){
 const browser=await engine.launch(engine===webkit?{}:{channel:'chrome',args:['--disable-webgl','--mute-audio']})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  page.setDefaultTimeout(45000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,160)))
  const failures=[]
  page.on('response',r=>{if(r.status()>=400)failures.push(r.url().slice(0,150))})
  const get=s=>page.locator(s)
  const advancing=async art=>{
   await page.waitForFunction(n=>{
    const active=[...document.querySelectorAll('video')].filter(v=>!v.paused)
    return active.length===1&&active[0].dataset.art===String(n)&&active[0].currentTime>.14&&active[0].videoWidth>0
   },art)
   const v=get('video[data-art="'+art+'"]').first()
   const data=await v.evaluate(el=>[el.duration,el.videoWidth,el.muted,el.loop])
   assert.deepEqual(data,[6,768,true,true])
  }
  await page.goto(base+'#menu',{timeout:90000})
  await advancing(0)
  assert.equal(await get('video[src]').count(),1)
  await get('.motionSwitch').tap()
  await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.paused))
  await get('.motionSwitch').tap()
  await advancing(0)
  for(let i=0;i<7;i++){
   if(i){await get('.nextDish').tap();await advancing(i)}
   const v=get('.tastingRail video').nth(i)
   // Draws must differ in the character area during preparation and service.
   const stats=await v.evaluate(el=>new Promise((resolve,reject)=>{
    const c=document.createElement('canvas');c.width=48;c.height=48
    const ctx=c.getContext('2d',{willReadFrequently:true})
    const limit=setTimeout(()=>reject(Error('No changing frames for '+el.dataset.art+' at '+el.currentTime+' ready='+el.readyState)),30000)
    let first,start
    function sample(now,{mediaTime}){
     ctx.drawImage(el,437,0,330,336,0,0,48,48)
     const pixels=ctx.getImageData(0,0,48,48).data
     if(!first){first=pixels;start=mediaTime}
     const changed=first.filter((x,j)=>Math.abs(x-pixels[j])>18).length
     if(changed>400&&Math.abs(mediaTime-start)>.25){
      clearTimeout(limit)
      resolve({start,mediaTime,changed})
     }else el.requestVideoFrameCallback(sample)
    }
    el.requestVideoFrameCallback(sample)
   }))
   console.log(engine.name(),i,stats)
   if(i<6){
    const name=await get('.tastingFoot h2').innerText()
    await get('.storyLink').tap()
    assert.equal(await get('#storyName').innerText(),name)
    for(const art of [11+i,i]){
     await page.waitForFunction(n=>document.querySelector('.storyLens video[data-art="'+n+'"]')?.currentTime>.1,art)
     if(art!==i)await get('.storyLens video').first().evaluate(v=>{v.currentTime=5.7})
    }
    await get('.storyHead button').last().tap()
    await advancing(i)
   }
   if(i===0||i===5)await get('#tasting').screenshot({path:dir+'/'+engine.name()+i+'.png',timeout:35000})
  }
  await get('.storyLink').tap()
  for(const art of [8,9,10,6]){
   console.log(engine.name(),"starting chapter",art)
   await page.waitForFunction(n=>document.querySelector('.storyLens video[data-art="'+n+'"]').currentTime>.05,art)
  }
  await get('.storyBook button').first().tap()
  await advancing(6)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.paused))
  assert.deepEqual(failures,[])
  assert.deepEqual(errors,[])
  console.log(engine.name(),'story, pause, resume and reduced motion passed')
 }finally{await browser.close()}
}
