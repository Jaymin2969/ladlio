import {methodFor} from './recipe-film.js'

// Bind approval to the full recipe, photo and motion rather than the display name.
async function keyFor(dish){
 const input=JSON.stringify([dish.name,dish.photo,dish.ingredients,methodFor(dish)])
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input))
 return Array.from(new Uint8Array(hash)).join('.')
}
export async function approvedFilm(dish,change){
 const key=await keyFor(dish)
 // Private WebKit storage can reject File/Blob records. Store raw MP4 bytes.
 const bytes=change?await change.arrayBuffer():null
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('kesarbell-local-films',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('movies')
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{
   const db=open.result
   const tx=db.transaction('movies',change===undefined?'readonly':'readwrite')
   const store=tx.objectStore('movies')
   const req=change===undefined?store.get(key):change?store.put(bytes,key):store.delete(key)
   tx.oncomplete=()=>resolve(req.result instanceof ArrayBuffer?new Blob([req.result],{type:"video/mp4"}):null)
   tx.onabort=()=>reject(tx.error)
   db.close()
  }
 })
}
export function bindMovie(video,file){
 const url=URL.createObjectURL(file)
 video.muted=true;video.playsInline=true;video.src=url
 video.onloadeddata=video.onerror=()=>URL.revokeObjectURL(url)
}
