import {ingredientNames} from './recipe-film.js'
import {mountFilm} from './live-film.js'
import {kitchenStory} from './kitchen-story.js'
import {backupKey} from './storage.js'
import {Chart,BarController,BarElement,CategoryScale,LinearScale,Tooltip} from 'chart.js'
import {tr as t,language,choose} from './labels.js'
import {today,shiftDate,estimate,recipeCost,money,total,currencies,validate,uid} from './model.js'
import {plate,plateKeys,drawer,closeKeys,calendar,number,emptyBook,validateBook} from './finance.js'
import {icon} from './icons.js'
import {dishArt,sceneTag,playClip} from './motion.js'
import {say} from './scene.js'
Chart.register(BarController,BarElement,CategoryScale,LinearScale,Tooltip)
const $=id=>document.getElementById(id)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pic=(name,n=18)=>icon(name,n)
const tabs={dish:'Utensils',close:'ReceiptText',bills:'CalendarDays',history:'ChartNoAxesCombined',more:'Menu'}
const locale=()=>({hi:'hi-IN',gu:'gu-IN',en:'en-GB'})[language()]
const date=d=>new Date(d+'T12:00:00').toLocaleDateString(locale(),{day:'numeric',month:'short',year:'numeric'})
const pct=v=>Number.isFinite(v)?Number(v.toFixed(1))+'%':'—'
const button=(op,label,cls='secondary',i='')=>`<button type="button" class="${cls}" data-tool="${op}">${i?pic(i,17):''}${label}</button>`
const hint=s=>`<p class="hint">${s}</p>`
const row=(k,v,cls='')=>`<div class="pair ${cls}"><span>${k}</span><strong>${v}</strong></div>`
const amount=(key,val,required=false,limit=1e9)=>`<label>${t(key)}<input name="${key}" id="p-${key}" type="number" min="0" max="${limit}" step=".01" inputmode="decimal" placeholder="—" value="${esc(val)}" ${required?'required':''}></label>`
const value=key=>$('p-'+key)?.value===''?null:$('p-'+key)?.valueAsNumber??null
const numbers=keys=>Object.fromEntries(keys.map(k=>[k,value(k)]))
const save=label=>`<button type="submit" class="primary">${pic('Check',16)}${t(label||'save')}</button>`
const nameField=(key,str='')=>`<label>${t(key)}<input id="p-${key}" maxlength="60" value="${esc(str)}" pattern=".*\\S.*" required></label>`
const dateField=(key,d,max='2100-12-31')=>`<label>${t(key)}<input id="p-${key}" type="date" required min="1900-01-01" max="${max}" value="${d}"></label>`
let status=location.protocol==='file:'?'ready':('serviceWorker' in navigator?'preparing':'unavailable')
export function setStatus(value){
 status=value
 if($('offlineReady'))$('offlineReady').textContent=t(status)
}
let tab='dish',day=today(),draft,working,editing=null,chart,dispose,workspace,mode='delivery',menuId=''
export function unmount(){chart?.destroy();chart=null;dispose?.();dispose=null;window.speechSynthesis?.cancel()}
function suggestion(a,demo){
 const m=a.menu[0]
 return demo?{name:'Paneer Butter Masala',price:300,discount:30,food:100,pack:15,commission:25,tax:18,fee:0,ads:0,refund:0}:
 {name:m?.name||'',price:m?.price,food:m?recipeCost(a,m):null,pack:m?.pack,discount:0,commission:0,tax:0,fee:0,ads:0,refund:0}
}
export function resetOwner(){workspace=undefined;tab='dish';draft=working=editing=null}
export function showOwner({a,demo,real,commit,notify,render,go,backup,restore,open,workspaceAction,warning,logo}){
 const b=a.owner||emptyBook(),shell=$('shell')
 const now=today()
 const fmt=new Intl.NumberFormat(a.currency==='INR'?'en-IN':'en-US',{style:'currency',currency:a.currency,currencyDisplay:'narrowSymbol',maximumFractionDigits:2,minimumFractionDigits:0})
 const cash=v=>Number.isFinite(v)?fmt.format(v):'—'
 if(workspace!==demo){workspace=demo;draft=working=editing=null;day=now;mode='delivery';menuId=''}
 draft??=suggestion(a,demo)
 const logged=b.closes.find(d=>d.date===day)
 working??=logged||{}
 const nav=Object.entries(tabs).map(([k,i])=>`<button type="button" data-tool="tab-${k}" ${tab===k?'aria-current="page"':''}>${pic(i,19)}<span>${t(k)}</span></button>`).join('')
 const languageMenu=`<select class="languages" aria-label="Language / भाषा / ભાષા" id="language">${['English','हिन्दी','ગુજરાતી'].map((label,i)=>{const l=['en','hi','gu'][i];return `<option value="${l}" ${l===language()?'selected':''}>${label}</option>`}).join('')}</select>`
 const start=demo?button(real?'real':'setup',t(real?'back':'start'),'primary','Store'):''
 const body={dish:dishPanel,close:closePanel,bills:billPanel,history:historyPanel,more:morePanel,setup:setupPanel}[tab]
 document.documentElement.lang=language()
 document.title=t(tab==='setup'?'start':tab)+' · KesarBell'
 shell.innerHTML=`<div class="pp"><div class="ppHead" role="banner"><div class="ppWrap">
 <button class="ppBrand" data-tool="tab-dish">${logo}</button><nav aria-label="${t('workspace')}">${nav}</nav><div class="ppUser"><button class="chefLink" data-tool="chef" aria-label="${t('chef')}">${pic('ChefHat',19)}<span>${t('chef')}</span></button>${languageMenu}${button('tab-more',pic('Store',17)+'<span>'+esc(a.name)+'</span>'+pic('ChevronDown',14),'storeName')}</div></div></div>
 <main class="ppWrap" id="content" tabindex="-1">
 ${warning?'<p class="notice" role="alert">Storage changed or blocked. Back up this workspace and reload.</p>':''}
 <div class="ppTitle"><div><div class="eyebrow">${pic('Store',14)}${demo?t('example'):esc(a.name)}</div><h1>${t(tab==='setup'?'start':tab+'Title')}</h1></div>${tab==='setup'?'':start||button('ops',t('ops'),'secondary','LayoutDashboard')}</div>
 <div id="ownerError" class="err" role="alert"></div>
 ${body()}<footer class="ppFooter"><div>${hint(demo?t('sampleHint'):t('local'))}<small role="status" id="offlineReady">${t(status)}</small></div><div class="flex gap-3 flex-wrap">${button('ops',t('ops'),'text','LayoutDashboard')}${button('backup',t('backup'),'text','Download')}</div></footer></main></div>`
 function dishPanel(){
  const field=k=>amount(k,draft[k],true,['tax','commission'].includes(k)?100:1e9)
  return `<div class="ppGrid">
  <form class="box ppForm" id="dishForm">
   <div class="line"><h2>${t('cost')}</h2>${button('reset',t('reset'),'text','RotateCcw')}</div>
   <div class="modes">${['delivery','direct'].map(k=>`<button type="button" data-tool="mode-${k}" aria-pressed="${mode===k}">${pic(k==='delivery'?'ShoppingBasket':'Store')}${t(k)}</button>`).join('')}</div>
   <div class="fields">${nameField('name',draft.name)}<label>${t('fromMenu')}<select id="loadDish"><option value="">${t('custom')}</option>${a.menu.map(m=>`<option value="${m.id}" ${menuId===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select></label></div>
   <div class="fields">${['price','discount','food'].map(field).join('')}${mode==='delivery'?field('pack'):''}</div>
   ${mode==='delivery'?`<h3>${t('other')}</h3><div class="ppFields">${['commission','tax','fee','ads','refund'].map(field).join('')}</div>`:hint(t('directNote'))}
   <div class="line saveLine">${hint(t('perPlate'))}${save()}</div>
  </form>
  <div class="ppResults"><section class="resultCard">
  <div class="resultText"><div class="eyebrow">${t('left')}</div><strong id="plateTotal" aria-live="polite"></strong><p id="percent"></p></div>
  <button type="button" id="plateArt" data-tool="explode" aria-label="${['Dish animation','व्यंजन का एनीमेशन','વાનગીનું એનિમેશન'][['en','hi','gu'].indexOf(language())]}" aria-pressed="false">${sceneTag(dishArt(draft.name))}<span aria-hidden="true"></span></button>
  <div class="resultBottom">${t('variable')}${button('speak',t('voice'),'speak')}</div></section>
  <button type="button" id="ownerStory" class="menuSample">${pic('CookingPot',18)} ${['Preview cooking story','पकाने की झलक देखें','રસોઈની ઝલક જુઓ'][['en','hi','gu'].indexOf(language())]} ${pic('ArrowRight',17)}</button>
  <button type="button" class="menuSample" data-tool="menu">${pic('Utensils',18)} ${['Manage dishes & photos','व्यंजन और फ़ोटो','વાનગીઓ અને ફોટા'][['en','hi','gu'].indexOf(language())]} ${pic('ArrowRight',17)}</button>
  <a class="menuSample" href="#menu" target="_blank" rel="noopener">${pic('BookOpen',18)} ${['Explore sample menu','नमूना मेन्यू देखें','નમૂના મેનુ જુઓ'][['en','hi','gu'].indexOf(language())]} ${pic('ArrowUpRight',17)}</a>
  <section class="box comparison"><h2>${t('compare')}</h2><div id="plateCompare"></div>
  <details><summary>${t('math')}</summary><div id="plateMath"></div></details></section>
  <div class="ppShortcut">${button('review',t('pulse')+' '+pic('ArrowRight',15),'secondary','Sparkles')+button('scene',t('scene')+' '+pic('ArrowRight',15),'secondary','Boxes')}</div></div></div>`
 }
 function displayDish(){
  const d={...draft,...numbers(plateKeys.filter(k=>$('p-'+k))),name:$('p-name').value.trim()}
  draft=d
  const x=plate(d)
  const left=mode==='direct'?calcDirect(d):x?.left
  $('plateTotal').textContent=cash(left)
  $('percent').textContent=left==null?t('invalid'):pct(d.price>d.discount?100*left/(d.price-d.discount):null)+' · '+t('margin')
  const direct=calcDirect(d),del=x?.left
  const max=Math.max(1,Math.abs(direct||0),Math.abs(del||0))
  $('plateCompare').innerHTML=[['direct',direct],['delivery',del]].map(([k,v])=>`<div class="compareItem">${row(t(k),cash(v))}<div><i style="width:${Math.abs(v||0)*100/max}%;background:${v<0?'#bb492d':k==='direct'?'var(--charcoal)':'var(--saffron)'}"></i></div></div>`).join('')+hint(t('same'))
  $('plateMath').innerHTML=left==null?hint(t('missing')):row(t('price'),cash(d.price))+row(t('discount'),cash(-d.discount||0))+row(t('net'),cash(money(d.price-d.discount)),'strong')+row(t('food'),cash(-d.food||0))+
   (mode==='delivery'?['cut','gst','fee','pack','ads','refund'].map(k=>row(t(k),cash(-(x[k]??d[k])||0))).join(''):'')+row(t('left'),cash(left),'strong')+row(t('foodShare'),pct(d.price>d.discount?100*d.food/(d.price-d.discount):null))+row(t('floor'),cash(mode==='delivery'?x.floor:d.food+d.discount))
 }
 function calcDirect(d){return [d.price,d.discount,d.food].every(number)&&d.price>0&&d.discount<=d.price?money(d.price-d.discount-d.food):null}
 function closePanel(){
  const fields=keys=>keys.map(k=>amount(k,working[k])).join('')
  const result=estimate(a,day,day)
  return `<div class="ppGrid"><form class="box ppForm" id="closeForm">
   <div class="line">${dateField('day',day,now)}${button('fill',t('fill'),'text')}</div>
   <h2>${t('receipts')}</h2>${hint(t('closeHint'))}
   <div class="fields">${fields(['cash','upi','card','delivery','credit','book'])}</div>
   ${a.sales.some(r=>r.date===day&&r.method)?button('tenders',t('source'),'text'):''}
   <h2>${t('drawer')}</h2><div class="fields">${fields(['opening','collect','out','removed','counted','bank'])}</div>
   ${b.closes.some(c=>c.date===shiftDate(day,-1)&&number(c.counted))?button('previous',t('yesterday'),'text'):''}
   <div class="line saveLine">${hint(logged?t('previous'):t('missing'))}${save()}</div></form>
   <div class="ppResults"><section class="box"><h2>${t('math')}</h2><div id="closeResult" aria-live="polite"></div>${hint(t('closeRule'))}
   ${row(t('ledgerProfit'),cash(result.records.length?result.profit:null))}</section>${button('tab-history',t('history'),'secondary','CalendarRange')}</div></div>`
 }
 function displayClose(){
  working={date:day,...numbers(closeKeys)}
  $('closeResult').innerHTML=Object.entries(drawer(working)).map(([k,v])=>row(t(k),cash(v),k.endsWith('Gap')?(v?'loss':'strong'):'')).join('')
 }
 function billPanel(){
  const r=b.bills.find(e=>e.id===editing)||{}
  const list=b.bills.slice().sort((i,j)=>i.date.localeCompare(j.date))
  return `<div class="ppGrid"><div class="stack"><form id="funds" class="box flex items-end gap-3">${amount('reserve',b.reserve,true)}${save()}</form>
   <section class="box"><h2>${t('next')}</h2><div id="cashPlan"></div>${hint(t('billHint'))}</section>
   </div><div class="stack"><form id="billForm" class="box ppForm"><h2>${r.id?t('edit'):t('addBill')}</h2>${hint(t('examples'))}
   ${nameField('payee',r.name)}<div class="fields">${amount('amount',r.amount,true)}${dateField('due',r.date||now)}</div>
   <label>${t('direction')}<select id="direction"><option value="out">${t('outgoing')}</option><option value="in" ${r.incoming?'selected':''}>${t('incoming')}</option></select></label>
   <div class="saveLine flex gap-3">${save()}${editing?button('edit-',t('cancel')):''}</div></form>
   <section class="box"><h2>${t('bills')}</h2>${list.map(r=>`<div class="ppBill">${row(esc(r.name),cash(r.incoming?r.amount:-r.amount))}${hint(date(r.date)+' · '+t(r.done?'paid':r.date<now?'overdue':r.incoming?'incoming':'outgoing'))}<div class="flex gap-3">${button('settle-'+r.id,t(r.done?'undo':'settle'),'text','Check')+button('edit-'+r.id,t('edit'),'text','Pencil')}</div></div>`).join('')||hint(t('empty'))}</section></div></div>`
 }
 function plan(){
  const c=calendar(b.bills,value('reserve'))
  $('cashPlan').innerHTML=row(t('outgoing'),cash(c.due))+row(t('short'),cash(c.low),c.low<0?'loss':'')+row(t('balance'),cash(c.net),'strong')+hint(t('incoming')+' / '+t('outgoing')+' · '+t('balance'))+c.days.map(r=>row(date(r.date).replace(/\s*\d{4}$/,'')+'<small>'+cash(r.pay)+' / '+cash(-r.out||0)+'</small>',cash(r.balance))).join('')
 }

 function daysList(){return Array.from({length:7},(_,i)=>shiftDate(now,i-6))}
 function historyPanel(){
  const days=daysList(),gaps=days.filter(d=>!b.closes.some(r=>r.date===d))
  const details=r=>closeKeys.map(k=>row(t(k),cash(r[k]))).join('')
  return `<div class="ppGrid"><div class="stack"><section class="box"><h2>${t('dayTotal')}</h2>${hint(t('trends'))}<div class="chartBox"><canvas id="trend" role="img" aria-label="${t('dayTotal')}"></canvas></div>
  ${hint(t('missingDays')+' · '+(gaps.map(date).join(', ')||'0'))}</section>
  <section class="box"><h2>${t('close')}</h2>${[...b.closes].sort((i,j)=>j.date.localeCompare(i.date)).map(r=>`<details><summary>${date(r.date)} · ${cash(drawer(r).sales)}</summary>${details(r)+button('day-'+r.date,t('edit'),'text','Pencil')}</details>`).join('')||hint(t('empty'))}</section>
  </div><div class="stack"><section class="box"><h2>${t('dish')}</h2>${b.plates.map((r,i)=>row(esc(r.name)+'<small>'+date(r.date)+' · '+t(r.mode==='direct'?'direct':'delivery')+'</small>',cash(r.mode==='direct'?calcDirect(r):plate(r).left)+button('dish-'+i,t('show'),'text'))).join('')||hint(t('empty'))}</section>
  <section class="box"><h2>${t('changes')}</h2>${b.events.map(e=>`<details><summary>${date(e.date)} · ${esc(t(e.kind))}</summary><p>${esc(e.note)}</p>${e.before&&e.kind==='close'?details(e.before):''}</details>`).join('')||hint(t('empty'))}</section></div></div>`
 }
 function morePanel(){
  let last;try{last=localStorage.getItem(backupKey(demo))}catch{}
  return `<div class="ppGrid"><div class="stack"><section class="box"><h2>${esc(a.name)}</h2>${hint(t('access'))}
  ${[['ops','ops','LayoutDashboard'],['review','pulse','Sparkles'],['chef','chef','ChefHat'],['tables','tables','QrCode'],['scene','scene','Boxes'],['settings','settings','Settings']].map(([op,k,i])=>button(op,t(k)+pic('ChevronRight',15),'shortcut',i)).join('')}
  ${button(demo?(real?'real':'setup'):'demo',t(demo?(real?'back':'start'):'example'),'secondary wide','Store')}</section></div>
  <section class="box"><h2>${t('backup')}</h2>${hint(t('local'))}${row(t('last'),last?esc(last):'—')}
  ${button('backup',t('backup'),'primary wide','Download')}
  <label>${t('restore')}<input type="file" accept=".json" id="restoreBook"></label><div id="restoreInfo"></div></section></div>`
 }
 function setupPanel(){
  return `<form class="box setup" id="setupForm">${nameField('company')}<label>${t('type')}<input id="companyType" maxlength="60"></label><label>${t('currency')}<select id="currency">${currencies.map(k=>'<option>'+k+'</option>').join('')}</select></label>${hint(t('local'))}<div class="flex flex-wrap gap-3">${save('create')+button('tab-dish',t('cancel'))}</div></form>`
 }
 function error(m){$('ownerError').textContent=m;$('ownerError').scrollIntoView({block:'nearest'})}
 function write(update){
  const next=structuredClone(a)
  next.owner??=emptyBook()
  update(next.owner)
  validateBook(next.owner)
  commit(next,t('saved'))
  notify(t(demo?'savedDemo':'saved'))
 }
 function changePage(k){
  tab=k;render();window.scrollTo(0,0);$('content').focus({preventScroll:true})
 }
 function handle(op){
  const [kind,...tokens]=op.split('-'),arg=tokens.join('-')
  switch(kind){
   case 'tab':return changePage(arg)
   case 'setup':return changePage('setup')
   case 'mode':mode=arg;return render()
   case 'reset':draft=null;menuId='';return render()
   case 'demo':case 'real':tab='dish';return workspaceAction(kind)
   case 'backup':backup();if(tab==='more')render();return
   case 'ops':return go('home')
   case 'menu':case 'tables':case 'chef':case 'settings':case 'scene':case 'review':return go(kind)
   case 'fill':for(const k of closeKeys)if(!$('p-'+k).value)$('p-'+k).value=0;return displayClose()
   case 'previous':$('p-opening').value=b.closes.find(r=>r.date===shiftDate(day,-1)).counted;return displayClose()
   case 'tenders':for(const k of ['cash','card','upi']){
    const rows=a.sales.filter(r=>r.date===day&&r.method?.toLowerCase()===k)
    if(rows.length)$('p-'+k).value=money(total(rows,r=>r.gross-r.discount))
   }return displayClose()
   case 'edit':editing=arg;render();$('p-payee').focus();return
   case 'day':day=arg;working=null;return changePage('close')
   case 'dish':draft={...b.plates[+arg]};mode=draft.mode||'delivery';menuId='';return changePage('dish')
   case 'settle':return write(book=>{
    const r=book.bills.find(i=>i.id===arg)
    book.events.unshift({date:now,kind:r.done?'undo':'settle',note:r.name+' · '+cash(r.amount),before:{...r}})
    r.done=!r.done
   })
   case 'explode':{
    const v=$('plateArt').firstElementChild
    playClip(v,v.paused)
    return
   }
   case 'speak':if(!say(t('left')+' '+$('plateTotal').textContent+'. '+t('variable'),locale()))notify(t('device'));return
  }
 }
 const panel=shell.querySelector('.pp')
 panel.onclick=e=>{
  const el=e.target.closest('[data-tool]')
  if(!el)return
  try{handle(el.dataset.tool)}catch(err){error(err.message)}
 }
 $('language').onchange=e=>{choose(e.target.value);render()}
 panel.onsubmit=e=>{
  e.preventDefault()
  try{
   if(e.target.id==='setupForm'){
    const name=$('p-company').value.trim(),type=$('companyType').value.trim()
    open(name,$('currency').value,type);return
   }
   if(e.target.id==='dishForm'){
    displayDish()
    if(mode==='direct'&&calcDirect(draft)!=null&&!plate(draft))draft={...draft,commission:0,tax:0,pack:0,ads:0,fee:0,refund:0}
    if(!plate(draft))return error(t('invalid'))
    return write(book=>book.plates.unshift({...draft,date:now,mode}))
   }
   if(e.target.id==='closeForm'){
    displayClose()
    if(!closeKeys.some(k=>number(working[k])))return error(t('missing'))
    return write(book=>{
     if(logged)book.events.unshift({date:now,kind:'close',note:date(day)+' · '+cash(drawer(logged).sales),before:logged})
     book.closes=[working,...book.closes.filter(r=>r.date!==day)]
    })
   }
   if(e.target.id==='funds')return write(book=>{book.reserve=value('reserve')})
   if(e.target.id==='billForm'){
    const old=b.bills.find(e=>e.id===editing)
    const r={name:$('p-payee').value.trim(),amount:value('amount'),id:old?.id||uid(),incoming:$('direction').value==='in',done:old?.done||false,date:$('p-due').value}
    if(!r.amount)return error(t('invalid'))
    write(book=>{
     if(old)book.events.unshift({date:now,kind:'edit',note:old.name+' · '+date(old.date)+' · '+cash(old.amount),before:old})
     book.bills=[r,...book.bills.filter(e=>e.id!==r.id)]
     editing=null
    })
   }
  }catch(err){error(err.message)}
 }
 if($('dishForm')){
  displayDish()
  $('dishForm').oninput=displayDish
  $('loadDish').onchange=e=>{
   menuId=e.target.value
   const m=a.menu.find(r=>r.id===menuId)
   if(m)draft={...draft,name:m.name,price:m.price,food:recipeCost(a,m),pack:m.pack}
   render()
  }
  const stage=$('plateArt')
  let clip=stage.firstElementChild
  let selected
  function choose(name){
   const dish=a.menu.find(m=>m.name.toLowerCase()===name.trim().toLowerCase())
   selected=dish?.photo?{...dish,ingredients:ingredientNames(dish,a.stock)}:null
   const art=selected?-1:dishArt(name)
   clip.onplay=clip.onpause=null;clip.pause()
   clip.outerHTML=sceneTag(art)
   clip=stage.firstElementChild
   if(selected)mountFilm(clip,selected)
   bind()
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const story=$('ownerStory')
  let storyOpen=false,resume=false
  const setVideo=()=>playClip(clip,!motion.matches&&!storyOpen&&!document.hidden)
  const stopStory=kitchenStory(story,()=>({art:Number(clip.dataset.art),dish:selected,name:$('p-name').value}),open=>{
   storyOpen=open
   if(open){resume=!clip.paused;clip.pause()}
   else if(resume)setVideo()
  })
  function bind(){
   story.hidden=Number(clip.dataset.art)===7
   clip.onplay=clip.onpause=()=>{
    stage.setAttribute('aria-pressed',String(!clip.paused))
    stage.lastElementChild.textContent=clip.paused?'▶':'Ⅱ'
   }
   clip.onpause();setVideo()
  }
  choose($('p-name').value)
  $('p-name').onchange=e=>choose(e.target.value)
  motion.addEventListener('change',setVideo)
  dispose=()=>{stopStory();motion.removeEventListener('change',setVideo);clip.pause()}
 }
 if($('closeForm')){
  displayClose()
  $('closeForm').oninput=displayClose
  $('p-day').onchange=e=>{if(e.target.value&&e.target.validity.valid){day=e.target.value;working=null;render()}}
 }
 if($('funds')){plan();$('funds').oninput=plan}
 if($('restoreBook'))$('restoreBook').onchange=async e=>{
  const file=e.target.files[0],node=$('restoreInfo')
  node.innerHTML=''
  if(!file)return
  try{
   if(file.size>6000000)throw Error()
   const data=JSON.parse(await file.text());validate(data);if(data.owner)validateBook(data.owner)
   if(!node.isConnected||file!==e.target.files[0])return
   node.innerHTML=hint(esc(data.name)+' · '+t('replace'))+button('doRestore',t('restore'),'primary wide')
   node.querySelector('button').onclick=()=>{try{workspace=null;tab='dish';restore(data)}catch(err){error(err.message)}}
  }catch{node.textContent=t('fileError')}
 }
 if($('trend')){
  const days=daysList()
  chart=new Chart($('trend'),{type:'bar',data:{labels:days.map(d=>d.slice(-2)),datasets:[{label:t('sales'),backgroundColor:'#20795f',borderRadius:5,data:days.map(d=>drawer(b.closes.find(r=>r.date===d)||{}).sales)}]},options:{animation:false,maintainAspectRatio:false,scales:{y:{beginAtZero:true}},plugins:{tooltip:{callbacks:{label:x=>cash(x.raw)}}}}})
 }
}
