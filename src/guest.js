import {changeCart,orderCode,parseTurn,subtotal} from './table.js'
import {lockKey} from './storage.js'
import {pinCheck,qrImage} from './table-service.js'
import {chefPortrait} from './chef-portrait.js'
import {speaker,microphone} from './chef-audio.js'
import {labels,translate} from './chef-view.js'
import {icon} from './icons.js'

import {showcase} from './showcase.js'
const words={
 watching:'Cooking preview only. Your order hasn’t changed.|सिर्फ़ झलक है। आपका ऑर्डर नहीं बदला है।|આ માત્ર ઝલક છે. તમારો ઓર્ડર બદલાયો નથી.',
 story:'Watch the chef|शेफ़ को देखें|શેફને જુઓ',
 gallery:'Swipe through dishes|व्यंजन देखें|વાનગીઓ જુઓ',
 illustration:'Illustrated menu|चित्र मेन्यू|સચિત્ર મેનુ',
 previousDish:'Previous dish|पिछला व्यंजन|પાછલી વાનગી',
 nextDish:'Next dish|अगला व्यंजन|આગલી વાનગી',
 freeze:'Pause animation|एनीमेशन रोकें|એનિમેશન રોકો',
 animate:'Play animation|एनीमेशन चलाएँ|એનિમેશન ચલાવો',
 previewOnly:'Sample order only. Nothing was sent.|यह नमूना है। ऑर्डर नहीं भेजा गया।|આ નમૂનો છે. ઓર્ડર મોકલ્યો નથી.',
 againDemo:'Start again|फिर से शुरू करें|ફરી શરૂ કરો',
 table:'Table|टेबल|ટેબલ',
 staff:'Staff|स्टाफ़|સ્ટાફ',
 hello:'What would you like?|क्या लेना चाहेंगे?|શું લેશો?',
 example:'Say “Two {dish}” or “Item {n}”. Try “Show me {dish}” or ask about ingredients.|“दो {dish}” या “नंबर {n}” बोलें। “{dish} दिखाओ” बोलें या सामग्री पूछें।|“બે {dish}” અથવા “નંબર {n}” કહો. “{dish} બતાવો” કહો અથવા સામગ્રી પૂછો.',
 prompt:'Order or ask about a dish…|ऑर्डर दें या सामग्री पूछें…|ઓર્ડર આપો કે સામગ્રી પૂછો…',
 menu:'Menu|मेन्यू|મેનુ',
 your:'Your order|आपका ऑर्डर|તમારો ઓર્ડર',
 info:'Ingredients|सामग्री|સામગ્રી',
 allergy:'Lists may be incomplete. For allergies or changes, check with staff before ordering.|सूची अधूरी हो सकती है। एलर्जी या बदलाव के लिए पहले स्टाफ़ से पूछें।|યાદી અધૂરી હોઈ શકે છે. એલર્જી કે ફેરફાર માટે પહેલા સ્ટાફને પૂછો.',
 missing:'No ingredients listed. Please ask staff.|सामग्री दर्ज नहीं है। स्टाफ़ से पूछें।|સામગ્રી નોંધેલી નથી. સ્ટાફને પૂછો.',
 sold:'Sold out|खत्म|પૂરું થઈ ગયું',
 add:'Add|जोड़ें|ઉમેરો',
 remove:'Remove one|एक हटाएँ|એક કાઢો',
 added:'Added|जोड़ दिया|ઉમેર્યું',
 removed:'Removed|हटा दिया|કાઢ્યું',
 edit:'Edit order|ऑर्डर बदलें|ઓર્ડર બદલો',
 erased:'Order cleared.|ऑर्डर हटा दिया।|ઓર્ડર કાઢ્યો.',
 empty:'Pick a dish first.|पहले कोई डिश चुनें।|પહેલાં વાનગી પસંદ કરો.',
 limit:'Check availability and quantities. Up to 12 of each dish and 20 different dishes.|उपलब्धता और मात्रा जाँचें। हर डिश की 12 प्लेट और कुल 20 डिश तक।|ઉપલબ્ધતા અને સંખ્યા તપાસો. દરેક વાનગીની 12 થાળી અને કુલ 20 વાનગી સુધી.',
 unknown:'I can help with menu items. Say a dish name and quantity, or tap a dish. For special requests, ask staff.|डिश का नाम और मात्रा बोलें या मेन्यू में चुनें। खास अनुरोध के लिए स्टाफ़ से पूछें।|વાનગીનું નામ અને સંખ્યા કહો અથવા મેનુમાંથી પસંદ કરો. ખાસ વિનંતી માટે સ્ટાફને પૂછો.',
 reviewOrder:'Review order|ऑर्डर दिखाओ|ઓર્ડર બતાવો',
 cue:'Say “Review order” when ready.|तैयार होने पर “ऑर्डर दिखाओ” बोलें।|તૈયાર થાઓ ત્યારે “ઓર્ડર બતાવો” કહો.',
 agree:'Say “Confirm order” or edit below.|“ऑर्डर पक्का करो” बोलें या नीचे बदलें।|“ઓર્ડર પાક્કો કરો” કહો અથવા નીચે ફેરફાર કરો.',
 confirm:'Confirm order|ऑर्डर पक्का करो|ઓર્ડર પાક્કો કરો',
 total:'Subtotal before tax|टैक्स से पहले कुल|કર પહેલાં કુલ',
 sent:'Ticket opened in this kitchen|किचन में ऑर्डर दर्ज हुआ|રસોડામાં ઓર્ડર નોંધાયો',
 hand:'Show this code to staff|यह कोड स्टाफ़ को दिखाएँ|આ કોડ સ્ટાફને બતાવો',
 unsent:'Your order reaches the kitchen only after staff scan and accept it.|स्टाफ़ के स्कैन और स्वीकार करने के बाद ही ऑर्डर किचन में जाएगा।|સ્ટાફ સ્કેન અને સ્વીકાર કરે પછી જ ઓર્ડર રસોડામાં જશે.',
 inperson:'Confirming will open a kitchen ticket here.|पुष्टि पर किचन में ऑर्डर दर्ज होगा।|પુષ્ટિ કરવાથી રસોડામાં ઓર્ડર નોંધાશે.',
 savedCart:'You can still ask about ingredients. Ask staff to change an order.|सामग्री पूछ सकते हैं। ऑर्डर बदलने के लिए स्टाफ़ से कहें।|સામગ્રી પૂછી શકો છો. ઓર્ડર બદલવા સ્ટાફને કહો.',
 code:'Order code|ऑर्डर कोड|ઓર્ડર કોડ',
 noSend:'Couldn’t send this order. Please ask staff.|ऑर्डर नहीं गया। स्टाफ़ से पूछें।|ઓર્ડર મોકલાયો નથી. સ્ટાફને પૂછો.',
 speakAgain:'Tap the mic or start hands-free to speak.|बोलने के लिए माइक दबाएँ।|બોલવા માટે માઇક દબાવો.'
}
export function showGuest({guest,gate,submit,exit,esc,logo,language='en',demo,preview=false}){
 const {menu,table}=guest
 const $=id=>document.getElementById(id)
 let lang=language,cart=[],focus=null,review=false,done=false,disposed=false,hands=false,remaining=0,wait,state='idle',consent=false,scene,question='',message='',code=''
 const t=k=>translate(words[k]||labels[k]||words.unknown,lang)
 const cash=n=>new Intl.NumberFormat(lang+'-IN',{style:'currency',currency:menu.currency,minimumFractionDigits:0,maximumFractionDigits:2}).format(n)
 const lines=items=>items.map(([i,n])=>n+' × '+menu.items[i].name).join(', ')
 const button=(key,text,cls='',image='')=>`<button type="button" data-waiter="${key}" class="${cls}">${image?icon(image,18):''}${esc(text)}</button>`
 const action=(i,add)=>`<button type="button" data-waiter="${add?'plus':'minus'}${i}" aria-label="${t(add?'add':'remove')} ${esc(menu.items[i].name)}">${icon(add?'Plus':'Minus',18)}</button>`
 $('shell').innerHTML=`<main id="content" class="diner" tabindex="-1">
 <div class="hubNav">${logo}<select id="guestLang"><option value="en">English</option><option value="hi">हिन्दी</option><option value="gu">ગુજરાતી</option></select>
 ${gate?button('staff',t('staff'),'text'):''}</div>
 <form id="staffReturn" class="box" hidden><label>Staff PIN<input type="password" id="returnPin" inputmode="numeric" autocomplete="off" required></label>
 <p id="pinError" role="alert"></p><button class="primary wide" type="submit">Return to kitchen</button></form>
 <div id="tasting"></div>
 <div class="dinerGrid"><section class="dinerHost">
 <div class="guestStage"><div id="chefStage"></div><div><span id="place"></span><h1>${esc(menu.name)}</h1><p id="status" role="status"></p></div></div>
 <div class="waiterTurn"><small id="question"></small><div id="answer" role="status"></div></div>
 <form id="voiceOrder"><button id="talkMic" type="button" data-waiter="mic"></button><input id="spoken" maxlength="320" autocomplete="off" enterkeyhint="send"><button type="submit" id="tell">${icon('Send',20)}</button></form>
 <div class="guestControls"><button data-waiter="hands"></button><button data-waiter="sound"></button></div>
 <div id="permission" hidden><p></p><div>${button('allow','','primary')+button('cancel','','secondary')}</div></div>
 <div id="guestNotice" role="alert"></div>
 </section>
 <section id="dinerMenu"><div id="checkOrder"></div>
 <div class="menuTop"><h2 id="menuTitle"></h2><p id="warning"></p></div><div id="dishList"></div></section></div>
 <div id="cartBar"></div></main>`
 const root=$('content'),input=$('spoken')
 const control=name=>root.querySelector('[data-waiter="'+name+'"]')
 try{scene=chefPortrait($('chefStage'))}catch{}
 const gallery=showcase($('tasting'),menu.items,cash,
  i=>process('',false,{kind:'add',lines:[[i,1]]}),
  i=>process('',false,{kind:'info',index:i}),stop)
 const audio=speaker(status),mic=microphone({change:status,transcript:v=>{input.value=v},answer:q=>process(q,true)})
 scene?.meter(audio.frame)
 let sound=true
 function controls(){
  control('hands').innerHTML=icon('AudioLines',18)+t(hands?'end':'talk')
  control('hands').setAttribute('aria-pressed',String(hands))
  control('sound').innerHTML=icon(sound?'Volume2':'VolumeX',17)+t(sound?'local':'silent')
  control('sound').setAttribute('aria-pressed',String(sound))
 }
 function status(key){
  if(disposed)return
  if(key==='needVoice')key='noVoice'
  state=key
  const busy=['listening','starting','speaking','loading','next'].includes(key)
  scene?.mood(key)
  $('status').textContent=t(busy?key:'idle')
  $('talkMic').innerHTML=icon(busy?'Square':'Mic',19)
  $('talkMic').setAttribute('aria-label',t(busy?'stop':'mic'))
  $('permission').hidden=key!=='consent'
  if(key==='consent'){
   $('permission').querySelector('p').textContent=t(consent?'talkConsent':'consent')
   control('allow').textContent=t(consent?'startTalk':'allow')
   control('cancel').textContent=t('cancel')
   control('allow').focus()
  }
  const problem=!busy&&!['idle','consent'].includes(key)
  $('guestNotice').textContent=problem?t(key):''
  if(problem&&hands){
   if(key==='noVoice'||key==='audioError')again(2600)
   else{hands=false;controls()}
  }
 }
 function stop(){
  clearTimeout(wait);hands=false;consent=false;mic.stop();audio.stop();controls()
 }
 function again(delay=520){
  if(disposed||document.hidden||!hands||remaining<=0){hands=false;controls();return}
  clearTimeout(wait)
  wait=setTimeout(()=>{if(!disposed&&hands&&!document.hidden)mic.listen(lang,true,true)},delay)
 }
 function answer(text,spoken){
  message=text
  $('question').textContent=question
  $('answer').textContent=message
  if(spoken&&sound)audio.play({lang,text},false,hands?again:undefined)
  else if(hands)again(1600)
 }
 function info(i){
  const d=menu.items[i];focus=i
  return [d.name+' · '+cash(d.price),d.sold?t('sold'):'',d.ingredients.length?t('info')+' — '+d.ingredients.join(', ')+'.':t('missing'),d.info,t('allergy')].filter(Boolean).join(' ')
 }
 function paint(){
  document.documentElement.lang=lang
  document.title=menu.name+' · '+t('table')+' '+table
  $('guestLang').value=lang;$('guestLang').setAttribute('aria-label',t('language'))
  if(gate)control('staff').textContent=t('staff')
  $('place').textContent=t('table')+' '+table+(demo?' · '+t('demo'):'')
  $('menuTitle').textContent=t('menu');$('warning').textContent=t('allergy')
  input.placeholder=t('prompt');input.setAttribute('aria-label',t('prompt'))
  $('tell').setAttribute('aria-label',t('ask'))
  controls()
  const qty=new Map(cart)
  gallery?.paint(t,qty,done||review)
  const step=i=>done?'':`<div class="dishStep">${qty.has(i)?action(i,false)+'<strong>'+qty.get(i)+'</strong>':''}${action(i,true)}</div>`
  $('dishList').innerHTML=menu.items.map((d,i)=>`<div class="plateRow">
  <button data-waiter="info${i}"><strong><span class="menuNumber">${i+1}</span>${esc(d.name)}</strong><small>${cash(d.price)} · ${t('info')} ${icon('ChevronRight',13)}</small></button>
  ${d.sold?'<span>'+t('sold')+'</span>':step(i)}</div>`).join('')
  const detail=cart.map(([i,n])=>`<div class="plateRow"><span>${n} × ${esc(menu.items[i].name)}</span><strong>${cash(n*menu.items[i].price)}</strong></div>`).join('')
  const sum=cash(subtotal(menu,cart)),check=$('checkOrder')
  check.hidden=!review&&!done
  check.innerHTML=check.hidden?'':`<h2>${t(done?preview?'previewOnly':gate?'sent':'hand':'your')}</h2>
  <p>${preview?(done?button('restart',t('againDemo'),'secondary'):t('demo')):t(gate?done?'savedCart':'inperson':'unsent')}</p>
  ${code?qrImage(code)+'<label>'+t('code')+'<input id="myCode" value="'+esc(code)+'" readonly></label>':''}
  ${detail}<div class="plateRow"><span>${t('total')}</span><strong>${sum}</strong></div>
  ${done?'':button('edit',t('edit'),'text','Pencil')}`
  if($('myCode'))$('myCode').onfocus=e=>e.target.select()
  $('cartBar').hidden=done||!cart.length
  $('cartBar').innerHTML=button(review?'confirm':'review',t(review?'confirm':'reviewOrder')+' · '+sum,'primary wide',review?'Check':'ShoppingBasket')
 }
 function hello(){
  question=''
  const d=menu.items.find(d=>!d.sold)
  answer(t('hello')+' '+(d?t('example').replace('{n}',String(menu.items.indexOf(d)+1)).replaceAll('{dish}',()=>d.name):t('sold')),false)
  status('idle');paint()
 }

 function process(q,spoken=false,intent){
  if(disposed||document.hidden)return
  if(!spoken)stop()
  else remaining--
  question=q;input.value=''
  const {kind,lines:items,index}=intent||parseTurn(menu,q,focus)
  if(kind==='stop'){stop();return}
  if(kind==='watch'&&!done){
   stop()
   focus=index
   review=false
   paint()
   if(gallery?.watch(index))answer(menu.items[index].name+' · '+t('watching'),false)
   else{answer(info(index),spoken);$('answer').scrollIntoView({block:'nearest'})}
   return
  }
  const wasReview=review
  review=false
  let reply
  if(kind==='info')reply=info(index)
  else if(done)reply=t('savedCart')
  else if(kind==='add'||kind==='remove'){
   const next=changeCart(menu,cart,{kind,lines:items})
   if(next){
    cart=next;focus=items.at(-1)[0]
    reply=t(kind==='add'?'added':'removed')+' · '+lines(items)+'. '+(cart.length?t('cue'):t('erased'))
   }else reply=items.some(([i])=>menu.items[i].sold)?t('sold'):t('limit')
  }else if(kind==='clear'){
   cart=[];reply=t('erased')
  }else if(kind==='review'||kind==='confirm'&&!wasReview){
   if(!cart.length)reply=t('empty')
   else{
    review=true
    reply=lines(cart)+'. '+t('total')+' '+cash(subtotal(menu,cart))+'. '+t(preview?'demo':gate?'inperson':'unsent')+' '+t('agree')
   }
  }else if(kind==='confirm'&&wasReview&&cart.length){
   try{
    if(gate)submit(cart)
    else if(!preview){
     if(guest.expires<=Date.now())throw Error()
     code=orderCode(guest,cart)
    }
    done=true;stop();reply=preview?t('previewOnly'):t(gate?'sent':'hand')+'. '+t(gate?'savedCart':'unsent')
   }catch{stop();reply=t('noSend')}
  }else reply=t('unknown')
  answer(reply,spoken);paint()
  if(review||done&&kind==='confirm')$('checkOrder').scrollIntoView({block:'nearest'})
  else if(kind==='info'||spoken||kind==='unknown')$('answer').scrollIntoView({block:'nearest'})
 }
 function begin(talk){
  stop();consent=talk;remaining=5
  if(talk)status('consent')
  else mic.listen(lang)
 }
 root.onclick=e=>{
  const el=e.target.closest('[data-waiter]')
  if(!el)return
  const k=el.dataset.waiter
  if(k==='restart'&&preview){stop();cart=[];done=review=false;focus=null;hello();window.scrollTo(0,0);return}
  if(k==='staff'){
   stop();$('staffReturn').hidden=!$('staffReturn').hidden
   if(!$('staffReturn').hidden)$('returnPin').focus()
  }else if(k==='hands'){if(hands||consent)stop();else begin(true)}
  else if(k==='sound'){stop();sound=!sound;controls()}
  else if(k==='mic'){if(state==='idle'||!['listening','speaking','loading','starting','next','consent'].includes(state))begin(false);else stop()}
  else if(k==='allow'){
   hands=consent;consent=false;controls();mic.listen(lang,true)
  }else if(k==='cancel')stop()
  else if(k==='edit'){stop();review=false;paint();answer(t('cue'),false)}
  else if(k.startsWith('info'))process('',false,{kind:'info',index:Number(k.slice(4))})
  else if(/^(plus|minus)/.test(k)){
   const i=Number(k.replace(/\D/g,''))
   process('',false,{kind:k.startsWith('plus')?'add':'remove',lines:[[i,1]]})
   ;(control(k)||control('plus'+i))?.focus({preventScroll:true})
  }else if(['review','confirm'].includes(k))process('',false,{kind:k})
 }
 $('guestLang').onchange=e=>{stop();lang=e.target.value;review=false;hello()}
 $('voiceOrder').onsubmit=e=>{e.preventDefault();if(input.value.trim())process(input.value.trim())}
 input.oninput=stop
 $('staffReturn').onsubmit=async e=>{
  e.preventDefault()
  if(!gate)return
  const pin=$('returnPin').value
  $('returnPin').value=''
  const key=await pinCheck(pin,gate.salt)
  if(disposed)return
  if(gate.pin!==key){$('pinError').textContent='Check the staff PIN.';return}
  sessionStorage.removeItem(lockKey);exit()
 }
 const visibility=()=>{if(document.hidden)stop()}
 const escape=e=>{if(e.key==='Escape')stop()}
 document.addEventListener('visibilitychange',visibility)
 root.addEventListener('keydown',escape)
 window.addEventListener('pagehide',stop)
 hello()
 return ()=>{
  disposed=true;gallery?.dispose();clearTimeout(wait);mic.stop();audio.dispose();scene?.()
  document.removeEventListener('visibilitychange',visibility)
  window.removeEventListener('pagehide',stop)
 }
}
