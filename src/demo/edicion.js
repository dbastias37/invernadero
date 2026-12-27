// Las compilaciones distribuidas arrancan en la primera tienda. La preferencia
// de una pestaña solo se aplica después de comprobar su pase en este perfil.
const distribuida=typeof __DEMO__!=='undefined' && __DEMO__
const clave='invernadero.edicion.pase'
const preferencia='invernadero.edicion.sesion'
const preferenciaMovil='invernadero.edicion.movil'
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
  demo=!(autorizada&&(sessionStorage.getItem(preferencia)??localStorage.getItem(preferenciaMovil))==='completa')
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
 instalarAccesoTactil(avisar)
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

function instalarAccesoTactil(avisar){
 let temporizador=null, origen=null
 const cancelar=()=>{clearTimeout(temporizador);temporizador=null;origen=null}
 function abrir(){
  cancelar()
  if(document.getElementById('pasePrivadoMovil'))return
  const panel=document.createElement('div')
  panel.id='pasePrivadoMovil'
  panel.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#102820eF;display:grid;place-items:center;padding:12px;box-sizing:border-box;overflow:auto'
  panel.innerHTML='<section role="dialog" aria-modal="true" aria-label="Acceso privado" style="background:#234638;color:#fff;padding:16px;border-radius:12px;width:min(420px,100%);box-sizing:border-box;max-height:100%;overflow:auto;font:16px DMInvernadero,Arial,sans-serif"><h2 style="margin:0 0 10px">Acceso privado</h2><p data-estado role="status"></p><div data-validar><label>Código privado<input data-codigo type="password" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="64" style="display:block;width:100%;box-sizing:border-box;margin:6px 0"></label><button data-activar>Validar código</button><p>O selecciona tu pase:</p><input data-archivo type="file" accept=".txt,text/plain" style="max-width:100%"></div><div data-ediciones><button data-demo>Edición demo</button> <button data-completa>Edición completa</button></div><button data-cerrar style="margin-top:12px">Cerrar</button></section>'
  document.body.append(panel)
  const $=s=>panel.querySelector(s)
  const estado=$('[data-estado]')
  const refrescar=()=>{
   $('[data-validar]').hidden=autorizada
   $('[data-ediciones]').hidden=!autorizada
   estado.textContent=autorizada?(demo?'Edición demo activa':'Edición completa activa'):'Introduce tu pase de desarrollo.'
   $('[data-demo]').disabled=demo
   $('[data-completa]').disabled=!demo
  }
  const cerrar=()=>panel.remove()
  let validando=false
  async function validar(texto){
   if(validando)return
   validando=true
   try{
    if(!await verificar(texto.trim())){estado.textContent='Pase no válido.';return}
    localStorage.setItem(clave,texto.trim())
    autorizada=true
    $('[data-codigo]').value=''
    refrescar()
   }catch{estado.textContent='No se pudo verificar o guardar el pase.'}
   finally{validando=false}
  }
  $('[data-activar]').onclick=()=>validar($('[data-codigo]').value)
  $('[data-archivo]').onchange=async e=>{
   const archivo=e.target.files?.[0]
   if(!archivo)return
   try{await validar(archivo.size<=128?await archivo.text():'')}
   catch{estado.textContent='No se pudo leer el archivo.'}
  }
  function elegir(siguiente){
   if(!autorizada)return
   if(demo!==siguiente){
    // Reutiliza el flujo de guardado y actualización del juego de escritorio.
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'F9',key:'F9',shiftKey:true,bubbles:true,cancelable:true}))
   }
   if(demo!==siguiente){estado.textContent='No se pudo cambiar de edición.';return}
   try{localStorage.setItem(preferenciaMovil,demo?'demo':'completa')}
   catch{estado.textContent='Edición cambiada, pero no se pudo guardar para el próximo inicio.';return}
   refrescar()
   cerrar()
  }
  $('[data-demo]').onclick=()=>elegir(true)
  $('[data-completa]').onclick=()=>elegir(false)
  $('[data-cerrar]').onclick=cerrar
  // Evita que los controles globales del juego intercepten la escritura.
  for(const tipo of ['keydown','keyup','keypress','pointerdown','pointerup','click','touchstart','touchend']){
   panel.addEventListener(tipo,e=>{e.stopPropagation();if(tipo==='keydown'&&e.key==='Escape'){e.preventDefault();cerrar()}})
  }
  refrescar()
 }
 document.addEventListener('pointerdown',e=>{
  cancelar()
  if(e.pointerType!=='touch'||!e.isPrimary||!e.target.closest?.('#portada #letras[data-pagina="inicio"] h1'))return
  origen={x:e.clientX,y:e.clientY,id:e.pointerId}
  temporizador=setTimeout(abrir,5000)
 })
 document.addEventListener('pointermove',e=>{
  if(origen&&e.pointerId===origen.id&&Math.hypot(e.clientX-origen.x,e.clientY-origen.y)>12)cancelar()
 })
 for(const tipo of ['pointerup','pointercancel','visibilitychange'])document.addEventListener(tipo,cancelar)
 window.addEventListener('blur',cancelar)
}
