// El álbum viaja en la partida con sus miniaturas. El JPEG de la cámara se
// guarda por separado, en este navegador y bajo la identidad de la campaña.
const recientes=new Map()
const clave=(campana,id)=>JSON.stringify([campana,id])
function operar(modo,accion){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('Invernadero.Fotografias',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('originales')
  req.onerror=()=>reject(req.error)
  req.onblocked=()=>reject(new Error('Álbum ocupado'))
  req.onsuccess=()=>{
   const db=req.result
   try{
    const tx=db.transaction('originales',modo)
    const orden=accion(tx.objectStore('originales'))
    tx.oncomplete=()=>resolve(orden.result)
    tx.onabort=()=>reject(tx.error)
   }catch(err){reject(err)}
   finally{db.close()}
  }
 })
}
export function guardarOriginal(campana,id,lienzo,retiradas,persistente){
 const k=clave(campana,id)
 const copia=new Promise((resolve,reject)=>{
  lienzo.toBlob(blob=>blob?resolve(blob):reject(), 'image/jpeg',.96)
 })
 recientes.set(k,copia)
 for(const otro of retiradas)recientes.delete(clave(campana,otro))
 // La cola también permite abrir el libro inmediatamente después del disparo.
 if(recientes.size>20)recientes.delete(recientes.keys().next().value)
 return copia.then(blob=>{
  // Un JPEG aún en preparación no debe reaparecer tras borrar la campaña.
  if(!persistente||recientes.get(k)!==copia)return false
  return operar('readwrite',store=>{
   for(const otro of retiradas)store.delete(clave(campana,otro))
   return store.put(blob,k)
  }).then(()=>true)
 }).catch(()=>false)
}
export async function borrarOriginales(campana,persistente){
 // Las claves son pares JSON. La coma delimita el identificador completo.
 const prefijo=JSON.stringify([campana]).slice(0,-1)+','
 for(const k of recientes.keys())if(k.startsWith(prefijo))recientes.delete(k)
 if(persistente&&globalThis.indexedDB){
  const rango=IDBKeyRange.bound(prefijo,prefijo+'\uffff')
  await operar('readwrite',store=>store.delete(rango))
 }
}
function ampliar(blob,nombre,id){
 const dialogo=document.createElement('dialog')
 const url=URL.createObjectURL(blob)
 dialogo.className='fotoOriginal'
 dialogo.setAttribute('aria-label',nombre)
 dialogo.innerHTML='<img><footer><span></span><a>Descargar JPG</a><button type="button" autofocus>Cerrar</button></footer>'
 const foto=dialogo.querySelector('img'),enlace=dialogo.querySelector('a')
 foto.alt=nombre;foto.src=url
 foto.onload=()=>{dialogo.querySelector('span').textContent=nombre+' · '+foto.naturalWidth+' × '+foto.naturalHeight}
 enlace.href=url;enlace.download='Invernadero-'+id+'.jpg'
 dialogo.querySelector('button').onclick=()=>dialogo.close()
 dialogo.onclick=e=>{if(e.target===dialogo)dialogo.close()}
 dialogo.onclose=()=>{URL.revokeObjectURL(url);dialogo.remove()}
 document.body.append(dialogo);dialogo.showModal()
}
export async function leerOriginal(campana,id){
 const k=clave(campana,id)
 try{return await (recientes.get(k)??operar('readonly',store=>store.get(k)))}catch{/* Copia portátil. */}
}
export async function enlazarOriginal(figura,id,campana){
 const blob=await leerOriginal(campana,id)
 if(!figura.isConnected||!blob)return
 const imagen=figura.querySelector('img'),boton=document.createElement('button')
 const url=URL.createObjectURL(blob)
 imagen.onload=imagen.onerror=()=>URL.revokeObjectURL(url)
 imagen.src=url
 boton.type='button';boton.className='lb-ampliar';boton.textContent='Ampliar'
 boton.onclick=()=>ampliar(blob,imagen.alt,id)
 imagen.onclick=boton.onclick;imagen.style.cursor='zoom-in'
 figura.append(boton)
}
