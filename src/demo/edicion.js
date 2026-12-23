// Las compilaciones distribuidas arrancan en la primera tienda. La preferencia
// de una pestaña solo se aplica después de comprobar su pase en este perfil.
const distribuida=typeof __DEMO__!=='undefined' && __DEMO__
const clave='invernadero.edicion.pase'
const preferencia='invernadero.edicion.sesion'
const huella='cffbeccd10ed53d799003b4a4ea708931298e83dcc104736780d402541ac3738'
let demo=distribuida, autorizada=false

export const esDemo=()=>demo

async function verificar(texto){
 if(typeof texto!=='string'||!/^[a-f0-9]{64}$/.test(texto))return false
 const datos=new TextEncoder().encode(texto)
 const hash=await crypto.subtle.digest('SHA-256',datos)
 return Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('')===huella
}

export async function prepararEdicion(){
 if(!distribuida)return
 try{
  autorizada=await verificar(localStorage.getItem(clave))
  demo=!(autorizada&&sessionStorage.getItem(preferencia)==='completa')
 }catch{demo=true}
}

export function recibirPase(avisar){
 if(!distribuida)return
 window.addEventListener('dragover',e=>{
  if(e.dataTransfer?.types.includes('Files'))e.preventDefault()
 })
 window.addEventListener('drop',async e=>{
  if(!e.dataTransfer?.files.length)return
  e.preventDefault()
  const archivo=e.dataTransfer.files[0]
  if(!/^Invernadero-Pase-Privado(?: \(\d+\))?\.txt$/i.test(archivo.name))return
  try{
   const texto=archivo.size<=128?(await archivo.text()).trim():''
   if(!await verificar(texto)){avisar('El pase de desarrollo no es válido.');return}
   localStorage.setItem(clave,texto)
   autorizada=true
   avisar('Acceso de desarrollo habilitado en este perfil.')
  }catch{avisar('No se pudo guardar el pase en este navegador.')}
 })
 if(autorizada)avisar(demo?'Edición demo':'Edición completa')
}

export function teclaEdicion(e,guardar,actualizar,avisar){
 if(!autorizada||e.code!=='F9'||!e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)return false
 e.preventDefault();e.stopImmediatePropagation()
 const siguiente=!demo
 if(e.repeat||!guardar(siguiente))return true
 try{
  sessionStorage.setItem(preferencia,siguiente?'demo':'completa')
 }catch{avisar('No se pudo cambiar de edición en esta pestaña.');return true}
 demo=siguiente
 actualizar()
 avisar(demo?'Edición demo':'Edición completa')
 return true
}
