// Fixed, trusted media keys only. No menu text ever becomes a URL.
export const clips=['chicken','tikka','biryani','dal','naan','chai','paneer','service','cut','simmer','finish','masala','skewer','rice','lentils','bread','spices']
const names=['butter chicken','paneer tikka','chicken biryani','dal makhani','garlic naan','masala chai','paneer butter masala']
export function dishArt(name){
 const i=names.indexOf(name.toLowerCase().trim().replace(/\s+/g,' '))
 return i<0?7:i
}
export function menuScenes(items){
 return items.flatMap((d,index)=>d.sold?[]:[{index,art:d.photo?-1:d.custom?7:dishArt(d.name)}])
}

// Replaced at build time. Posters are embedded for offline / reduced motion.
const media=()=>JSON.parse('__CLIPS__')
let manifest
export function source(art){
 manifest??=media()
 return manifest[clips[art]]
}
export function sceneTag(art){
 if(art===-1)return '<span class="customFilm" aria-hidden="true" data-art="-1"><canvas width="768" height="336"></canvas></span>'
 return `<video muted playsinline loop aria-hidden="true" preload="none" data-art="${art}" poster="${source(art).poster}"></video>`
}
export function playClip(video,on,blocked){
 if(!on){video.pause();return}
 if(video.dataset.art==='-1'){video.play();return}
 if(!video.hasAttribute('src')||video.error)video.src=source(Number(video.dataset.art)).movie
 video.muted=true
 if(video.paused)video.play().catch(error=>{
  if(error.name!=='AbortError'&&video.isConnected&&video.paused)blocked?.()
 })
}

// The last chapter is always the same service animation shown in the gallery.
const prep=[
 [11,'Stir the butter chicken','बटर चिकन चलाएँ','બટર ચિકન હલાવો'],
 [12,'Turn the paneer skewer','पनीर की सींक घुमाएँ','પનીરની સળી ફેરવો'],
 [13,'Lift the fragrant rice','खुशबूदार चावल उठाएँ','સુગંધિત ભાત ઉપાડો'],
 [14,'Stir the lentils','दाल चलाएँ','દાળ હલાવો'],
 [15,'Sprinkle garlic and herbs','लहसुन और हरा धनिया छिड़कें','લસણ અને કોથમીર ભભરાવો'],
 [16,'Crush the spices','मसाले कूटें','મસાલા ખાંડો']
]
const paneer=[
 [8,'Cut the paneer','पनीर काटें','પનીર કાપો'],
 [9,'Stir the gravy','ग्रेवी चलाएँ','ગ્રેવી હલાવો'],
 [10,'Finish with coriander','हरा धनिया डालें','કોથમીર ભભરાવો']
]
export function chapters(art){
 const steps=art===6?paneer:prep[art]?[prep[art]]:[]
 if(!steps.length)return []
 return [...steps,[art,'Ready to serve','परोसने के लिए तैयार','પીરસવા માટે તૈયાર']].map(([art,...labels])=>({art,labels}))
}
