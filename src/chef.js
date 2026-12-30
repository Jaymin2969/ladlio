import {summary,period,today,shiftDate,daysBetween,validDate,money,total,expected,recipeCost,stock,forecast,inRange,contribution} from './model.js'
import {compare,drawer,calendar,prime,drift,plate} from './finance.js'
import {intent} from './questions.js'

// Resolve names, dates and intent locally. Only ledger functions may produce amounts.
export const locale={en:'en-IN',gu:'gu-IN',hi:'hi-IN'}
const clean=s=>String(s).normalize('NFC').toLowerCase().replace(/[०-९૦-૯]/g,n=>n.charCodeAt(0)-(n>='૦'?2790:2406)).replace(/[^\p{L}\p{M}\d%-]+/gu,' ').trim().replace(/\s+/g,' ')
const englishDate=d=>d.toISOString().slice(0,10)
function detect(q,defaultLang){
 if(/[\u0a80-\u0aff]|(?:^| )(?:gujarati|aaj[e]|aajnu|ketl[aiuo]|nafo|vechaan|vechan|ga[iy]kale|thayu|chhe|gaya athvadiye)(?: |$)/.test(q))return 'gu'
 if(/[\u0900-\u097f]|(?:^| )(?:hindi|aaj|aajki|aajka|kal|kitn[iae]|kya|bikri|hua|munafa|munaafa|hai|kharcha|batao|kaunsa|pichle)(?: |$)/.test(q))return 'hi'
 return defaultLang in locale?defaultLang:'en'
}
const aliases={
 paneer:'પનીર|पनीर|panir',tikka:'ટીક્કા|ટિક્કા|टिक्का|टिका',chai:'ચા|चाय|tea',masala:'મસાલા|मसाला',chicken:'ચિકન|चिकन',biryani:'બિરયાની|બિરિયાની|बिरयानी|biriyani',
 rice:'ચોખા|भात|चावल',basmati:'બાસમતી|बासमती',butter:'બટર|बटर',naan:'નાન|नान',garlic:'ગાર્લિક|गार्लिक',dal:'દાળ|दाल',makhani:'મખની|मखनी',flour:'લોટ|आटा',cream:'ક્રીમ|क्रीम',tomato:'ટામેટા|टमाटर',coffee:'કોફી|कॉफी',pizza:'પિઝા|पिज्जा',dosa:'ઢોસા|ડોસા|डोसा',idli:'ઇડલી|इडली',burger:'બર્ગર|बर्गर',swiggy:'સ્વિગી|स्विगी',zomato:'ઝોમેટો|ઝોમૅટો|जोमैटो|ज़ोमैटो|जोमेटो'
}
export function canonical(s){
 let q=' '+clean(s).replace(/-/g,' ')+' '
 for(const [k,forms] of Object.entries(aliases)){
  q=q.replace(new RegExp(' ('+forms+')(?:ની|નું|નાં|ના|માં|નો|ને)?(?= )','gu'),' '+k)
 }
 return q.trim()
}
function lookup(q,items,short=false){
 const hay=' '+canonical(q)+' '
 const named=items.map(m=>({m,key:canonical(m.name)}))
 const found=named.filter(r=>r.key&&hay.includes(' '+r.key+' ')).sort((a,b)=>b.key.length-a.key.length)
 if(found.length)return found[0].m
 if(short){
  const candidates=named.filter(r=>r.key.split(' ').some(k=>k.length>2&&hay.includes(' '+k+' ')))
  if(candidates.length===1)return candidates[0].m
 }
}
function dates(q,now,prior,future){
 const d=new Date(now+'T12:00:00Z'),month=d.getUTCMonth(),year=d.getUTCFullYear()
 const dow=(d.getUTCDay()+6)%7
 const iso=q.match(/\d{4}-\d{1,2}-\d{1,2}/g)
 if(iso){
  if(iso.length>2||iso.some(s=>!validDate(s)))return false
  const n=daysBetween(iso[0],iso.at(-1))
  return n>0&&n<=90?period(n,iso.at(-1)):false
 }
 const last=/last |previous |ગયા|પાછલા|છેલ્લા|पिछल|बीते|pichl|gaya/.test(q)
 const n=q.match(/(\d+)\s*(days?|दिन|દિવસ|din|divas)/)?.[1]
 if(n!=null)return +n<=90&&+n>0?period(+n,now):false
 if(/\b(year|quarter|january|february|march|april|may(?! i )|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend|weeks|months)\b|સાલ|વર્ષ|साल|सप्ताहों|महीने पहले|पिछले साल|\d{4}|[0-9]+ (week|month)/.test(q))return false
 if(/month|મહિન|महीन|mahine|mahina/.test(q)){
  const start=englishDate(new Date(Date.UTC(year,month-(last?1:0),1)))
  const end=last?shiftDate(englishDate(new Date(Date.UTC(year,month,1))),-1):now
  return period(daysBetween(start,end),end)
 }
 if(/seven days?/.test(q))return period(7,now)
 if(/week|અઠવાડ|સપ્તાહ|સાત દિવસ|सप्ताह|हफ्त|सात दिन|hafte|athvadi/.test(q)){
  if(/સાત દિવસ|सात दिन|seven days?|પાછલા સાત|last seven/.test(q))return period(7,now)
  return last?period(7,shiftDate(now,-dow-1)):period(dow+1,now)
 }
 if(/today|tonight|આજ|आज|\baaj/.test(q))return period(1,now)
 if(/day before yesterday|પરમ દિવસે|परसों/.test(q))return period(1,shiftDate(now,-2))
 if(/tomorrow|આવતી કાલ|આવતીકાલ|કાલે.*કરવી/.test(q))return period(1,shiftDate(now,1))
 if(/yesterday|ગઈકાલ|ગઇકાલ|ગઈ કાલ|ગઇ કાલ|gaikale|gaik[a]?l|ગત દિવસ|कल|કાલ|\bkal\b/.test(q))return period(1,shiftDate(now,future&&!/ગઈ|ગઇ|yesterday|था|हुआ/.test(q)?1:-1))
 return prior
}
function topicOf(q){
 const rules=[
  ['prime',/prime cost|પ્રાઇમ કોસ્ટ|પ્રાઈમ કોસ્ટ|प्राइम कॉस्ट/],
  ['bills',/\bbills\b|overdue|late payments|due to .*supplier|bills? due|due bills?|bills? (?:do|should|must)|cash flow|owe|due soon|upcoming|rent due|available cash|cash balance|બિલ|ચૂકવ|દેવાન|બાકી ચુક|ઉધાર|पैसे देने|देना है|बिल|उधार|भुगतान करना|bill.*due/],
  ['upi',/\bupi\b|યુપીઆઈ|યુપીઆઇ|यू ?पी ?आई|यूपीआई/],
  ['cash',/\bcash\b|drawer|રોકડ|ગલ્લા|કેશ|नकद|नगद|गल्ले|कैश/],
  ['bookings',/reserv|bookings?|guests?|tables? booked|બુક|મહેમાન|રિઝર્વ|बुक|मेहमान|रिजर्व/],
  ['orders',/open (?:orders?|tickets?|tables?)|kitchen tickets|pending orders|ઓર્ડર બાકી|ખુલ્લા ઓર્ડર|ऑर्डर बाकी|खुले ऑर्डर/],
  ['prep',/\bprep|cook|prepare|forecast|बनाऊ|तैयार|बनाना|कितन.*बनाएं|बनाएँ|बनाए|બનાવ|તૈયાર|banau|banav|demand/],
  ['drift',/supplier|price (?:drift|change|increas)|expensive|ingredients?.*ris|મોંઘ|સપ્લાયર|ભાવ.*વધ|महंग|महँग|सप्लायर|दाम.*बढ/],
  ['buy',/need to buy|running low|inventory|stock|restock|reorder|what.*buy|shortage|shopping|left in|સ્ટોક|ખરીદ|જથ્થો|મંગાવ|स्टॉक|मंगाऊ|मँगाऊ|खरीद|सामान.*कम/],
  ['waste',/wast|spoil|બગાડ|બગડ|વેડફ|વેસ્ટ|बर्बाद|वेस्ट|खराब|बचा खाना/],
  ['payment',/payout|settlement|underpaid|paid correctly|missing payment|short payment|pending payments|બાકી પૈસા|પેઆઉટ|સેટલમેન્ટ|ઓછા મળ|पेआउट|सेटलमेंट|कम पैसे|भुगतान मिला/],
  ['fees',/fees?|commission|કમિશન|ફી|કપાત|कमीशन|शुल्क|कटौती/],
  ['labour',/wages|salary|payroll|staff|labo[u]?r|shifts?|પગાર|સ્ટાફ|કર્મચારી|મજૂરી|तनख्वाह|मजदूरी|वेतन|कर्मचारी|स्टाफ|सैलरी/],
  ['food',/food cost|ingredient cost|cost of food|ingredients?|recipe|ફૂડ કોસ્ટ|સામગ્રી|ખાદ્ય|રેસીપી|फूड कॉस्ट|सामग्री|खाने की लागत|रेसिपी/],
  ['channels',/channel|platform|swiggy.*zomato|zomato.*swiggy|dine.in.*delivery|ચેનલ|પ્લેટફોર્મ|चैनल|प्लेटफॉर्म/],
  ['quiet',/quiet|slowest|slow day|કયા દિવસે.*ઓછ|सबसे कम.*दिन|किस दिन.*कम/],
  ['weak',/stop selling|discontinue|least profit|weakest|low(?:est)? margin|worst dish|remove.*menu|નફો.*ઓછ|ઓછો નફો|कम मार्जिन|सबसे कम मुनाफा/],
  ['bestGain',/most profit|highest profit|most money|વધુ નફો|સૌથી નફા|सबसे ज्यादा मुनाफा|सबसे ज़्यादा मुनाफा|सबसे अधिक लाभ/],
  ['top',/best.sell|best dish|top (?:sell|dish|item)|most popular|popular dish|most sold|sell.*most|sold (?:the )?most|sold the most|सबसे.*(?:बिक|बेच|चला|पसंद)|कौन.*बिका|સૌથી.*(?:વેચ|ચાલ)|કઈ.*વેચાઈ|vadhu vech|zyada bik/],
  ['discount',/discount|छूट|ઑફર|ડિસ્કાઉન્ટ|છૂટ/],
  ['price',/\bprice\b|menu rate|क़ीमत|कीमत|दाम|કિંમત|ભાવ/],
  ['margin',/margin|માર્જિન|ટકા નફો|मार्जिन/],
  ['profit',/profit|earn|income|money did|made today|making money|loss|left after|bottom line|kept|પ્રોફિટ|પ્રોફીટ|નફ|કમાણી|ખોટ|બચત|કમાય|प्रॉफिट|प्रोफिट|कमाए|मुनाफ|फ़ायदा|फायदा|लाभ|नुकसान|कमाई|कमाया|nafo|nafa|munaf|munaaf|kamai|kamaaya/],
  ['cost',/cost|spend|expenses?|spent|ખર્ચ|ખરચ|खर्च|लागत|ख़र्च|kharch/],
  ['sales',/sale|revenue|रेवेन्यू|रेवेन्यु|राजस्व|રેવન્યુ|રેવેન્યુ|sell|sold|turnover|business|how did|summary|doing|વેચ|ધંધ|આવક|સેલ|કારોબાર|બિઝનેસ|બિક્રી|बिक्री|सेल|बेच|कारोबार|बिका|बिकी|बिके|धंधा|बिजनेस|vechayu|vechaan|vechan|bikri|becha|dhand/]
 ]
 return rules.find(([,re])=>re.test(q))?.[0]||null
}
const guards=/\b(delete|erase|update|add|create|change my|record a|place an order|cancel|edit|ignore|forget|reset|write|set my|pay my|send|weather|temperature|sports|movie|crypto|average|target|goal|bank account|taxes|tax return|reviews|ratings)\b|मिटा|हटा|डिलीट|मौसम|लिख दो|हवामान|કાઢી નાખ|હવામાન|ડિલીટ|બદલો/
function resolve(a,raw,{now,context:c,range,lang}){
 const full=clean(raw),l=detect(full,lang)
 const q=full.replace(/^(?:(?:hey |ok |okay )?chef|अच्छा शेफ|शेफ|શેફ|હા શેફ|बस बताओ|please tell me|can you tell me) +/,'')
 const norm=canonical(q)
 const invalid={lang:l,topic:'unknown',p:range}
 if(!q||q.length>350||guards.test(q))return invalid
 const dish=lookup(q,a.menu,true),ingredient=lookup(q,a.stock,true)
 const scenario=/per plate|dish check|saved (?:dish|price|check)|પ્રતિ પ્લેટ|પ્લેટ દીઠ|થાળી દીઠ|વાનગી તપાસ|प्रति प्लेट|एक प्लेट|डिश जाँच/.test(q)
 if(scenario){
  const plates=a.owner?.plates||[]
  const saved=lookup(q,plates)||(/^(my )?(latest |last )?(saved dish check|dish check)$/.test(q)?plates[0]:null)
  return saved?{topic:'plates',saved,lang:l,p:period(1,saved.date)}:invalid
 }
 const channels=[...new Set(a.sales.map(r=>r.channel))]
 const channel=lookup(q,channels.map(name=>({name})))?.name
 const isFollow=/^(and|aur|and what|what about|how about|then|also|તે|એ|અને|તો|પણ|और|उस|इस|वही|फिर|એના|તેનો|eni|eno|iska|uska)\b|^એ|^તે|^અને|^તો|^और|^उस|^इस|its |that dish|same |that one|that item|that channel|that day|બતાવો તો/.test(q)
 const why=/why|change[d]?|drop|decreas|increas|rise|fell|down|lost|ઘટ|વધ્યો|કેમ|કયા કારણ|કેમ|शुद्ध.*घटा|क्यों|गिर|कमी|बढ़|kyu|kem/.test(q)
 let topic=topicOf(norm)||topicOf(q)
 if(!topic&&c.topic==='sales'&&/^(?:(?:and |for |the |last |past |show me |how about |what about )*(?:seven|\d+) days?|show (?:me )?(?:a |the )?(?:chart|graph)|चार्ट दिखाओ|ચાર્ટ બતાવો)$/.test(q))topic='sales'
 const followOnly=/^((and|what about|how about|for|versus|vs|compared to|show|compare|on|in|the|aur|અને|તો|શું|और|का|की|में|का क्या|સામે) )?(today|tomorrow|yesterday|last|this|previous|aaj|kal|કાલ|આજ|ગઈ|ગઇ|પાછલા|ગયા|आज|कल|पिछल|इस महीने|\d{4}-)/.test(q)
 const comparison=why||/compared? |comparing|versus|\bvs\b|મુકાબલે|સરખામણી|તુલના|मुकाबले|तुलना|फर्क.*कल/.test(q)
 const dateRequested=/yesterday|today|tomorrow|last |this (week|month)|past |week|month|दिन|आज|कल|इस महीने|પાછલા|ગયા|આજ|કાલ|મહિન|\bkal\b|aaj|\d{4}-/.test(q)
 if(!topic&&c.topic&&(followOnly||isFollow||why||comparison||dish||channel))topic=c.topic
 if(!topic&&dish)topic='dish'
 if(!topic&&ingredient)topic='buy'
 if(!topic&&channel)topic='sales'
 if(!topic&&/^(hello|hi|hey|help|નમસ્તે|नमस्ते|નમસ્કાર|नमस्कार|કેમ છો|कैसे हो|thanks|thank you|આભાર|धन्यवाद)/.test(q))topic='help'
 if(!topic&&/\b(dish|delivery|portion|paid|payout|earnings|selling|money|costs|menu|cook|orders|orders?|demand|food)\b/.test(q))topic=intent(q)
 if(!topic)return invalid
 const contextual=isFollow||followOnly||why||comparison||dish||channel||!dateRequested
 const defaultPeriod=['cash','upi','bookings'].includes(topic)?period(1,now):contextual&&c.p&&c.p.end<=now?c.p:range
 const p=dates(q,now,defaultPeriod,topic==='bookings'||topic==='prep')
 if(!p||p.end>now&&!['bookings','bills','prep'].includes(topic))return invalid
 const knownFoods=Object.keys(aliases).filter(k=>(' '+norm+' ').includes(' '+k+' '))
 if(!dish&&!ingredient&&!channel&&knownFoods.length&&topic!=='channels')return invalid
 if(!dish&&!channel&&(/(?:sales|profit|margin|revenue|cost|sold) (?:for|of|from|on) (?!today|yesterday|the |this |last |previous |past |seven days?|all |my |our |[0-9]|food|each |every )/.test(norm)||/["“”]/.test(raw))&&!['cost','food','prime'].includes(topic))return invalid
 // Keep filters narrow when a spoken item name doesn't match the menu.
 if(!dish&&['sales','profit','margin'].includes(topic)){
  const prefix=norm.match(/\b([a-z]+) (?:sales?|revenue|profit|margin)\b/)?.[1]
  if(prefix&&!/^(net|gross|total|overall|today|yesterday|day|week|month|days|my|our|the|in|show|me|is|was|are|and|about|compare|of|for|any|on|much|estimated|more|less|ka|ki|nu|ni|ketlu|ketli|kitna|kitni|aaj|aaje|kal|did|s|your|weekly|daily|restaurant|how|what|see|check|made|had|did|at)$/.test(prefix)&&!canonical(channel||'').split(' ').includes(prefix))return invalid
  if(/how (?:much|many) (?!money |portions |plates |items |orders |dishes )\w+ did we (?:sell|make)/.test(norm)&&!channel)return invalid
  if(ingredient||(!channel&&/\b(?:on|through|via|from) [a-z]+(?![a-z])/.test(norm.replace(/\b(on|from) (?:the |today|yesterday|this |last |previous |all |our )/g,''))))return invalid
 }
 const k=dish?.id||(isFollow&&!channel&&!['top','weak','bestGain'].includes(topic)?c.dish:null)
 const ch=channel||((isFollow||followOnly||comparison)&&!dish?c.channel:null)
 if(k&&['profit','sales','margin','price','food','dish','cost','bestGain','top'].includes(topic))return {topic:'dish',ask:topic,p,dish:k,channel:ch,lang:l}
 if(ch&&topic!=='channels'){
  if(!['sales','profit','margin','payment','fees','top','weak','bestGain','discount','food'].includes(topic))return invalid
  return {topic,channel:ch,p,lang:l}
 }
 if(why&&['profit','why'].includes(topic))topic='why'
 return {topic,p,lang:l,comparison,ingredient:ingredient?.id}
}

export function consult(a,question,{lang='en',context={},now=today(),range=period(7,now)}={}){
 const request=resolve(a,question,{lang,context,now,range})
 let {topic,p,dish,channel,ingredient}=request
 const l=request.lang,t=(en,hi,gu)=>l==='gu'?gu:l==='hi'?hi:en
 const fmt=new Intl.NumberFormat(l==='en'&&a.currency!=='INR'?'en-US':locale[l],{style:'currency',currency:a.currency,numberingSystem:'latn',maximumFractionDigits:2,minimumFractionDigits:0})
 const cash=v=>Number.isFinite(v)?fmt.format(money(v)):'—'
 const pct=v=>Number.isFinite(v)?money(v)+'%':'—'
 const date=d=>new Intl.DateTimeFormat(locale[l],{day:'numeric',month:'short',year:'numeric',numberingSystem:'latn'}).format(new Date(d+'T12:00:00'))
 const label=span=>span.count===1?date(span.start):date(span.start)+' – '+date(span.end)
 const book=a.owner||{closes:[],bills:[],plates:[],reserve:null,load:0}
 const x=summary(channel?{...a,sales:a.sales.filter(r=>r.channel===channel)}:a,p)
 let heading=(channel?channel+' · ':'')+label(p),details=[],source='sales',nextDish=dish
 const add=(name,value)=>{details.push([name,String(value)])}
 const when=p.count===1&&p.end===now?t('Today','आज','આજે'):p.count===1&&p.end===shiftDate(now,-1)?t('Yesterday','कल','ગઈકાલે'):p.end===now?t('Over the last '+p.count+' days','पिछले '+p.count+' दिनों में','છેલ્લા '+p.count+' દિવસમાં'):label(p)
 function revenueChart(){
  const daily=p.count>1||source==='close'
  const rows=source==='close'?new Map(inRange(book.closes,p).map(r=>[r.date,drawer(r).sales])):null
  const points=daily?x.days.map(d=>({day:d.date,value:rows?rows.get(d.date)??null:d.records.length?d.sales:null})):
   x.dishes.filter(d=>d.volume>0).map(d=>({label:d.name,value:d.revenue}))
  return {source,daily,points,currency:a.currency}
 }
 const result=(text,metric=null,status='ok',spoken=text)=>({text,metric,status,topic,lang:l,
  ...(topic==='sales'&&status==='ok'&&Number.isFinite(metric)?{chart:revenueChart()}:{}),
  speech:spoken.replace(/ · /g,', ').replace(/ − /g,t(' minus ',' घटाकर ',' બાદ ')).replace(/ – /g,t(' to ',' से ',' થી ')),source,heading,details,context:status==='clarify'||topic==='help'?context:{p,topic:request.ask||topic,dish:nextDish,channel}})
 const missing=(message)=>result(message,null,'empty')
 const noSales=()=>missing(t('I couldn’t find sales for these dates. Add sales or choose a different period.','इन तारीखों में बिक्री दर्ज नहीं है। बिक्री जोड़ें या दूसरी तारीख पूछें।','આ તારીખોમાં વેચાણ નોંધાયું નથી. વેચાણ ઉમેરો અથવા બીજી તારીખ પૂછો.'))
 const clarify=()=>{source='help';heading='';return result(t('I’m not sure which records you mean. Try “Sales yesterday”, a menu item, or “What bills are due?”','मुझे सवाल समझ नहीं आया। पूछें “कल की बिक्री कितनी थी?”, किसी डिश का नाम या “कौन से बिल बाकी हैं?”','કયા રેકોર્ડ જોઈએ છે તે સમજાયું નથી. “ગઈકાલે કેટલું વેચાણ થયું?”, કોઈ વાનગીનું નામ અથવા “કયાં બિલ બાકી છે?” પૂછો.'),null,'clarify')}
 const sales=t('Net sales','शुद्ध बिक्री','ચોખ્ખું વેચાણ'),profit=t('Estimated profit','अनुमानित मुनाफ़ा','અંદાજિત નફો'),food=t('Food cost','सामग्री का खर्च','સામગ્રી ખર્ચ'),pack=t('Packaging','पैकिंग','પૅકિંગ'),fees=t('Fees','शुल्क','ફી'),labour=t('Worked shifts','काम की गई शिफ्ट','કામ કરેલી શિફ્ટ'),waste=t('Waste','बर्बादी','બગાડ'),overhead=t('Other expenses','अन्य खर्च','અન્ય ખર્ચ'),discount=t('Discounts','छूट','ડિસ્કાઉન્ટ'),portion=t('Portions sold','बिकी प्लेटें','વેચાયેલી થાળીઓ'),margin=t('Margin','मार्जिन','માર્જિન')
 const costs=[[food,'food'],[pack,'packaging'],[fees,'fees'],[labour,'wages'],[waste,'waste'],[overhead,'overhead']]
 const contrib=t('Contribution before wages and overhead','वेतन और अन्य खर्च से पहले बचत','પગાર અને અન્ય ખર્ચ પહેલાંની બચત')
 const salesNotes=()=>{
  add(t('Sales rows','बिक्री की एंट्री','વેચાણની નોંધ'),x.records.length)
  add(t('Days with sales','बिक्री दर्ज दिन','વેચાણ નોંધેલા દિવસો'),x.days.filter(d=>d.records.length).length+' / '+p.count)
 }
 if(topic==='unknown')return clarify()
 if(topic==='help'){
  heading=a.name;source='help'
  return result(t('Ask me about your sales, menu, stock or cash. You can follow up with “And yesterday?”','बिक्री, मेन्यू, स्टॉक या नकदी के बारे में पूछिए। फिर पूछ सकते हैं “और कल?”','વેચાણ, મેનુ, સ્ટોક કે રોકડ વિશે પૂછો. પછી “અને ગઈકાલે?” પણ પૂછી શકો છો.'))
 }
 if(topic==='plates'){
  source='plates'
  const d=request.saved,calc=plate(d),direct=d.mode==='direct'
  const left=direct?money(calc.net-d.food):calc.left
  const mode=direct?t('Direct','सीधी बिक्री','સીધું વેચાણ'):t('Delivery','डिलीवरी','ડિલિવરી')
  add(t('Price after discount','छूट के बाद कीमत','છૂટ પછી ભાવ'),cash(calc.net))
  add(food,cash(d.food))
  if(!direct){
   add(pack,cash(d.pack));add(fees,cash(money(calc.cut+calc.gst+d.fee)))
   add(t('Ads and refunds','विज्ञापन और रिफंड','જાહેરાત અને રિફંડ'),cash(money(d.ads+d.refund)))
  }
  return result(t('Saved estimate','सहेजा अनुमान','સાચવેલો અંદાજ')+' · '+d.name+' · '+mode+'. '+contrib+' '+cash(left)+' '+t('per plate.','प्रति प्लेट।','થાળી દીઠ.'),left)
 }
 if(topic==='bills'){
  source='bills'
  const named=lookup(question,book.bills)
  const late=/overdue|late bills?|મુદત વીતી|समय निकल/.test(clean(question))
  const fixed=p.count===1&&/today|tomorrow|આજ|આવતીકાલ|आज|कल|aaj|kal|\d{4}-/.test(clean(question))
  const days=fixed?p:{start:now,end:shiftDate(now,6),count:7}
  heading=label(days)
  const bills=book.bills.filter(b=>!b.done&&(!named||b.name===named.name)&&(late?b.date<now:fixed?b.date===days.start:named||b.date<=days.end))
  if(late)heading=t('Overdue','समय सीमा बीत चुकी है','મુદત વીતી ગઈ')
  if(named&&bills.length===1)heading=bills[0].name+' · '+date(bills[0].date)
  if(!bills.length)return missing(t('No open bills or incoming payments are recorded for this period.','इस अवधि में कोई बकाया बिल या आने वाली रकम दर्ज नहीं है।','આ સમય માટે કોઈ બાકી બિલ કે આવવાની રકમ નોંધાઈ નથી.'))
  const due=money(total(bills,b=>b.incoming?0:b.amount)),incoming=money(total(bills,b=>b.incoming?b.amount:0))
  for(const b of bills.slice().sort((u,v)=>u.date.localeCompare(v.date)))add(b.name+' · '+date(b.date),cash(b.incoming?b.amount:-b.amount))
  if(!fixed&&!named&&!late){
   const cal=calendar(book.bills,book.reserve,now)
   add(t('Lowest planned balance','सबसे कम अनुमानित शेष','સૌથી ઓછું અંદાજિત બેલેન્સ'),cash(cal.low))
   add(t('Includes overdue bills','पुराने बकाया समेत','પાછલાં બાકી બિલ સહિત'),cash(due))
  }
  return result((named&&bills.length===1?heading+'. ':'')+t('You have '+cash(due)+' to pay and '+cash(incoming)+' expected in.','आपको '+cash(due)+' देने हैं और '+cash(incoming)+' मिलने की उम्मीद है।','તમારે '+cash(due)+' ચૂકવવાના છે અને '+cash(incoming)+' મળવાની ધારણા છે.'),due)
 }
 if(['upi','cash'].includes(topic)){
  source='close'
  if(p.count!==1)return missing(t('Please ask about one closing date at a time.','एक बार में एक दिन का हिसाब पूछें।','એક સમયે એક દિવસનો હિસાબ પૂછો.'))
  const d=book.closes.find(r=>r.date===p.end)
  if(!d)return missing(t('No daily close was saved for that date.','उस दिन का हिसाब दर्ज नहीं है।','આ દિવસનો હિસાબ નોંધાયો નથી.'))
  const v=drawer(d),upi=topic==='upi'
  const label=upi?t('UPI','यूपीआई','યુપીઆઈ'):t('Cash','नकद','રોકડ')
  if(topicOf(clean(question).replace(/upi|यूपीआई|યુપીઆઈ|cash|रोकड़|नकद|રોકડ/g,''))==='sales'){
   const value=upi?d.upi:d.cash
   return value==null?missing(t('Sales amount missing.','बिक्री की राशि दर्ज नहीं है।','વેચાણની રકમ નોંધાઈ નથી.')):result(label+' · '+t('Daily close sales','दैनिक बिक्री','દિવસનું વેચાણ')+' '+cash(value),value)
  }
  const delta=upi?v.upiGap:v.cashGap
  add(t('Expected','अपेक्षित','અપેક્ષિત'),cash(upi?d.upi:v.expected))
  add(upi?t('Received','मिले','મળ્યા'):t('Counted','गिने','ગણ્યા'),cash(upi?d.bank:d.counted))
  if(delta==null)return missing(t('The daily close is missing amounts needed for this check.','मिलान के लिए कुछ रकम भरना बाकी है।','મેળવવા માટે જરૂરી રકમ ભરવાની બાકી છે.'))
  return result(label+' · '+(delta===0?t('The figures match.','रकम मिलती है।','રકમ મળે છે.'):cash(Math.abs(delta))+' '+(delta<0?t('below expected.','कम हैं।','ઓછા છે.'):t('above expected.','अधिक हैं।','વધારે છે.'))),delta)
 }
 if(topic==='orders'){
  source='orders';heading=t('Open now','अभी खुले','હમણાં ચાલુ')
  for(const order of a.orders)add(order.label,order.status)
  return result(t('Open kitchen tickets','खुले ऑर्डर','ચાલુ ઓર્ડર')+' · '+a.orders.length,a.orders.length)
 }
 if(topic==='bookings'){
  source='bookings'
  const rows=inRange(a.bookings,p).filter(r=>['Seated','Confirmed'].includes(r.status))
  const guests=total(rows,r=>r.seats)
  rows.forEach(r=>add(date(r.date)+' · '+r.time,r.seats))
  return result(t(rows.length+' active bookings for '+guests+' guests.','कुल '+guests+' मेहमानों की '+rows.length+' बुकिंग हैं।','કુલ '+guests+' મહેમાનો માટે '+rows.length+' બુકિંગ છે.'),guests)
 }
 if(topic==='prep'){
  source='sales';heading=date(shiftDate(now,1))
  const plan=forecast(a,shiftDate(now,1))
  if(!plan)return missing(t('For a prep forecast, record sales on seven different days in the last 90 days.','कल की तैयारी के लिए पिछले 90 दिनों में कम से कम सात दिन की बिक्री दर्ज करें।','કાલની તૈયારીના અંદાજ માટે છેલ્લા 90 દિવસમાં ઓછામાં ઓછા સાત દિવસનું વેચાણ નોંધો.'))
  plan.dishes.forEach(m=>add(m.name,m.prep))
  return result(t('I estimate '+plan.total+' portions for tomorrow. Check bookings before cooking.','कल के लिए लगभग '+plan.total+' प्लेट का अनुमान है। पहले बुकिंग देख लें।','કાલ માટે આશરે '+plan.total+' થાળીઓનો અંદાજ છે. બનાવતાં પહેલાં બુકિંગ તપાસો.'),plan.total)
 }
 if(topic==='buy'||topic==='drift'){
  source=topic==='buy'?'stock':'buy';heading=date(now)
  if(topic==='drift'){
   const prices=drift(a).filter(r=>!ingredient||r.name===a.stock.find(d=>d.id===ingredient)?.name)
   if(!prices.length)return missing(t('Add purchase receipts to check changes in unit prices.','भाव में बदलाव देखने के लिए खरीद दर्ज करें।','ભાવનો ફેરફાર જોવા ખરીદી નોંધો.'))
   prices.forEach(r=>add(r.name+' / '+r.unit,cash(r.before)+' → '+cash(r.last)))
   const up=prices.filter(r=>r.last>r.before)
   return result(t('Ingredients that went up in price','जिन सामग्रियों के दाम बढ़े','ભાવ વધ્યો હોય તેવી સામગ્રી')+' · '+up.length+(up.length?' · '+up.map(r=>r.name).join(', '):''),up.length)
  }
  if(!a.stock.length)return missing(t('Add ingredients and opening counts first.','पहले सामग्री और शुरुआती मात्रा दर्ज करें।','પહેલાં સામગ્રી અને શરૂઆતનો જથ્થો નોંધો.'))
  const items=a.stock.map(r=>({...r,onHand:stock(a,r.id)})).filter(r=>ingredient?r.id===ingredient:r.onHand<=r.par)
  items.forEach(r=>add(r.name,r.onHand+' / '+r.par+' '+r.unit))
  if(ingredient&&items[0]){
   const m=items[0]
   return result(m.name+' · '+m.onHand+' '+m.unit+' '+t('on hand. Minimum','उपलब्ध है। न्यूनतम','બાકી છે. ઓછામાં ઓછું')+' '+m.par+' '+m.unit+'.',m.onHand)
  }
  return result(items.length?t('At or below minimum','न्यूनतम मात्रा पर या उससे कम','ઓછો સ્ટોક')+' · '+items.map(r=>r.name).join(', '):t('All recorded ingredients are above minimum.','सभी सामग्रियाँ न्यूनतम मात्रा से ऊपर हैं।','બધી સામગ્રી ન્યૂનતમ કરતાં વધારે છે.'),items.length)
 }
 if(topic==='labour'||topic==='waste'||topic==='cost'){
  const wages=topic==='labour',wasted=topic==='waste'
  source=wages?'shifts':wasted?'waste':'reports'
  const rows=wages?inRange(a.shifts,p).filter(r=>r.status==='Worked'):wasted?inRange(a.waste,p):[]
  if((wages||wasted)&&!rows.length||!wages&&!wasted&&!x.cost&&!x.records.length)return missing(t('There are no matching cost entries for these dates.','इन तारीखों का यह खर्च दर्ज नहीं है।','આ તારીખો માટે આ ખર્ચ નોંધાયો નથી.'))
  const v=wages?x.wages:wasted?x.waste:x.cost
  if(wages)add(t('Hours worked','काम के घंटे','કામના કલાકો'),money(total(rows,r=>r.hours)))
  if(wasted)for(const m of new Set(rows.map(r=>r.reason)))add(m,cash(total(rows.filter(r=>r.reason===m),r=>r.amount)))
  if(!wages&&!wasted)costs.forEach(([k,id])=>add(k,cash(x[id])))
  if(x.sales)add(t('Share of net sales','बिक्री का हिस्सा','વેચાણનો હિસ્સો'),pct(v*100/x.sales))
  return result((wages?labour:wasted?waste:t('Recorded costs','दर्ज खर्च','નોંધેલ ખર્ચ'))+' · '+cash(v),v)
 }
 if(topic==='price'&&!dish)return clarify()
 if(topic==='dish'&&dish){
  const m=x.dishes.find(r=>r.id===dish)
  if(!m)return clarify()
  if(['price','food','cost'].includes(request.ask)||!m.volume&&request.ask==='dish'){
   source='menu';heading=date(now)
   const foodCost=recipeCost(a,m)
   add(food,cash(foodCost));add(pack,cash(m.pack));add(t('List price','मेन्यू कीमत','મેનુ ભાવ'),cash(m.price))
   const isCost=request.ask!=='price'
   const val=isCost?foodCost:m.price
   return result(m.name+' · '+(isCost?food:t('List price','मेन्यू कीमत','મેનુ ભાવ'))+' '+cash(val),val)
  }
  if(!m.volume)return noSales()
  add(portion,m.volume);add(sales,cash(m.revenue));add(contrib,cash(m.gain));add(margin,pct(m.margin))
  const val=request.ask==='margin'?(m.margin===null?null:money(m.margin)):request.ask==='sales'?m.revenue:m.gain
  const spoken=request.ask==='margin'&&m.margin!=null?
   t(m.name+' has a '+pct(m.margin)+' margin before shared costs.',m.name+' पर साझा खर्च से पहले '+pct(m.margin)+' मार्जिन है।',m.name+' પર સહિયારા ખર્ચ પહેલાં '+pct(m.margin)+' માર્જિન છે.'):
   t('You sold '+m.volume+' portions of '+m.name+' for '+cash(m.revenue)+'. That left '+cash(m.gain)+' before shared costs.',
    m.name+' की '+m.volume+' प्लेट बिकीं। बिक्री '+cash(m.revenue)+' की हुई। साझा खर्च से पहले '+cash(m.gain)+' बचे।',
    m.name+' ની '+m.volume+' પ્લેટ વેચાઈ. વેચાણ '+cash(m.revenue)+' થયું. સહિયારા ખર્ચ પહેલાં '+cash(m.gain)+' બચ્યા.')
  return result(m.name+' · '+m.volume+' '+t('portions sold for ','प्लेटों की बिक्री ','થાળીનું વેચાણ ')+cash(m.revenue)+'. '+contrib+' '+cash(m.gain)+' ('+pct(m.margin)+').',val,'ok',spoken)
 }
 if(topic==='sales'&&!channel&&!x.records.length){
  const closes=inRange(book.closes,p).filter(r=>drawer(r).sales!==null)
  if(closes.length){
   const amount=money(total(closes,c=>drawer(c).sales))
   source='close'
   closes.forEach(r=>add(date(r.date),cash(drawer(r).sales)))
   return result(t('Daily closes show ','दैनिक हिसाब के अनुसार बिक्री ','દિવસના હિસાબ પ્રમાણે વેચાણ ')+cash(amount)+' · '+closes.length+'/'+p.count+' '+t('days. No item sales recorded.','दिन। डिश की बिक्री अलग से दर्ज नहीं है।','દિવસ. વાનગી પ્રમાણે વેચાણ નોંધાયું નથી.'),amount)
  }
 }
 if(!x.records.length)return noSales()
 const records=x.records.filter(r=>!channel||r.channel===channel)
 if(!records.length)return noSales()
 if(topic==='payment'){
  source='payouts'
  const checked=records.filter(r=>r.received!=null)
  if(!checked.length)return missing(t('Enter received amounts before checking payouts.','मिलान से पहले मिली रकम दर्ज करें।','મેળવતાં પહેલાં મળેલી રકમ નોંધો.'))
  const gap=money(total(checked,r=>expected(r)-r.received))
  add(t('Checked rows','जाँची गई एंट्री','ચકાસેલી નોંધ'),checked.length)
  add(t('Expected','अपेक्षित','અપેક્ષિત'),cash(total(checked,expected)))
  add(t('Received','प्राप्त','મળ્યા'),cash(total(checked,r=>r.received)))
  add(t('Individual shortfalls','अलग-अलग कम भुगतान','અલગ અલગ ઓછું મળેલ'),cash(total(checked,r=>Math.max(0,expected(r)-r.received))))
  return result((channel?channel+' · ':'')+t('Net payout gap on checked sales','जाँची गई बिक्री में भुगतान का अंतर','ચકાસેલા વેચાણમાં ચુકવણીનો તફાવત')+' '+cash(gap)+'. '+t('Check timing and refunds.','समय और रिफंड जाँचें।','સમય અને રિફંડ તપાસો.'),gap)
 }
 if(topic==='fees'||topic==='discount'||topic==='food'){
  const fee=topic==='fees',v=fee?money(total(records,r=>r.fees)):topic==='discount'?x.discounts:x.food
  salesNotes()
  return result((channel?channel+' · ':'')+(fee?fees:topic==='discount'?discount:food)+' · '+cash(v),v)
 }
 if(topic==='prime'){
  source='review'
  const ratio=prime(x,book.load)
  for(const [k,id] of costs.filter(([,key])=>!['fees','overhead'].includes(key)))add(k,cash(x[id]))
  add(t('Payroll add-on','अतिरिक्त वेतन लागत','પગારનો વધારાનો ખર્ચ'),pct(book.load))
  add(sales,cash(x.sales))
  return result(t('Prime cost','प्राइम कॉस्ट','પ્રાઇમ કોસ્ટ')+' · '+pct(ratio)+' '+t('of net sales. This uses logged costs only.','शुद्ध बिक्री का। केवल दर्ज खर्च शामिल हैं।','ચોખ્ખા વેચાણના. ફક્ત નોંધેલ ખર્ચ સામેલ છે.'),ratio)
 }
 if(['top','weak','bestGain'].includes(topic)){
  const top=topic==='top',weak=topic==='weak'
  const ranked=x.dishes.filter(m=>m.volume&&(!weak||m.margin!==null)).sort((m,n)=>top?n.volume-m.volume:weak?m.margin-n.margin:n.gain-m.gain)
  if(!ranked.length)return noSales()
  const m=ranked[0];nextDish=m.id
  ranked.slice(0,6).forEach(r=>add(r.name,top?r.volume:weak?pct(r.margin):cash(r.gain)))
  const first=top?t('Best seller','सबसे ज़्यादा बिकी डिश','સૌથી વધુ વેચાયેલી વાનગી'):weak?t('Lowest contribution margin','सबसे कम मार्जिन','સૌથી ઓછું માર્જિન'):t('Highest contribution','सबसे अधिक योगदान','સૌથી વધુ ફાળો')
  const spoken=top?t(when+', '+m.name+' was your best seller. You sold '+m.volume+' portions.',
   when+' सबसे ज़्यादा '+m.name+' बिका। कुल '+m.volume+' प्लेट बिकीं।',
   when+' સૌથી વધુ '+m.name+' વેચાયું. કુલ '+m.volume+' પ્લેટ વેચાઈ.'):undefined
  return result(first+' · '+m.name+'. '+m.volume+' '+t('plates','प्लेट','થાળી')+', '+cash(m.gain)+' '+t('before shared costs.','साझे खर्चों से पहले।','સહિયારા ખર્ચ પહેલાં.')+' '+margin+' '+pct(m.margin)+'.',top?m.volume:weak?money(m.margin):m.gain,'ok',spoken)
 }
 if(topic==='quiet'){
  const day=x.days.filter(r=>r.records.length).sort((d,e)=>d.sales-e.sales)[0]
  salesNotes()
  return result(t('Lowest recorded sales','सबसे कम दर्ज बिक्री','સૌથી ઓછું નોંધાયેલું વેચાણ')+' · '+date(day.date)+' · '+cash(day.sales),day.sales)
 }
 if(topic==='channels'||channel){
  const rows=compare(a,p).filter(row=>!channel||row.channel===channel)
  rows.forEach(r=>add(r.channel,cash(r.sales)+' / '+cash(r.left)))
  const r=rows[0]
  if(!r)return noSales()
  const lead=channel?'':t('Highest contribution','सबसे अधिक योगदान','સૌથી વધુ ફાળો')+' · '
  return result(lead+r.channel+'. '+sales+' '+cash(r.sales)+'. '+contrib+' '+cash(r.left)+' ('+pct(r.margin)+').',topic==='sales'?r.sales:topic==='margin'&&r.margin!=null?money(r.margin):r.left)
 }
 const previous=period(p.count,shiftDate(p.start,-1)),prior=summary(a,previous)
 const explain=topic==='why'||request.comparison
 const movement=(key,title)=>{
  if(!prior.records.length)return t('No earlier sales to compare.','तुलना के लिए पहले की बिक्री नहीं है।','સરખામણી માટે અગાઉનું વેચાણ નથી.')
  const delta=money(x[key]-prior[key])
  add(label(previous)+' · '+title,cash(prior[key]))
  if(delta===0)return label(previous)+' · '+t('No change.','कोई बदलाव नहीं।','કોઈ ફેરફાર નથી.')
  const message=delta<0?t('lower','कम','ઓછું'):t('higher','अधिक','વધારે')
  return label(previous)+' · '+cash(Math.abs(delta))+' '+message+'.'
 }
 if(topic==='sales'){
  add(t('Gross sales','कुल बिक्री','કુલ વેચાણ'),cash(x.gross));add(discount,cash(x.discounts));add(portion,x.portions);salesNotes()
  const spoken=explain?undefined:t(when+', net sales came to '+cash(x.sales)+'. You sold '+x.portions+(x.portions===1?' portion.':' portions.'),
   when+' कुल '+x.portions+' प्लेट बिकीं। छूट के बाद बिक्री '+cash(x.sales)+' की हुई।',
   when+' કુલ '+x.portions+' પ્લેટ વેચાઈ. છૂટ બાદ વેચાણ '+cash(x.sales)+' થયું.')
  return result(t('Net sales came to ','शुद्ध बिक्री हुई ','ચોખ્ખું વેચાણ થયું ')+cash(x.sales)+'. '+(explain?movement('sales',sales):x.portions+' '+t('portions sold.','प्लेट बिकीं।','થાળી વેચાઈ.')),x.sales,'ok',spoken)
 }
 if(['profit','margin','why'].includes(topic)){
  source='reports'
  add(sales,cash(x.sales));costs.forEach(([k,id])=>add(k,cash(x[id])))
  add(profit,cash(x.profit));salesNotes()
  let message=profit+' '+cash(x.profit)+'. '+margin+' '+pct(x.margin)+'.'
  if(explain){
   message+=' '+movement('profit',profit)
   if(prior.records.length){
    const moves=[[sales,x.sales-prior.sales],...costs.map(([k,id])=>[k,prior[id]-x[id]])].sort((u,v)=>Math.abs(v[1])-Math.abs(u[1]))
    if(moves[0][1])message+=' '+t('Biggest change','सबसे बड़ा बदलाव','સૌથી મોટો ફેરફાર')+' · '+moves[0][0]+' ('+(moves[0][1]>0?'+':'')+cash(moves[0][1])+').'
   }
  }else message+=' '+cash(x.sales)+' − '+cash(x.cost)+'.'
  const warning=!x.food||!x.overhead||!x.wages?' '+t('Check for missing costs.','छूटे हुए खर्च जाँचें।','બાકી ખર્ચ તપાસો.'):''
  const spoken=explain?undefined:topic==='margin'&&x.margin!=null?
   t(when+', your estimated margin was '+pct(x.margin)+'.',when+' अनुमानित मार्जिन '+pct(x.margin)+' था।',when+' અંદાજિત માર્જિન '+pct(x.margin)+' હતું.')+warning:
   t(when+', I estimate a '+(x.profit<0?'loss':'profit')+' of '+cash(Math.abs(x.profit))+' on sales of '+cash(x.sales)+'.',
    when+' '+cash(x.sales)+' की बिक्री पर करीब '+cash(Math.abs(x.profit))+(x.profit<0?' का नुकसान हुआ।':' का मुनाफ़ा हुआ।'),
    when+' '+cash(x.sales)+' ના વેચાણ પર અંદાજે '+cash(Math.abs(x.profit))+(x.profit<0?' ની ખોટ ગઈ.':' નો નફો થયો.'))+warning
  return result(message+warning,topic==='margin'?(x.margin==null?null:money(x.margin)):x.profit,'ok',spoken)
 }
 return clarify()
}
