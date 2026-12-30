// A slow mobile connection can stall a single asset. Preserve completed files
// and retry only that fetch, including errors while reading/decompressing it.
export async function voiceFile(name,request=fetch,limits=[45000,90000]){
 for(const [index,limit] of limits.entries()){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),limit)
  try{
   const response=await request('./'+name,{signal:controller.signal,cache:index?'reload':'default'})
   if(!response.ok)throw Error('Voice file unavailable')
   if(name.endsWith('.json'))return await response.json()
   const raw=new Uint8Array(await response.arrayBuffer())
   if(!raw.length)throw Error('Empty voice file')
   if(raw[0]!==31||raw[1]!==139)return raw
   const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
   return new Uint8Array(await new Response(stream).arrayBuffer())
  }catch(error){
   if(index===limits.length-1)throw error
  }finally{clearTimeout(timer)}
 }
}
