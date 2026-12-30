// Local example-based intent retrieval. Only a known calculation can supply a number.
const samples={
 prime:['prime cost','what is prime cost','prime cost percentage'],
 drift:['price drift','supplier prices','what got more expensive','price increases','which ingredients cost more'],
 channels:['compare channel margin','margin by delivery channel','compare channels','where should I sell','compare swiggy and zomato'],
 profit:['profit','why did my profit change','sales up earning less','why are costs rising despite higher revenue','what is left','losing money','income','margin','how did we do','what are my costs','profitability'],
 sales:['sales','net sales','how many portions sold','what is the revenue','turnover','sales by channel','which delivery platform earns most','channel comparison'],
 top:['best seller','top dish','most popular menu item','most sold','which dish sells most','best selling dish','highest sales dish'],
 weak:['which dish to remove','which dish to discontinue','weakest dish','least profitable menu item','low margin dishes','worst dish','menu prices'],
 quiet:['which day slowest','weakest day','slow day','slowest weekday','when is quiet','worst day','close on weekdays'],
 prep:['what to prep tomorrow','how much to prepare','portions forecast','cook tomorrow','tomorrow demand','predict orders','how much food should I cook'],
 buy:['need more ingredients','stock','inventory','reorder','shopping list','what should I buy','running low','what to order from supplier','restock'],
 payment:['delivery payment','payout','swiggy paid correctly','zomato pay me','settlement gap','underpaid','missing money','delivery fees','commission','deductions','short payment'],
 labour:['staff','labour cost','labor cost','wages','payroll','worked shifts','staff spending','scheduled hours'],
 waste:['food waste','wastage','wasted ingredients','spoilage','reduce waste','how much discarded'],
 bookings:['reservations','bookings today','guests booked','no shows','tables booked','covers']
}
const words=s=>[...new Set((s.toLowerCase().match(/[a-z]+/g)||[]).filter(w=>!('a i you am my we our is to do did about the are more and was by how much why should of for which what on from me in many has have'.split(' ').includes(w))).map(w=>w.replace(/s$/,'')))]
const docs=Object.entries(samples).flatMap(([k,list])=>list.map(s=>[k,words(s)]))
const idf=w=>1+Math.log((docs.length+1)/(1+docs.filter(([,list])=>list.includes(w)).length))
const magnitude=list=>Math.sqrt(list.reduce((v,w)=>v+idf(w)**2,0))
export function intent(query){
 const v=words(query).slice(0,32)
 const len=magnitude(v)
 let best=.29,topic=null
 for(const [key,list] of docs){
  const sim=list.reduce((value,w)=>value+(v.includes(w)?idf(w)**2:0),0)/(len*magnitude(list))
  if(sim>best){best=sim;topic=key}
 }
 return topic
}
