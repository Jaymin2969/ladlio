import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {today} from '../src/model.js'
const base=process.argv[2]||'http://127.0.0.1:48792/'
const browser=await chromium.launch({channel:'chrome'})
try{
 await Promise.all([390,320,1360].map(async width=>{
 const mobile=width<700
 const p=await browser.newPage({isMobile:mobile,hasTouch:mobile,viewport:{width,height:840},reducedMotion:'reduce'})
 const errors=[]
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push(e.message))
 const loc=s=>p.locator(s)
 const click=act=>loc(`[data-act="${act}"]:visible`).first().click()
 const goto=async page=>{
  if(mobile){
   await click('nav')
   await loc(`#modal [data-act="go:${page}"]`).click()
  }else await loc(`aside [data-act="go:${page}"]`).click()
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),page+' page overflow, '+width)
 }
 const save=async values=>{
  for(const [name,value] of Object.entries(values)){
   if(['channel','currency','status'].includes(name))await loc('#f-'+name).selectOption(value)
   else await loc('#f-'+name).fill(String(value))
  }
  await loc('#popup button[type=submit]').click()
  if(await loc('#modal').isVisible())throw Error('Could not save '+await loc('#dialogTitle').innerText()+' '+await loc('#error').innerText()+' '+await loc('#popup').evaluate(f=>Array.from(f.elements).map(i=>i.validationMessage).join('')))
 }
 const data=()=>p.evaluate(()=>JSON.parse(localStorage['ladlio.v1']))
 const content=()=>loc('#content').innerText()
 const download=async act=>{
  const [f]=await Promise.all([p.waitForEvent('download'),click(act)])
  assert(!await f.failure())
  return f.path()
 }
 try{
 await p.goto(base,{timeout:100000})
 await p.locator('[data-tool=ops]').first().click()
 await loc('h1').waitFor()
 await click('chart');await click('series:profit')
 assert.equal(await loc('.legend span:visible').count(),1)
 await click('range');await click('period:30')
 await goto('doctor')
 for(const [question,answer] of [['Why did profit change?',/estimated profit/],['What should I prep?',/portions/],['Best seller?',/volume/],['What should I buy?',/Stock/]]){
  await click('ask:'+question)
  assert.match(await loc('#answer').innerText(),answer)
 }
 await click('shopping');await click('close')
 await loc('#prices').fill('10')
 assert.match(await loc('#pricesOut').innerText(),/10%/)
 await click('start');await save({name:'Sample Kitchen',currency:'INR'})
 assert.equal((await data()).sales.length,0)
 const add=async (key,values)=>{await goto(key);await click('add:'+key);await save(values)}
 await add('stock',{name:'Rice',qty:10,price:80,par:2})
 await goto('menu');await click('add:menu');await click('line')
 await loc('.recipeRow input').fill('0.25')
 await save({name:'Pilaf',price:120,cost:5,pack:3})
 await add('sales',{channel:'Delivery',qty:2,discount:10,fees:20,received:190})
 const record=(await data()).sales[0]
 assert.equal(record.gross,240);assert.equal(record.unitCost,25)
 await add('buy',{qty:8,price:90,supplier:'Example'})
 await add('waste',{qty:1})
 await add('shifts',{who:'Chef',hours:2,rate:10})
 await add('shifts',{who:'Prep',hours:4,rate:30,status:'Planned'})
 await add('expenses',{name:'Water',amount:40})
 await add('bookings',{guest:'B-12',seats:3})
 await goto('stock');assert.match(await content(),/16.5 kg/)
 await goto('payouts');assert.match(await content(),/₹20\b/)
 await goto('reports');assert.match(await content(),/Estimated profit\s*₹4\b/)
 await download('export')
 await goto('doctor')
 await loc('#question').fill('Why did my profit change?')
 await loc('#question').press('Enter')
 assert.match(await loc('#answer').innerText(),/₹4 estimated profit/)
 await goto('sales')
 const upload=async()=>{
  await click('import')
  await loc('#file').setInputFiles({name:'test.csv',mimeType:'text/csv',buffer:Buffer.from('date,reference,dish,qty,gross,discount,fees,received,channel\n'+today()+',test-2,Pilaf,2,240,0,0,,Takeaway')})
 }
 await upload();await click('confirmImport')
 assert.equal((await data()).sales[0].unitCost,27.5)
 await upload();await loc('#preview').getByText(/unique reference/).waitFor();await click('close')
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:100000})
 const reload=await p.reload()
 assert(reload.fromServiceWorker())
 await p.locator('[data-tool=ops]').first().click();await goto('settings')
 assert.equal((await data()).sales.length,2)
 const path=await download('backup')
 await click('wipe');await save({confirm:'DELETE'})
 assert.equal(await p.evaluate(()=>localStorage.getItem('ladlio.v1')),null)
 await goto('settings');await click('restore');await loc('#file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:await (await import('node:fs/promises')).readFile(path)})
 await click('confirmImport')
 assert.equal((await data()).sales.length,2)
 await goto('sales');await click('remove:sales:'+record.id);await save({who:'Test',reason:'Duplicate'})
 assert.equal((await data()).sales.length,1)
 await goto('home');await click('range');await click('period:1')
 // 240 net less 55 food, 6 packaging, 20 labour, 90 waste and 40 overhead.
 assert.equal(await loc('[data-act="metric:profit"] strong').innerText(),'₹29')
 await goto('orders');await click('ticket')
 await loc('#f-booking').selectOption((await data()).bookings[0].id)
 await click('addDish')
 await loc('.orderLine input').last().fill('2')
 await save({label:'Table 9',note:'Serve together'})
 const order=(await data()).orders[0]
 assert.equal(order.lines.length,2)
 assert.equal((await data()).bookings[0].status,'Seated')
 assert.equal((await data()).sales.length,1)
 await click('advance:'+order.id);await click('advance:'+order.id)
 assert.equal((await data()).orders[0].status,'Served')
 await click('settle:'+order.id);await save({discount:10})
 assert.equal((await data()).orders.length,0)
 assert.equal((await data()).sales.length,3)
 assert.equal((await data()).bookings[0].status,'Completed')
 await goto('reports');assert.match(await content(),/Cash\s*₹350/)
 await goto('orders');await click('ticket');await save({label:'Void me'})
 await click('void:'+(await data()).orders[0].id);await save({who:'Test',reason:'Cancelled'})
 assert.equal((await data()).orders.length,0)
 assert.equal((await data()).sales.length,3)
 assert.equal((await data()).owner.events.filter(e=>e.kind==='Sale cancellation'||e.kind==='Ticket void').length,2)
 await goto('buy');await click('invoices')
 await loc('#invoiceFile').setInputFiles({name:'invoice.csv',mimeType:'text/csv',buffer:Buffer.from('date,reference,supplier,ingredient,unit,billed,received,packSize,packPrice\n'+today()+',INV4,Test,Rice,kg,10,8,5,500')})
 await click('confirmInvoice')
 assert.equal((await data()).buy[0].credit,1000)
 await click('edit:buy:'+(await data()).buy[0].id)
 await save({})
 assert.equal((await data()).buy[0].resolved,true)
 await goto('sales');await click('import')
 const json={properties:{Order:{orderID:231,created_on:today(),order_type:'Takeaway',discount_total:11},OrderItem:[{name:'Pilaf',quantity:1,price:120,total:120}]}}
 await loc('#file').setInputFiles({name:'order.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(json))})
 await click('confirmImport')
 assert.equal((await data()).sales[0].discount,11)
 await goto('review');await click('stress')
 await loc('#f-monthly').fill('40000')
 await loc('#f-fixed').fill('8000')
 await loc('#f-reserve').fill('2000')
 assert(!((await loc('#stressResult').innerText()).includes('—')))
 await click('close')
 assert.deepEqual(errors,[])
 console.log(width,'service, profit, stock, answers, demo, CSV, backup, restore, deletion and reload passed')
 }catch(err){console.error(width,await p.title(),errors,await loc('#toast').textContent());throw err}
 finally{await p.close()}
 }))
}finally{await browser.close()}
