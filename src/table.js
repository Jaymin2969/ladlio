import {photoOK,methods,ingredientNames} from './recipe-film.js'
import {fitPhoto} from './dish-photo.js'
import {canonical} from './chef.js'
import {currencies,money,sendOrder,uid} from './model.js'

// Only this small public projection may be given to the guest assistant or a QR.
export const visibleDishes=a=>a.menu.filter(d=>d.availability!=='Hidden')
export function publicMenu(a){
 return {name:a.name,currency:a.currency,items:visibleDishes(a).map(m=>({
  ...(m.photo?{photo:m.photo,...(m.method?{method:m.method}:{})}:{}),
  name:m.name,price:m.price,ingredients:ingredientNames(m,a.stock),info:m.guestInfo||'',sold:m.availability==='Sold out'
 }))}
}
const quantities=['one एक એક','two दो બે','three तीन ત્રણ','four चार ચાર','five पांच पाँच પાંચ','six छह छ છ','seven सात સાત','eight आठ આઠ','nine नौ નવ','ten दस દસ','eleven ग्यारह અગિયાર','twelve बारह બાર']
const numbers=new Map(quantities.flatMap((s,i)=>s.split(' ').map(k=>[k,i+1])))
const unsure={kind:'unknown'}
export function parseTurn(menu,text,focus=null){
 if(!text||text.length>320||/\d[.,]\d/.test(text))return unsure
 const s=canonical(text.replace(/,\s+(?!please\b|and\b|और|અને)/gi,' and ')).replace(/\b(please|thanks)\b/g,' ').replace(/\s+/g,' ').trim()
 if(!s)return unsure
 if(/^(?:confirm (?:my |the )?order|place (?:my |the )?order|send to kitchen|ऑर्डर (?:पक्का करो|कन्फर्म करो)|ઓર્ડર (?:પાક્કો કરો|કન્ફર્મ કરો))$/.test(s))return {kind:'confirm'}
 if(/^(?:(?:review|read|show)(?: my| the)? (?:order|cart)|checkout|my order|total|(?:आर्डर|ऑर्डर) दिखाओ|ઓર્ડર બતાવો|કુલ કેટલા)$/.test(s))return {kind:'review'}
 if(/^(?:clear (?:my )?(?:cart|order)|कार्ट खाली करो|કાર્ટ ખાલી કરો)$/.test(s))return {kind:'clear'}
 if(/^(?:stop|stop listening|रुको|बस|બંધ કરો|બસ)$/.test(s))return {kind:'stop'}
 const inquiry=/\b(ingredient\w*|allerg\w*|allergic|in|safe|contain\w*|made|vegan|vegetarian|dairy|gluten|nuts?|spicy|milk|peanuts?|describe|tell me about|whats|what|price|cost)\b|क्या|सामग्री|एलर्जी|दूध|कितन|बताओ|शाकाहारी|શું|સામગ્રી|એલર્જી|દૂધ|કેટલ|જણાવો|શાકાહારી/.test(s)
 const itemIndex=w=>Number(numbers.get(w)||(/^\d+$/.test(w)?w:0))-1
 const numbered=/^(?:(?:item|dish)(?: number)?|number|नंबर|નંબર|આઇટમ|आइटम) (\S+)$/
 const foods=menu.items.map((d,i)=>({key:canonical(d.name),i})).filter(d=>d.key).sort((a,b)=>b.key.length-a.key.length)
 function match(q){
  const full=foods.filter(d=>(' '+q+' ').includes(' '+d.key+' '))
  if(full.length)return full.filter(d=>!full.some(f=>f.key.length>d.key.length&&(' '+f.key+' ').includes(' '+d.key+' ')))
  const words=q.split(' ')
  return foods.filter(d=>d.key.split(' ').some(w=>words.includes(w)))
 }
 // A preview request is read-only, even when a dish is unavailable or ambiguous.
 const watch=s.match(/^(?:show me|show|watch|how do you make|how is) (.+?)(?: made)?$/)||s.match(/^(.+?) (?:दिखाओ|दिखाइए|कैसे बनता है|कैसे बनती है|બતાવો|કેવી રીતે બને છે)$/)
 if(watch){
  const query=watch[1].replace(/^the /,'')
  const number=query.match(numbered)
  const exact=foods.filter(d=>d.key===query)
  const found=exact.length?exact:foods.filter(d=>d.key.split(' ').includes(query))
  const index=number?itemIndex(number[1]):found.length===1?found[0].i:null
  return menu.items[index]?{kind:'watch',index}:unsure
 }
 if(inquiry){
  const number=s.match(/(?:^| )(?:(?:item|dish)(?: number)?|number|नंबर|નંબર|આઇટમ|आइटम) (\S+)$/)
  if(number)return menu.items[itemIndex(number[1])]?{kind:'info',index:itemIndex(number[1])}:unsure
  const found=match(s)
  const index=found.length===1?found[0].i:!found.length&&/(?:\bit\b|\bthat\b|इसमें|उसमें|તેમાં|એમાં)/.test(s)?focus:null
  return menu.items[index]?{kind:'info',index}:unsure
 }
 if(/\b(no|not|dont|without|instead|or|except|allergy|cancel|confirm|minus|half|extra)\b|नहीं|मत |बिना|નથી|નહીં|વગર|નહી |ના જોઈએ/.test(s)||/-\d/.test(text))return unsure
 const remove=/(?:^remove |^take off |हटाओ|निकालो|કાઢો|દૂર કરો)/.test(s)
 const ignore=new Set('i would like want to can we have could may get add order me bring give us the a an some of portion portions cup cups plates plate remove मुझे मेरे लिए देना दीजिए दोना लाओ एकदम चाहिए हटाओ निकालो प्लेट कप મને આપો જોઈએ લાવો કાઢો દૂર કરો પ્લેટ કપ'.split(' '))
 const parts=s.replace(/^(?:take off|i d like) /,'').split(/ (?:and|और|અને) /)
 const lines=[]
 for(const part of parts){
  const rest=part.split(' ').filter(w=>!ignore.has(w))
  let qty=1
  const n=numbers.get(rest[0])??(/^\d+$/.test(rest[0])?Number(rest[0]):null)
  if(n!==null){qty=n;rest.shift()}
  if(!qty||qty>12||!rest.length)return unsure
  const query=rest.join(' ')
  const number=query.match(numbered)
  const exact=number?[{i:itemIndex(number[1])}]:foods.filter(d=>d.key===query)
  if(number&&!menu.items[exact[0].i])return unsure
  const found=exact.length?exact:foods.filter(d=>d.key.split(' ').includes(query))
  if(found.length!==1)return unsure
  const index=found[0].i
  if(lines.some(([i])=>i===index))return unsure
  lines.push([index,qty])
 }
 return {kind:remove?'remove':'add',lines}
}

export function changeCart(menu,cart,{kind,lines}){
 const next=new Map(cart)
 for(const [i,n] of lines){
  if(!menu.items[i]||menu.items[i].sold)return null
  const qty=(next.get(i)||0)+(kind==='remove'?-n:n)
  if(!Number.isInteger(qty)||qty<0||qty>12)return null
  if(qty)next.set(i,qty)
  else next.delete(i)
 }
 if(next.size>20)return null
 return [...next]
}
export const subtotal=(menu,lines)=>money(lines.reduce((total,[i,n])=>total+money(menu.items[i].price*n),0))
function ensure(b,message='Invalid order. Check the table and try again.'){if(!b)throw Error(message)}
function checkLines(menu,table,lines){
 ensure(Number.isInteger(table)&&table>=1&&table<=999)
 ensure(Array.isArray(lines)&&lines.length&&lines.length<=20)
 const used=new Set()
 for(const pair of lines){
  ensure(Array.isArray(pair)&&pair.length===2)
  const [i,n]=pair
  ensure(Number.isInteger(i)&&menu.items[i]&&!menu.items[i].sold&&!used.has(i)&&Number.isInteger(n)&&n>0&&n<=12)
  used.add(i)
 }
}
export function submitTable(a,menu,table,lines){
 ensure(JSON.stringify(menu)===JSON.stringify(publicMenu(a)),'Menu changed. Reopen the table.')
 checkLines(menu,table,lines)
 const dishes=visibleDishes(a)
 const b=sendOrder(a,{channel:'Dine-in',label:'Table '+table,lines:lines.map(([i,qty])=>({dish:dishes[i].id,qty}))})
 if(b.tableInvites)b.tableInvites=b.tableInvites.filter(inv=>inv.table!==table)
 return b
}

const encoder=new TextEncoder()
const encode=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
const snapshot=async obj=>encode(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(JSON.stringify(obj)))))
const revision=a=>snapshot([publicMenu(a),visibleDishes(a).map(m=>m.id)])
async function transform(bytes,stream){
 const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader()
 const chunks=[]
 let size=0
 try{
  for(;;){
   const {value,done}=await reader.read()
   if(done)break
   size+=value.length
   ensure(size<=48000,'This menu is too long for a phone link. Use the tablet.')
   chunks.push(value)
  }
 }finally{await reader.cancel()}
 return new Uint8Array(await new Blob(chunks).arrayBuffer())
}

export async function makeInvite(a,table,now=Date.now(),sample=false){
 ensure(Number.isInteger(table)&&table>=1&&table<=999)
 const menu=publicMenu(a)
 ensure(menu.items.length&&menu.items.length<=250,'Use a tablet for this menu.')
 ensure(!a.orders.some(o=>o.label.toLowerCase()==='table '+table),'This table has an open ticket.')
 const invite={key:uid(),table,expires:now+6*3600000,revision:await revision(a)}
 const photos=menu.items.map(d=>d.photo)
 const count=photos.filter(Boolean).length
 for(const d of menu.items)if(d.photo){d.custom=true;delete d.photo}
 const bytes=()=>encoder.encode(JSON.stringify({key:invite.key,table,expires:invite.expires,menu,sample}))
 async function pack(){
  const data=bytes()
  ensure(data.length<=48000,'This menu is too long for a phone link. Use the tablet.')
  return '#table='+encode(await transform(data,new CompressionStream('gzip')))
 }
 if(!count)return {invite,fragment:await pack()}
 const budget=Math.floor((47000-bytes().length)/count)-16
 const compact=await pack()
 let mini
 if(count===1){
  const i=photos.findIndex(Boolean)
  const tiny=await fitPhoto(photos[i],1350)
  if(tiny&&bytes().length<45000){
   menu.items[i].photo=tiny
   mini=await pack()
   delete menu.items[i].photo
  }
 }
 let included=0
 for(let i=0;i<photos.length;i++){
  if(!photos[i])continue
  const thumbnail=await fitPhoto(photos[i],budget)
  if(thumbnail){menu.items[i].photo=thumbnail;included++}
 }
 return {invite,fragment:await pack(),compact,mini,included,count}
}
export async function readInvite(fragment){
 ensure(/^#table=[\w-]{1,65000}$/.test(fragment))
 const data=await transform(decode(fragment.slice(7)),new DecompressionStream('gzip'))
 const guest=JSON.parse(new TextDecoder().decode(data))
 const {key,table,menu,expires}=guest
 ensure(/^[a-f0-9-]{36}$/.test(key)&&Number.isInteger(table)&&table>0&&table<=999&&Number.isSafeInteger(expires))
 const str=(v,n)=>typeof v==='string'&&v.length<=n
 ensure(str(menu.name,60)&&currencies.includes(menu.currency)&&Array.isArray(menu.items)&&menu.items.length&&menu.items.length<=250)
 for(const m of menu.items){
  ensure(m.custom===undefined||m.custom===true)
  ensure(m.photo===undefined||photoOK(m.photo))
  ensure(m.method===undefined||methods.includes(m.method))
  ensure(str(m.name,160)&&str(m.info,240)&&typeof m.sold==='boolean'&&Number.isFinite(m.price)&&m.price>=0&&m.price<=1e15)
  ensure(Array.isArray(m.ingredients)&&m.ingredients.every(i=>str(i,160)))
 }
 return guest
}
export function orderCode({key,table,menu},lines){
 checkLines(menu,table,lines)
 return 'PP1.'+encode(encoder.encode(JSON.stringify([key,lines])))
}
export async function reviewCode(a,code,now=Date.now()){
 ensure(/^PP1\.[\w-]{1,900}$/.test(code))
 const [key,lines]=JSON.parse(new TextDecoder().decode(decode(code.slice(4))))
 const invite=a.tableInvites?.find(t=>t.key===key)
 ensure(invite&&now<invite.expires,'This code has expired, was replaced or has already been used.')
 ensure(invite.revision===await revision(a),'Menu changed. Issue a new QR and ask the guest to review the new prices.')
 const menu=publicMenu(a)
 checkLines(menu,invite.table,lines)
 return {menu,lines,table:invite.table,total:subtotal(menu,lines)}
}
export async function acceptCode(a,code){
 const {menu,table,lines}=await reviewCode(a,code)
 return submitTable(a,menu,table,lines)
}
