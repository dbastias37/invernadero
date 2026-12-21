'use strict'
const $ = id => document.getElementById(id)
const incluido = '@@SHA@@'
const revisionIncluida='@@REV@@', objetoIncluido='@@BLOB@@'
const max = 80 * 1024 * 1024
const lector = new TextDecoder('utf-8', {fatal:true})
let db, activo, ocupado = false
function exigir(ok,msg='El archivo está incompleto o no es compatible.') {
  if (!ok) throw Error(msg)
}
function estado(texto,error=false) {
  $('estado').textContent = texto
  $('estado').classList.toggle('error', error)
}
function listo(texto) {
  ocupado = false
  $('jugar').disabled = false
  controlesGit(false)
  $('volver').hidden = !activo
  $('version').textContent = 'Launcher 1.2   ·   ' + (activo?.commit?'main '+activo.commit.slice(0,8):!activo&&revisionIncluida?'main '+revisionIncluida.slice(0,8):'Local '+(activo?.hash||incluido).slice(0,8))
  estado(texto || (db ? 'Listo para jugar sin conexión' : 'Actualizaciones desactivadas. Revisa el almacenamiento local.'), !db)
}
function confirmar(titulo,detalle,accion) {
  const d = $('confirmar')
  $('titulo').textContent = titulo
  $('detalle').textContent = detalle
  $('aceptar').textContent = accion
  d.returnValue = ''
  $('aceptar').onclick = () => d.close('si')
  d.showModal()
  return new Promise(resolve=> d.onclose = () => resolve(d.returnValue==='si'))
}
function abrirDB() {
  return new Promise((resolve,reject)=>{
    const r = indexedDB.open('SegundaHojaLauncher',1)
    r.onupgradeneeded = () => r.result.createObjectStore('juego')
    r.onsuccess = () => resolve(r.result)
    r.onerror = r.onblocked = () => reject(Error('Almacenamiento local ocupado.'))
  })
}
function version(accion,datos,llave='actual') {
  return new Promise((resolve,reject)=>{
    const t = db.transaction('juego', accion==='leer'?'readonly':'readwrite')
    const s = t.objectStore('juego')
    const r = accion==='leer'?s.get(llave):accion==='borrar'?s.delete(llave):s.put(datos,llave)
    t.oncomplete = ()=>resolve(r.result)
    t.onabort = ()=>reject(Error('No se pudo completar la operación. Revisa el espacio disponible.'))
  })
}
async function huella(bytes) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('')
}
async function inflar(blob,tipo,limite=max) {
  const stream=blob.stream().pipeThrough(new DecompressionStream(tipo))
  const salida=[], reader=stream.getReader()
  let n=0
  while(true) {
    const {value,done}=await reader.read()
    if(done) break
    n+=value.length
    if(n>limite){await reader.cancel();throw Error('El tamaño descomprimido excede el límite.')}
    salida.push(value)
  }
  return new Uint8Array(await new Blob(salida).arrayBuffer())
}
function crc32(bytes) {
  const table=Uint32Array.from({length:256},(_,i)=>{
    for(let k=0;k<8;k++) i=(i>>>1)^((i&1)?0xedb88320:0)
    return i
  })
  let x=-1
  for(const b of bytes) x=(x>>>8)^table[(x^b)&255]
  return (~x)>>>0
}
// El directorio central permite leer solo el HTML del juego, incluso en el ZIP completo.
async function abrirZip(f) {
  const vista=async(a,n)=>new DataView(await f.slice(a,a+n).arrayBuffer())
  const fin=await vista(Math.max(0,f.size-65557),65557)
  let p=fin.byteLength-22
  while(p>=0 && (fin.getUint32(p,true)!==0x06054b50 || p+22+fin.getUint16(p+20,true)!==fin.byteLength)) p--
  exigir(p>=0,'No se encontró el final del ZIP. Vuelve a descargarlo.')
  const tam=fin.getUint32(p+12,true), off=fin.getUint32(p+16,true)
  exigir(tam<=16*1024*1024 && off+tam<=f.size)
  const cd=await vista(off,tam)
  let item
  for(let i=0;i<tam;){
    exigir(i+46<=tam && cd.getUint32(i,true)===0x02014b50)
    const u=k=>cd.getUint16(i+k,true), v=k=>cd.getUint32(i+k,true)
    const nombre=new TextDecoder().decode(new Uint8Array(cd.buffer,i+46,u(28)))
    const rank=/^(?:[\w.\-]+\/)?dist\/index\.html$/i.test(nombre)?3:
      /^index\.html$/i.test(nombre)?2:/^(?:[\w.\-]+\/)?jugar\/Invernadero\.html$/i.test(nombre)?1:0
    if(rank>(item?.rank||0)) item={rank,flag:u(8),tipo:u(10),crc:v(16),z:v(20),size:v(24),pos:v(42)}
    i+=46+u(28)+u(30)+u(32)
  }
  exigir(item,'No encontré el juego. Usa el ZIP de Invernadero o su HTML completo.')
  const {flag,tipo,crc,z,size,pos}=item
  exigir(!(flag&1) && [0,8].includes(tipo) && z<=max && size<=max && pos+30<=off)
  const h=await vista(pos,30)
  exigir(h.getUint32(0,true)===0x04034b50 && h.getUint16(8,true)===tipo)
  const a=pos+30+h.getUint16(26,true)+h.getUint16(28,true)
  exigir(a+z<=off)
  const blob=f.slice(a,a+z)
  const bytes=tipo===0?new Uint8Array(await blob.arrayBuffer()):await inflar(blob,'deflate-raw',size)
  exigir(bytes.length===size && crc32(bytes)===crc,'El ZIP está dañado. Descárgalo de nuevo.')
  return bytes
}
function juego(bytes) {
  const html=lector.decode(bytes)
  exigir(html.length>500000 && /<title>[^<]*Invernadero/i.test(html.slice(0,1000)) &&
    html.includes('invernadero.campana.') && html.includes('id="bancoHTML"') &&
    html.includes('<canvas') && /<\/html>\s*$/i.test(html),'El archivo no contiene una versión completa de Invernadero.')
  return html
}
function progreso(n,txt) {
  $('barra').hidden=!n
  $('barra').value=n
  $('resultado').textContent=txt
}
async function cambiar(f) {
  if(ocupado)return
  ocupado=true
  $('volver').disabled=$('elegir').disabled=true
  try{
    let nueva
    if(f) {
      progreso(15,'Leyendo el archivo…')
      exigir(f.size>0 && f.size<=1024**3,'Elige un archivo de hasta 1 GB.')
      const zip=/\.zip$/i.test(f.name)
      exigir(zip||(/\.html$/i.test(f.name)&&f.size<=max))
      const bytes=zip?await abrirZip(f):new Uint8Array(await f.arrayBuffer())
      progreso(65,'Verificando el juego…')
      juego(bytes)
      const hash=await huella(bytes)
      if(hash===(activo?.hash||incluido)){progreso(0,'Ya tienes esta versión instalada.');return}
      if(hash!==incluido)nueva={bytes,hash}
    }
    progreso(0,'')
    if(!await confirmar(nueva?'Instalar versión '+nueva.hash.slice(0,8):'Restaurar el original',
      nueva?'El archivo reemplazará la versión actual del juego. Confirma que proviene de una fuente de confianza.':'Se quitará la actualización. La campaña guardada seguirá en este equipo.',
      nueva?'Actualizar y jugar':'Restaurar'))return
    progreso(85,'Guardando…')
    await version(nueva?'guardar':'borrar',nueva)
    activo=nueva
    $('cambios').close()
    listo(nueva?'Actualización instalada':'Versión original restaurada')
    if(nueva)await jugar()
  }catch(e){progreso(0,e.message||'No se pudo instalar el archivo.')}
  finally{ocupado=false;$('volver').disabled=$('elegir').disabled=false}
}
async function jugar() {
  if(ocupado)return
  ocupado=true
  $('jugar').disabled=$('actualizar').disabled=true
  estado('Abriendo la florería…')
  try{
    const gl=document.createElement('canvas').getContext('webgl2')
    exigir(gl,'Activa la aceleración gráfica de Edge o Chrome para usar WebGL 2.')
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    const bytes=activo?.bytes||await inflar(new Blob([Uint8Array.from(atob($('base').textContent),c=>c.charCodeAt(0))]),'gzip')
    exigir(await huella(bytes)===(activo?.hash||incluido),'El juego está dañado. Restaura el juego desde Versiones locales.')
    const frame=document.createElement('iframe')
    frame.title='Invernadero'
    frame.allow='fullscreen; autoplay; gamepad'
    frame.srcdoc=juego(bytes)
    frame.onload=()=>{
      frame.focus()
      frame.contentWindow.addEventListener('keydown',async e=>{
        if(e.code!=='F8'||e.repeat||$('confirmar').open)return
        e.preventDefault()
        e.stopImmediatePropagation()
        frame.contentDocument.exitPointerLock()
        if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{})
        if(await confirmar('Volver al launcher','Se cerrará el juego. Puedes perder cambios que aún no se hayan guardado.','Volver al launcher')){
          frame.remove()
          $('portada').hidden=false
          listo()
        }else frame.focus()
      },true)
    }
    document.body.append(frame)
    $('portada').hidden=true
  }catch(e){listo();estado(e.message,true)}
}
async function iniciar() {
  try{
    localStorage.setItem('launcher.test','ok')
    localStorage.removeItem('launcher.test')
  }catch{estado('Activa el almacenamiento local para poder guardar tu partida.',true);return}
  try{db=await abrirDB();activo=await version('leer')}catch{db=null}
  // Se elimina únicamente la autorización antigua, sin leerla ni tocar las campañas.
  if(db)try{await version('borrar',null,'acceso')}catch{
    listo()
    estado('No se pudo limpiar el acceso anterior. Revisa el almacenamiento local.',true)
    return
  }
  listo()
  if(db)await sincronizar()
}
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.cerrar,[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
  $('ayuda').onclick=()=>$('guia').showModal()
  configurarGit()
  $('jugar').onclick=async()=>{
    if(consulta){
      cancelar()
      while(consulta)await new Promise(r=>setTimeout(r,20))
    }
    await jugar()
  }
  $('opciones').onclick=()=>{progreso(0,'');$('cambios').showModal()}
  $('elegir').onclick=()=>$('paquete').click()
  $('paquete').onchange=e=>{
    const f=e.target.files[0]
    e.target.value=''
    if(f)cambiar(f)
  }
  $('volver').onclick=()=>cambiar(null)
  $('cambios').oncancel=e=>{if(ocupado)e.preventDefault()}
  $('cambios').querySelector('.cerrar').onclick=()=>{if(!ocupado)$('cambios').close()}
  if(navigator.locks)navigator.locks.request('Invernadero-ventana',{ifAvailable:true},lock=>{
    if(!lock){estado('Invernadero ya está abierto. Cierra esta ventana y vuelve a la primera.',true);return}
    iniciar()
    return new Promise(resolve=>window.addEventListener('pagehide',resolve,{once:true}))
  })
  else iniciar()
})
