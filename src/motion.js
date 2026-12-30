// Fixed, trusted media keys only. No menu text ever becomes a URL.
export const clips=['chicken','tikka','biryani','dal','naan','chai','paneer','service','cut','simmer','finish']
const names=['butter chicken','paneer tikka','chicken biryani','dal makhani','garlic naan','masala chai','paneer butter masala']
export function dishArt(name){
 const i=names.indexOf(name.toLowerCase().trim().replace(/\s+/g,' '))
 return i<0?7:i
}
export function menuScenes(items){
 return items.flatMap((d,index)=>d.sold?[]:[{index,art:dishArt(d.name)}])
}

// Replaced at build time. Posters are embedded for offline / reduced motion.
const media=()=>JSON.parse('__CLIPS__')
let manifest
export function source(art){
 manifest??=media()
 return manifest[clips[art]]
}
export function sceneTag(art){
 return `<video muted playsinline loop aria-hidden="true" preload="none" data-art="${art}" poster="${source(art).poster}"></video>`
}
export function playClip(video,on,blocked){
 if(!on){video.pause();return}
 if(!video.hasAttribute('src')||video.error)video.src=source(Number(video.dataset.art)).movie
 video.muted=true
 if(video.paused)video.play().catch(error=>{
  if(error.name!=='AbortError'&&video.isConnected&&video.paused)blocked?.()
 })
}
