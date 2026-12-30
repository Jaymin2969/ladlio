function curve(points){
 let path='M'+points[0].join(',')
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i],[u,v]=points[i-1],mid=(x+u)/2
  path+=' C'+mid+','+v+' '+mid+','+y+' '+x+','+y
 }
 return path
}
export function spark(data){
 const lo=Math.min(...data),hi=Math.max(...data)
 const pts=data.map((v,i)=>[2+74*i/(data.length-1||1),30-25*(v-lo)/(hi-lo||1)])
 return `<svg class="spark" aria-hidden="true" viewBox="0 0 78 36"><path d="${curve(pts)} L76 36H2Z" opacity=".09" fill="currentColor"/><path d="${curve(pts)}" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" fill="none"/></svg>`
}
export function plot(days,fmt,label,mode){
 const keys=mode==='both'?['sales','profit']:[mode]
 const values=keys.flatMap(k=>days.map(d=>d[k]))
 const max=Math.max(1,...values),min=Math.min(0,...values)
 const scale=10**Math.floor(Math.log10((max-min)/4))
 const step=[1,1.5,2,2.5,3,4,5,6,8,10].map(n=>n*scale).find(n=>n*4>=max-min)
 const lo=Math.floor(min/step)*step,hi=Math.ceil(max/step)*step
 const y=n=>100*(hi-n)/(hi-lo),x=i=>days.length===1?50:100*i/(days.length-1)
 let grid='',lines='',targets=''
 for(let i=lo;i<=hi+step/10;i+=step){
  const v=Math.round(i*10000)/10000
  const n=Math.abs(v)>=1000?fmt(v/1000)+'k':fmt(v)
  grid+=`<div class="rule" style="top:${y(i)}%"><span>${n}</span></div>`
 }
 for(const [j,k] of keys.entries()){
  const color=k==='sales'?'#168465':'#f28649'
  const points=days.map((d,i)=>[x(i)*5,y(d[k])*2])
  const path=curve(points)
  lines+=`<svg class="series" viewBox="0 0 500 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g${j}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".17"/><stop offset="1" stop-color="${color}" stop-opacity=".008"/></linearGradient></defs><path d="${path} V200H0Z" fill="url(#g${j})"/><path d="${path}" stroke="${color}" stroke-width="2.6" fill="none" vector-effect="non-scaling-stroke"/></svg>`
  if(days.length<=15)lines+=points.map(([u,v])=>`<i class="point" style="left:${u/5}%;top:${v/2}%;background:${color}"></i>`).join('')
 }
 days.forEach((d,i)=>{
  const txt=label(d.date)+' · Net sales '+fmt(d.sales)+' · Profit '+fmt(d.profit)
  const pos=x(i),width=100/Math.max(days.length-1,1)
  const left=Math.max(0,pos-width/2),right=Math.min(100,pos+width/2)
  const show=days.length<=8||i===days.length-1||i%Math.ceil(days.length/6)===0&&days.length-1-i>days.length/12
  targets+=`<button class="target" data-act="day:${d.date}" aria-label="${txt}" data-tip="${txt}" data-pos="${pos}" style="left:${(left+right)/2}%;width:${right-left}%"></button>`
  if(show)targets+=`<span class="tick${days.length>5&&days.length<=8&&(i%2||i===days.length-2&&days.length%2===0)&&i!==days.length-1?' skipTick':''}" style="left:${pos}%">${label(d.date)}</span>`
 })
 return `<div class="plot">${grid+lines+targets}<span id="tip" hidden></span></div>`
}
// Original line drawing of a tomato and basil sprig for the doctor panel.
export function botanical(){
 const leaf=(x,y,angle,size)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})"><path d="M0 0 Q-15 -15 -11 -30 Q-9 -42 0 -54 Q15 -40 13 -22 Q12 -10 0 0Z" fill="#153f36"/><path d="M0 0 Q4 -22 0 -52 M1 -9 L-9 -22 M2 -16 L10 -27 M2 -22 L-8 -33 M2 -28 L9 -38 M1 -34 L-5 -42"/></g>`
 const hatching=Array.from({length:17},(_,i)=>`<path d="M${18+i*2} ${80+i} q5 ${15-i/2} 20 ${21-i/1.7}"/>`).join('')
 return `<svg class="botanical" viewBox="0 0 154 144" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" aria-hidden="true">
 <path d="M124 137 Q146 74 103 9 M126 117Q111 76 138 32M128 117Q109 73 94 65"/>
 ${leaf(120,49,-53,.86)+leaf(125,69,25,1.2)+leaf(126,86,-46,1)+leaf(125,111,29,1.06)+leaf(128,104,-14,.8)+leaf(120,44,0,.88)}
 <g transform="translate(2 19) rotate(-16 52 77)"><path d="M58 51C73 36 112 45 111 79S86 121 65 121Q13 124 11 78C9 50 41 37 58 51Z" fill="#153f36"/>
 <path d="M58 51Q6 69 42 117M58 51C92 48 96 110 73 120M58 51Q46 93 65 121M91 106Q104 96 105 80M17 67Q28 48 42 50"/>
 <path d="M58 51Q37 48 28 58L51 56L37 73L58 59L81 66L68 55L91 51Q71 46 64 49L72 36L59 46Q43 27 30 31Q48 33 58 51Z" fill="#153f36"/>
 <g opacity=".55">${hatching}</g></g></svg>`
}
export function plate(name,index){
 const number=['Butter Chicken','Chicken Biryani','Paneer Tikka','Dal Makhani','Garlic Naan','Masala Chai'].indexOf(name)
 const color=['#bb4824','#e5ac62','#724222','#622e1f','#daa257','#ba7040'][number]||'#86aa77'
 const food=Array.from({length:number===1?68:18},(_,i)=>{
  const ang=i*2.4,r=Math.sqrt((i+.2)/(number===1?68:18))*17,x=24+r*Math.sin(ang),y=24+r*Math.cos(ang)
  const c=number===1?['#fff2c9','#ce6022','#fff','#7d471f','#faf2b6'][i%5]:['#efa55a','#ed7029','#87341e','#ffcf8c'][i%4]
  return `<rect x="${x-3}" y="${y-2}" width="${number===1?6:8}" height="${number===1?2:7}" rx="1.8" transform="rotate(${i*47} ${x} ${y})" fill="${c}" opacity="${number===3?.16:.86}"/>`
 }).join('')
 return `<svg class="plate" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="#e8dcc7"/><circle cx="24" cy="25" r="22" fill="#745941"/><circle cx="24" cy="23" r="22" fill="#fff8ed"/><circle cx="24" cy="23" r="19" fill="${color}"/>${number===5?'':food}${number===0||number===3?'<path d="M10 21C13 8 39 12 35 25S12 33 17 23Q20 16 29 21" fill="none" stroke="#fff2d1" stroke-width="1.7"/>':''}<path fill="#468036" d="M24 25Q11 18 16 14Q24 11 24 25Q27 10 32 16Q37 21 24 25Q30 34 24 34Q17 34 24 25"/></svg>`
}
