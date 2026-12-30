import {revenueView} from './revenue-view.js'
import {consult} from './chef.js'
import {microphone,speaker} from './chef-audio.js'
import {chefPortrait} from './chef-portrait.js'
import {icon} from './icons.js'
import {language} from './labels.js'

export const labels={
 back:'Go back|वापस जाएँ|પાછા જાઓ',
 tables:'Start table service|टेबल सेवा खोलें|ટેબલ સેવા શરૂ કરો',
 title:'Ask chef|शेफ से पूछें|શેફને પૂછો',
 demo:'Sample data|उदाहरण के आँकड़े|નમૂનાના આંકડા',
 saved:'This device|इस डिवाइस पर|આ ઉપકરણ પર',
 language:'Voice and reply language|बोलने और जवाब की भाषा|બોલવાની અને જવાબની ભાષા',
 hi:'How’s service going?|आज का दिन कैसा रहा?|આજનો દિવસ કેવો રહ્યો?',
 intro:'Ask about sales, costs or what to prep. I’ll check your records here. You can follow up in any of the three languages.|बिक्री, खर्च या कल की तैयारी के बारे में पूछें। मैं यहीं दर्ज हिसाब देखूँगा। अगला सवाल तीनों में से किसी भी भाषा में पूछें।|વેચાણ, ખર્ચ કે આવતીકાલની તૈયારી વિશે પૂછો. હું અહીં નોંધેલો હિસાબ જોઈશ. પછીનો પ્રશ્ન ત્રણમાંથી કોઈ પણ ભાષામાં પૂછો.',
 placeholder:'Ask about your restaurant…|अपना सवाल पूछें…|તમારો પ્રશ્ન પૂછો…',
 ask:'Send question|सवाल भेजें|પ્રશ્ન મોકલો',
 mic:'Speak to chef|बोलकर पूछें|બોલીને પૂછો',
 clear:'Clear chat|बातचीत मिटाएँ|વાતચીત ભૂંસો',
 read:'Listen|सुनें|સાંભળો',
 details:'Check the numbers|हिसाब देखें|હિસાબ જુઓ',
 talk:'Hands-free|बिना टैप किए बात करें|હાથ ખાલી રાખીને વાત કરો',
 end:'End chat|बात रोकें|વાત બંધ કરો',
 interrupt:'My turn|अब मैं बोलूँ|હવે હું બોલું',
 next:'Your turn…|अब आप बोलें…|હવે તમે બોલો…',
 startTalk:'Start talking|बात शुरू करें|વાત શરૂ કરો',
 talkConsent:'The mic will reopen after each reply for up to five questions. Your browser may send speech to its service. Say “stop” or tap End chat at any time.|हर जवाब के बाद माइक फिर खुलेगा, अधिकतम पाँच सवाल तक। ब्राउज़र आवाज़ अपनी सेवा को भेज सकता है। रोकने के लिए “रुक जाओ” बोलें या बात रोकें दबाएँ।|દરેક જવાબ પછી માઇક ફરી ચાલુ થશે, વધુમાં વધુ પાંચ પ્રશ્નો સુધી. બ્રાઉઝર અવાજ તેની સેવાને મોકલી શકે છે. રોકવા “બસ” કહો અથવા વાત બંધ કરો દબાવો.',
 review:'I only caught part of that. Check the words below, then tap Send.|पूरा सवाल नहीं सुन पाया। नीचे जाँचकर भेजें।|આખો પ્રશ્ન સંભળાયો નહીં. નીચે લખાણ તપાસીને મોકલો.',
 network:'Speech recognition needs a connection here. Try again or type your question.|बोलने के लिए इंटरनेट चाहिए। फिर कोशिश करें या लिखें।|બોલવા માટે ઇન્ટરનેટ જોઈએ. ફરી પ્રયાસ કરો અથવા લખો.',
 unsupportedLang:'This browser can’t hear this language. Use keyboard dictation or type your question.|यह भाषा यहाँ उपलब्ध नहीं है। कीबोर्ड के माइक का उपयोग करें या सवाल लिखें।|આ ભાષા અહીં ઉપલબ્ધ નથી. કીબોર્ડનું માઇક વાપરો અથવા પ્રશ્ન લખો.',
 idle:'Ready|तैयार|તૈયાર',
 starting:'Starting microphone…|माइक चालू हो रहा है…|માઇક ચાલુ થઈ રહ્યું છે…',
 listening:'Listening…|सुन रहा हूँ…|સાંભળી રહ્યો છું…',
 speaking:'Speaking…|बोल रहा हूँ…|બોલી રહ્યો છું…',
 loading:'Preparing voice…|आवाज़ तैयार हो रही है…|અવાજ તૈયાર થઈ રહ્યો છે…',
 stop:'Stop|रोकें|રોકો',
 consent:'Your browser may send your speech to its recognition service. Say only your question. You can type to keep it on this device.|आपका ब्राउज़र आपकी आवाज़ अपनी सेवा को भेज सकता है। सिर्फ़ सवाल बोलें। सवाल यहीं रखने के लिए टाइप करें।|તમારું બ્રાઉઝર અવાજ તેની સેવાને મોકલી શકે છે. ફક્ત પ્રશ્ન બોલો. પ્રશ્ન અહીં જ રાખવા ટાઇપ કરો.',
 allow:'Use microphone|माइक चालू करें|માઇક ચાલુ કરો',
 cancel:'Cancel|रद्द करें|રદ કરો',
 unsupported:'Voice input isn’t supported here. Type or use your keyboard’s mic.|इस ब्राउज़र में बोलकर पूछना उपलब्ध नहीं है। टाइप करें या कीबोर्ड का माइक चुनें।|આ બ્રાઉઝરમાં અવાજથી પૂછવાની સુવિધા નથી. ટાઇપ કરો અથવા કીબોર્ડનું માઇક વાપરો.',
 denied:'Microphone access is blocked. Check site permissions or type below.|माइक की अनुमति बंद है। अनुमति जाँचें या टाइप करें।|માઇકની પરવાનગી બંધ છે. પરવાનગી તપાસો અથવા ટાઇપ કરો.',
 noSpeech:'I didn’t catch that. Tap the mic to retry or type your question.|सुनाई नहीं दिया। फिर से माइक दबाएँ या सवाल लिखें।|સંભળાયું નહીં. ફરી માઇક દબાવો અથવા પ્રશ્ન લખો.',
 micError:'Couldn’t hear you. Check your voice language and connection, or type below.|आवाज़ नहीं मिली। भाषा और इंटरनेट जाँचें या सवाल लिखें।|અવાજ મળ્યો નહીં. ભાષા અને ઇન્ટરનેટ તપાસો અથવા પ્રશ્ન લખો.',
 audioError:'Playback failed. Check your connection or try another voice.|आवाज़ नहीं चली। कनेक्शन जाँचें या दूसरी आवाज़ चुनें।|અવાજ ચાલ્યો નહીં. કનેક્શન તપાસો અથવા બીજો અવાજ પસંદ કરો.',
 noVoice:'No local voice for this language. You can still read the answer.|इस भाषा की आवाज़ उपलब्ध नहीं है। जवाब ऊपर पढ़ें।|આ ભાષાનો અવાજ ઉપલબ્ધ નથી. ઉપર જવાબ વાંચો.',
 needVoice:'No installed voice for this language. Use the free on-device voice to listen.|इस भाषा की आवाज़ नहीं मिली। सुनने के लिए मुफ़्त आवाज़ चुनें।|આ ભાષાનો અવાજ મળ્યો નથી. સાંભળવા મફત અવાજ પસંદ કરો.',
 ai:'AI voice · 14 MB|एआई आवाज़ · 14 MB|AI અવાજ · 14 MB',
 satvik:'Satvik · 14 MB|सात्विक · 14 MB|સાત્વિક · 14 MB',
 charvi:'Charvi · 14 MB|चार्वी · 14 MB|ચાર્વી · 14 MB',
 local:'Device voice|डिवाइस की आवाज़|ઉપકરણનો અવાજ',
 silent:'Text only|सिर्फ़ लिखित जवाब|ફક્ત લખેલો જવાબ',
 audio:'Spoken replies|बोलकर जवाब|અવાજમાં જવાબ',
 stale:'Your data changed in another tab. Reload to use the latest records.|दूसरे टैब में हिसाब बदला है। पेज फिर खोलें।|બીજા ટૅબમાં હિસાબ બદલાયો છે. પેજ ફરી ખોલો.',
 privacy:'Read-only · Chat clears when you leave|केवल पढ़ें · लौटने पर चैट मिट जाएगी|ફક્ત વાંચન · પાછા જતાં ચેટ ભૂંસાશે',
 expand:'Enlarge chef|शेफ को बड़ा करें|શેફને મોટા કરો',
 shrink:'Shrink chef|शेफ को छोटा करें|શેફને નાના કરો',
 rotate:'Rotate chef|शेफ को घुमाएँ|શેફને ફેરવો'
}
const starters=[
 'How much did we sell today?|आज कितनी बिक्री हुई?|આજે કેટલું વેચાણ થયું?',
 'Which dish sold most?|सबसे ज़्यादा कौन सी डिश बिकी?|સૌથી વધુ કઈ વાનગી વેચાઈ?',
 'What bills are due?|कौन से बिल बकाया हैं?|કયાં બિલ બાકી છે?',
 'What was my profit this week?|इस हफ्ते कितना मुनाफ़ा हुआ?|આ અઠવાડિયે કેટલો નફો થયો?'
]
const languages={en:'English',hi:'हिन्दी',gu:'ગુજરાતી'}
export const translate=(line,lang)=>line.split('|')[{en:0,hi:1,gu:2}[lang]]
function prompts(result){
 if(!result||result.status!=='ok')return starters
 if(result.chart)return [result.context.p.count===7?starters[0]:'Revenue for seven days|सात दिन की बिक्री|સાત દિવસનું વેચાણ','And yesterday?|और कल?|અને ગઈકાલે?',starters[3]]
 if(result.context.dish)return ['What’s its margin?|उसका मार्जिन कितना है?|એનું માર્જિન કેટલું છે?',starters[0]]
 if(['sales','profit','why'].includes(result.topic))return ['And yesterday?|और कल?|અને ગઈકાલે?',starters[1],starters[3]]
 return [starters[0],starters[3]]
}

export function showChef({a,demo,range,back,tables,stale,esc,logo}){
 const $=id=>document.getElementById(id)
 let lang=language(),context={},last,output='device',state='idle',utterance,disposed=false
 const t=(key,l=lang)=>translate(labels[key],l)
 const button=(key,i='',text=false)=>`<button type="button" data-chef="${key}" data-label="${key}">${i?icon(i,19):''}${text?`<span data-t="${key}"></span>`:''}</button>`
 const options=Object.entries(languages).map(([code,name])=>`<option lang="${code}" value="${code}">${name}</option>`).join('')
 $('shell').innerHTML=`<div class="chefView">
 <div class="chefBar" role="banner">${button('back','ArrowLeft')}${logo}
 <select id="chefLang" data-label="language">${options}</select>${button('clear','RotateCcw',true)}</div>
 <main tabindex="-1" id="content" class="chefRoom">
 <div class="chefPortrait">
 <div id="chefStage"></div>
 <div class="chefProfile"><div class="chefLive"><i></i><span id="chefState" role="status"></span></div>
 <h1 data-t="title"></h1>
 <p>${esc(a.name)}</p><small data-t="${demo?'demo':'saved'}"></small></div>
 ${button('rotate','RotateCcw')}${button('expand','Maximize2')}</div>
 <div class="chefChat">
 <div id="chefLog" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" data-label="title">
 <div id="chefGreet"><h2 data-t="hi"></h2><p data-t="intro"></p><small data-t="privacy"></small>${button('tables','QrCode',true)}</div></div>
 <div class="chefCompose"><div id="chefPrompts"></div>
 <div id="chefNotice" role="status" hidden><span id="chefNote"></span>
 <div id="chefPermission" hidden>${button('allow','Mic',true)}${button('cancel','',true)}</div>
 ${button('ai','AudioLines',true)}</div>
 <div id="chefDuplex" hidden><span class="speechBars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
 <span id="turnState"></span>${button('interrupt','Mic',true)}</div>
 <form id="chefForm">
 ${button('mic','Mic')}<input id="chefInput" autocomplete="off" enterkeyhint="send" maxlength="350" data-label="placeholder">
 <button type="submit" data-label="ask">${icon('Send',19)}</button></form>
 <div class="chefBottom"><label>${icon('Volume2',16)}<select id="chefVoice" data-label="audio">
 <option value="device" data-t="local"></option><option value="ai" data-t="satvik"></option><option value="charvi" data-t="charvi"></option><option value="silent" data-t="silent"></option>
 </select></label>${button('talk','AudioLines',true)}</div></div>
 </div></main></div>`
 const room=$('content'),view=room.parentElement,log=$('chefLog'),input=$('chefInput')
 const control=name=>view.querySelector(`[data-chef="${name}"]`)
 let scene
 try{scene=chefPortrait($('chefStage'))}catch{ /* text, speech and controls are independent of WebGL */ }
 if(!scene){$('chefStage').dataset.model='fallback';control('rotate').hidden=true}
 let hands=false,wantsTalk=false,remaining=0,wait,deadline
 const mic=microphone({change,transcript:value=>{input.value=value;input.scrollLeft=input.scrollWidth},answer:received})
 const audio=speaker(change)
 if(!audio.supported)for(const voice of ['ai','charvi'])$('chefVoice').querySelector('[value='+voice+']').disabled=true
 const neural=()=>output==='charvi'?'charvi':output==='ai'?'satvik':false
 scene?.meter(audio.frame)
 const busy=()=>['listening','starting','speaking','loading','next'].includes(state)
 function resetTalk(){
  clearTimeout(wait);clearTimeout(deadline)
  hands=wantsTalk=false;remaining=0
 }
 function voiceControls(){
  const action=hands?'end':'talk'
  const toggle=control('talk')
  toggle.querySelector('span').textContent=t(action)
  toggle.setAttribute('aria-label',t(action))
  toggle.title=t(action)
  toggle.setAttribute('aria-pressed',String(hands))
  toggle.hidden=output==='silent'
  view.classList.toggle('hands',hands)
  $('chefDuplex').hidden=!hands
  $('turnState').textContent=t(state)
  control('interrupt').hidden=!['speaking','loading'].includes(state)
 }
 function change(next,progress=''){
  if(disposed)return
  state=stale()?'stale':next
  scene?.mood(state)
  view.dataset.status=state
  if(!busy()&&state!=='idle'&&state!=='consent')resetTalk()
  voiceControls()
  $('chefState').textContent=t(busy()?state:'idle')+(progress&&state==='loading'?' '+progress:'')
  $('chefNotice').hidden=state==='idle'||busy()
  $('chefNote').textContent=t(state==='consent'&&wantsTalk?'talkConsent':state)
  control('allow').querySelector('span').textContent=t(wantsTalk?'startTalk':'allow')
  control('allow').setAttribute('aria-label',t(wantsTalk?'startTalk':'allow'))
  $('chefPermission').hidden=state!=='consent'
  control('ai').hidden=state!=='needVoice'
  control('mic').innerHTML=icon(busy()?'Square':'Mic',21)
  control('mic').setAttribute('aria-label',t(busy()?'stop':'mic'))
  if(state==='consent')control('allow').focus({preventScroll:true})
  if(state==='stale')for(const el of room.querySelectorAll('input,button,select'))el.disabled=true
 }
 function quiet(){clearTimeout(wait);mic.stop();audio.stop()}
 function stop(){resetTalk();quiet()}
 function nextTurn(){
  if(!hands||disposed||document.hidden||stale()||!remaining||last?.status==='clarify')return stop()
  change('next')
  wait=setTimeout(()=>{
   if(!hands||disposed||document.hidden||stale())return stop()
   speak(false,true)
  },500)
 }
 function received(question){
  if(document.hidden||disposed||stale())return stop()
  const q=question.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M} ]/gu,'').trim()
  if(/^(stop|stop listening|end chat|thats all|no thanks|बस|रुको|रुक जाओ|बंद करो|બસ|બંધ કરો|બસ હવે|અટકો)$/.test(q)){
   input.value='';stop();return
  }
  if(hands)remaining--
  if(last&&/^(repeat|say that again|repeat that|फिर से बताओ|दोहराओ|ફરી કહો|ફરી બોલો)$/.test(q)&&output!=='silent'){
   input.value='';return read(last,true)
  }
  ask(question,true)
 }
 function suggest(){
  $('chefPrompts').innerHTML=prompts(last).map(line=>`<button type="button" data-chef="prompt">${translate(line,lang)}</button>`).join('')
 }
 function refresh(){
  document.documentElement.lang=lang;document.title=t('title')+' · PlatePulse'
  $('chefLang').value=lang;input.placeholder=t('placeholder')
  for(const el of view.querySelectorAll('[data-t]'))el.textContent=t(el.dataset.t)
  for(const el of view.querySelectorAll('[data-label]')){
   el.setAttribute('aria-label',t(el.dataset.label));el.title=t(el.dataset.label)
  }
  suggest();change('idle')
 }
 function read(result,spoken=false){
  if(!spoken)stop()
  utterance=result
  audio.play(result,neural(),hands?nextTurn:undefined)
 }
 function ask(value,spoken=false){
  if(disposed||!value.trim()||stale())return
  if(spoken)quiet();else stop()
  input.value=''
  const result=consult(a,value,{lang,context,range})
  context=result.context;last=result
  const l=result.lang
  $('chefGreet').hidden=true
  const row=document.createElement('div')
  row.className='chefTurn';row.lang=l
  row.innerHTML=`<p class="chefQuestion">${esc(value)}</p>
  <div class="chefReply">${result.heading?`<small>${esc(result.heading)}</small>`:''}
  ${revenueView(result,esc)}<p>${esc(result.text)}</p>
  <div class="chefTools"><button type="button">${icon('Volume2',16)}${t('read',l)}</button>
  ${result.details.length?`<details><summary>${t('details',l)}</summary><dl>${result.details.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></details>`:''}</div></div>`
  row.querySelector('button').onclick=()=>read(result)
  row.querySelector('.chefTools details')?.addEventListener('toggle',e=>{if(e.target.open)log.scrollTop+=Math.max(0,row.getBoundingClientRect().bottom-log.getBoundingClientRect().bottom)})
  log.append(row)
  if(log.children.length>31)log.children[1].remove()
  suggest()
  log.scrollTop=log.scrollHeight
  const chart=row.querySelector('.revCard')
  if(chart){
   const offset=chart.getBoundingClientRect().top-log.getBoundingClientRect().top
   if(offset<6)log.scrollTop+=offset-6
  }
  if(spoken&&output!=='silent')read(result,true)
 }
 function speak(allow,followup=false){
  if(neural())audio.unlock()
  mic.listen(lang,allow,followup)
 }
 $('chefLang').onchange=e=>{stop();lang=e.target.value;refresh()}
 $('chefVoice').onchange=e=>{stop();output=e.target.value;voiceControls();if(neural()&&last)read(last)}
 $('chefForm').onsubmit=e=>{e.preventDefault();ask(input.value)}
 // Keep the answer in view as the portrait or hands-free bar resizes.
 // Leave the reader alone when they scroll up to an earlier question.
 let pinned=true
 log.onscroll=()=>{pinned=log.scrollHeight-log.clientHeight-log.scrollTop<8}
 const follow=new ResizeObserver(()=>{if(pinned&&last)log.scrollTop=log.scrollHeight})
 follow.observe(log)
 function portrait(large){
  pinned=true
  view.classList.toggle('largeChef',large)
  const toggle=control('expand'),key=large?'shrink':'expand'
  toggle.dataset.label=key
  toggle.title=t(key)
  toggle.setAttribute('aria-label',t(key))
  toggle.setAttribute('aria-expanded',String(large))
  toggle.innerHTML=icon(large?'Minimize2':'Maximize2',19)
  if(last)log.scrollTop=log.scrollHeight
 }
 control('expand').setAttribute('aria-controls','chefStage')
 control('expand').setAttribute('aria-expanded','false')
 input.onfocus=()=>{if(view.classList.contains('largeChef'))portrait(false)}
 input.oninput=stop
 view.onclick=e=>{
  const el=e.target.closest('[data-chef]')
  if(!el)return
  switch(el.dataset.chef){
   case 'tables':return tables()
   case 'back':return back()
   case 'expand':return portrait(!view.classList.contains('largeChef'))
   case 'rotate':return scene?.turn()
   case 'clear':
    stop();input.value='';log.replaceChildren($('chefGreet'));$('chefGreet').hidden=false
    last=utterance=null;context={};suggest();input.focus();return
   case 'prompt':return ask(el.textContent)
   case 'mic':if(busy()||state==='consent')return stop();return speak(false)
   case 'talk':
    if(hands||wantsTalk)return stop()
    stop();wantsTalk=true;return change('consent')
   case 'interrupt':
    if(!hands)return
    quiet();return speak(false,true)
   case 'allow':
    if(wantsTalk){
     wantsTalk=false;hands=true;remaining=5
     deadline=setTimeout(stop,120000)
    }
    control('mic').focus({preventScroll:true});return speak(true)
   case 'cancel':stop();return control('mic').focus()
   case 'ai':output=$('chefVoice').value='ai';return read(utterance)
  }
 }
 // Mobile keyboards can shrink the visible viewport without resizing CSS dvh.
 const viewport=window.visualViewport
 function fit(){
  if(viewport?.scale===1){
   view.style.height=Math.round(viewport.height)+'px'
   view.classList.toggle('compactInput',viewport.height<520&&viewport.height<innerHeight-70)
  }
 }
 viewport?.addEventListener('resize',fit)
 fit()
 const visibility=()=>{if(document.hidden)stop()}
 const escape=e=>{if(e.key==='Escape')stop()}
 document.addEventListener('visibilitychange',visibility)
 window.addEventListener('pagehide',stop)
 view.addEventListener('keydown',escape)
 refresh()
 return ()=>{
  follow.disconnect()
  viewport?.removeEventListener('resize',fit)
  resetTalk();disposed=true;mic.stop();audio.dispose();scene?.()
  document.removeEventListener('visibilitychange',visibility)
  window.removeEventListener('pagehide',stop)
 }
}
