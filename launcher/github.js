// Consultas anónimas. Las dos direcciones y la ruta del juego son fijas.
const api='https://api.github.com/repos/dbastias37/invernadero'
const raw='https://raw.githubusercontent.com/dbastias37/invernadero/'
const hex40=/^[0-9a-f]{40}$/
const digito=b=>b.toString(16).padStart(2,'0')
let consulta=null, abrirAlTerminar=false
async function idGit(bytes){
  const datos=await new Blob(['blob '+bytes.length+'\0',bytes]).arrayBuffer()
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',datos)),digito).join('')
}
async function pedir(url,signal){
  const r=await fetch(url,{signal,cache:'no-store',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'})
  if(!r.ok){
    const limite=r.status===429 || (r.status===403 && r.headers.get('x-ratelimit-remaining')==='0')
    if(limite)throw Error('GitHub limitó las consultas. Inténtalo más tarde.')
    if(r.status===404)throw Error('La versión pública del juego no está disponible.')
    throw Error('GitHub no pudo completar la consulta ('+r.status+').')
  }
  return r
}
async function cabecera(signal){
  const r=await pedir(api+'/commits?sha=main&per_page=1',signal)
  const [head]=await r.json()
  exigir(hex40.test(head?.sha),'GitHub no devolvió una revisión válida de main.')
  return head.sha
}
async function archivo(commit,signal){
  exigir(hex40.test(commit))
  const r=await pedir(api+'/contents/dist?ref='+commit,signal)
  const lista=await r.json()
  const index=Array.isArray(lista)&&lista.find(x=>x.path==='dist/index.html'&&x.type==='file')
  exigir(index&&hex40.test(index.sha)&&Number.isSafeInteger(index.size)&&index.size>500000&&index.size<=max,
    'La revisión de main no incluye un juego compatible en dist/index.html.')
  return {commit,blob:index.sha,size:index.size}
}
async function descargar(info,signal,informar){
  exigir(hex40.test(info.commit))
  const r=await pedir(raw+info.commit+'/dist/index.html',signal)
  const reader=r.body.getReader()
  const bytes=new Uint8Array(info.size)
  let offset=0
  while(true){
    const {done,value}=await reader.read()
    if(done)break
    if(offset+value.length>bytes.length){await reader.cancel();throw Error('El tamaño recibido supera el publicado.')}
    bytes.set(value,offset)
    offset+=value.length
    informar(offset,info.size)
  }
  exigir(offset===info.size,'La descarga se interrumpió. Vuelve a intentarlo.')
  exigir(await idGit(bytes)===info.blob,'La descarga no coincide con el archivo publicado por GitHub.')
  juego(bytes)
  return {...info,bytes,hash:await huella(bytes)}
}
function cancelar(){
  abrirAlTerminar=false
  consulta?.abort()
}
function controlesGit(bloquear){
  $('actualizar').disabled=!db||(bloquear&&abrirAlTerminar)
  $('actualizar').querySelector('span').textContent=bloquear&&abrirAlTerminar?'Abriendo al terminar…':'Actualizar y jugar'
  $('opciones').disabled=bloquear||!db
  $('detener').hidden=!bloquear
}
async function sincronizar(lanzar=false){
  if(ocupado||!db)return
  if(consulta){
    if(lanzar&&!consulta.signal.aborted){
      abrirAlTerminar=true
      controlesGit(true)
      $('jugar').disabled=true
    }
    return
  }
  const control=new AbortController()
  consulta=control
  abrirAlTerminar=lanzar
  const signal=control.signal
  let temporizador,agotado=false,ok=false
  function paso(texto){
    signal.throwIfAborted()
    estado(texto)
    clearTimeout(temporizador)
    temporizador=setTimeout(()=>{agotado=true;control.abort()},25000)
  }
  controlesGit(true)
  $('jugar').disabled=lanzar
  try{
    paso('Buscando la última versión en GitHub…')
    let commit=await cabecera(signal)
    let siguiente=activo
    for(let intento=0;intento<3;intento++){
      paso('Revisando main · '+commit.slice(0,8))
      if(!siguiente&&commit===revisionIncluida)break
      if(siguiente?.commit===commit&&siguiente.bytes?.length===siguiente.size&&
        await huella(siguiente.bytes)===siguiente.hash)break
      const info=await archivo(commit,signal)
      if(info.blob===objetoIncluido){
        siguiente=undefined
      }else if(siguiente?.bytes?.length===info.size&&await idGit(siguiente.bytes)===info.blob){
        siguiente={...siguiente,...info,hash:await huella(siguiente.bytes)}
      }else{
        paso('Descargando desde GitHub…')
        $('descarga').hidden=false
        $('descarga').value=0
        siguiente=await descargar(info,signal,(n,total)=>{
          paso('Descargando '+commit.slice(0,8)+' · '+(n/1048576).toFixed(1)+' de '+(total/1048576).toFixed(1)+' MB')
          $('descarga').value=n/total*100
        })
        $('descarga').hidden=true
      }
      paso('Confirmando la última versión de main…')
      const final=await cabecera(signal)
      if(final===commit)break
      exigir(intento<2,'main cambió durante la descarga. Pulsa Actualizar y jugar para reintentar.')
      commit=final
    }
    signal.throwIfAborted()
    clearTimeout(temporizador)
    if(siguiente!==activo){
      $('jugar').disabled=true
      $('detener').hidden=true
      estado('Guardando la versión verificada…')
      await version(siguiente?'guardar':'borrar',siguiente)
      activo=siguiente
    }
    ok=true
    listo('Al día con GitHub · main '+commit.slice(0,8))
  }catch(error){
    if(signal.aborted&&!agotado)estado('Comprobación cancelada. Puedes jugar con la versión local.')
    else{
      const mensaje=agotado?'GitHub tardó demasiado en responder.':
        error instanceof TypeError?'No se pudo conectar con GitHub.':error.message
      estado(mensaje+' Puedes jugar con la copia local.',true)
    }
  }finally{
    clearTimeout(temporizador)
    consulta=null
    controlesGit(false)
    $('descarga').hidden=true
    $('jugar').disabled=false
  }
  const abrir=ok&&abrirAlTerminar
  abrirAlTerminar=false
  if(abrir)await jugar()
}
function configurarGit(){
  $('actualizar').onclick=()=>sincronizar(true)
  $('detener').onclick=cancelar
  window.addEventListener('online',()=>{
    if(!consulta&&!ocupado&&!$('cambios').open&&!$('guia').open)sincronizar()
  })
}
