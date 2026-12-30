import {photoOK} from './recipe-film.js'
function jpeg(image,size,quality){
 const ratio=Math.min(1,size/Math.max(image.naturalWidth,image.naturalHeight))
 const c=document.createElement('canvas')
 c.width=Math.max(1,Math.round(image.naturalWidth*ratio))
 c.height=Math.max(1,Math.round(image.naturalHeight*ratio))
 const ctx=c.getContext('2d')
 ctx.fillStyle='#24160d'
 ctx.fillRect(0,0,c.width,c.height)
 ctx.drawImage(image,0,0,c.width,c.height)
 return c.toDataURL('image/jpeg',quality)
}
export async function preparePhoto(file){
 if(!/^image\/(png|jpeg|webp|heic|heif)$/i.test(file.type)||file.size>20*1024*1024)throw Error('Choose a JPEG, PNG, WebP or supported HEIC up to 20 MB.')
 const image=new Image()
 image.src=URL.createObjectURL(file)
 try{
  await image.decode()
  for(const [size,q] of [[760,.84],[640,.75],[480,.7],[360,.6]]){
   const photo=jpeg(image,size,q)
   if(photoOK(photo))return photo
  }
  throw Error()
 }catch{throw Error('Could not read this image. Try a smaller JPEG.')}
 finally{URL.revokeObjectURL(image.src)}
}
// Keep QR handoffs within the existing menu budget. Never transmit the original file.
export async function fitPhoto(src,limit){
 if(src.length<=limit)return src
 if(limit<900||typeof Image==='undefined')return
 const image=new Image()
 image.src=src
 try{
  await image.decode()
  for(const size of [480,320,220,160,112,80,48,32]){
   const photo=jpeg(image,size,size>160?.74:.55)
   if(photo.length<=limit)return photo
  }
 }catch{}
}
