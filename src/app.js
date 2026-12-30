import {editPhoto,photoFields} from './photo-editor.js'
import {backupKey} from './storage.js'
import {showService,activeTablet} from './table-service.js'
import {publicMenu,readInvite,submitTable} from './table.js'
import {showGuest} from './guest.js'
import {showOwner,unmount,resetOwner,setStatus} from './owner.js'
import {receipts,invoiceFields,stress,demoBook,emptyBook,diagnostics,engineering,compare,drift,fromPOS,stockGap,prime} from './finance.js'
import {showChef} from './chef-view.js'
import {stage} from './scene.js'
import {tr,language} from './labels.js'
import {intent} from './questions.js'
import {icon as I} from './icons.js'
import {uid,today,shiftDate,period,daysBetween,validDate,money,total,inRange,rate,recipeCost,stock,sale,expected,contribution,summary,forecast,readCSV,csvHeader,currencies,sendOrder,closeOrder,ticketTotal,validate,initial} from './model.js'
import Papa from 'papaparse'
import {plot,spark,plate,botanical} from './art.js'
const $=id=>document.getElementById(id)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const modal=$('modal'),shell=$('shell')
const storeKey='ladlio.v1'
let demo=initial('Curry Leaf Kitchen','INR',true),real,raw,offline=false,conflict=false
const phone=location.hash.startsWith('#table=')
try{if(!phone)raw=localStorage.getItem(storeKey);if(raw){real=JSON.parse(raw);validate(real)}}catch{offline=true;real=null}
let a=real||demo, page=location.hash==='#chef'?'chef':'owner',chefFrom='owner',chefDispose,range=period(7),x,prev,plan,chart='both',timer,onSubmit
demo.owner=demoBook(demo)
if(phone)page='phone'
else if(activeTablet()){
 page='tablet'
 if(activeTablet().demo)a=demo
}else if(location.hash==='#menu')page='preview'
else if(location.hash==='#tables')page='tables'
window.addEventListener('hashchange',()=>{
 if((phone||location.hash.startsWith('#table='))&&page!=='tablet')location.reload()
})
let stageMode='floor',stageDispose,selectedDish
const logo='<img class="logo" src="__WORDMARK__" alt="KesarBell">'
const nav={
 owner:['Owner tools','Store'],review:['Weekly review','ChartNoAxesCombined'],scene:['3D studio','Boxes'],
 home:['Overview','LayoutDashboard'],doctor:['Profit doctor','Sparkles'],reports:['Day close','ClipboardCheck'],
 orders:['Kitchen tickets','ChefHat'],sales:['Sales','ReceiptText'],menu:['Menu costing','Utensils'],stock:['Inventory','Package'],buy:['Purchases','ShoppingBasket'],waste:['Waste log','Leaf'],
 bookings:['Reservations','CalendarDays'],shifts:['Staff shifts','UsersRound'],expenses:['Expenses','Wallet'],payouts:['Payouts','HandCoins'],settings:['Settings','Settings']}
const types={sales:'sale',menu:'dish',stock:'ingredient',buy:'purchase',waste:'waste entry',bookings:'reservation',shifts:'shift',expenses:'expense'}
const isDemo=()=>a===demo
const moneyFormat=(v,dp=0)=>new Intl.NumberFormat(a.currency==='INR'?'en-IN':'en-US',{style:'currency',currency:a.currency,currencyDisplay:'narrowSymbol',maximumFractionDigits:dp,minimumFractionDigits:0}).format(v)
const fmt=v=>moneyFormat(v), cash=v=>moneyFormat(v,2)
const pct=n=>Number.isFinite(n)?+n.toFixed(1)+'%':'—'
const dateLabel=(d,year=false)=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',...(year?{year:'numeric'}:{})})
const dateText=()=>range.count===1?dateLabel(range.start,true):dateLabel(range.start,range.start.slice(0,4)!==range.end.slice(0,4))+' – '+dateLabel(range.end,true)
const find=(key,id)=>a[key].find(r=>r.id===id)
const btn=(act,text,cls='plain',extra='')=>`<button type="button" class="${cls}" data-act="${esc(act)}" ${extra}>${text}</button>`
const small=(act,ico,title)=>btn(act,I(ico,17),'square',`title="${esc(title)}" aria-label="${esc(title)}"`)
const pill=(text,tone='')=>`<span class="pill ${tone}">${esc(text)}</span>`
const go=(key,label='View all')=>btn('go:'+key,label+' '+I('ArrowRight',15),'text')
const heading=(title,action='')=>`<div class="line"><h2>${title}</h2>${action}</div>`
const box=(title,body,action='',cls='')=>`<section class="box ${cls}">${heading(title,action)}${body}</section>`
const pair=(key,value,cls='')=>`<div class="pair ${cls}"><span>${key}</span><strong>${value}</strong></div>`
const empty=(text,action='')=>`<div class="empty">${I('NotebookTabs',25)}<p>${esc(text)}</p>${action}</div>`
const moneyRows=rows=>rows.map(([k,v])=>pair(k,cash(v))).join('')
const hint=s=>`<p class="hint">${s}</p>`
const moneyItems=o=>[['Recipe cost',o.food],['Packaging',o.packaging],['Delivery & other fees',o.fees],['Worked shifts',o.wages],['Logged waste',o.waste],['Other expenses',o.overhead]]
function notify(msg){
 clearTimeout(timer);$('toast').textContent=msg;$('toast').classList.add('up')
 timer=setTimeout(()=>$('toast').classList.remove('up'),4200)
}
function persist(next){
 validate(next)
 if(isDemo()){a=demo=next}
 else{
  if(conflict||offline)throw Error('Download a backup, then reload. Local storage is unavailable or has changed.')
  const data=JSON.stringify(next)
  try{
   if(localStorage.getItem(storeKey)!==raw){conflict=true;throw Error()}
   localStorage.setItem(storeKey,data)
  }catch{throw Error(conflict?'Another tab saved changes. Reload before editing.':'Could not save. Free browser storage and try again.')}
  raw=data;a=real=next
 }
}
function commit(next,msg){
 persist(next)
 modal.close();render();notify(isDemo()?msg+' · Demo only':msg)
}
function start(data,landing='home'){
 validate(data)
 if(offline||conflict||localStorage.getItem(storeKey)!==raw)throw Error('Storage unavailable or changed. Reload before starting.')
 const next=JSON.stringify(data)
 try{localStorage.setItem(storeKey,next)}catch{throw Error('Storage unavailable. Enable site storage and free up space.')}
 resetOwner();raw=next;real=a=data;switchPage(landing);notify(landing==='owner'?tr('saved'):'Restaurant saved in this browser')
}
function switchPage(key){
 if(page==='tables'&&location.hash==='#tables')history.replaceState(null,'',location.pathname+location.search)
 if(key==='chef'&&page!=='chef')chefFrom=page
 if(page==='chef'&&location.hash==='#chef')history.replaceState(null,'',location.pathname+location.search)
 page=key;modal.close();render();window.scrollTo(0,0);$('content').focus({preventScroll:true})
}
function links(){
 return Object.entries(nav).map(([id,[title,icon]])=>(id==='orders'?'<div class="sub">Operations</div>':id==='bookings'?'<div class="sub">Service & money</div>':id==='settings'?'<hr>':'')+btn('go:'+id,I(icon,19)+title,'navitem '+(page===id?'active':''),page===id?'aria-current="page"':'')).join('')
}
function render(){
 chefDispose?.();chefDispose=null
 unmount();stageDispose?.();stageDispose=null
 if(page==='preview'){
  const menu=publicMenu(demo)
  menu.items.push({name:'Paneer Butter Masala',price:300,ingredients:['Paneer','Tomato','Butter','Cream','Coriander'],info:'',sold:false})
  chefDispose=showGuest({guest:{menu,table:1},logo,esc,language:language(),demo:true,preview:true})
  return
 }
 if(page==='phone'){
  shell.innerHTML='<main id="content" tabindex="-1">Opening table…</main>'
  readInvite(location.hash).then(guest=>{
   if(guest.expires<=Date.now())throw Error()
   chefDispose=showGuest({guest,logo,esc,demo:guest.sample===true})
  }).catch(()=>{shell.innerHTML='<main id="content"><h1>Menu unavailable</h1><p>Ask staff for a fresh table code or use the restaurant tablet.</p></main>'})
  return
 }
 if(page==='tablet'){
  const gate=activeTablet()
  if(!gate){page='tables';return render()}
  const menu=publicMenu(a)
  chefDispose=showGuest({guest:{menu,table:gate.table},gate,esc,logo,demo:isDemo(),language:language(),
   submit:lines=>{
    if(gate.demo!==isDemo())throw Error()
    persist(submitTable(a,menu,gate.table,lines))
   },exit:()=>switchPage('orders')})
  return
 }
 if(page==='tables'){
  chefDispose=showService({a,demo:isDemo(),esc,logo,go:switchPage,save:persist,begin:()=>switchPage('tablet')})
  return
 }
 if(page==='chef'){
  chefDispose=showChef({a,demo:isDemo(),range,tables:()=>switchPage('tables'),back:()=>switchPage(chefFrom),stale:()=>!isDemo()&&(offline||conflict),esc,logo})
  return
 }
 if(page==='owner')return showOwner({a,demo:isDemo(),real,commit,notify,render,logo,go:switchPage,warning:offline||conflict,
  backup:()=>act('backup'),restore:data=>start(data,'owner'),open:(name,currency,type)=>start({...initial(name,currency),type},'owner'),
  workspaceAction:kind=>{a=kind==='real'?real:demo;range=period(7);switchPage('owner')}})
 document.documentElement.lang='en'
 x=summary(a,range);prev=summary(a,period(range.count,shiftDate(range.start,-1)))
 plan=forecast(a,shiftDate(today(),1))
 const global=['orders','stock','menu','settings','scene','review'].includes(page)
 const title=nav[page][0]
 const action=page==='orders'?btn('ticket',I('Plus')+'New ticket','primary'):types[page]?btn('add:'+page,I('Plus')+'Add '+types[page],'primary'):btn('add',I('Plus')+'Add entry','primary')
 const content=page==='scene'?studio():page==='review'?review():page==='orders'?kitchen():page==='home'?overview():page==='doctor'?doctor():page==='reports'?report():page==='settings'?settings():ledger()
 shell.innerHTML=`<aside><div class="brand">${btn("go:owner",logo)}</div><nav aria-label="Main">${links()}</nav><div class="foot">${I('Database',16)}${isDemo()?'Sample workspace':'Saved in this browser'}</div></aside>
 <main><header><div class="row">${small('nav','Menu','Open navigation')}<a class="mobileLogo" href="#owner" data-act="go:owner">${logo}</a>
 ${btn('workspace',`<span class="shop">${I('Store',19)}</span><span class="workspaceName">${esc(a.name)}</span>${I('ChevronDown',15)}`,'workspace')}
 ${isDemo()?btn(real?'real':'start','Demo data','demo','title="Switch to your restaurant"'):''}</div><div class="row topactions">
 ${(isDemo()?btn(real?'real':'start',real?'My restaurant':'Start my restaurant','text startHere'): '')+btn('import',I('Upload',16)+'Import CSV','secondary import')+action}</div></header>
 <div id="content" tabindex="-1">
 ${(offline||conflict)?'<p role="alert" class="notice">Site storage is blocked or changed. Download a backup and reload before editing.</p>':''}
 <div class="localbar">${btn('workspace',I('Store',16)+esc(a.name)+I('ChevronDown',14),'text')}${isDemo()?btn(real?'real':'start',real?'My restaurant':'Start my restaurant','text'):''}</div>
 <div class="line pagetitle"><h1>${title}</h1>${global?'':btn('range',I('CalendarRange',17)+`<span>${range.end===today()&&[1,7,30].includes(range.count)?range.count===1?'Today':'Last '+range.count+' days':dateText()}</span>`+I('ChevronDown',15),'secondary period')}</div>
 ${content}
 <footer><span>${isDemo()?'Demo data · Changes reset on refresh.':'Data stays in this browser. Keep regular backups.'}</span> ${btn(isDemo()?real?'real':'start':'backup',isDemo()?real?'Return to my restaurant':'Start my restaurant':'Download backup','text')}</footer>
 </div></main>
 <nav class="mobile" aria-label="Quick navigation">${['home','sales','stock','doctor'].map(k=>btn('go:'+k,I(nav[k][1],20)+({home:'Overview',doctor:'Doctor',stock:'Stock',sales:'Sales'}[k]),k===page?'on':'')).join('')}${btn('nav',I('Menu',20)+'More')}</nav>`
 if(page==='scene')mountScene()
 if($('ask'))$('ask').onsubmit=e=>{e.preventDefault();ask($('question').value)}
 simulate()
 document.title=title+' · KesarBell'
}
function metrics(){
 return '<section class="metrics">'+[
 ['Net sales','sales','Banknote','jade'],['Est. profit','profit','TrendingUp','gold'],['Food cost','food','CookingPot','plum'],['Labour cost','wages','UsersRound','blue']
 ].map(([name,k,ico,tone])=>{
  const delta=prev[k]?(x[k]-prev[k])*100/Math.abs(prev[k]):null
  const good=delta!==null&&((k==='food'||k==='wages')?delta<0:delta>0)
  const sign=delta?I(delta>0?'ArrowUpRight':'ArrowDownRight',14):''
  return `<button data-act="metric:${k}" class="box metric ${tone}"><span class="row"><span class="spot">${I(ico,18)}</span>${name}</span>
   <strong>${fmt(x[k])}</strong><span class="row compare"><span class="delta ${!delta?'':good?'good':'loss'}">${sign}${delta===null?'—':pct(Math.abs(delta))}</span>vs prior</span>
   ${spark(x.days.map(d=>d[k]))}</button>`
 }).join('')+'</section>'
}
function overview(){
 const top=x.dishes.filter(d=>d.volume).slice(0,5)
 const color=['#237967','#f7a064','#8b99df','#e4c265','#84b9a5','#c5addd']
 let last=0
 const costs=moneyItems(x).sort((a,b)=>b[1]-a[1])
 const stops=costs.map(([,v],i)=>{const from=last;last+=v/x.cost*100;return color[i]+' '+from+'% '+last+'%'}).join(',')
 const low=a.stock.filter(m=>stock(a,m.id)<=m.par)
 const intro=!a.sales.length?`<section class="box welcome">${heading('Start with a dish')}<p>Add ingredients and recipe quantities, or enter a flat cost per plate. Then record the first sale.</p><div class="row">${btn('add:stock','Add ingredient','secondary')+btn('add:menu','Add dish','primary')}</div></section>`:''
 return intro+(a.orders.length?'<div class="notice">'+go('orders',a.orders.length+' open tickets · Review kitchen')+'</div>':'')+metrics()+`<div class="grid">
 ${box('Sales & profit',`<div class="legend"><span ${chart==='profit'?'hidden':''}>Net sales</span><span ${chart==='sales'?'hidden':''}>Est. profit</span></div>${x.records.length||x.cost?plot(x.days,fmt,dateLabel,chart):empty('No activity for these dates.',btn('add:sales','Add sale','secondary'))}`,btn('chart',({both:'Both',sales:'Sales',profit:'Profit'})[chart]+I('ChevronDown',14),'mini'),'graph')}
 <section class="docCard">${botanical()}<div class="row doctorlabel">${I('Sparkles',19)} Profit doctor</div>
 <div class="docbody"><h2>${x.records.length?`${pct(x.margin)} <em>margin</em>`:'Ready for service'}</h2>
 <p>${x.sales?prev.margin!=null?`${Math.abs(x.margin-prev.margin).toFixed(1)} points ${x.margin>=prev.margin?'above':'below'} the prior period.`:'Based on your recorded costs.':'Add sales and costs for a breakdown.'}</p></div>
 <div class="docNotes">
 ${btn('go:payouts',I('Wallet',16)+(x.gap>0?fmt(x.gap)+' payout gap':x.gap<0?fmt(-x.gap)+' excess received':'Check delivery payouts')+I('ChevronRight',16))}
 ${btn('go:stock',I('Package',16)+(low.length?low.length+' low-stock item'+(low.length===1?'':'s'):'Review inventory')+I('ChevronRight',16))}</div>
 ${btn('go:doctor','Open diagnosis'+I('ArrowRight',16),'cream')}</section>
 ${box('Top dishes',top.length?`<div class="dishes"><div class="dish keys"><span>Dish</span><span>Sold</span><span>Net sales</span><span>Margin</span></div>${top.map((m,i)=>btn('detail:'+m.id,`<span>${plate(m.name,i)}${esc(m.name)}</span><span>${m.volume}</span><span>${fmt(m.revenue)}</span><span class="${m.margin<0?'loss':'good'}">${pct(m.margin)}</span>`,'dish')).join('')}</div>${hint('Margin per dish excludes wages, logged waste and overhead.')}`:empty('Sales will appear here.'),go('menu','View menu'))}
 ${box('Cost breakdown',x.cost?`<div class="mix"><div class="ring" style="background:conic-gradient(${stops})"><div><span>Total costs</span><b>${fmt(x.cost)}</b></div></div><div class="mixlabels">${costs.map(([title,v],i)=>pair(`<i style="background:${color[i]}"></i>${title}`,pct(v/x.cost*100))).join('')}</div></div>`:empty('Record costs to see your mix.'),small('metric:cost','Info','Cost details'))}
 </div>`
}
function insights(){
 const aList=[]
 const push=(icon,title,text,k)=>aList.push({icon,title,text,k})
 if(!x.records.length)push('ReceiptText','Record sales','Log portions and seller-funded discounts, or import a CSV.','sales')
 const missing=[!x.food&&'food',!x.wages&&'labour',!x.overhead&&'overhead'].filter(Boolean)
 if(missing.length)push('TriangleAlert','Check missing costs','No '+missing.join(', ')+' costs in this period. Your result may be overstated.','reports')
 if(x.sales){
  const delta=x.profit-prev.profit
  push('TrendingUp','Where the money went',`After ${cash(x.sales)} in net sales and ${cash(x.cost)} in costs, estimated profit is ${cash(x.profit)}.${prev.records.length?' That’s '+cash(Math.abs(delta))+(delta>=0?' more':' less')+' than the previous '+range.count+' days.':''}`,'reports')
 }
 const short=x.records.filter(r=>r.received!=null&&r.received<expected(r))
 if(short.length)push('Wallet','Check '+short.length+' short payment'+(short.length>1?'s':''),cash(total(short,r=>expected(r)-r.received))+' below expected on these entries. Check timing, refunds and retained amounts against the statement.','payouts')
 const worst=x.dishes.filter(m=>m.volume&&m.margin!==null).sort((m,n)=>m.margin-n.margin)[0]
 if(worst)push('Utensils','Review '+esc(worst.name),`${pct(worst.margin)} contribution margin on ${worst.volume} portions. Check recipe quantities, packaging, price and channel fees before changing the menu.`,'menu')
 if(x.waste){
  const reasons=group(inRange(a.waste,range),r=>r.reason,r=>r.amount)
  push('Leaf','Reduce '+esc(reasons[0][0].toLowerCase()),cash(reasons[0][1])+' in recorded waste for this reason. Compare prep quantities and portion sizes with actual sales.','waste')
 }
 const shortStock=a.stock.filter(r=>stock(a,r.id)<=r.par)
 if(shortStock.length)push('Package','Count these ingredients',shortStock.map(r=>esc(r.name)).join(', ')+'. At or below minimum stock today. Check quantities before ordering.','stock')
 if(x.wages&&x.sales)push('UsersRound','Compare shift coverage','Worked shifts cost '+cash(x.wages)+', or '+pct(100*x.wages/x.sales)+' of net sales. Compare quieter services before scheduling.','shifts')
 return aList
}
function group(rows,key,fn){
 const groups=new Map()
 for(const r of rows)groups.set(key(r),(groups.get(key(r))||0)+fn(r))
 return [...groups].sort((a,b)=>b[1]-a[1])
}
function doctor(){
 const notes=insights()
 return `<section class="box askbox"><form id="ask"><label for="question">Ask KesarBell</label><div class="row"><input id="question" placeholder="Why did my profit change?" maxlength="200" required><button class="primary" aria-label="Ask KesarBell">${I('Send')}</button></div></form>
 <div class="suggestions">${['Why did profit change?','What should I prep?','Best seller?','What should I buy?'].map(q=>btn('ask:'+q,q,'mini')).join('')}</div>
 <div id="answer" role="status" hidden></div>
 ${go('chef','Ask the 3D chef · हिन्दी · ગુજરાતી')}${hint('Local question matching · Answers use recorded figures, not generated estimates of missing costs.')}</section><div class="grid"><div class="stack">
 ${box('Your diagnosis',hint('Based on recorded figures · '+dateText())+notes.map(n=>`<div class="advice">${I(n.icon,21)}<div><b>${n.title}</b><p>${n.text}</p>${go(n.k,'Review '+nav[n.k][0].toLowerCase())}</div></div>`).join(''))}
 </div><div class="stack">
 ${box('Tomorrow’s prep',`<div class="row forecast">${I('Sparkles')} Local AI forecast</div>`+(plan?`<strong class="big">${plan.total} portions</strong>${hint('For '+dateLabel(shiftDate(today(),1))+' · estimate from '+plan.days+' logged sales days. Round-off and missing days affect results.') }${plan.dishes.map(m=>pair(esc(m.name),m.prep)).join('')}<details><summary>How it works</summary>${hint('A nearest-neighbour model weights seven similar weekdays from the last 90 days by weekday distance and recency. Missing dates are excluded. It does not know events, closures or weather. Check bookings before prepping.') }${plan.examples.map(e=>pair(dateLabel(e.date),e.n+' sold')).join('')}</details>`:hint('Record sales on seven different days in the last 90 to train a local demand model.'))+go('bookings','Check bookings'))}
 ${box('What if?',hint('Test changes on the selected period at the same sales volume.')+slider('prices','Net price',-20,20)+slider('inputs','Ingredient cost',-30,30)+'<div id="sim"></div>'+hint('Moves food and waste costs together. Other costs and fees stay fixed. No records will change.'))}
 </div></div>`
}
function slider(id,label,min,max){return `<label class="slider"><span>${label} <output id="${id}Out">0%</output></span><input id="${id}" type="range" min="${min}" max="${max}" value="0"></label>`}
function simulate(){
 if(!$('sim'))return
 const price=+$('prices').value,cost=+$('inputs').value
 $('pricesOut').value=price+'%';$('inputsOut').value=cost+'%'
 const scenario=x.profit+x.sales*price/100-(x.food+x.waste)*cost/100
 $('sim').innerHTML=pair('Est. profit',cash(scenario),'strong')+pair('Change',cash(scenario-x.profit))
}
function report(){
 const byMethod=group(x.records,r=>r.method||'No tender recorded',r=>r.gross-r.discount)
 const byChannel=group(x.records,r=>r.channel,r=>r.gross-r.discount)
 return `<div class="grid"><div class="stack">${box('Operating result',hint(dateText())+moneyRows([['Gross sales',x.gross],['Seller discounts',-x.discounts]])+pair('Net sales',cash(x.sales),'strong')+moneyRows(moneyItems(x).map(([k,v])=>[k,-v]))+pair('Estimated profit',cash(x.profit),'strong')+pair('Operating margin',pct(x.margin))+hint('Enter amounts excluding sales tax. This estimate only covers recorded items. It is not a tax return or a cash balance. Ingredient purchases update stock. Only sold portions and waste are charged here.'))}
 ${box('Net sales by payment method',moneyRows(byMethod)||empty('No payments recorded.'))}
 ${box('Sales channels',byChannel.map(([k,v])=>pair(esc(k),cash(v))).join('')||empty('No sales recorded.'))}
 </div><div class="stack">${box('Close your shift',(a.orders.length?go('orders','Review '+a.orders.length+' open tickets before closing'):'')+hint('Choose Today or a specific date to review one service.')+['sales','waste','shifts','expenses','payouts'].map(k=>btn('go:'+k,I(nav[k][1])+nav[k][0]+' · '+(k==='payouts'?x.records.filter(r=>r.received!=null).length+' checked':inRange(a[k],range).length+' entries')+I('ChevronRight'),'shortcut')).join('')+btn('export',I('Download')+'Download report','primary wide')+btn('print',I('Printer')+'Print or save PDF','secondary wide'))}
 ${box('Daily totals',x.days.slice().reverse().map(d=>btn('day:'+d.date,dateLabel(d.date)+'<span>'+cash(d.profit)+'</span>'+I('ChevronRight'),'shortcut')).join(''))}</div></div>`
}

function ledger(){
 const key=page==='payouts'?'sales':page
 let rows=a[key].slice()
 const isGlobal=key==='menu'||key==='stock'
 if(!isGlobal){
  if(['bookings','shifts'].includes(page)){
   if(!future)rows=inRange(rows,range)
   else rows=rows.filter(t=>t.date>=today()).sort((m,n)=>(m.date+(m.time||'')).localeCompare(n.date+(n.time||'')))
  }else rows=inRange(rows,range)
  if(!future||!['bookings','shifts'].includes(page))rows.sort((u,v)=>v.date.localeCompare(u.date))
 }
 if(page==='payouts')rows=rows.filter(t=>t.received!=null||t.fees||!['Dine-in','Takeaway'].includes(t.channel))
 const ing=r=>esc(find('stock',r.ingredient).name)
 const qty=r=>r.qty+' '+esc(find('stock',r.ingredient).unit)
 const dish=r=>esc(find('menu',r.dish).name)
 const settings={
  sales:['Net sales',cash(x.sales),'Record one dish per row. Group identical portions sold at the same price and channel.', ['Dish','Channel','Portions','Net sales','Contribution'],r=>[dish(r),esc(r.channel),r.qty,cash(r.gross-r.discount),cash(contribution(r))]],
  menu:['Dishes',a.menu.length,'Current costs use the latest entered supplier rates. Open a dish to edit ingredients and see the breakdown.', ['Dish','List price','Recipe','Packaging','Margin¹'],r=>[esc(r.name),cash(r.price),cash(recipeCost(a,r)),cash(r.pack),pct(r.price?100*(r.price-recipeCost(a,r)-r.pack)/r.price:null)]],
  stock:['Below minimum',a.stock.filter(t=>stock(a,t.id)<=t.par).length,'Opening quantity + receipts − recipe use − logged waste. Negative counts need review. Register ingredients before adding recipes.', ['Ingredient','On hand','Minimum','Unit cost','Status'],r=>[esc(r.name),stock(a,r.id)+' '+esc(r.unit),r.par,cash(rate(a,r.id)),stock(a,r.id)<=r.par?pill('Restock','warn'):pill('In stock','ok')]],
  buy:['Purchases',cash(total(rows,r=>r.price*r.qty)),'Record one receipt line per ingredient. The latest price updates future recipe costs. Purchases do not reduce profit a second time.', ['Ingredient','Supplier','Received','Unit cost','Total'],r=>[ing(r),esc(r.supplier)+(r.credit?'<small>'+esc(r.resolved?'Resolved':'Check credit')+' · '+cash(r.credit)+'</small>':''),qty(r),cash(r.price),cash(r.price*r.qty)]],
  shifts:['Worked shifts',cash(total(rows.filter(r=>r.status==='Worked'),r=>r.rate*r.hours)),'Record planned hours. Mark a shift worked to include it in labour costs. Enter total hourly cost including any applicable extras.', ['Team member','Status','Hours','Per hour','Cost'],r=>[esc(r.who),pill(r.status,r.status==='Worked'?'ok':''),r.hours,cash(r.rate),cash(r.rate*r.hours)]],
  expenses:['Overhead',cash(x.overhead),'Record rent, utilities, marketing and other costs once. Split monthly costs into daily allocations if you need daily estimates. Exclude stock, wages and fees already recorded.', ['Description','Category','Amount'],r=>[esc(r.name),esc(r.type),cash(r.amount)]],
  waste:['Waste cost',cash(x.waste),'Log ingredients discarded outside sold portions, at the current cost. Each entry also reduces stock.', ['Ingredient','Reason','Quantity','Cost'],r=>[ing(r),esc(r.reason),qty(r),cash(r.amount)]],
  bookings:['Expected guests',total(rows.filter(r=>['Confirmed','Seated'].includes(r.status)),r=>r.seats),'Track parties, arrivals and no-shows. Bookings do not create sales. Use a guest alias for privacy.', ['Guest','Time','Guests','Status'],r=>[esc(r.guest),esc(r.time),r.seats,pill(r.status,r.status==='Confirmed'?'ok':'')]],
  payouts:['Net payout gap',cash(x.gap),'Expected = gross − seller discount − fees. Edit a sale to record the actual amount for that row. Positive gaps indicate less received. Unchecked rows are excluded. Verify statement timing and tax adjustments.', ['Channel','Dish','Expected','Received','Gap'],r=>[esc(r.channel),dish(r),cash(expected(r)),r.received==null?'—':cash(r.received),r.received==null?pill('Unchecked'):pill(cash(expected(r)-r.received),expected(r)===r.received?'ok':'warn')]]
 }
 const [metric,value,description,columns,renderRow]=settings[page]
 const timeSwitch=['shifts','bookings'].includes(page)
 const controls=`<div class="filters"><label class="search">${I('Search',16)}<input type="search" id="filter" aria-label="Search entries" placeholder="Search entries"></label>
 ${timeSwitch?btn('future',future?'Show selected dates':'Today & upcoming','secondary'):''}
 ${page==='payouts'?btn('add:sales','Add sale','secondary'):''}
 ${page==='sales'?btn('import','Import CSV','secondary'):''}
 ${page==='buy'?btn('invoices',I('Upload')+'Invoice CSV','secondary'):''}
 ${page==='stock'?btn('shopping',I('ClipboardList')+'Restock list','secondary'):''}
 ${btn('csv',I('Download',15)+'CSV','secondary')}</div>`
 const lead=`<div class="line summary"><div><span>${metric}</span><h2>${value}</h2></div><p>${description}</p></div>`
 const actions=r=>small('edit:'+key+':'+r.id,'Pencil','Edit '+types[key])+small('remove:'+key+':'+r.id,'Trash2','Delete '+types[key])
 const record=(r)=>{
  const cells=renderRow(r)
  return `<tr>${cells.map((c,i)=>`<td data-label="${columns[i]}">${i===0?`<strong>${c}</strong>${r.date?`<small>${dateLabel(r.date,true)}${r.ref?' · '+esc(r.ref):''}</small>`:''}`:c}</td>`).join('')}<td class="actions">${actions(r)}</td></tr>`
 }
 return `<section class="box ledger">${lead}${controls}<p id="resultSummary" class="hint">${rows.length} entries · ${isGlobal?'All items':timeSwitch&&future?'Today onwards':dateText()}</p>
 ${rows.length?`<div class="table"><table><thead><tr>${columns.map(c=>'<th>'+c+'</th>').join('')}<th>Actions</th></tr></thead><tbody>${rows.map(record).join('')}</tbody></table></div>`:empty('No entries here yet.',btn('add:'+key,'Add '+types[key],'primary'))}
 ${page==='menu'?hint('¹ List price less recipe and packaging, before discounts, fees, wages, waste and overhead.'):''}</section>`
}
function settings(){
 return `<div class="grid"><div class="stack">
 ${box('Restaurant',pair('Name',esc(a.name))+pair('Currency',a.currency)+hint('Each workspace uses one currency. Currency selection does not convert amounts.')+btn('profile','Edit restaurant','secondary wide')+btn('workspace','Switch workspace','secondary wide'))}
 ${box('How the numbers work',hint('Sales exclude sales tax and tips. Use one row per dish or group of portions. Recipe and packaging costs are frozen at entry, including backdated sales. Receiving stock affects future costs, not recorded profit. Count waste only if it was not included in a sale or recipe allowance.')+hint('Forecasts are estimates from a local machine learning model. Diagnostics use transparent checks on entries, not a remote chatbot. No connection to banks, delivery platforms, or payroll.'))}
 </div><div class="stack">
 ${box('Your data',hint('The demo resets on refresh. One personal restaurant can be saved here. Records stay on this site in this browser, without sign-in or encryption by KesarBell. Anyone with this browser profile can see them. Private browsing, site cleanup or storage limits may erase them. Keep independent backups. No automatic device sync.')+btn('backup','Download JSON backup','primary wide')+btn('restore','Restore a backup','secondary wide')+(real?btn('wipe','Remove saved restaurant','danger wide'):''))}
 ${box('About KesarBell',hint('Built for independent restaurants. No paid APIs, tracking scripts or uploads. Use these estimates alongside your own records.')+'<a class="text" href="https://github.com/Jaymin2969/ladlio/blob/main/RESEARCH.md" target="_blank" rel="noopener noreferrer">Research & sources ↗</a><br><button type="button" data-act="notices" class="text">Open-source notices</button>')}
 </div></div>`
}
let future=false
function dialog(title,body,submit,fn){
 onSubmit=fn
 modal.innerHTML=`<form id="popup"><div class="line modalHead"><h2 id="dialogTitle">${esc(title)}</h2>${small('close','X','Close dialog')}</div>
 <div class="inner">${body}<p class="err" id="error" role="alert"></p></div>
 ${submit?`<div class="buttons">${btn('close','Cancel','secondary')}<button class="primary" type="submit">${submit}</button></div>`:''}</form>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 const focus=modal.querySelector('input:not([type=file]),select,.inner button')
 focus?.focus({preventScroll:true})
}
function field(id,label,value='',type='text',attrs='required'){
 return `<label>${label}<input id="f-${id}" name="${id}" type="${type}" value="${esc(value)}" ${type==='text'&&!attrs.includes('maxlength')?'maxlength="80"':''} ${attrs}></label>`
}
function num(id,label,value,attr=''){
 return field(id,label,value,'number','inputmode="decimal" step="0.01" min="0" max="1000000000" required '+attr)
}
function options(items,value){return items.map(pair=>{
 const [k,s]=typeof pair==='string'?[pair,pair]:pair
 return `<option value="${esc(k)}" ${k===value?'selected':''}>${esc(s)}</option>`
}).join('')}
function select(id,label,items,value){
 return `<label>${label}<select name="${id}" id="f-${id}" required>${options(items,value)}</select></label>`
}
function fields(...items){return '<div class="fields">'+items.join('')+'</div>'}
function choice(act,ico,title,detail=''){return btn(act,I(ico,20)+'<span>'+esc(title)+(detail?'<small>'+esc(detail)+'</small>':'')+'</span>'+I('ChevronRight',16),'shortcut')}
function ingredientLine(line={}){
 return `<div class="recipeRow"><select aria-label="Ingredient" required>${options(a.stock.map(t=>[t.id,t.name+' ('+t.unit+')']),line.id)}</select><input type="number" aria-label="Quantity per portion" step="0.0001" min="0.0001" max="100000" inputmode="decimal" required value="${line.qty||''}" placeholder="Qty">${small('dropLine','X','Remove ingredient')}</div>`
}
function recalc(){
 if(!$('estimate'))return
 const f=modal.querySelector('form')
 const val=k=>+f.elements.namedItem(k).value
 let text=''
 if($('orderLines')){
  text='Subtotal '+cash(total([...modal.querySelectorAll('.orderLine')],el=>find('menu',el.querySelector('select').value).price*+el.querySelector('input').value))
 }else if($('estimate').dataset.subtotal){
  text='Collect '+cash(Number($('estimate').dataset.subtotal)-val('discount'))
 }else if($('recipe')){
  const price=val('price')
  const cost=val('cost')+val('pack')+total([...modal.querySelectorAll('.recipeRow')],r=>rate(a,r.querySelector('select').value)*+r.querySelector('input').value)
  text='Cost per portion '+cash(cost)+' · Margin '+pct(price?(price-cost)*100/price:null)
 }else text='Expected payment '+cash(val('gross')-val('discount')-val('fees'))
 $('estimate').textContent=text
}
function editor(k,id){
 if(id&&k==='bookings'&&a.orders.some(t=>t.booking===id))return dialog('Table in use',hint('Settle or void the linked kitchen ticket first.')+go('orders','Go to kitchen'))
 const row=find(k,id)||{},label=types[k]
 if(k==='buy'&&row.ref)return invoiceDetails(row.id)
 if(k==='sales'&&!a.menu.length)return dialog('Add your first dish',hint('A sale needs a menu item. Start with a flat portion cost or build a recipe from ingredients.')+choice('add:menu','Utensils','Add dish'))
 if(['waste','buy'].includes(k)&&!a.stock.length)return dialog('Add an ingredient',hint('Choose a stock unit before recording quantities.')+choice('add:stock','Package','Add ingredient'))
 const date=field('date','Date',row.date||today(),'date','required min="1900-01-01" max="'+(['shifts','bookings'].includes(k)?'2100-12-31':today())+'"')
 const amt=(key,title,def=0)=>num(key,title,row[key]??def)
 const quantity=(key,title,val,step='1')=>field(key,title,row[key]??val,'number',`inputmode="decimal" min="${step}" max="100000" step="${step}" required`)
 const name=(key,title)=>field(key,title,row[key])
 const sel=(key,title,items)=>select(key,title,items,row[key])
 const ingredient=()=>sel('ingredient','Ingredient',a.stock.map(t=>[t.id,t.name+' ('+t.unit+')']))
 let body
 if(k==='sales'){
  body=fields(date,sel('channel','Channel',[...new Set(['Dine-in','Takeaway','Swiggy','Zomato','Uber Eats','DoorDash','Delivery','Other',row.channel].filter(Boolean))]))+
  fields(sel('dish','Menu item',a.menu.map(m=>[m.id,m.name])),quantity('qty','Portions',1))+
  fields(amt('gross','Gross total',a.menu[0].price),amt('discount','Seller discount'),amt('fees','Total fees'),field('received','Received (optional)',row.received,'number','min="0" max="1000000000" step=".01"'))+
  field('ref','Unique line reference (optional)',row.ref,'text','')+hint('Enter totals excluding tax. Leave received empty until you check the payment. Changing the dish applies its current recipe cost.')+'<p id="estimate"></p>'
 }else if(k==='menu'){
  body=name('name','Dish name')+fields(amt('price','List price',''),amt('pack','Packaging per portion'))+
  amt('cost','Other food cost per portion')+hint('Use a flat cost or add ingredients below. Only include costs not already in the recipe.')+
  sel('availability','Guest menu',['Available','Sold out','Hidden'])+
  field('extraIngredients','Public ingredients outside inventory (comma separated)',row.extraIngredients||'','text','maxlength="160"')+
  hint('These names help animate the dish and appear on the menu. They do not change inventory or food cost.')+
  photoFields+
  field('guestInfo','Public dish description and ingredient notes',row.guestInfo||'','text','maxlength="240"')+
  hint('Guest menus share the ingredient names below, without quantities or costs. Check names and list any missing ingredients in the notes.')+
  '<h3>Ingredients per portion</h3><div id="recipe">'+(row.recipe||[]).map(ingredientLine).join('')+'</div>'+
  (a.stock.length?btn('line',I('Plus',14)+'Add ingredient row','text'):hint('Register ingredients in Inventory to build a recipe.'))+'<p id="estimate"></p>'
 }else if(k==='stock'){
  body=name('name','Ingredient')+fields(id?hint('Unit · '+esc(row.unit)):sel('unit','Stock unit',['kg','g','L','ml','each','lb','oz']),amt('price','Opening cost per unit',''),amt('qty','Opening quantity'),amt('par','Minimum stock'))+hint('Use the same unit for purchases, recipes and waste. The latest receipt price takes priority over opening cost.')
 }else if(k==='buy'||k==='waste'){
  body=date+ingredient()+fields(quantity('qty','Quantity',1,'0.0001'),k==='buy'?amt('price','Price per unit',''):sel('reason','Reason',['Overproduction','Spoilage','Preparation','Returned food','Other']))+(k==='buy'?name('supplier','Supplier'):hint('Cost is recorded at the current ingredient rate.'))
 }else if(k==='bookings'){
  body=fields(date,field('time','Arrival',row.time||'19:00','time'))+name('guest','Guest or booking code')+fields(quantity('seats','Guests',2),sel('status','Status',['Confirmed','Seated','Completed','Cancelled','No-show']))
 }else if(k==='shifts'){
  body=name('who','Team member or role')+fields(date,sel('status','Status',['Worked','Planned']),quantity('hours','Hours',8,'0.01'),amt('rate','Hourly cost',''))
 }else if(k==='expenses'){
  body=name('name','Description')+date+fields(sel('type','Category',['Rent','Utilities','Marketing','Maintenance','Insurance','Equipment','Other']),amt('amount','Amount',''))
 }
 let readPhoto
 dialog((id?'Edit ':'Add ')+label,body,id?'Save changes':'Save '+label,data=>{
  const next=structuredClone(a)
  const item={...data,id:id||uid()}
  if(item.name&&['menu','stock'].includes(k)&&a[k].some(t=>t.name.toLowerCase()===item.name.toLowerCase()&&id!==t.id))throw Error('This name already exists.')
  if(k==='stock'&&id)item.unit=row.unit
  if(k==='menu'){
   Object.assign(item,readPhoto())
   if(!item.extraIngredients)delete item.extraIngredients
   item.recipe=[...modal.querySelectorAll('.recipeRow')].map(r=>({id:r.querySelector('select').value,qty:+r.querySelector('input').value}))
   if(new Set(item.recipe.map(r=>r.id)).size!==item.recipe.length)throw Error('Combine repeated ingredients into a single row.')
  }
  if(k==='sales')Object.assign(item,sale(a,item,row))
  if(k==='waste')item.amount=money(item.qty*(row.ingredient===item.ingredient?row.amount/row.qty:rate(a,item.ingredient)))
  if(k==='shifts'&&(item.hours>24||(item.status==='Worked'&&item.date>today())))throw Error('Check hours (up to 24). Future shifts must be planned.')
  if(k==='bookings'&&item.seats>10000)throw Error('Check the number of guests.')
  if(id)logChange(next,'Edit '+label,row,row.name||row.ref||row.date||label)
  if(id)next[k][next[k].findIndex(r=>r.id===id)]=item
  else next[k].unshift(item)
  if(k==='buy'&&id){next.buy=next.buy.filter(t=>t.id!==id);next.buy.unshift(item)}
  validate(next)
  if(item.date&&!['menu','stock'].includes(k)){
   if(['shifts','bookings'].includes(k))future=item.date>today()
   if(item.date<=today()&&(item.date<range.start||item.date>range.end))range=period(1,item.date)
  }
  commit(next,'Saved '+label)
 })
 if(k==='menu')readPhoto=editPhoto(modal,row,a.stock)
 recalc()
}
function remove(k,id){
 if(a.orders.some(t=>(k==='bookings'&&t.booking===id)||(k==='menu'&&t.lines.some(r=>r.dish===id))||(k==='stock'&&t.lines.some(r=>r.usage.some(u=>u.id===id)))))return dialog('Record in use',hint('Settle or void the linked kitchen ticket first.')+go('orders','Go to kitchen'))
 if(k==='menu'&&a.sales.some(t=>t.dish===id)||k==='stock'&&([...a.buy,...a.waste].some(t=>t.ingredient===id)||[...a.menu,...a.sales].some(m=>(m.recipe||m.usage).some(r=>r.id===id))))return dialog('Record still in use',hint('Remove its linked records first. This protects previous sales and stock counts.'))
 if(k==='sales')return cancelRecord('sales',id)
 dialog('Delete '+types[k]+'?',hint('This will update totals and any linked stock levels. Deletion cannot be undone.'),'Delete',()=>{
  const next=structuredClone(a);logChange(next,'Remove '+types[k],find(k,id),id);next[k]=next[k].filter(t=>t.id!==id);commit(next,'Entry removed')
 })
}
function download(name,content,type='text/csv;charset=utf-8'){
 const u=URL.createObjectURL(new Blob([content],{type}))
 const l=document.createElement('a');l.href=u;l.download=name;l.click()
 setTimeout(()=>URL.revokeObjectURL(u),10000)
}
function csv(name,rows){download(name+'.csv','\uFEFF'+Papa.unparse(rows,{escapeFormulae:true}))}
function importFile(backup=false){
 dialog(backup?'Restore restaurant':'Import sales',backup?hint('Use a JSON backup from KesarBell. Review the name and record counts before replacing your saved restaurant.'):hint('Use a comma-separated CSV with one row per dish. Match dish names to your menu. Give every row a unique reference, even for the same order. Monetary fields are line totals, excluding tax. Blank received amounts stay unchecked. Rows use current recipe costs.')+btn('sample','Download sample CSV','text')+hint('The sample uses the first menu item. Change its reference for every import.')+
 hint(csvHeader.join(' · '))+hint('Or import completed Petpooja-style JSON invoices with pre-tax item totals. Confirm the discount and net sales. Platform fees start at zero. Add them in Sales. Customer information and tokens are ignored.'),null)
 const area=modal.querySelector('.inner')
 area.insertAdjacentHTML('beforeend',`<label>Choose a local ${backup?'backup':'sales'} file<input type="file" id="file" accept="${backup?'.json':'.csv,.json'}"></label><div id="preview"></div>`)
 $('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  const preview=$('preview')
  preview.textContent='Checking file…'
  try{
   if(file.size>6000000)throw Error('Choose a file under 6 MB.')
   const rawData=await file.text()
   if(!preview.isConnected||file!==e.target.files[0])return
   if(backup){
    const data=JSON.parse(rawData);validate(data)
    preview.innerHTML=hint(esc(data.name)+' · '+data.currency+' · '+data.sales.length+' sales rows · '+data.menu.length+' dishes. This replaces the saved restaurant.')+btn('confirmImport','Restore this backup','primary wide')
    preview.querySelector('button').onclick=()=>{try{start(data)}catch(e){preview.textContent=e.message}}
   }else{
    const rows=/\.json$/i.test(file.name)?fromPOS(a,JSON.parse(rawData)):readCSV(a,rawData)
    preview.innerHTML=hint(rows.length+' entries · '+cash(total(rows,r=>r.gross-r.discount))+' net sales · '+esc(a.name)+(isDemo()?' (demo only)':''))+'<details><summary>Review all lines</summary>'+rows.map(r=>pair(esc(find('menu',r.dish).name)+' × '+r.qty+'<small>'+esc(r.ref)+' · '+cash(r.discount)+' discount · '+cash(r.fees)+' fees</small>',cash(r.gross-r.discount))).join('')+'</details>'+btn('confirmImport','Import '+rows.length+' entries','primary wide')
    preview.querySelector('button').onclick=()=>{try{
     const next=structuredClone(a);next.sales.unshift(...rows)
     commit(next,'Sales imported')
    }catch(e){preview.textContent=e.message}}
   }
  }catch(e){preview.textContent=e.message}
 }
}

function act(code,el){
 const [cmd,k,id]=code.split(':')
 switch(cmd){
  case 'nav':return dialog('KesarBell',links()+choice('workspace','Store',a.name,'Switch workspace')+choice('import','Upload','Import CSV'))
  case 'go':future=['bookings','shifts'].includes(k);return switchPage(k)
  case 'close':return modal.close()
  case 'ticket':return ticketForm()
  case 'addDish':$('orderLines').insertAdjacentHTML('beforeend',dishLine());$('orderLines').lastElementChild.querySelector('select').focus();return recalc()
  case 'advance':{
   const next=structuredClone(a),t=next.orders.find(t=>t.id===k)
   t.status=t.status==='In kitchen'?'Ready':'Served'
   return commit(next,'Ticket updated')
  }
  case 'void':case 'settle':return finishTicket(k,cmd==='void')
  case 'add':return k?editor(k):dialog('Add an entry',choice('ticket','ChefHat','New kitchen ticket')+Object.keys(types).map(key=>choice('add:'+key,nav[key][1],'Add '+types[key])).join('')+choice('import','Upload','Import sales CSV'))
  case 'edit':return editor(k,id)
  case 'remove':return remove(k,id)
  case 'line':$('recipe').insertAdjacentHTML('beforeend',ingredientLine());$('recipe').lastElementChild.querySelector('select').focus();return recalc()
  case 'dropLine':el.closest('.recipeRow').remove();return recalc()
  case 'inspectTicket':return inspectTicket(k)
  case 'invoices':return importReceipts()
  case 'stress':return stressDialog()
  case 'receiptSample':return csv('supplier-invoice',[invoiceFields,[today(),'INV-01-A','Example supplier',a.stock[0].name,a.stock[0].unit,10,8,5,2100]])
  case 'countStock':return countStock()
  case 'burden':return dialog('Payroll add-ons',num('load','Additional payroll cost %',a.owner?.load??0)+hint('Only enter costs missing from your hourly rates. Applies to the prime cost check only.'),'Update',d=>{
   if(d.load>100)throw Error('Choose 0 to 100%.')
   commit({...a,owner:{...(a.owner||emptyBook()),load:d.load}},'Prime cost updated')
  })
  case 'view3d':if(k==='host')return switchPage('chef');stageMode=k;return render()
  case 'turn':return stageDispose?.turn?.()
  case 'explode':return stageDispose?.explode?.()

  case 'chart':return dialog('Chart series',Object.entries({both:'Sales & profit',sales:'Net sales',profit:'Est. profit'}).map(([v,label])=>choice('series:'+v,v===chart?'Check':'ChartColumn',label)).join(''))
  case 'series':chart=k;modal.close();return render()
  case 'day':range=period(1,k);return switchPage('reports')
  case 'future':future=!future;return render()
  case 'range':return dialog('Report dates',[1,7,30].map(n=>choice('period:'+n,'CalendarDays',n===1?'Today':'Last '+n+' days')).join('')+choice('period:0','Clock3','Yesterday')+
    fields(field('start','From',range.start,'date','required min="1900-01-01" max="'+today()+'"'),field('end','Through',range.end,'date','required min="1900-01-01" max="'+today()+'"'))+hint('Up to 90 days. Comparisons use the immediately preceding period of equal length.'),'Apply dates',d=>{
     const count=daysBetween(d.start,d.end)
     if(!validDate(d.start)||!validDate(d.end)||count<1||count>90)throw Error('Choose a range of 1 to 90 days.')
     range=period(count,d.end);future=false;modal.close();render()
    })
  case 'period':range=+k?period(+k):period(1,shiftDate(today(),-1));future=false;modal.close();return render()
  case 'metric':return dialog('Profit breakdown',hint(dateText())+moneyRows([['Gross sales',x.gross],['Discounts',-x.discounts]])+pair('Net sales',cash(x.sales),'strong')+moneyRows(moneyItems(x))+pair('Total costs',cash(x.cost),'strong')+pair('Estimated profit',cash(x.profit),'strong')+hint('Gross sales less seller discounts and the costs shown above. Purchases are not counted twice.')+go('reports','Open day close'))
  case 'detail':{
   const m=x.dishes.find(m=>m.id===k)
   return dialog(m.name,hint(dateText())+pair('Portions sold',m.volume)+moneyRows([['Net sales',m.revenue],['Contribution',m.gain]])+pair('Contribution margin',pct(m.margin))+hint('After recipe, packaging and fees. Before waste, labour and overhead.')+'<h3>Current recipe</h3>'+m.recipe.map(r=>pair(esc(find('stock',r.id).name)+' · '+r.qty+' '+esc(find('stock',r.id).unit),cash(rate(a,r.id)*r.qty))).join('')+moneyRows([['Other food cost',m.cost],['Packaging',m.pack]])+btn('edit:menu:'+m.id,'Edit dish','primary wide'))
  }
  case 'ask':return ask(k)
  case 'shopping':{
   const items=shopping()
   return dialog('Restock list',hint((plan?'Minimum stock plus tomorrow’s predicted recipe use, less stock on hand.':'Minimum less stock on hand. More history is needed to forecast prep.')+' Verify physical counts before ordering. Negative inventory can overstate needs.')+(items.map(r=>pair(esc(r.name)+'<small>On hand '+r.available+' · Minimum '+r.par+' · Prep '+ +r.need.toFixed(3)+'</small>',r.buy>0?r.buy+' '+esc(r.unit):'At minimum')).join('')||empty('No shortages predicted.'))+choice('add:buy','ShoppingBasket','Record a purchase'))
  }
  case 'workspace':return dialog('Your workspace',choice(real?'real':'start','Store',real?.name||'Start my restaurant','Saved in this browser')+choice('demo','CookingPot','Curry Leaf Kitchen','Explore temporary demo data')+choice('settings','Settings','Data & settings','Backup, restore and storage'))
  case 'settings':return switchPage('settings')
  case 'real':case 'demo':resetOwner();a=cmd==='demo'?demo:real;range=period(7);return switchPage('home')
  case 'profile':case 'start':{
   if(cmd==='start'&&real)return act('real')
   const isNew=cmd==='start'
   return dialog(isNew?'Start my restaurant':'Restaurant settings',field('name','Restaurant name',isNew?'':a.name,'text','required maxlength="60"')+select('currency','Currency',currencies,a.currency)+hint(isNew?'Start empty. Save entries only in this browser. Download backups in Settings.':'This updates the currency label only. Existing amounts are not converted.'),isNew?'Create workspace':'Save settings',d=>{
    if(isNew){range=period(7);start(initial(d.name,d.currency))}
    else commit({...a,...d},'Settings saved')
   })
  }
  case 'wipe':return dialog('Remove saved restaurant?',hint('Make a backup first. This permanently deletes '+esc(real.name)+' and all its records from this browser. Type DELETE to continue.')+field('confirm','Confirmation'),'Remove restaurant',d=>{
   if(d.confirm!=='DELETE'||conflict||localStorage.getItem(storeKey)!==raw)throw Error('Check the confirmation or reload after changes.')
   localStorage.removeItem(storeKey);try{indexedDB.deleteDatabase('kesarbell-local-films')}catch{}raw=null;real=null;resetOwner();a=demo;switchPage('home')
  })
  case 'notices':return dialog('Open-source notices','<pre style="white-space:pre-wrap">'+esc($('licences').content.textContent)+'</pre>')
  case 'backup':
   try{localStorage.setItem(backupKey(isDemo()),today())}catch{}
   return download('kesarbell-'+(isDemo()?'demo-':'')+today()+'.json',JSON.stringify(a),'application/json')
  case 'import':return importFile()
  case 'restore':return importFile(true)
  case 'sample':return csv('sales-template',[csvHeader,[today(),'A-001',a.menu[0]?.name||'Sample dish',2,600,30,100,'','Delivery']])
  case 'print':return window.print()
  case 'export':return csv('kesarbell-report-'+range.end,[['Date','Currency','Gross','Discount','Net','Food','Packaging','Fees','Labour','Waste','Overhead','Profit'],...x.days.map(d=>[d.date,a.currency,d.gross,d.discounts,d.sales,d.food,d.packaging,d.fees,d.wages,d.waste,d.overhead,d.profit])])
  case 'csv':{
   const table=document.querySelector('table')
   if(!table)return notify('No rows to export')
   return csv('kesarbell-'+page,[...table.rows].filter(r=>!r.hidden).map(r=>[...r.cells].slice(0,-1).map(c=>c.innerText)))
  }
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(!el)return
 e.preventDefault()
 try{act(el.dataset.act,el)}catch(err){notify(err.message)}
})
document.addEventListener('input',e=>{
 const t=e.target
 if(t.id==='filter'){
  const q=t.value.trim().toLowerCase()
  let count=0
  for(const tr of document.querySelectorAll('tbody tr')){
   tr.hidden=!tr.textContent.toLowerCase().includes(q)
   if(!tr.hidden)count++
  }
  $('resultSummary').textContent=count+' matching entries'
 }else if(modal.contains(t)){
  if($('f-dish')&&['dish','qty'].includes(t.name))$('f-gross').value=money(find('menu',$('f-dish').value).price*Number($('f-qty').value))
  recalc()
 }else simulate()
})
modal.addEventListener('submit',e=>{
 e.preventDefault()
 if(!onSubmit)return
 const data={}
 for(const t of e.target.elements){
  if(!t.name)continue
  data[t.name]=t.type==='number'?(t.value===''?null:Number(t.value)):t.value.trim()
  if(t.required&&data[t.name]===''){$('error').textContent='Complete all required fields.';t.focus();return}
 }
 try{onSubmit(data)}catch(err){$('error').textContent=err.message;$('error').scrollIntoView({block:'nearest'})}
})
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
window.addEventListener('storage',e=>{if(page==='phone')return;if(e.key===storeKey||e.key===null){conflict=true;if(page==='tablet')return;if(page==='chef'&&!isDemo())render();notify('Data changed in another tab. Reload to continue.')}})
document.addEventListener('pointerover',e=>{
 const pt=e.target.closest('[data-tip]')
 if(!pt)return
 const tip=$('tip')
 tip.innerText=pt.dataset.tip;tip.hidden=false
 tip.style.left=Math.min(72,Math.max(28,Number(pt.dataset.pos)))+'%'
})
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-tip]')&&$('tip'))$('tip').hidden=true})
document.addEventListener('focusin',e=>{if(e.target.matches('[data-tip]'))e.target.dispatchEvent(new Event('pointerover',{bubbles:true}))})
document.addEventListener('focusout',()=>{if($('tip'))$('tip').hidden=true})
render()


function shopping(){
 return a.stock.map(r=>{
  const need=plan?total(plan.dishes,m=>m.prep*total(m.recipe.filter(t=>t.id===r.id),t=>t.qty)):0
  const available=stock(a,r.id)
  return {...r,available,need,buy:Math.ceil((r.par+need-available)*1000-1e-8)/1000}
 }).filter(r=>r.buy>0||r.available<=r.par)
}
function ask(q){
 $('question').value=q
 const answer=$('answer')
 const say=(title,body,action='')=>{answer.hidden=false;answer.innerHTML=`<strong>${title}</strong><div>${body}</div>${action}`}
 const checkSales=()=>say('Sales needed','Record sales in this date range before comparing dishes or days.',go('sales','Review sales'))
 switch(intent(q)){
  case 'prime':return say('Prime cost · '+pct(prime(x,a.owner?.load||0)),'Recipe, packaging, waste and worked labour with your payroll add-on, divided by net sales. Check missing costs.',go('review','Weekly review'))
  case 'drift':return say('Supplier price changes',drift(a).map(d=>pair(esc(d.name),cash(d.before)+' → '+cash(d.last))).join('')||'Record a receipt to compare prices.',go('buy','Purchases'))
  case 'channels':return say('Contribution after food, packaging and fees',compare(a,range).map(r=>pair(esc(r.channel),cash(r.left)+' · '+pct(r.margin))).join('')||'No sales.',go('review','Weekly review'))
  case 'profit':{
   const changes=[['Net sales',x.sales-prev.sales],...moneyItems(x).map(([k,v],i)=>[k,moneyItems(prev)[i][1]-v])]
   const negative=changes.filter(t=>t[1]<0).sort((m,n)=>m[1]-n[1])[0]
   return say(cash(x.profit)+' estimated profit',`${cash(x.sales)} in net sales minus ${cash(x.cost)} in costs. `+(!prev.records.length?'Previous sales are missing, so a comparison may mislead.':`${negative?'Biggest drag was '+negative[0].toLowerCase()+' ('+cash(negative[1])+'). ':''}Change in profit versus prior period by source${moneyRows(changes)}`),go('reports','Check totals'))
  }
  case 'sales':return say(cash(x.sales)+' in net sales',x.portions+' portions. Channel contribution after food, packaging and fees, before shared costs.'+moneyRows(group(x.records,r=>r.channel,contribution).map(([k,v])=>[esc(k),v])),go('sales','View sales'))
  case 'quiet':{
   const day=x.days.filter(d=>d.records.length).sort((l,r)=>l.sales-r.sales)[0]
   return day?say(dateLabel(day.date,true),cash(day.sales)+' was the lowest net sales among dates with recorded sales. Missing dates are excluded. Review several weeks before changing opening hours.',go('shifts','Check shifts')):checkSales()
  }
  case 'top':case 'weak':{
   const popular=intent(q)==='top'
   const result=x.dishes.filter(d=>d.volume&&(popular||d.margin!==null)).sort((u,v)=>popular?v.volume-u.volume:u.margin-v.margin)[0]
   return result?say(esc(result.name),`${popular?'Highest volume':'Lowest contribution margin'} · ${result.volume} portions, ${cash(result.gain)} contribution, ${pct(result.margin)} margin. Includes fees and discounts. Compare demand and prep time before changing the menu.`,btn('detail:'+result.id,'See calculation','text')):checkSales()
  }
  case 'payment':return say(cash(x.gap)+' net difference',`${cash(x.fees)} recorded fees. ${x.records.filter(r=>r.received!=null).length} payments checked. A positive difference means less than expected. Offsetting differences can hide missing payments.`,go('payouts','Check by entry'))
  case 'buy':return say('Stock for the next service',shopping().length+' ingredients to check. Based on minimum levels'+(plan?' and tomorrow’s prep estimate.':' only. Forecast unavailable.'),btn('shopping','See quantities','text'))
  case 'prep':return plan?say('Tomorrow · '+plan.total+' portions',plan.dishes.slice(0,6).map(m=>pair(esc(m.name),m.prep)).join(''),btn('shopping','Check stock for prep','text')):say('More data needed','Enter sales for at least seven days in the last 90 days to estimate tomorrow’s portions.')
  case 'waste':return say(cash(x.waste)+' logged waste',moneyRows(group(inRange(a.waste,range),r=>r.reason,r=>r.amount).map(([k,v])=>[esc(k),v]))||'No waste logged.',go('waste','View waste'))
  case 'labour':return say(cash(x.wages)+' in worked shifts',x.sales?pct(100*x.wages/x.sales)+' of net sales. Planned shifts are excluded.':'No net sales for comparison.',go('shifts','Review staff hours'))
  case 'bookings':return say('Today’s tables',a.bookings.filter(r=>r.date===today()).map(r=>pair(esc(r.time)+' · '+r.seats+' guests',esc(r.status))).join('')||'No bookings today.',go('bookings','Review reservations'))
  default:return say('Try a different question','I can look up profit changes, sales, best sellers, low margins, quiet days, staffing, prep, stock, waste, bookings and payouts. I can’t answer general questions.')
 }
}

function kitchen(){
 const blank=empty('No open tickets. Start a table or takeaway order.',btn('ticket','New ticket','primary'))
 return `<div class="box queueHead">${go('tables','Table service · Voice & QR')}${pair(a.orders.length+' open tickets',cash(total(a.orders,ticketTotal)))}${hint('This device only. Record payment here after collecting it. Open tickets enter sales and reduce inventory when paid.')}</div>
 <div class="tickets">${a.orders.map(t=>box(esc(t.label),
  hint(esc(t.channel)+' · '+dateLabel(t.date)+' '+esc(t.time))+
  t.lines.map(r=>pair(r.qty+' × '+esc(find('menu',r.dish).name),cash(r.gross))).join('')+
  (t.note?'<p class="notice">'+esc(t.note)+'</p>':'')+pair('Subtotal',cash(ticketTotal(t)),'strong')+
  (t.status==='Served'?'':btn('advance:'+t.id,t.status==='Ready'?'Mark served':'Mark ready','secondary wide'))+
  btn('settle:'+t.id,'Record payment','primary wide')+btn('void:'+t.id,'Void ticket','text wide'),pill(t.status,t.status==='Ready'?'ok':''),'ticket')).join('')||blank}</div>`
}
function dishLine(){
 return `<div class="recipeRow orderLine"><select aria-label="Dish" required>${options(a.menu.map(m=>[m.id,m.name+' · '+cash(m.price)]))}</select><input type="number" required min="1" max="10000" step="1" inputmode="numeric" aria-label="Portions" value="1">${small('dropLine','X','Remove dish')}</div>`
}
function ticketForm(){
 if(!a.menu.length)return dialog('Add your first dish',choice('add:menu','Utensils','Add dish'))
 const parties=a.bookings.filter(p=>p.date===today()&&['Seated','Confirmed'].includes(p.status)&&!a.orders.some(t=>t.booking===p.id))
 const picker=parties.length?select('booking','Reservation',[['walkin','No reservation'],...parties.map(p=>[p.id,p.time+' · '+p.guest+' · '+p.seats])],'walkin'):''
 dialog('New ticket',field('label','Table or order number')+select('channel','Service',['Dine-in','Takeaway'])+picker+
  '<h3>Dish and portions</h3><div id="orderLines">'+dishLine()+'</div>'+btn('addDish',I('Plus')+'Add another dish','text')+
  field('note','Kitchen note (optional)','','text','')+'<p id="estimate"></p>'+hint('Confirm portions before sending. For changes, void the ticket and enter a replacement.'),
  'Send to kitchen',d=>{
   const lines=[...modal.querySelectorAll('.orderLine')].map(el=>({dish:el.querySelector('select').value,qty:+el.querySelector('input').value}))
   const next=sendOrder(a,{...d,booking:d.booking==='walkin'?'':d.booking,lines})
   page='orders';commit(next,'Ticket opened')
  })
 recalc()
}
function finishTicket(id,voiding){
 const t=find('orders',id),gross=ticketTotal(t)
 if(voiding)return cancelRecord('orders',id)
 dialog('Settle '+t.label,t.lines.map(r=>pair(r.qty+' × '+esc(find('menu',r.dish).name),cash(r.gross))).join('')+
  pair('Subtotal',cash(gross),'strong')+num('discount','Seller discount',0)+select('method','Paid by',['Cash','Card','UPI','Other'])+
  '<p id="estimate" data-subtotal="'+gross+'"></p>'+hint('Confirm only after receiving payment. Records today’s sales and stock use. No money is transferred. Exclude tax and tips.'),
  'Confirm paid',d=>{
   const next=closeOrder(a,id,d.method,d.discount)
   if(range.end!==today())range=period(1)
   commit(next,'Payment recorded in sales')
  })
 recalc()
}

function logChange(next,kind,before,note){
 next.owner??=emptyBook()
 if(before?.photo){before={...before};delete before.photo}
 next.owner.events.unshift({date:today(),kind,before,note:String(note).slice(0,580)})
}
function cancelRecord(key,id){
 const r=find(key,id),ticket=key==='orders'
 dialog(ticket?'Void kitchen ticket?':'Cancel recorded sale?',hint('Totals and stock will update. History keeps the original entry and reason. Log discarded ingredients separately.')+field('who','Staff name or alias')+field('reason','Reason'),'Confirm cancellation',d=>{
  const next=ticket?closeOrder(a,id,'Void'):structuredClone(a)
  if(!ticket)next.sales=next.sales.filter(t=>t.id!==id)
  logChange(next,ticket?'Ticket void':'Sale cancellation',r,[r.label||r.ref||r.date,cash(ticket?ticketTotal(r):r.gross-r.discount),d.who,d.reason].join(' · '))
  commit(next,'Cancellation saved to history')
 })
}
function countStock(){
 if(!a.stock.length)return editor('stock')
 dialog('Count inventory',select('ingredient','Ingredient',a.stock.map(r=>[r.id,r.name+' ('+r.unit+')']))+field('actual','Physical count','','number','min="0" max="1000000000" step="0.0001" required')+hint('Since opening inventory. Usage gap = opening + purchases − physical count − recipe usage − waste. A positive gap means more was used than logged. This saves a check without changing stock.'),'Check usage',d=>{
  const ing=find('stock',d.ingredient)
  const purchases=total(a.buy.filter(r=>r.ingredient===ing.id),r=>r.qty)
  const waste=total(a.waste.filter(r=>r.ingredient===ing.id),r=>r.qty)
  const used=total(a.sales,s=>s.qty*total(s.usage.filter(r=>r.id===ing.id),r=>r.qty))
  const gap=stockGap(ing.qty,purchases,d.actual,used,waste)
  const next=structuredClone(a)
  next.owner??=emptyBook()
  next.owner.counts.unshift({date:today(),name:ing.name,actual:d.actual,gap,unit:ing.unit,purchases,waste,used,opening:ing.qty})
  commit(next,'Stock check saved')
 })
}
function review(){
 const b=a.owner||emptyBook(),r=diagnostics(a,b.load),v=r.x
 const instructions={
  cashRisk:['Check the lowest projected balance','Update available funds and due dates. Review the first shortfall before spending.','owner'],
  payoutRisk:['Reconcile platform payments','Match each delivery receipt. Net gaps can conceal offsetting differences.','payouts'],
  marginRisk:['Review operating profit','Verify wages, food and overhead before comparing services.','reports'],
  unitRisk:['Review the lowest contribution per plate','Check portions, packaging and channel prices on your weakest item.','menu'],
  driftRisk:['Check supplier price changes','Compare the last two receipts, or the opening rate and the first receipt.','buy']
 }
 const check=([k,pass,value])=>{
  const [title,msg,dest]=instructions[k]
  return `<div class="advice">${I(pass===null?'CircleHelp':pass?'Check':'TriangleAlert')}<div><b>${title}</b>
  <p>${pass===null?'Missing data':(pass?'Pass':'Review')+' · '+(k==='driftRisk'?pct(value):cash(value))}. ${msg}</p>${go(dest,nav[dest][0])}</div></div>`
 }
 const items=engineering(v.dishes)
 const prices=drift(a)
 const fmtQty=n=>Number.isFinite(n)?+n.toFixed(4):'—'
 return `<div class="grid"><div class="stack">
 ${box('Three checks for this week','<strong class="big">'+(r.score===null?'Incomplete week':r.score+' / 100')+'</strong>'+hint(r.days+' of 7 days have sales. A planning checklist only. Each passed check earns 20 points once all five checks have data and all seven days have recorded sales.')+r.actions.map(check).join('')+'<details><summary>All five checks</summary>'+hint('No negative projected balance, no loss-making dish, no checked short payment, positive operating profit and no supplier increase. Missing receipts can still hide problems.')+r.checks.map(check).join('')+'</details>')}
 ${box('Where sales pay off',hint('Last 7 days · Contribution after discounts, food, packaging and all fees entered on sales. Include ad and refund costs in fees once.')+(compare(a).map(t=>pair(esc(t.channel)+'<small>'+t.qty+' plates · '+cash(t.sales)+' sales · '+cash(t.fees)+' fees</small>',cash(t.left)+' · '+pct(t.margin))).join('')||hint('Record sales to compare channels.')))}
 ${box('Menu engineering',hint('Last 7 days. Compare portions with the average per selling dish and contribution per plate with the sales mix average.')+items.map(t=>pair(esc(t.name)+'<small>'+t.volume+' sold · '+(t.volume?cash(t.gain/t.volume):'—')+' each</small>',({star:'Star',potential:'Promote',volume:'Review cost',review:'Review',unrated:'No sales'})[t.quadrant])).join(''),go('menu','Dishes'))}
 </div><div class="stack">
 ${box('Prime cost · 7 days','<strong class="big">'+pct(r.prime)+'</strong>'+moneyRows([['Recipe + waste + packaging',v.food+v.waste+v.packaging],['Worked labour',v.wages],['Payroll add-on · '+b.load+'%',v.wages*b.load/100],['Net sales',v.sales]])+hint('The first three amounts divided by net sales. A missing cost lowers this estimate. The add-on is a scenario only.')+btn('burden','Set payroll add-on','secondary wide')+btn('stress','Slow month test','primary wide'))}
 ${box('Supplier movements',prices.map(d=>'<details><summary>'+esc(d.name)+' · '+pct(d.change)+'</summary>'+pair('Prior → current',cash(d.before)+' → '+cash(d.last)) +d.history.map(h=>pair(dateLabel(h.date)+' · '+esc(h.supplier),cash(h.price)+' / '+esc(d.unit))).join('')+'</details>').join('')||hint('Enter purchase receipts to track price changes.'),go('buy','Receipts'))}
 ${box('Stock count gaps',b.counts.map(c=>'<details><summary>'+esc(c.name)+' · '+fmtQty(c.gap)+' '+esc(c.unit)+'</summary>'+hint(dateLabel(c.date,true))+[['Opening',c.opening],['Purchases',c.purchases],['Counted',c.actual],['Used in dishes',c.used],['Waste',c.waste]].map(([k,v])=>pair(k,fmtQty(v))).join('')+'</details>').join('')+btn('countStock','Count inventory','secondary wide'))}
 </div></div>`
}
function studio(){
 const m=find('menu',selectedDish)||a.menu[0]
 const floor=stageMode==='floor',dish=stageMode==='dish'
 const controls=[['floor','Floor'],['dish','Dish'],['host','Chef']].map(([k,v])=>btn('view3d:'+k,v,k===stageMode?'primary':'secondary')).join('')
 const head=`<div class="flex flex-wrap gap-3">${controls}</div><div id="stage3d"></div><div class="flex gap-3 flex-wrap">${btn('turn','Rotate','secondary')+ (dish?btn('explode','Separate layers','secondary'): '')}</div>`
 const detail=floor?box('Service map',hint('One table per open ticket, in queue order. Green means ready, blue served and orange in kitchen. Choose a table to see the order. This is a schematic view on this device.')+
 (a.orders.length?a.orders.map(r=>choice('inspectTicket:'+r.id,'Utensils',r.label,r.status+' · '+cash(ticketTotal(r)))).join(''):hint('No open tickets. Four empty example tables are shown.'))+btn('ticket','Open a ticket','primary wide')+go('orders','Kitchen queue')):
 box('Recipe inspector',hint('The 3D bowl illustrates the layers. The costs below use your actual recipe.')+(m?select('dish3D','Dish',a.menu.map(r=>[r.id,r.name]),m.id)+m.recipe.map(v=>{
  const ing=find('stock',v.id)
  return pair(esc(ing.name)+' · '+v.qty+' '+esc(ing.unit),cash(v.qty*rate(a,v.id)))
 }).join('')+moneyRows([['Other ingredients',m.cost],['Recipe cost',recipeCost(a,m)],['Packaging',m.pack],['Direct contribution',m.price-m.pack-recipeCost(a,m)]])+go('menu','Edit recipes'):go('menu','Add dish')))
 return '<div class="grid"><section class="box">'+head+hint('Drag to rotate. Use Rotate for keyboard control.')+'</section>'+detail+'</div>'
}
function inspectTicket(id){
 const t=find('orders',id)
 if(!t)return ticketForm()
 dialog(t.label,hint(esc(t.status))+t.lines.map(r=>pair(esc(find('menu',r.dish).name)+' × '+r.qty,cash(r.gross))).join('')+go('orders','Open kitchen queue'))
}
function mountScene(){
 const tickets=a.orders.length?a.orders:Array.from({length:4},(_,i)=>({id:'empty'+i}))
 stageDispose=stage($('stage3d'),stageMode,tickets,id=>{if(stageMode==='floor')inspectTicket(id)})
 if($('f-dish3D'))$('f-dish3D').onchange=e=>{selectedDish=e.target.value;render()}
}

if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
  const worker=reg.installing
  if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='redundant'&&!reg.active)setStatus('unavailable')})
  return navigator.serviceWorker.ready
 }).then(()=>setStatus('ready')).catch(()=>setStatus('unavailable'))
}

function importReceipts(){
 if(!a.stock.length)return editor('stock')
 dialog('Supplier invoice CSV',hint('Use a unique reference per invoice line. Enter packs billed and received, stock units per pack and price per pack. Only received stock is posted. Check short deliveries with the supplier.')+btn('receiptSample','Download receipt template','text')+
 '<label>Choose CSV<input id="invoiceFile" type="file" accept=".csv"></label><div id="preview"></div>')
 $('invoiceFile').onchange=async e=>{
  const file=e.target.files[0],preview=$('preview')
  preview.textContent=''
  if(!file)return
  try{
   if(file.size>6000000)throw Error('Use a file under 6 MB.')
   const rows=receipts(a,await file.text())
   if(!preview.isConnected||file!==e.target.files[0])return
   preview.innerHTML=hint(rows.length+' lines · Review before posting. The final line wins for prices on the same date.')+rows.map(r=>{
    const ing=find('stock',r.ingredient)
    return pair(esc(ing.name)+' · '+esc(r.ref)+'<small>'+r.qty+' '+esc(ing.unit)+' received · '+cash(r.credit)+' short</small>',cash(rate(a,ing.id))+' → '+cash(r.price))
   }).join('')+btn('confirmInvoice','Post checked receipts','primary wide')
   preview.querySelector('button').onclick=()=>{
    try{const next=structuredClone(a);next.buy.unshift(...rows.reverse());commit(next,'Stock received')}catch(err){preview.textContent=err.message}
   }
  }catch(err){preview.textContent=err.message}
 }
}
function invoiceDetails(id){
 const r=find('buy',id)
 dialog('Receipt '+r.ref,hint(esc(r.supplier)+' · '+esc(find('stock',r.ingredient).name))+pair('Billed / received packs',r.billed+' / '+r.received)+pair('Units per pack',r.packSize)+pair('Pack price',cash(r.packPrice))+pair('Short delivery value',cash(r.credit))+
 hint('Imported lines keep their original pack data. To correct this line, delete and import it again. Resolving a credit only changes its review status.'),
 r.credit?(r.resolved?'Reopen credit':'Mark credit resolved'):null,()=>{
  const next=structuredClone(a)
  next.buy.find(v=>v.id===id).resolved=!r.resolved
  logChange(next,'Supplier credit',r,r.ref+' · '+cash(r.credit))
  commit(next,'Credit updated')
 })
}
function stressDialog(){
 const x=summary(a,period(7))
 const share=x.sales?(x.sales-x.food-x.packaging-x.fees-x.waste)/x.sales:null
 if(share===null)return dialog('Sales needed',hint('Add sales for the last seven days before estimating break-even.')+go('sales','Sales'))
 dialog('Slow month test',pair('Contribution share · 7 days',pct(share*100))+hint('Net sales less food, packaging, fees and waste. Include all wages, rent, owner pay and other fixed costs below. This projection assumes the same sales mix.')+
 fields(num('fixed','Monthly fixed costs',''),num('monthly','Expected monthly sales',''),num('drop','Sales drop %',20),num('reserve','Starting funds',a.owner?.reserve??''))+
 '<div id="stressResult" aria-live="polite"></div>'+hint('Break-even = monthly fixed costs divided by contribution share. End funds = starting funds plus stressed contribution less fixed costs. Excludes taxes, debt changes and receipt timing.'))
 const update=()=>{
  const r=stress(...['fixed','share','monthly','drop','reserve'].map(k=>k==='share'?share:$('f-'+k).valueAsNumber))
  $('stressResult').innerHTML=pair('Break-even sales',r.breakEven==null?'—':cash(r.breakEven))+pair('Projected end funds',r.net==null?'—':cash(r.net),r.net<0?'loss':'strong')+(share<=0?hint('No positive contribution to cover fixed costs.'):'')
 }
 $('f-drop').max=100
 $('popup').oninput=update;update()
}
