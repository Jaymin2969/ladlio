import {approvedFilm,bindMovie} from './approved-film.js'
import {guideFrames} from './live-film.js'
import {notebook} from './reel.js'

export const reelControls=`<details id="reelTools">
 <summary>AI cooking video · optional</summary>
 <p>Download five reference frames and the recipe in a private notebook. Run it on a GPU with LTX‑Video. Free Colab GPUs are limited and require sign-in. Opening the file there shares the frames and dish details with Google.</p>
 <button type="button" id="getNotebook" class="secondary wide">Download GPU notebook</button>
 <a href="https://colab.research.google.com/" target="_blank" rel="noopener noreferrer">Open Colab · File → Upload notebook</a>
 <p>Review the result for extra ingredients or inaccurate steps. An approved clip replaces the cooking scene on this browser only. It stays outside backups and guest links.</p>
 <label class="photoChooser">Choose silent MP4<input type="file" id="reelFile" accept="video/mp4"></label>
 <video id="reelReview" playsinline muted controls hidden></video>
 <button type="button" class="primary wide" id="approveReel" hidden>Use on this device</button>
 <button type="button" class="text" id="removeReel" hidden>Remove approved clip</button>
 <p role="status" id="reelMessage"></p>
</details>`
export function reelEditor(modal,refresh){
 const get=id=>modal.querySelector('#'+id)
 const tools=get('reelTools'),review=get('reelReview'),message=get('reelMessage')
 const approve=get('approveReel'),remove=get('removeReel'),download=get('getNotebook'),file=get('reelFile')
 let dish,pending,version=0
 function reset(){
  version++;pending=null;approve.hidden=remove.hidden=review.hidden=true
  message.textContent=''
  review.onloadedmetadata=null
  review.pause();review.removeAttribute('src');review.load()
 }
 async function lookup(){
  const v=version
  if(!dish||!tools.open)return
  try{
   const saved=await approvedFilm(dish)
   if(v===version&&saved){remove.hidden=false;message.textContent='An approved clip is active on this device.'}
  }catch{message.textContent='Local clip storage unavailable. The animated preview still works.'}
 }
 tools.ontoggle=()=>{if(!tools.open)review.pause();else if(!pending)lookup()}
 download.onclick=async()=>{
  const v=version,current=dish
  download.disabled=true
  message.textContent='Preparing five frames…'
  try{
   const frames=await guideFrames(current)
   if(version!==v)return
   const src=JSON.stringify(notebook(current,frames))
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([src],{type:'application/octet-stream'}))
   a.download='kesarbell-cooking.ipynb';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   message.textContent='Notebook ready. No photo was sent to a server.'
  }catch{message.textContent='Could not prepare this photo. Try a smaller JPEG.'}
  finally{download.disabled=false}
 }
 file.onchange=()=>{
  const picked=file.files[0]
  if(!picked)return
  file.value='';reset()
  if(picked.type!=='video/mp4'||picked.size>16000000){message.textContent='Choose an MP4 under 16 MB.';return}
  const v=version
  bindMovie(review,picked)
  const release=review.onerror
  review.onerror=()=>{release();message.textContent='This MP4 cannot be decoded here.'}
  review.onloadedmetadata=()=>{
   if(v!==version)return
   if(!(review.duration>=2&&review.duration<=8&&review.videoWidth>0)){
    message.textContent='Choose a 2–8 second video.';return
   }
   pending=picked;approve.hidden=review.hidden=false
   message.textContent='Watch the clip before approving. Guests see the video muted.'
  }
 }
 async function store(value){
  const v=version
  try{
   await approvedFilm(dish,value)
   if(v!==version)return
   reset();remove.hidden=!value;refresh()
   message.textContent=value?'Approved on this device. Save your dish changes too.':'Clip removed. The animated preview is active.'
  }catch{message.textContent='Could not update this device. Check browser storage.'}
 }
 approve.onclick=()=>{if(pending)store(pending)}
 remove.onclick=()=>store(null)
 modal.addEventListener('close',reset,{once:true})
 return next=>{dish=next;reset();if(next)lookup()}
}
