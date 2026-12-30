import {today,period,shiftDate,validDate,summary,total,money,contribution,sale,uid} from './model.js'
export const number=v=>Number.isFinite(v)&&v>=0&&v<=1e9
const calc=(v,fn)=>v.every(number)?money(fn(...v)):null
export const plateKeys=['price','discount','commission','tax','fee','food','pack','ads','refund']
export function plate(d){
 if(!plateKeys.every(k=>number(d[k]))||!d.price||d.discount>d.price||d.commission>100||d.tax>100)return null
 const net=money(d.price-d.discount),cut=money(net*d.commission/100),gst=money(cut*d.tax/100)
 const variable=money(d.fee+d.food+d.pack+d.ads+d.refund)
 const direct=money(net-d.food-d.pack)
 const left=money(net-cut-gst-variable)
 const retention=1-d.commission/100*(1+d.tax/100)
 return {net,cut,gst,direct,left,margin:net?left*100/net:null,foodShare:net?d.food*100/net:null,
   floor:retention>0?Math.ceil(100*(d.discount+variable/retention))/100:null}
}
export const closeKeys=['opening','cash','collect','out','removed','counted','upi','bank','credit','delivery','card','book']
export function drawer(d){
 const expected=calc([d.opening,d.cash,d.collect,d.out,d.removed],(o,c,u,p,r)=>o+c+u-p-r)
 const sales=calc([d.cash,d.upi,d.card,d.delivery,d.credit],(...v)=>total(v,x=>x))
 return {expected,cashGap:expected!=null&&number(d.counted)?money(d.counted-expected):null,
  upiGap:calc([d.bank,d.upi],(a,b)=>a-b),sales,bookGap:calc([sales,d.book],(a,b)=>a-b)}
}
export function calendar(bills,reserve,t=today()){
 const until=shiftDate(t,6),open=bills.filter(b=>!b.done&&b.date<=until)
 let balance=number(reserve)?reserve:null,low=balance
 const days=Array.from({length:7},(_,i)=>{
  const date=shiftDate(t,i),rows=open.filter(r=>r.date===date||!i&&r.date<t)
  const out=money(total(rows,b=>b.incoming?0:b.amount)),pay=money(total(rows,b=>b.incoming?b.amount:0))
  if(balance!=null){balance=money(balance+pay-out);low=Math.min(balance,low)}
  return {date,out,pay,balance}
 })
 return {days,due:money(total(days,d=>d.out)),net:balance,low}
}
export const prime=(x,load=0)=>x.sales>0&&number(load)?money(100*(x.food+x.waste+x.packaging+x.wages*(1+load/100))/x.sales):null
export const stockGap=(opening,purchases,closing,usage,waste)=>[opening,purchases,closing,usage,waste].every(number)?+(opening+purchases-closing-usage-waste).toFixed(5):null
export function compare(a,range=period(7)){
 const map=new Map()
 for(const r of a.sales){
  if(r.date<range.start||r.date>range.end)continue
  const t=map.get(r.channel)||{channel:r.channel,qty:0,sales:0,left:0,fees:0}
  t.sales=money(t.sales+r.gross-r.discount);t.qty+=r.qty;t.left=money(t.left+contribution(r));t.fees=money(t.fees+r.fees)
  map.set(r.channel,t)
 }
 return Array.from(map.values(),t=>({...t,margin:t.sales?100*t.left/t.sales:null})).sort((u,v)=>v.left-u.left)
}
export function engineering(menu){
 const sold=menu.filter(m=>m.volume),n=total(sold,m=>m.volume)
 const average=total(sold,m=>m.gain)/n
 return menu.map(m=>{
  const popular=m.volume>=n/sold.length,high=m.gain/m.volume>=average
  return {...m,quadrant:!m.volume?'unrated':popular?(high?'star':'volume'):(high?'potential':'review')}
 })
}
export function drift(a){
 return a.stock.map(r=>{
  const history=a.buy.filter(b=>b.ingredient===r.id).sort((l,r)=>r.date.localeCompare(l.date))
  const last=history[0]?.price,before=history[1]?.price??r.price
  return {name:r.name,unit:r.unit,last,before,history,change:before&&last!=null?100*(last-before)/before:null}
 }).filter(r=>r.history.length).sort((l,r)=>r.change-l.change)
}
export function diagnostics(a,load=0){
 const range=period(7),x=summary(a,range)
 const bill=calendar(a.owner?.bills||[],a.owner?.reserve)
 const ranked=engineering(x.dishes).filter(d=>d.volume).sort((u,v)=>u.gain/u.volume-v.gain/v.volume)
 const days=x.days.filter(d=>d.records.length).length
 const checks=[
  ['cashRisk',bill.low==null?null:bill.low>=0,bill.low],
  ['unitRisk',ranked.length?ranked.every(d=>d.gain>=0):null,ranked[0]?ranked[0].gain/ranked[0].volume:null],
  ['payoutRisk',x.records.some(r=>r.received!=null)?!x.records.some(r=>r.received!=null&&r.gross-r.discount-r.fees-r.received>.005):null,x.gap],
  ['marginRisk',days&&x.food&&x.wages&&x.overhead?x.profit>0:null,x.profit],
  ['driftRisk',drift(a).length?!drift(a).some(d=>d.last>d.before):null,drift(a)[0]?.change]
 ]
 const rated=checks.filter(c=>c[1]!=null)
 const score=days===7&&rated.length===checks.length&&x.sales>0?Math.round(100*rated.filter(c=>c[1]).length/checks.length):null
 return {score,checks,actions:[...checks].sort((l,r)=>[false,null,true].indexOf(l[1])-[false,null,true].indexOf(r[1])).slice(0,3),x,days,prime:prime(x,load)}
}
export function fromPOS(a,data){
 const rows=[],orders=new Set()
 for(const doc of Array.isArray(data)?data:[data]){
  const {Order:o,OrderItem:items}=doc.properties||{}
  const date=String(o?.created_on||'').slice(0,10),key=String(o?.orderID??'')
  if(!validDate(date)||date>today()||!/^[A-Za-z0-9_-]{1,48}$/.test(key)||!Array.isArray(items)||!items.length||orders.has(key)||a.sales.some(s=>s.ref?.startsWith('POS/'+key+'/')))throw Error('Check POS invoice date, order ID, duplicate or missing items.')
  orders.add(key)
  const amount=v=>{
   if(!/^\d+(\.\d{1,2})?$/.test(String(v))||!number(+v))throw Error('Check POS amounts and quantities.')
   return +v
  }
  const totals=items.map(it=>{
   const val=money(amount(it.price)*amount(it.quantity))
   if(!number(val)||it.total!=null&&amount(it.total)!==val)throw Error('Use pre-tax line totals before discount. Check item prices and quantities.')
   return val
  })
  const gross=money(total(totals,v=>v)),discount=amount(o.discount_total??0)
  if(discount>gross||o.cancelled||o.is_cancelled||/cancel|void|refund/i.test(o.status||''))throw Error('Use completed orders only. Check discount and invoice status.')
  let allocated=0,running=0
  for(const [i,it] of items.entries()){
   const dish=a.menu.find(m=>m.name.toLowerCase()===String(it.name).trim().toLowerCase()),qty=+it.quantity
   if(!dish||!Number.isInteger(qty)||qty<1||qty>100000||rows.length>=1500)throw Error('Check menu names and whole portions. Maximum 1,500 lines.')
   running+=totals[i]
   const part=gross?money(running*discount/gross):0
   const row=sale(a,{dish:dish.id,date,ref:'POS/'+key+'/'+(i+1),gross:totals[i],discount:money(part-allocated),qty,fees:0,received:null,channel:String(o.order_type||'POS').slice(0,60)})
   if(['Cash','UPI','Card'].includes(o.payment_type)&&!o.part_payments?.length)row.method=o.payment_type
   rows.push(row);allocated=part
  }
 }
 if(!rows.length)throw Error('Empty invoice file.')
 return rows
}
export function emptyBook(){return {bills:[],closes:[],plates:[],counts:[],events:[],reserve:null,load:0}}
export function demoBook(a){
 const b=emptyBook();b.reserve=19800
 b.bills=[['Market Co.',9600,0,false],['Rent',14700,2,false],['Delivery payout',12800,3,true],['Owner salary',5200,5,false]].map(([name,amount,n,incoming])=>({id:uid(),name,amount,date:shiftDate(today(),n),incoming,done:false}))
 for(let i=1;i<7;i++){
  const date=shiftDate(today(),-i),records=a.sales.filter(r=>r.date===date)
  const byType=names=>money(total(records.filter(r=>names.includes(r.channel)),r=>r.gross-r.discount))
  const cash=byType(['Dine-in']),upi=byType(['Takeaway']),delivery=byType(['Swiggy','Zomato'])
  b.closes.push({date,opening:500,cash,collect:0,out:250,removed:500,counted:cash-250,upi,bank:i===1?upi-150:upi,card:0,delivery,credit:0,book:money(cash+upi+delivery)})
 }
 return b
}
export function validateBook(b){
 const ok=condition=>{if(!condition)throw Error('Invalid owner record. Check values and dates.')}
 const label=s=>typeof s==='string'&&s.trim()&&s.length<=160
 for(const key of ['bills','closes','plates','counts','events'])ok(Array.isArray(b?.[key]))
 ok((b.reserve===null||number(b.reserve))&&number(b.load)&&b.load<=100)
 const ids=new Set()
 for(const r of b.bills){
  ok(label(r.name)&&validDate(r.date)&&number(r.amount)&&r.amount>0&&typeof r.incoming==='boolean'&&typeof r.done==='boolean'&&typeof r.id==='string'&&/^[a-z0-9-]+$/i.test(r.id)&&!ids.has(r.id));ids.add(r.id)
 }
 for(const d of b.closes)ok(validDate(d.date)&&d.date<=today()&&closeKeys.every(k=>d[k]===null||number(d[k])))
 for(const r of b.plates)ok(label(r.name)&&validDate(r.date)&&plate(r)&&['delivery','direct'].includes(r.mode))
 for(const e of b.events)ok(validDate(e.date)&&label(e.kind)&&typeof e.note==='string'&&e.note.length<=600)
 for(const e of b.counts)ok(validDate(e.date)&&label(e.name)&&number(e.actual)&&Number.isFinite(e.gap))
 return true
}

import Papa from 'papaparse'
export const invoiceFields=['date','reference','supplier','ingredient','unit','billed','received','packSize','packPrice']
export function receipts(a,raw){
 const parsed=Papa.parse(raw.trim(),{delimiter:',',header:true,skipEmptyLines:'greedy',transformHeader:h=>h.trim()})
 if(parsed.errors.length||!parsed.data.length||parsed.data.length>500||!invoiceFields.every(h=>parsed.meta.fields.includes(h)))throw Error('Use the receipt template and 1–500 lines.')
 const refs=new Set(a.buy.map(r=>r.ref).filter(Boolean))
 return parsed.data.map((input,i)=>{
  const fail=msg=>{throw Error('Line '+(i+2)+' · '+msg)}
  const text=k=>input[k].trim()
  const qty=k=>{
   const v=text(k)
   if(!/^\d+(\.\d{1,4})?$/.test(v)||+v<=0||+v>1e7)fail('Check '+k+'.')
   return +v
  }
  const name=text('ingredient'),supplier=text('supplier'),ref=text('reference'),date=text('date')
  const ing=a.stock.find(m=>m.name.toLowerCase()===name.toLowerCase())
  if(!ing||ing.unit!==text('unit'))fail('Match ingredient name and stock unit.')
  if(!ref||refs.has(ref)||ref.length>80||!supplier||supplier.length>80)fail('Use a unique line reference and supplier name.')
  refs.add(ref)
  if(!validDate(date)||date>today())fail('Check receipt date.')
  const billed=qty('billed'),received=qty('received'),size=qty('packSize'),pack=qty('packPrice')
  const price=money(pack/size),units=+(received*size).toFixed(4),credit=money((billed-received)*pack)
  if(!price||units<=0||units>100000||!number(price)||!number(credit))fail('Check billed and received packs. Price must round to at least 0.01 per unit.')
  return {id:uid(),date,ref,supplier,ingredient:ing.id,price,qty:units,billed,received,packPrice:pack,packSize:size,credit,resolved:false}
 })
}
export function stress(fixed,share,monthly,drop,reserve){
 const result={breakEven:null,net:null}
 if(!number(fixed)||!Number.isFinite(share))return result
 if(share>0)result.breakEven=Math.ceil(fixed*100/share)/100
 if(number(monthly)&&number(drop)&&drop<=100&&number(reserve))result.net=money(reserve+monthly*(1-drop/100)*share-fixed)
 return result
}
