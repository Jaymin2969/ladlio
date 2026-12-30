// Each bar has a text equivalent, including dates where no activity was entered.
export function revenueView({chart,lang,metric},esc){
 if(!chart)return ''
 const {daily,points,source,currency}=chart
 const t=(en,hi,gu)=>lang==='gu'?gu:lang==='hi'?hi:en
 const locale=lang+'-IN'
 const fmt=new Intl.NumberFormat(locale,{style:'currency',currency,maximumFractionDigits:2,minimumFractionDigits:0})
 const date=new Intl.DateTimeFormat(locale,{day:'numeric',month:'short'})
 const missing=t('No record','दर्ज नहीं','નોંધ નથી')
 const title=source==='close'?t('Daily close','दैनिक हिसाब','દૈનિક હિસાબ'):t('Net revenue','शुद्ध बिक्री','ચોખ્ખું વેચાણ')
 const max=points.reduce((v,p)=>Math.max(v,p.value||0),0)
 const detail=points.map(({day,label,value})=>[day?date.format(new Date(day+'T12:00:00')):label,value])
 const chartTitle=daily?t('By day','दिन के अनुसार','દિવસ પ્રમાણે'):t('By dish','डिश के अनुसार','વાનગી પ્રમાણે')
 const rows=detail.map(([key,v])=>`<div class="revLine"><span>${esc(key)}</span><i aria-hidden="true" class="${v===null?'revNone':''}"><b style="width:${v&&max?100*v/max:0}%"></b></i><strong>${v===null?missing:fmt.format(v)}</strong></div>`)
 return `<figure class="revCard"><figcaption><span>${title}<strong>${fmt.format(metric)}</strong></span><span>${chartTitle}</span></figcaption>
 ${rows.slice(0,7).join('')}${rows.length>7?`<details><summary>${t('Show remaining','बाकी दिखाएँ','બાકીના બતાવો')} (${rows.length-7})</summary>${rows.slice(7).join('')}</details>`:''}</figure>`
}
