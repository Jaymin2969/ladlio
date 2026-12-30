import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,sale,today,validate,shiftDate} from '../src/model.js'
import {plate,drawer,calendar,prime,compare,fromPOS,diagnostics,engineering,stockGap,validateBook} from '../src/finance.js'
const input={price:300,discount:30,commission:25,tax:18,fee:0,food:100,pack:15,ads:0,refund:0}
test('unit economics use net discounted price and tax on commission only',()=>{
 assert.equal(plate(input).left,75.35)
 assert.equal(plate({...input,tax:0}).left,87.5)
 assert.equal(plate({...input,fee:1,ads:2,refund:3}).left,69.35)
 assert.equal(plate({...input,discount:300}).margin,null)
 for(const price of [null,-1,NaN,1e20,'',0])assert.equal(plate({...input,price}),null)
 assert.equal(plate({...input,commission:101}),null)
})
test('reconcile against independent book and distinguish unchecked values',()=>{
 const d={opening:100,cash:800,collect:50,out:140,removed:310,counted:480,upi:500,bank:450,credit:200,delivery:300,book:1820,card:0}
 assert.deepEqual(drawer(d),{expected:500,cashGap:-20,upiGap:-50,sales:1800,bookGap:-20})
 assert.equal(drawer({...d,book:null}).bookGap,null)
 assert.equal(drawer({...d,out:null}).expected,null)
 assert.equal(drawer({...d,counted:0}).cashGap,-500)
})
test('cash calendar includes overdue and next seven dates, excludes settled, tracks first cash shortfall',()=>{
 const t=today()
 const bills=[[-1,200],[0,5],[6,100],[7,90]].map(([n,amount])=>({date:shiftDate(t,n),amount}))
 bills.push({date:t,amount:500,done:true},{date:shiftDate(t,1),amount:200,incoming:true})
 const x=calendar(bills,150,t)
 assert.equal(x.due,305);assert.equal(x.net,45);assert.equal(x.low,-55)
 assert.equal(calendar(bills,null,t).low,null)
})
test('prime cost, menu quadrants, actual consumption, delivery and missing data',()=>{
 assert.equal(prime({sales:0}),null)
 assert.equal(prime({sales:1000,food:200,packaging:10,waste:40,wages:200},10),47)
 assert.equal(stockGap(10,5,7,4,1),3)
 assert.equal(stockGap(10,5,null,4,1),null)
 const menu=engineering([{name:'One',gain:20,volume:10},{name:'Two',gain:3,volume:1},{name:'Three',gain:0,volume:0}])
 assert.deepEqual(menu.map(t=>t.quadrant),['volume','potential','unrated'])
 assert.equal(diagnostics(initial('X')).score,null)
 const a=initial('Demo','INR',true)
 assert(compare(a).length>=3)
 assert.equal(diagnostics(a).actions.length,3)
})
test('validate extensions and Petpooja-style pre-tax invoice import without customer data',()=>{
 const a=initial('Local','INR',true)
 const invoice={properties:{Customer:{name:'ignored'},Order:{orderID:45,created_on:today()+' 12:00:00',order_type:'Delivery',discount_total:10},OrderItem:[{name:'Garlic Naan',price:85,quantity:2,total:170}]}}
 const rows=fromPOS(a,invoice)
 assert.equal(rows[0].discount,10);assert.equal(rows[0].gross,170)
 assert(!JSON.stringify(rows).includes('ignored'))
 a.sales.push(...rows)
 assert(validate(a))
 assert.throws(()=>fromPOS(a,invoice))
 assert.throws(()=>fromPOS(a,{properties:{Order:{orderID:'x'},OrderItem:[]}}))
 assert.throws(()=>validateBook({bills:[{amount:-10}]}))
})

test('receipt preview computes pack unit price, disputed quantity value and blocks duplicate lines',async()=>{
 const {receipts,stress}=await import('../src/finance.js')
 const a=initial('Demo','INR',true)
 const stock=a.stock[0]
 const line=[today(),'IN-01','Market',stock.name,stock.unit,10,8,5,2100].join(',')
 const body='date,reference,supplier,ingredient,unit,billed,received,packSize,packPrice\n'+line
 const [r]=receipts(a,body)
 assert.equal(r.qty,40);assert.equal(r.price,420);assert.equal(r.credit,4200)
 assert.throws(()=>receipts(a,body+'\n'+line))
 assert.throws(()=>receipts(a,body.replace(',kg,',',ml,')))
 a.buy.unshift(r)
 assert(validate(a))
 assert.throws(()=>receipts(a,body))
 assert.deepEqual(stress(10000,0.4,20000,25,1000),{breakEven:25000,net:-3000})
 assert.equal(stress(200,0,100,50,0).breakEven,null)
})
