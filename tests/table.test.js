import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,summary,period,closeOrder,validate} from '../src/model.js'
import {publicMenu,parseTurn,makeInvite,readInvite,orderCode,reviewCode,acceptCode,submitTable} from '../src/table.js'

const kitchen=()=>initial('Green Pepper','INR',true)
test('the guest menu exposes approved fields only, never stock levels, prices paid or the ledger',()=>{
 const a=kitchen()
 a.menu[0].guestInfo='Spiced gravy. Ask us about heat.'
 a.menu[1].availability='Sold out'
 a.menu[2].availability='Hidden'
 const m=publicMenu(a)
 assert.equal(m.items.length,5)
 assert.deepEqual(Object.keys(m).sort(),['currency','items','name'])
 assert.deepEqual(m.items[0],{name:'Butter Chicken',price:395,ingredients:['Chicken','Cream','Tomato'],info:a.menu[0].guestInfo,sold:false})
 assert.equal(m.items[1].sold,true)
 assert.ok(!JSON.stringify(m).includes(a.stock[0].id))
 assert.ok(!JSON.stringify(m).includes('Chicken Biryani'))
})
test('table voice handles several dishes in one turn across scripts, corrections and ingredient questions',()=>{
 const m=publicMenu(kitchen())
 for(const phrase of ['I would like two paneer tikka and one masala chai please','दो पनीर टिक्का और एक मसाला चाय','બે પનીર ટિક્કા અને એક મસાલા ચા']){
  const out=parseTurn(m,phrase)
  assert.deepEqual(out,{kind:'add',lines:[[1,2],[5,1]]},phrase)
 }
 assert.deepEqual(parseTurn(m,'remove one paneer tikka'),{kind:'remove',lines:[[1,1]]})
 assert.equal(parseTurn(m,'What is in butter chicken?').kind,'info')
 assert.equal(parseTurn(m,'પનીર ટિક્કામાં શું છે?').kind,'info')
 assert.equal(parseTurn(m,'क्या इसमें दूध है?',1).kind,'info')
 assert.equal(parseTurn(m,'is it safe for a peanut allergy?',1).kind,'info')
 assert.equal(parseTurn(m,'आर्डर दिखाओ').kind,'review')
 assert.equal(parseTurn(m,'confirm order').kind,'confirm')
 assert.equal(parseTurn(m,'ઓર્ડર પાક્કો કરો').kind,'confirm')
 assert.equal(parseTurn(m,'ऑर्डर पक्का करो').kind,'confirm')
})
test('unrecognized, negated, mixed and partial requests never add or order silently',()=>{
 const m=publicMenu(kitchen())
 for(const words of ['revenue today','do not confirm order','confirm order and add chai','two paneer tikka and a pizza','no garlic naan','sixteen chai','zero chai','butter chicken without cream','not paneer tikka','दो पनीर टिक्का मत देना','0 paneer tikka','1.5 paneer tikka','cancel order','chicken','paneer tikka or chai']){
  assert.ok(!['add','confirm'].includes(parseTurn(m,words).kind),words)
 }
})
test('phone invitation and cart round-trip. The staff device checks prices, table, duplicates, stale data and expiry',async()=>{
 const a=kitchen(),time=Date.now(),{invite,fragment}=await makeInvite(a,7,time)
 const guest=await readInvite(fragment)
 assert.deepEqual(guest.menu,publicMenu(a))
 assert.equal(guest.table,7)
 const code=orderCode(guest,[[1,2],[5,1]])
 a.tableInvites=[invite]
 assert.equal(validate(a),true)
 const original=structuredClone(a)
 assert.equal((await reviewCode(a,code)).total,715)
 assert.deepEqual(a,original)
 const next=await acceptCode(a,code)
 assert.equal(next.orders.at(-1).label,'Table 7')
 assert.equal(next.sales.length,a.sales.length)
 await assert.rejects(acceptCode(next,code))
 const settled=closeOrder(next,next.orders.at(-1).id,'Cash')
 assert.equal(summary(settled,period(1)).sales-summary(a,period(1)).sales,715)
 await assert.rejects(acceptCode(settled,code))
 await assert.rejects(reviewCode(a,code,time+86400000))
 await assert.rejects(reviewCode(a,'https://example.org'))
 a.menu[1].price++
 await assert.rejects(acceptCode(a,code))
 await assert.rejects(readInvite('#table=0000'))
})
test('tablet checks availability, size and quantities, and uses the existing kitchen queue',()=>{
 const a=kitchen(),m=publicMenu(a)
 const next=submitTable(a,m,12,[[1,2]])
 assert.equal(next.orders.at(-1).status,'In kitchen')
 assert.throws(()=>submitTable(next,m,12,[[1,1]]))
 for(const lines of [[],[[0,0]],[[2,1],[2,1]],[[1,.4]],[[123,1]],[[0,-1]],[[0,100]]])assert.throws(()=>submitTable(a,m,1,lines))
 a.menu[1].availability='Sold out'
 assert.throws(()=>submitTable(a,m,2,[[1,1]]))
 assert.throws(()=>submitTable(a,publicMenu(a),2,[[1,1]]))
})

test('menu numbers work even when voice recognition cannot spell the dish',()=>{
 const m=publicMenu(kitchen())
 for(const phrase of ['I want to order two of item number 2','दो नंबर २','બે નંબર ૨']){
  assert.deepEqual(parseTurn(m,phrase),{kind:'add',lines:[[1,2]]},phrase)
 }
 assert.equal(parseTurn(m,'What is in item 2?').index,1)
 assert.equal(parseTurn(m,'item 456').kind,'unknown')
 assert.equal(parseTurn(m,'two of item 2 and one of item 6').lines.length,2)
 assert.equal(parseTurn(m,'add 3 paneer tikka, 2 garlic naan').lines.length,2)
 assert.equal(parseTurn(m,'I would like a masala chai and a paneer tikka').lines.length,2)
 assert.equal(parseTurn(m,'what is in chicken biryani and paneer tikka').kind,'unknown')
 assert.equal(parseTurn(m,'twelve of item six').lines[0][1],12)
})
test('expired and malformed invites and new menu fields cannot corrupt backups',async()=>{
 const a=kitchen(),{invite}=await makeInvite(a,26)
 a.tableInvites=[invite,invite]
 assert.throws(()=>validate(a))
 delete a.tableInvites
 a.menu[0].availability='invalid'
 assert.throws(()=>validate(a))
})

test('asking to watch a dish never adds it to the order',()=>{
 const m=publicMenu(kitchen())
 for(const q of ['Show me masala chai','How do you make masala chai?','मसाला चाय दिखाओ','મસાલા ચા બતાવો','show me item six']){
  assert.deepEqual(parseTurn(m,q),{kind:'watch',index:5},q)
 }
 m.items.push({name:"Paneer Butter Masala"})
 assert.equal(parseTurn(m,'show me paneer').kind,'unknown')
 assert.equal(parseTurn(m,'show me butter chicken and masala chai').kind,'unknown')
 assert.equal(parseTurn(m,'show my order').kind,'review')
 assert.equal(parseTurn(m,'what is in masala chai').kind,'info')
})
