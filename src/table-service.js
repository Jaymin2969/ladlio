import QR from 'qrcode-generator'
import jsQR from 'jsqr'
import {icon} from './icons.js'
import {publicMenu,makeInvite,reviewCode,acceptCode} from './table.js'

import {lockKey} from './storage.js'
export function activeTablet(){
 try{return JSON.parse(sessionStorage.getItem(lockKey))}catch{return null}
}
// A short-lived screen guard for a supervised handoff. This is not account authentication.
export async function pinCheck(pin,salt){
 const bytes=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',bytes.encode(pin),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes.encode(salt),iterations:180000,hash:'SHA-256'},key,256)
 return btoa(String.fromCharCode(...new Uint8Array(bits)))
}
export function qrImage(text,title='QR'){
 if(text.length>2200)return ''
 const qr=QR(0,'M')
 try{qr.addData(text,'Byte');qr.make()}catch{return ''}
 return '<div class="tableQR" role="img" aria-label="'+title+'">'+qr.createSvgTag({cellSize:5,margin:20,scalable:true})+'</div>'
}
async function readPhoto(file){
 const image=await createImageBitmap(file)
 const c=document.createElement('canvas'),scale=Math.min(1,1450/Math.max(image.width,image.height))
 c.width=Math.round(scale*image.width);c.height=Math.round(scale*image.height)
 const ctx=c.getContext('2d')
 ctx.drawImage(image,0,0,c.width,c.height);image.close()
 return jsQR(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height)?.data
}
export function showService({a,demo,esc,logo,go,save,begin}){
 const menu=publicMenu(a),shell=document.getElementById('shell')
 const $=id=>document.getElementById(id)
 document.documentElement.lang='en';document.title='Table service · KesarBell'
 const active=()=>a.tableInvites?.filter(t=>t.expires>Date.now())||[]
 const busy=n=>a.orders.some(o=>o.label.toLowerCase()==='table '+n)
 const cash=v=>new Intl.NumberFormat('en-IN',{currency:menu.currency,style:'currency',minimumFractionDigits:0,maximumFractionDigits:2}).format(v)
 const btn=(key,label,i='',cls='secondary')=>`<button type="button" class="${cls}" data-service="${key}">${i?icon(i,18):''}${label}</button>`
 const first=Array.from({length:999},(_,i)=>i+1).find(n=>!busy(n)&&!active().some(t=>t.table===n))
 shell.innerHTML=`<main class="tableHub" id="content" tabindex="-1">
 <div class="hubNav">${btn('owner','Back','ArrowLeft','plain')}${logo}${btn('orders','Kitchen ('+a.orders.length+')','ChefHat','text')}</div>
 <header><div class="eyebrow">${esc(a.name)}${demo?' · Sample data · Resets on refresh':''}</div>
 <h1>Table service</h1></header>
 <div class="hubGrid"><section class="box">
 <h2>Welcome a table</h2>
 <p>Guests can order by voice or touch in English, हिन्दी and ગુજરાતી.</p>
 <label>Table number<input inputmode="numeric" type="number" min="1" max="999" value="${first||1}" id="tableNumber"></label>
 <details><summary>Guest menu · ${menu.items.length} dishes</summary>
 <p>Guests see these names, list prices, public photos, ingredient names and notes. Leave private details out of these fields.</p>
 ${menu.items.map(d=>`<p><strong>${esc(d.name)} · ${cash(d.price)}${d.sold?' · Sold out':''}</strong><br>${esc(d.ingredients.join(', ')||'No ingredient list')} ${esc(d.info)}</p>`).join('')}</details>
 ${btn('menu','Manage menu','Utensils','text')}
 <div class="serviceModes">
 ${btn('tablet','Use this tablet','Mic','primary wide')}
 ${btn('phone','Make a table QR','QrCode','secondary wide')}</div>
 <p class="hint">A tablet order opens a ticket here. For a guest’s own phone, scan their order back here. No automatic sync.</p>
 <div id="handoff"></div>
 </section><section class="box" id="incoming">
 <h2>Receive an order</h2>
 <p>Take a photo of the QR on the guest’s phone or paste their order code. Review the items before sending them to the kitchen.</p>
 <label class="scanField">${icon('ScanLine',21)} Scan order photo<input type="file" id="scanOrder" accept="image/*" capture="environment"></label>
 <form id="receive"><label>Guest order code<input id="returnCode" placeholder="Paste the order code" autocomplete="off" maxlength="910" required></label>
 <button type="submit" class="secondary wide">Review order</button></form>
 <div id="reviewTicket"></div>
 <div id="issued"></div>
 </section></div><p class="err" role="alert" id="serviceError"></p></main>`
 let currentCode,working=false,alive=true
 const hub=$('content')
 function pending(){
  $('issued').innerHTML='<h3>Waiting for a scan</h3>'+ (active().map(t=>`<div class="tablePending"><span>Table ${t.table} · until ${new Date(t.expires).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span>${btn('revoke'+t.table,'Revoke','','text')}</div>`).join('')||'<p>No active table links.</p>')
 }
 pending()
 async function run(task){
  if(working||!alive)return
  working=true
  $('serviceError').textContent=''
  try{await task()}catch(e){
   if(alive){
    $('serviceError').textContent=e instanceof SyntaxError?'Check the order code.':e.message
    $('serviceError').scrollIntoView({block:'nearest'})
   }
  }finally{working=false}
 }
 function update(invites){
  const next={...a,tableInvites:invites}
  save(next);a=next;pending()
 }
 async function review(){
  currentCode=null;$('reviewTicket').innerHTML=''
  const code=$('returnCode').value.trim()
  const {table,lines,total}=await reviewCode(a,code)
  if(!alive||code!==$('returnCode').value.trim())return
  if(busy(table))throw Error('That table has an open ticket. Check the kitchen.')
  currentCode=code
  $('reviewTicket').innerHTML=`<h3>Table ${table} · ${cash(total)}</h3>${lines.map(([i,n])=>`<p>${n} × ${esc(menu.items[i].name)} · ${cash(menu.items[i].price*n)}</p>`).join('')}${btn('send','Send to kitchen','ChefHat','primary wide')}`
  $('reviewTicket').scrollIntoView({block:'nearest'})
 }
 $('returnCode').oninput=()=>{currentCode=null;$('reviewTicket').textContent=''}
 $('receive').onsubmit=e=>{e.preventDefault();run(review)}
 $('scanOrder').onchange=e=>run(async()=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  $('returnCode').value='';$('returnCode').oninput()
  const code=await readPhoto(file)
  if(!alive)return
  if(!code?.startsWith('PP1.'))throw Error('Order QR not found. Try a closer photo or paste the order code.')
  $('returnCode').value=code
  await review()
 })
 hub.onclick=e=>{
  const action=e.target.closest('[data-service]')?.dataset.service
  if(!action)return
  run(async()=>{
   if(['owner','orders','menu'].includes(action))return go(action)
   if(action==='send'&&currentCode){
    const code=currentCode,next=await acceptCode(a,code)
    if(!alive||code!==currentCode)return
    save(next);currentCode=null;go('orders');return
   }
   const area=$('handoff')
   if(action.startsWith('revoke')){
    update(active().filter(t=>t.table!==Number(action.slice(6))))
    area.innerHTML='';return
   }
   if(action==='copy'){
    $('tableURL').select()
    try{await navigator.clipboard.writeText($('tableURL').value);if(alive)e.target.closest('button').textContent='Copied'}
    catch{throw Error('Copy the selected link manually.')}
    return
   }
   const table=Number($('tableNumber').value)
   if(!Number.isInteger(table)||table<1||table>999)throw Error('Enter a table number from 1 to 999.')
   if(busy(table))throw Error('This table has an open ticket. Choose another table.')
   if(!menu.items.some(d=>!d.sold))throw Error('Add an available dish in Manage menu first.')
   if(action==='tablet'){
    area.innerHTML=`<form id="staffGate"><h3>Table ${table}</h3>
    <p>Choose a temporary staff PIN to return from guest mode in this tab. Supervise the tablet. A new tab or browser settings can bypass this screen guard.</p>
    <label>Staff PIN · 4 to 8 digits<input id="tablePin" inputmode="numeric" type="password" autocomplete="new-password" pattern="[0-9]{4,8}" required></label>
    <button type="submit" class="primary wide">Start guest mode</button></form>`
    $('tablePin').focus()
    $('staffGate').onsubmit=ev=>{
     ev.preventDefault()
     run(async()=>{
      const salt=crypto.randomUUID(),pin=await pinCheck($('tablePin').value,salt)
      if(!alive||!$('staffGate'))return
      sessionStorage.setItem(lockKey,JSON.stringify({table,salt,pin,demo}))
      begin()
     })
    }
   }else if(action==='phone'){
    if(location.protocol==='file:')throw Error('Open KesarBell on GitHub Pages to share a link.')
    if(active().some(t=>t.table===table))throw Error('Revoke the previous link for this table before issuing another.')
    const {invite,fragment,compact,mini,included,count}=await makeInvite(a,table,Date.now(),demo)
    if(!alive||Number($('tableNumber').value)!==table)return
    const url=location.origin+location.pathname+fragment
    const fullQR=qrImage(url)
    const miniQR=!fullQR&&mini?qrImage(location.origin+location.pathname+mini):''
    const smallQR=!fullQR&&!miniQR&&compact?qrImage(location.origin+location.pathname+compact):''
    update([...active(),invite])
    area.innerHTML=`<h3>Table ${table} · one order</h3>${fullQR||miniQR||smallQR||'<p>This menu is too long for QR. Share the link instead.</p>'}
    ${count?'<p>'+(smallQR?'QR excludes photos. ':miniQR?'QR includes a small thumbnail. ':'')+'The menu link includes '+included+' of '+count+' compressed photos. Use this tablet for full quality.</p>':''}
    <p>Scan to order on a phone. Return the guest’s order QR to this device within six hours. Revoking stops acceptance, but cannot erase a shared menu.</p>
    <label>Menu link<input id="tableURL" readonly value="${esc(url)}"></label>
    ${btn('copy','Copy link','Copy','secondary wide')}`
    area.scrollIntoView({block:'nearest'})
   }
  })
 }
 $('tableNumber').oninput=()=>{$('handoff').innerHTML=''}
 return ()=>{alive=false}
}
