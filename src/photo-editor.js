import {reelControls,reelEditor} from './reel-editor.js'
import {preparePhoto} from './dish-photo.js'
import {methodFor,actions,ingredientNames} from './recipe-film.js'
import {mountFilm} from './live-film.js'
import {sceneTag} from './motion.js'

export const photoFields=`<section id="photoEditor">
 <div class="line"><h3>Miniature chef</h3><button type="button" id="clearPhoto" class="text" hidden>Remove photo</button></div>
 <p class="hint">Use a clear photo with the dish in the centre. A compressed copy stays in this browser and can be shared on guest menus.</p>
 <label class="photoChooser"><span>Choose dish photo</span><input id="dishPhoto" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"></label>
 <p role="status" id="photoStatus"></p>
 <div id="photoScene" hidden>
 <button type="button" id="filmPreview"></button>
 <label>Chef action<select id="chefAction"><option value="">Automatic</option><option value="stir">Stir</option><option value="brush">Brush</option><option value="pour">Pour</option><option value="finish">Finish</option></select></label>
 <p class="hint" id="filmDetails"></p>
 ${reelControls}
 </div></section>`

export function editPhoto(modal,row,stock){
 const get=id=>modal.querySelector('#'+id)
 const file=get('dishPhoto'),status=get('photoStatus'),clear=get('clearPhoto'),scene=get('photoScene')
 const preview=get('filmPreview'),action=get('chefAction'),save=modal.querySelector('[type=submit]')
 let photo=row.photo,loading=false,serial=0,clip,last,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 const setRecipe=reelEditor(modal,()=>update(true))
 action.value=row.method||''
 function toggle(){
  if(!clip)return
  if(paused)clip.pause()
  else clip.play()
  preview.setAttribute('aria-label',paused?'Play chef preview':'Pause chef preview')
  preview.dataset.state=paused?'Play':'Pause'
 }
 preview.onclick=()=>{paused=!paused;toggle()}
 function update(force=false){
  scene.hidden=clear.hidden=!photo
  get('photoEditor').querySelector('.photoChooser span').textContent=photo?'Replace dish photo':'Choose dish photo'
  if(!photo){if(clip)setRecipe(null);clip?.pause();clip=null;preview.replaceChildren();return}
  const recipe=Array.from(modal.querySelectorAll('.recipeRow select'),s=>({id:s.value}))
  const ingredients=ingredientNames({recipe,extraIngredients:get('f-extraIngredients').value},stock)
  const dish={photo,name:get('f-name').value,method:action.value,ingredients}
  const method=methodFor(dish)
  get('filmDetails').textContent=[actions[method][0]+' → Serve',...ingredients].join(' · ')
  const key=JSON.stringify([method,dish.name,ingredients])
  if(!force&&last===key&&clip)return
  if(last!==key||force&&!clip)setRecipe(dish)
  last=key
  clip?.pause()
  preview.innerHTML=sceneTag(-1)
  clip=preview.firstElementChild
  mountFilm(clip,dish)
  toggle()
 }
 file.onchange=async()=>{
  const picked=file.files[0]
  if(!picked)return
  const version=++serial
  loading=save.disabled=true
  status.textContent='Preparing photo…'
  try{
   const result=await preparePhoto(picked)
   if(version!==serial)return
   last=null;photo=result
   status.textContent='Preview ready. Save the dish to keep it.'
   update(true)
  }catch(e){if(version===serial)status.textContent=e.message+(photo?' Previous photo retained.':'')}
  finally{if(version===serial){file.value='';loading=save.disabled=false}}
 }
 clear.onclick=()=>{
  serial++;photo=null;file.value='';loading=save.disabled=false;action.value=''
  status.textContent='Photo removed. Save to apply.'
  update()
 }
 const refresh=()=>update()
 const observer=new MutationObserver(refresh)
 observer.observe(get('recipe'),{childList:true})
 const form=get('popup')
 form.addEventListener('input',refresh)
 modal.addEventListener('close',()=>{serial++;observer.disconnect();clip?.pause()},{once:true})
 update()
 return ()=>{
  if(loading)throw Error('Please wait for the photo preview.')
  return photo?{photo,...(action.value?{method:action.value}:{})}:{}
 }
}
