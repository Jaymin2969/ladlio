// Positions are in the same 768 x 336 world as the chef's utensil tracks.
const tau=2*Math.PI
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function foodState(t){
 return {heat:smooth(t/3.15),fill:smooth((t-.22)/3),reveal:smooth((t-3.25)/.73)}
}
const families=[
 ['grain',/rice|basmati|ચોખા|ભાત|चावल|भात/i],
 ['leaf',/herb|parsley|spinach|cilantro|basil|coriander|mint|ધાણા|કોથમીર|पालक|धनिया/i],
 ['tomato',/tomato|chilli|chili|टमाटर|ટામેટા/i],
 ['cube',/paneer|tofu|पनीर|પનીર|potato|आलू|બટાકા/i],
 ['pulse',/bean|lentil|dal|pea\b|दाल|દાળ/i],
 ['onion',/onion|प्याज|ડુંગળી/i],
 ['meat',/chicken|meat|fish|मछली|चिकन|ચિકન/i]
]
export function ingredientKind(name){return families.find(([,re])=>re.test(name))?.[0]||'other'}
const tones={grain:'#ffeab5',leaf:'#709d21',tomato:'#ec471f',cube:'#ffe1a3',pulse:'#b76221',onion:'#eab4cd',meat:'#e39b69',other:'#d69a44'}
function oval(c,x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()
}
function gradient(c,x,y,u,v,colors){
 const g=c.createLinearGradient(x,y,u,v)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
}
function morsel(c,kind,x,y,r,angle,heat){
 c.save();c.translate(x,y);c.rotate(angle)
 const color=tones[kind]
 const w=r*(kind==='grain'?.57:1),h=w*(kind==='grain'?.28:kind==='leaf'?.39:.74)
 oval(c,1,2,w+1,h+1,'#280b0077')
 const top=gradient(c,0,-h,0,h,[color,color,'#703009'])
 if(kind==='cube'){
  c.fillStyle=top;c.beginPath();c.roundRect(-w,-h,w*2,h*2,2);c.fill()
 }else oval(c,0,0,w,h,top)
 c.globalAlpha*=heat*.48
 oval(c,0,0,w,h,'#b94304')
 c.globalAlpha=.56
 oval(c,-w*.2,-h*.45,w*.46,h*.16,'#fff4c1')
 c.restore()
}
function simmer(c,t,heat,ingredients,img){
 const x=248,y=166
 c.save()
 c.beginPath();c.ellipse(x,y,169,58,0,0,tau);c.clip()
 // A shallow cross-section of the actual dish gradually replaces the base.
 const d=Math.min(img.width,img.height)
 c.globalAlpha*=.22+.78*heat
 c.drawImage(img,(img.width-d)/2,(img.height-d)/2,d,d,74,105,348,122)
 c.restore()
 c.save()
 c.beginPath();c.ellipse(x,y,168,58,0,0,tau);c.clip()
 c.globalAlpha*=.9-.45*heat
 const kinds=ingredients.map(ingredientKind)
 if(!kinds.length)kinds.push('other')
 const tipX=322+54*Math.sin(Math.PI*t),tipY=131+18*Math.cos(Math.PI*t)
 for(let i=0;i<120;i++){
  const age=t-(i%7)*.18
  if(age<0)continue
  const r=Math.sqrt((i+.5)/120),a=i*2.4+age*(1.65-r)+.14*Math.sin(Math.PI*t+i)
  const px=x+161*r*Math.cos(a),py=y+53*r*Math.sin(a)
  const kick=Math.max(0,1-Math.hypot(px-tipX,py-tipY)/50)
  morsel(c,kinds[i%kinds.length],px+kick*17,py-kick*10-90*(1-clamp(age*3))**2,
   (7+5*Math.sin(i*45)**2)*(1-.15*heat),a*2,heat)
 }
 for(let i=0;i<55*heat;i++){
  const f=(t*1.6+i*.289)%1
  const x1=x+154*Math.cos(i*3.2)*Math.sin(i*21),y1=y+52*Math.sin(i*3.2)
  oval(c,x1,y1,7*f,4*f,'#8a2b0a77');oval(c,x1-1,y1-1,5*f,2*f,'#ffcf7677')
 }
 c.restore()
}
function fillGlass(c,t,fill){
 const x=227,y=237-144*fill,w=54+30*fill
 // Keep the photographed rim and reflections. Shade only the empty glass.
 c.save()
 c.beginPath();c.moveTo(142,81);c.bezierCurveTo(146,31,305,31,313,81)
 c.lineTo(282,251);c.lineTo(172,251);c.closePath();c.clip()
 c.fillStyle=gradient(c,135,0,316,0,['#24150ed9','#6b4021b0','#241709dc','#6b442abf','#321709cc'])
 c.fillRect(135,40,184,y-40)
 oval(c,x,y,w,w*.25,'#dc8a40')
 oval(c,x,y,w-3,w*.22,'#bf641b')
 for(let i=0;i<50;i++){
  const a=i*2.4
  oval(c,x+Math.cos(a)*w*.88,y+Math.sin(a)*w*.20,1+i%4,1+i%2,'#ffe4a9c9')
 }
 c.restore()
 const jet=266+18*Math.sin(t*Math.PI)
 if(t%2>.06){
  c.strokeStyle='#edaa58';c.lineWidth=6;c.beginPath();c.moveTo(jet,92);c.quadraticCurveTo(jet-8,110,jet-9,y);c.stroke()
  oval(c,jet-9,y,9+4*Math.sin(24*t),3,'#ffdda1')
 }
}
export function cookingSurface(c,img,mode,t,ingredients,pan){
 const {heat,fill,reveal}=foodState(t)
 if(reveal===1)return
 c.save()
 c.globalAlpha=1-reveal
 if(mode==='pour'||mode==='stir'){
  c.drawImage(pan,0,0,768,336)
  if(mode==='pour')fillGlass(c,t,fill)
  else simmer(c,t,heat,ingredients,img)
 }else if(mode==='brush'){
  c.save()
  c.beginPath();c.ellipse(246,167,190,90,-.1,0,tau);c.clip()
  c.globalCompositeOperation='soft-light'
  c.fillStyle=heat<.5?'#fceabb':'#b84b06';c.globalAlpha*=Math.abs(heat-.5)
  c.fillRect(0,0,460,300);c.restore()
  for(let i=0;i<64*heat;i++){
   const angle=i*2.4,r=Math.sqrt((i+.5)/64)
   oval(c,245+156*r*Math.cos(angle),163+67*r*Math.sin(angle),3+i%5,2+i%3,'#52200983')
  }
  oval(c,342+52*Math.sin(t*Math.PI),159+21*Math.cos(t*Math.PI),39,7,'#ffde8873')
 }else{
  const kinds=ingredients.map(ingredientKind)
  for(let i=0;i<38*t/4;i++){
   const a=i*2.4,r=Math.sqrt((i+.5)/38)
   const x=263+132*r*Math.cos(a),y=168+52*r*Math.sin(a),f=clamp((t-i/9.5)*3)
   morsel(c,kinds[i%kinds.length]||'other',405+(x-405)*f,72+(y-72)*f*f,5+i%4,a+f*3,0)
  }
 }
 c.restore()
}
