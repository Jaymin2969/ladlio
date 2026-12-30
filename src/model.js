import {photoOK,methods} from './recipe-film.js'
import {validateBook} from './finance.js'
import Papa from 'papaparse'
export const uid=()=>crypto.randomUUID()
export const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
export const shiftDate=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10)
export const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&shiftDate(d,0)===d
export const daysBetween=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000)+1
export function period(count,end=today()){return {start:shiftDate(end,1-count),end,count}}
export const money=n=>Math.round((n+Number.EPSILON)*100)/100
export const total=(rows,fn)=>rows.reduce((v,r)=>v+fn(r),0)
export const inRange=(rows,{start,end})=>rows.filter(t=>t.date>=start&&t.date<=end)
const named=(a,key,id)=>a[key].find(x=>x.id===id)
export const latest=(a,id)=>a.buy.filter(x=>x.ingredient===id).sort((x,y)=>y.date.localeCompare(x.date)).at(0)
export const rate=(a,id)=>latest(a,id)?.price??named(a,'stock',id)?.price??0
export const recipeCost=(a,m)=>money(m.cost+total(m.recipe,r=>r.qty*rate(a,r.id)))
export function stock(a,id){
 const qty=key=>total(a[key].filter(t=>t.ingredient===id),t=>t.qty)
 const used=total(a.sales,t=>total(t.usage.filter(r=>r.id===id),r=>t.qty*r.qty))
 return +((named(a,'stock',id)?.qty||0)+qty('buy')-qty('waste')-used).toFixed(6)
}
export function sale(a,form,previous){
 const m=named(a,'menu',form.dish)
 if(!m)throw Error('Select a dish from your menu.')
 if(form.discount>form.gross)throw Error('Discount exceeds gross sales.')
 if(form.ref&&a.sales.some(x=>x.ref===form.ref&&x.id!==previous?.id))throw Error('Sales reference already exists.')
 const keep=previous?.dish===m.id
 return {...form,...(previous?.method?{method:previous.method}:{}),id:previous?.id||uid(),ref:form.ref||'',unitCost:keep?previous.unitCost:recipeCost(a,m),unitPack:keep?previous.unitPack:m.pack,usage:keep?previous.usage:structuredClone(m.recipe)}
}
export const expected=x=>money(x.gross-x.discount-x.fees)
export const contribution=x=>money(expected(x)-x.qty*(x.unitCost+x.unitPack))
export function estimate(a,start,end){
 const rows=k=>inRange(a[k],{start,end})
 const records=rows('sales')
 const gross=money(total(records,r=>r.gross))
 const discounts=money(total(records,r=>r.discount))
 const sales=money(gross-discounts)
 const food=money(total(records,r=>r.qty*r.unitCost))
 const packaging=money(total(records,r=>r.qty*r.unitPack))
 const fees=money(total(records,r=>r.fees))
 const wages=money(total(rows('shifts').filter(r=>r.status==='Worked'),r=>r.hours*r.rate))
 const waste=money(total(rows('waste'),r=>r.amount))
 const overhead=money(total(rows('expenses'),r=>r.amount))
 const cost=money(food+packaging+fees+wages+waste+overhead)
 const profit=money(sales-cost)
 const checked=records.filter(r=>r.received!=null)
 const gap=money(total(checked,r=>expected(r)-r.received))
 return {gross,discounts,sales,food,packaging,fees,wages,waste,overhead,cost,profit,gap,portions:total(records,r=>r.qty),margin:sales?100*profit/sales:null,records}
}
export function summary(a,p){
 const x=estimate(a,p.start,p.end)
 const days=Array.from({length:p.count},(_,i)=>{const date=shiftDate(p.start,i);return {date,...estimate(a,date,date)}})
 const dishes=a.menu.map(m=>{
  const r=x.records.filter(t=>t.dish===m.id)
  const revenue=money(total(r,t=>t.gross-t.discount))
  const gain=money(total(r,contribution))
  return {...m,volume:total(r,t=>t.qty),revenue,gain,margin:revenue?100*gain/revenue:null}
 }).sort((x,y)=>y.revenue-x.revenue)
 return {...x,days,dishes}
}
// Local k-nearest-neighbours regression. Cyclic weekday distance dominates;
// distance in weeks favours recent examples. Never fill missing days with zeros.
export function forecast(a,day){
 const agg=new Map()
 for(const s of a.sales){
  if(s.date>=day||s.date<shiftDate(day,-90))continue
  const row=agg.get(s.date)||{date:s.date,n:0,qty:{}}
  row.n+=s.qty;row.qty[s.dish]=(row.qty[s.dish]||0)+s.qty
  agg.set(s.date,row)
 }
 if(agg.size<7)return null
 const examples=Array.from(agg.values(),r=>{
  const lag=daysBetween(r.date,day)-1
  const distance=Math.hypot(2*Math.sin(Math.PI*lag/7),lag/90)
  return {...r,distance,weight:1/(.08+distance**2)}
 }).sort((a,b)=>a.distance-b.distance).slice(0,7)
 const predict=fn=>Math.round(total(examples,x=>x.weight*fn(x))/total(examples,x=>x.weight))
 const dishes=a.menu.map(m=>({...m,prep:predict(x=>x.qty[m.id]||0)})).sort((a,b)=>b.prep-a.prep)
 return {examples,dishes,total:total(dishes,m=>m.prep),days:agg.size}
}
export const csvHeader=['date','reference','dish','qty','gross','discount','fees','received','channel']
export function readCSV(a,raw){
 const parsed=Papa.parse(raw.trim(),{header:true,skipEmptyLines:'greedy',delimiter:',',transformHeader:x=>x.trim().toLowerCase()})
 if(parsed.errors.length||!parsed.data.length||!csvHeader.every(h=>parsed.meta.fields.includes(h)))throw Error('Use the headings in the sample CSV and quote cells containing commas.')
 if(parsed.data.length>1500)throw Error('Import up to 1,500 lines at once.')
 const refs=new Set(a.sales.map(r=>r.ref))
 return parsed.data.map((r,i)=>{
  const fail=msg=>{throw Error('Row '+(i+2)+' · '+msg)}
  const d=a.menu.find(m=>m.name.toLowerCase()===r.dish.trim().toLowerCase())
  if(!d)fail('Add “'+r.dish+'” to your menu first.')
  if(!validDate(r.date)||r.date>today())fail('Use an actual date up to today (YYYY-MM-DD).')
  const ref=r.reference.trim()
  if(!ref||refs.has(ref)||ref.length>80)fail('Each line needs a unique reference.')
  refs.add(ref)
  const number=(k,def)=>{
   const v=r[k].trim()
   if(!v&&def!==undefined)return def
   if(!/^\d+(\.\d{1,2})?$/.test(v)||+v>1e9)fail('Check '+k+'. Use positive amounts or zero.')
   return +v
  }
  const qty=number('qty')
  if(!qty||!Number.isInteger(qty)||qty>100000)fail('Enter a whole number from 1 to 100,000.')
  if(!r.channel.trim()||r.channel.length>60)fail('Check the channel.')
  return sale(a,{date:r.date,dish:d.id,qty,ref,channel:r.channel.trim(),gross:number('gross'),discount:number('discount',0),fees:number('fees',0),received:number('received',null)})
 })
}
export const currencies=['INR','USD','EUR','GBP','AUD','CAD','SGD','AED','ZAR','BRL','PHP','MYR','NZD']
export const collections=['stock','menu','sales','shifts','buy','waste','expenses','bookings','orders']
export function validate(a){
 const ok=b=>{if(!b)throw Error('Invalid KesarBell backup. Use a full, unedited JSON export.')}
 const num=(v,positive=false)=>ok(typeof v==='number'&&Number.isFinite(v)&&v>=(positive?.000001:0)&&v<=1e15)
 const str=(v,n=160)=>ok(typeof v==='string'&&v.trim()&&v.length<=n)
 ok(a?.version===1&&currencies.includes(a.currency));str(a.name,60)
 if(a.owner)validateBook(a.owner)
 if(a.tableInvites!==undefined){
  ok(Array.isArray(a.tableInvites)&&a.tableInvites.length<=999)
  const keys=new Set(),tables=new Set()
  for(const item of a.tableInvites){
   ok(typeof item.key==='string'&&/^[a-f0-9-]{36}$/.test(item.key)&&!keys.has(item.key))
   ok(Number.isInteger(item.table)&&item.table>0&&item.table<=999&&!tables.has(item.table))
   ok(Number.isSafeInteger(item.expires)&&typeof item.revision==='string'&&/^[\w-]{43}$/.test(item.revision))
   keys.add(item.key);tables.add(item.table)
  }
 }
 const ids=new Set()
 for(const k of collections){
  ok(Array.isArray(a[k]))
  for(const row of k==='sales'?[...a.sales,...a.orders.flatMap(t=>t.lines)]:a[k]){
   ok(typeof row.id==='string'&&/^[\da-z-]{1,64}$/i.test(row.id)&&!ids.has(row.id)&&!(row.id in Object.prototype));ids.add(row.id)
   if(!['stock','menu'].includes(k))ok(validDate(row.date))
   if(!['stock','menu','shifts','bookings'].includes(k))ok(row.date<=today())
   if(k==='menu'||k==='stock'){str(row.name);num(row.price)}
   if(k==='stock'){num(row.par);num(row.qty);str(row.unit)}
   if(['buy','waste'].includes(k)){num(row.qty,true);ok(named(a,'stock',row.ingredient))}
   if(k==='buy'){num(row.price);str(row.supplier);if(row.ref){str(row.ref,80);for(const k of ['billed','received','packPrice','packSize','credit'])num(row[k]);ok(typeof row.resolved==='boolean')}}
   if(k==='waste'){num(row.amount);str(row.reason)}
   if(k==='menu'||k==='sales'){
    const usage=k==='menu'?row.recipe:row.usage
    ok(Array.isArray(usage));for(const r of usage){ok(named(a,'stock',r.id));num(r.qty,true)}
   }
   if(k==='menu'){
    num(row.cost);num(row.pack)
    if(row.extraIngredients!==undefined)ok(typeof row.extraIngredients==='string'&&row.extraIngredients.length<=160)
    if(row.photo!==undefined)ok(photoOK(row.photo))
    if(row.method!==undefined)ok(methods.includes(row.method))
    if(row.guestInfo!==undefined)ok(typeof row.guestInfo==='string'&&row.guestInfo.length<=240)
    if(row.availability!==undefined)ok(['Available','Sold out','Hidden'].includes(row.availability))
   }
   if(k==='sales'){
    ok(named(a,'menu',row.dish));num(row.qty,true);ok(Number.isInteger(row.qty));str(row.channel)
    for(const f of ['gross','discount','fees','unitCost','unitPack'])num(row[f])
    ok(row.discount<=row.gross);if(row.received!==null)num(row.received)
    if(row.method)ok(['Cash','Card','UPI','Other'].includes(row.method))
    ok(typeof row.ref==='string')
   }
   if(k==='orders'){
    str(row.label);str(row.time);ok(typeof row.note==='string'&&row.note.length<=80)
    ok(Array.isArray(row.lines)&&row.lines.length&&row.lines.length<=100)
    ok(['Dine-in','Takeaway'].includes(row.channel)&&['In kitchen','Ready','Served'].includes(row.status))
    ok(row.lines.every(r=>r.channel===row.channel&&r.received===null&&r.ref&&r.discount===0&&r.fees===0))
    if(row.booking)ok(named(a,'bookings',row.booking)?.status==='Seated'&&['Confirmed','Seated'].includes(row.oldStatus))
   }
   if(k==='expenses'){str(row.name);num(row.amount);str(row.type)}
   if(k==='shifts'){str(row.who);num(row.hours,true);num(row.rate);ok(['Worked','Planned'].includes(row.status));if(row.status==='Worked')ok(row.date<=today())}
   if(k==='bookings'){str(row.guest);str(row.time);num(row.seats,true);str(row.status)}
  }
 }
 return true
}
export function initial(name,currency='INR',demo=false){
 const a={name,currency,version:1,...Object.fromEntries(collections.map(k=>[k,[]]))}
 if(!demo)return a
 const add=(k,r)=>a[k].push({...r,id:uid()})
 for(const [name,price,qty,par,unit] of [['Paneer',400,130,8,'kg'],['Basmati rice',110,170,10,'kg'],['Chicken',360,160,12,'kg'],['Cream',260,58,5,'L'],['Flour',52,100,10,'kg'],['Tomato',48,140,12,'kg']])add('stock',{name,price,qty,par,unit})
 for(const [name,price,cost,pack,items] of [
 ['Butter Chicken',395,68,14,[[2,.19],[3,.03],[5,.08]]],['Paneer Tikka',325,53,10,[[0,.15],[5,.06]]],['Chicken Biryani',355,61,13,[[2,.14],[1,.14]]],['Dal Makhani',225,60,9,[[3,.045],[5,.045]]],['Garlic Naan',85,18,3,[[4,.095]]],['Masala Chai',65,14,4,[]]]){
  add('menu',{name,price,cost,pack,recipe:items.map(([i,qty])=>({id:a.stock[i].id,qty}))})
 }
 const now=today()
 for(let i=41;i>=0;i--){
  const date=shiftDate(now,-i)
  const factor=([.84,1.08,.89,1.18,1.1,1.39,1.56][6-i%7])*(i>6?.88:1)*(1+.09*Math.sin(i*2))
  a.menu.forEach((m,j)=>{
   const qty=Math.max(1,Math.round([16,14,17,12,22,16][j]*factor+3*Math.cos(i+j)))
   const channel=['Dine-in','Swiggy','Dine-in','Zomato','Takeaway'][(i+j)%5]
   const gross=qty*m.price
   const fees=['Swiggy','Zomato'].includes(channel)?Math.round(gross*.215):0
   const discount=fees?Math.round(gross*.045):0
   const received=gross-fees-discount-(i===1&&j===2?350:0)
   a.sales.push(sale(a,{date,dish:m.id,qty,gross,channel,discount,fees,received:fees?received:null,ref:'L'+(42-i)+'-'+j}))
  })
  for(const [who,hours,rate] of [['Chef',9,255],['Service team',10,240],['Kitchen assistant',8,175]])add('shifts',{date,who,hours,rate,status:'Worked'})
  for(const [name,type,amount] of [['Rent allocation','Rent',2600],['Electricity & gas','Utilities',1100],['Cleaning and supplies','Other',800]])add('expenses',{date,name,type,amount})
  const qty=(i%4+1)*.5,ing=a.stock[i%3]
  add('waste',{ingredient:ing.id,date,qty,amount:money(qty*ing.price),reason:['Overproduction','Spoilage','Preparation'][i%3]})
 }
 for(const [i,x] of a.stock.entries()){
  const qty=+[15,27,9,6,16,9][i]-stock(a,x.id)
  if(qty>0)add('buy',{date:shiftDate(now,-10),ingredient:x.id,supplier:'Market Co.',price:x.price,qty:money(qty)})
 }
 for(const [guest,time,seats] of [['Patel','19:00',4],['Shah','20:30',2]])add('bookings',{guest,date:now,time,seats,status:'Confirmed'})
 return a
}

export const ticketTotal=t=>money(total(t.lines,r=>r.gross))
export function sendOrder(a,input,date=today()){
 const b=structuredClone(a),id=uid()
 if(!input.lines.length)throw Error('Add a dish to the ticket.')
 const table=input.label.trim()
 if(!table||a.orders.some(o=>o.label.toLowerCase()===table.toLowerCase()))throw Error('Use a different table or order label.')
 let oldStatus=''
 if(input.booking){
  const party=named(b,'bookings',input.booking)
  if(!party||party.date!==date||!['Confirmed','Seated'].includes(party.status)||b.orders.some(o=>o.booking===party.id)||input.channel!=='Dine-in')throw Error('Choose a free dine-in booking for today.')
  oldStatus=party.status
  party.status='Seated'
 }
 const lines=input.lines.map(({dish,qty},i)=>{
  const m=named(b,'menu',dish)
  if(!m||!Number.isInteger(qty)||qty<1||qty>10000)throw Error('Check the dishes and portions.')
  return sale(b,{date,dish,qty,channel:input.channel,ref:'T-'+id.slice(0,12)+'-'+(i+1),gross:money(m.price*qty),fees:0,discount:0,received:null})
 })
 b.orders.push({id,label:table,date,channel:input.channel,note:input.note||'',booking:input.booking||'',oldStatus,status:'In kitchen',lines,time:new Date().toTimeString().slice(0,5)})
 validate(b)
 return b
}
export function closeOrder(a,id,method,discount=0,date=today()){
 const b=structuredClone(a),t=named(b,'orders',id)
 if(!t||!['Cash','Card','UPI','Other','Void'].includes(method))throw Error('Check the ticket and payment method.')
 const gross=ticketTotal(t)
 if(!Number.isFinite(discount)||discount<0||discount>gross)throw Error('Discount exceeds ticket total.')
 if(method!=='Void'){
  // Differences of rounded running totals conserve every cent, including the last line.
  let sum=0,allocated=0
  b.sales.unshift(...t.lines.map(r=>{
   if(a.sales.some(s=>s.ref===r.ref))throw Error('This ticket reference was already recorded.')
   sum=money(sum+r.gross)
   const target=gross?money(discount*sum/gross):0
   const part=money(target-allocated)
   allocated=target
   return {...r,date,discount:part,method}
  }))
 }
 if(t.booking)named(b,'bookings',t.booking).status=method==='Void'?t.oldStatus:'Completed'
 b.orders=b.orders.filter(o=>o.id!==t.id)
 validate(b)
 return b
}
