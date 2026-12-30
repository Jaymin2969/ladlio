import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,sale,period} from '../src/model.js'
import {consult} from '../src/chef.js'
import {emptyBook} from '../src/finance.js'
const now='2026-02-03'
function kitchen(){
 const a=initial('My kitchen','INR')
 a.stock.push({id:'rice',name:'Rice',unit:'kg',qty:15,price:40,par:20})
 a.menu.push({id:'dish',name:'Paneer Tikka',cost:75,price:300,pack:15,recipe:[]},{id:'tea',name:'Chai',price:35,cost:10,pack:0,recipe:[]})
 for(const [date,dish,qty,gross,fees,channel,received] of [
  [now,'dish',2,600,80,'Swiggy',500],[now,'tea',6,210,0,'Dine-in',null],['2026-02-02','dish',1,300,30,'Swiggy',270],['2026-01-10','tea',5,175,0,'Dine-in',null]]){
  a.sales.push(sale(a,{date,dish,qty,gross,fees,discount:0,channel,received}))
 }
 a.shifts.push({date:now,status:'Planned',hours:5,rate:800},{date:now,status:'Worked',hours:2,rate:100})
 a.expenses.push({date:now,amount:60,name:'Gas'})
 a.waste.push({date:now,amount:10,qty:.25,ingredient:'rice',reason:'Prep'})
 a.owner=emptyBook()
 a.owner.bills.push({name:'Rent',date:now,amount:1234,done:false,incoming:false})
 a.owner.closes.push({date:now,opening:400,cash:50,upi:90,bank:80,counted:310,out:100,removed:0,collect:0,delivery:0,credit:0,card:0})
 return a
}
const ask=(a,q,c={},lang='en')=>consult(a,q,{now,lang,context:c,range:period(7,now)})
test('native, romanised and mixed sales and profit requests',()=>{
 const a=kitchen()
 for(const [q,l,val] of [
  ['How much did we make in profit today?','en',220],['आज कितना मुनाफा हुआ?','hi',220],['આજે ચોખ્ખો નફો કેટલો થયો?','gu',220],
  ['આજનું કુલ વેચાણ કેટલું થયું?','gu',810],['आज की बिक्री कितनी हुई','hi',810],['aaje ketlu vechan thayu','gu',810],
  ['Aaj ka profit kitna hai','hi',220],['aaje ketlo nafo thayo','gu',220],['આજે sales કેટલી થઈ','gu',810],
  ['Show sales from last month','en',175],['पिछले महीने की बिक्री','hi',175],['ગયા મહિનાનું વેચાણ','gu',175]
 ]){
  const r=ask(a,q)
  assert.equal(r.metric,val,q+' '+r.text)
  assert.equal(r.lang,l,q)
  assert.match(r.text,new RegExp(String(val)))
 }
})
test('follow-ups carry time window, selected dish and channel across languages',()=>{
 const a=kitchen()
 const x=ask(a,'Which dish sold most today?')
 assert.match(x.text,/Chai/)
 const y=ask(a,'उसका मार्जिन कितना है?',x.context)
 assert.equal(y.metric,71.43)
 const z=ask(a,'પનીર ટિક્કાનું શું?',y.context)
 assert.equal(z.metric,56.67)
 const f=ask(a,'How much did we sell on Swiggy today?')
 assert.equal(f.metric,600)
 assert.equal(ask(a,'and yesterday?',f.context).metric,300)
 assert.equal(ask(a,'कल के मुकाबले आज बिक्री कितनी बदली?').metric,810)
 assert.equal(ask(a,'why?',ask(a,'Profit today?').context).topic,'why')
})
test('local operational answers and current stock',()=>{
 const a=kitchen()
 for(const [q,n] of [['आज स्टाफ पर कितना खर्च हुआ',200],['What did we waste today?',10],['आज यूपीआई में कितना फर्क है',-10],['આજે રોકડમાં કેટલો તફાવત છે?',-40],['What bills are due?',1234],['Swiggy payout gap today',20],['How much rice is in stock?',14.75],['પનીર ટિક્કાની કિંમત કેટલી છે?',300],['Prime cost today',55.56]]){
  const r=ask(a,q);assert.equal(r.metric,n,q+' '+r.text)
 }
})
test('no invention or write action on uncertain questions',()=>{
 const a=kitchen(),copy=structuredClone(a)
 for(const q of ['Delete today’s sales','Weather in Delhi?', 'Dosa sales today','How much profit in year 2099?', 'कल का मौसम क्या है?','बिक्री डिलीट करो','sales for the last 500 days'])assert.equal(ask(a,q).status,'clarify',q)
 assert.equal(ask(a,'sales on 2026-01-26').status,'empty')
 assert.equal(ask(initial('New'),'आज कितना मुनाफा हुआ?').status,'empty')
 assert.equal(ask(a,'prep tomorrow').status,'empty')
 assert.deepEqual(a,copy)
})
test('owner-only daily closes are labelled and never added to sales',()=>{
 const a=kitchen()
 assert.equal(ask(a,'sales today').metric,810)
 a.sales=[]
 const saved=ask(a,'sales today')
 assert.equal(saved.metric,140);assert.equal(saved.source,'close')
 assert.equal(ask(a,'profit today').status,'empty')
})
test('saved dish checks stay separate from booked revenue and real sales',()=>{
 const a=kitchen()
 a.owner.plates.push({name:'Masala Dosa',mode:'delivery',date:now,price:300,discount:30,food:100,pack:15,commission:25,tax:18,fee:0,ads:0,refund:0})
 for(const q of ['What will I keep per plate of Masala Dosa?', 'मसाला डोसा पर प्रति प्लेट कितना बचेगा?', 'મસાલા ઢોસાની પ્લેટ દીઠ કેટલું બચે?']){
  const r=ask(a,q);assert.equal(r.metric,75.35,q);assert.equal(r.source,'plates')
 }
 assert.equal(ask(a,'Masala Dosa sales today').status,'clarify')
 assert.equal(ask(a,'What was my profit today?').metric,220)
 a.owner.plates[0].mode='direct'
 assert.equal(ask(a,'saved dish check for Masala Dosa').metric,170)
})
test('follow-up periods, spoken variants and filters never broaden to all sales',()=>{
 const a=kitchen()
 const top=ask(a,'Which dish sold most today?')
 assert.match(ask(a,'And yesterday?',top.context).text,/Paneer Tikka/)
 for(const q of ['sushi sales today','how much sushi did we sell today','डोसा की बिक्री','આજે ઢોસાનું વેચાણ','Sushi sales on Swiggy','how much did we sell on Uber Eats?'])assert.equal(ask(a,q).status,'clarify',q)
 for(const q of ['aaj kitna sale hua','aaje ketlu vechaan thayu','આજે ટોટલ સેલ કેટલું છે','आज कितनी सेल हुई','May I see net sales today?'])assert.equal(ask(a,q).metric,810,q)
 assert.equal(ask(a,'How much did we sell in the last seven days?').metric,1110)
 assert.equal(ask(a,'Chai sales on Swiggy today').status,'empty')
 assert.equal(ask(a,'Which dish sold the most on Swiggy today?').context.dish,'dish')
 assert.equal(ask(a,'What UPI sales did I record today?').metric,90)
 assert.equal(ask(a,'આજે રોકડ વેચાણ કેટલું થયું?').metric,50)
})
test('voice spelling, short names and unsupported statistics',()=>{
 const a=kitchen()
 a.menu[1].name='Masala Chai'
 for(const [q,n] of [['आज कितनी चाय बिकी',210],['આજે પ્રોફિટ કેટલો છે',220],['हमने आज कितने पैसे कमाए',220],['aaje ketlu vechayu',810],['आज का प्रॉफिट',220],['कल कितनी बिक्री हुई',300],['What was my margin today?',27.16]])assert.equal(ask(a,q).metric,n,q)
 assert.equal(ask(a,'When is rent due?').metric,1234)
 assert.equal(ask(a,'What is overdue?').status,'empty')
 assert.equal(ask(a,'do i need to buy anything?').topic,'buy')
 assert.equal(ask(a,'Why did sales drop today?').text.includes('510'),true)
 for(const q of ['Average order value','Did we hit our sales target?', 'what is the price of gold?','I need to pay taxes','how much money is in my bank account'])assert.equal(ask(a,q).status,'clarify',q)
})

test('revenue cards follow spoken time ranges without including cancellations, gaps or duplicate closes',()=>{
 const a=kitchen()
 a.sales[0].discount=20
 const day=ask(a,'What is the revenue of today?')
 assert.equal(day.metric,790)
 assert.deepEqual(day.chart.points.map(p=>p.value),[580,210])
 for(const q of ['What is the revenue of seven days?','show me a chart of revenue for 7 days','पिछले सात दिनों का रेवेन्यू','છેલ્લા સાત દિવસની આવક','And seven days?']){
  const week=ask(a,q,day.context)
  assert.equal(week.metric,1090,q)
  assert.deepEqual(week.chart.points.map(p=>p.value),[null,null,null,null,null,300,790])
  assert.equal(week.chart.points[0].day,'2026-01-28')
 }
 a.sales[2].discount=300
 assert.equal(ask(a,'last 7 days sales').chart.points[5].value,0)
 assert.equal(ask(a,'Swiggy revenue last seven days').chart.points.at(-1).value,580)
 assert.equal(ask(a,'Revenue for unknown pasta').chart,undefined)
 a.sales=[]
 const closed=ask(a,'Revenue for 7 days')
 assert.equal(closed.chart.points.at(-1).value,140)
 assert.equal(closed.chart.source,'close')
 a.owner.closes=[]
 assert.equal(ask(a,'Revenue today').chart,undefined)
})
