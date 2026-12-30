import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,estimate,recipeCost,sale,stock,forecast,shiftDate,readCSV,validate,summary,period} from '../src/model.js'
const d='2026-05-01'
function setup(){
 const data=initial('Test','INR')
 data.stock.push({id:'rice',name:'Rice',unit:'kg',qty:10,price:80,par:2})
 data.menu.push({id:'one',name:'Pilaf',price:120,recipe:[{id:'rice',qty:.25}],cost:5,pack:3})
 return data
}
test('snapshot sales, recipe, purchase, waste and shift accounting',()=>{
 const data=setup()
 assert.equal(recipeCost(data,data.menu[0]),25)
 data.sales.push(sale(data,{date:d,dish:'one',gross:240,qty:2,channel:'Delivery',fees:20,discount:10,received:190}))
 data.buy.push({date:d,ingredient:'rice',qty:8,price:90})
 assert.equal(recipeCost(data,data.menu[0]),27.5)
 data.waste.push({date:d,ingredient:'rice',qty:1,amount:90})
 data.shifts.push({date:d,status:'Planned',hours:10,rate:100},{date:d,status:'Worked',hours:2,rate:10})
 data.expenses.push({date:d,amount:40})
 const x=estimate(data,d,d)
 assert.equal(x.profit,4)
 assert.equal(x.gap,20)
 assert.equal(stock(data,'rice'),16.5)
 assert.equal(x.sales,230)
 assert.equal(x.food,50)
 assert.equal(estimate(data,'2026-05-02','2026-05-02').profit,0)
})
test('day boundaries and forecast minimum',()=>{
 assert.equal(shiftDate('2024-03-01',-1),'2024-02-29')
 assert.equal(forecast(setup(),d),null)
 const a=initial('Test','USD',true)
 assert(forecast(a,shiftDate(period(1).end,1)).total>0)
 assert(validate(JSON.parse(JSON.stringify(a))))
 assert.throws(()=>validate({menu:[],sales:[]}))
 const x=summary(a,period(7))
 assert.equal(x.days.length,7)
 assert(Math.abs(x.days.reduce((v,t)=>v+t.profit,0)-x.profit)<.02)
})
test('CSV respects explicit zero payout, quotes and duplicates',()=>{
 const a=setup()
 const sample='date,reference,dish,qty,gross,discount,fees,received,channel\n2026-05-01,"ref,1",Pilaf,2,240,10,25,0,Delivery'
 const rows=readCSV(a,sample)
 assert.equal(rows[0].received,0)
 a.sales.push(...rows)
 assert.throws(()=>readCSV(a,sample))
 assert.throws(()=>readCSV(setup(),sample.replace('Pilaf','Missing')))
 assert.throws(()=>readCSV(setup(),sample.replace('2026-05-01','2026-02-30')))
})

test('answers route to the right calculation and decline unrelated questions',async()=>{
 const {intent}=await import('../src/questions.js')
 for(const [q,key] of [
 ['Why am I earning less despite increasing sales?', 'profit'],['which dish should I remove','weak'],['Best seller?','top'],['How much to prepare tomorrow','prep'],['Did Swiggy pay me correctly?','payment'],['Will we need more ingredients tomorrow?','buy'],['How much did we spend on staff?','labour'],['What is our slowest day?','quiet'],['What is the capital of France?',null],['',null]])assert.equal(intent(q),key,q)
})

test('kitchen holds a booking, records a settled ticket once and allocates discounts to the cent',async()=>{
 const {sendOrder,closeOrder}=await import('../src/model.js')
 const a=setup()
 a.bookings.push({id:'b',date:d,guest:'Test',time:'20:00',status:'Confirmed',seats:2})
 a.menu.push({id:'tea',name:'Tea',price:34.5,cost:10,pack:1,recipe:[]})
 const ticket={label:'Table 6',booking:'b',channel:'Dine-in',note:'',lines:[{dish:'one',qty:2},{dish:'tea',qty:1}]}
 const b=sendOrder(a,ticket,d)
 const id=b.orders[0].id
 assert.equal(a.orders.length,0)
 assert.equal(b.bookings[0].status,'Seated')
 assert.equal(b.sales.length,0)
 assert.throws(()=>sendOrder(b,ticket,d))
 b.menu[0].price=180
 b.stock[0].price=100
 assert.throws(()=>closeOrder(b,id,'Cash',275,d))
 const c=closeOrder(b,id,'Cash',11.11,d)
 assert.equal(c.bookings[0].status,'Completed')
 assert.equal(c.orders.length,0)
 assert.equal(c.sales.length,2)
 assert.equal(c.sales[0].unitCost,25)
 assert.equal(estimate(c,d,d).sales,263.39)
 assert.equal(stock(c,'rice'),9.5)
 assert.throws(()=>closeOrder(c,id,'Card',0,d))
 assert(validate(c))
 const voided=closeOrder(b,id,'Void',0,d)
 assert.equal(voided.sales.length,0)
 assert.equal(voided.bookings[0].status,'Confirmed')
})
