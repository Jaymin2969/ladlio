import {chromium} from 'playwright'
import axe from 'axe-core'
import fs from 'node:fs'
const out=process.env.OUT||'test-results'
fs.mkdirSync(out,{recursive:true})
const issues=[]
const b=await chromium.launch({channel:'chrome'})
try{
 for(const width of [1440,390,320,768,1080]){
 const p=await b.newPage({isMobile:width<700,hasTouch:width<700,viewport:{width,height:width>700?960:844},reducedMotion:'reduce'})
 p.on('pageerror',err=>issues.push(err.message))
 await p.goto(process.argv[2]||'http://127.0.0.1:48792/',{timeout:100000})
 await p.locator('[data-tool=ops]').first().click()
 await p.evaluate(()=>document.fonts.ready)
 console.log(width,await p.title(),await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelectorAll('button').length]))
 const logo=p.locator('img.logo:visible')
 if(await logo.count()!==1||await logo.getAttribute('alt')!=='KesarBell')issues.push([width,'missing workspace logo'])
 await p.screenshot({path:out+'/'+width+'.png',fullPage:true})
 if(width===390||width===1440){
  await p.evaluate(axe.source)
  const routes=await p.locator('aside .navitem').evaluateAll(els=>els.map(x=>x.dataset.act))
 for(const route of routes.filter(r=>r!=="go:owner")){
  if(width===390){
   await p.locator('.mobile [data-act="nav"]').click()
   await p.locator('#modal [data-act="'+route+'"]').click()
  }else await p.locator('aside [data-act="'+route+'"]').click()
  const found=await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]))
  if(found.length)issues.push([route,width,found])
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))issues.push([route,width,'overflow'])
  if(route==='go:doctor'||route==='go:sales')await p.screenshot({path:out+'/'+width+'-'+route.slice(3)+'.png'})
 }
 }
 await p.close()
 }
}finally{await b.close()}

console.log('Accessibility and layout issues',JSON.stringify(issues))
if(issues.length)process.exitCode=1
