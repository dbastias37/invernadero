import {pilasValidas} from './feria/pilas.js'
import {clavePartida} from './campana/espacios.js'
import {esExterior} from './feria/catalogo.js'
import {validarFeria} from './feria/motor.js'
import {tipos,valido} from './bancales/planos.js'
import ejemplo from './campana/ejemplo.json' with {type:'json'}
import {crearCampana} from './campana/index.js'
import {porClave} from './vivero/catalogo.js'
import {esDemo} from './demo/edicion.js'

// El archivo contiene solo datos. Las claves de destino se construyen aquí,
// nunca se leen rutas ni nombres de almacenamiento enviados por el archivo.
const opciones='invernadero.preferencias.v2'
const plano=(id,sede)=>'invernadero.segunda-hoja.local.'+id+(sede==='hoja'?'':'.'+sede)
const retorno=id=>'invernadero.copia-previa.v1.'+id
const claves={hoja:'segunda-hoja',placita:'la-placita',pasaje:'pasaje-claro'}
const sedes=Object.keys(claves)
const maxBytes=5*1024*1024
const formato='invernadero.partida'
const formatoInvalido='Copia incompatible o incompleta. La partida sigue intacta.'
const sinEspacio='No se pudo guardar la copia. Revisa el espacio disponible en el navegador.'
const revisa='La partida cambió en otra pestaña. Vuelve a cargar antes de continuar.'
const copiaFueraDeDemo='Esta copia se guardó en otra sucursal. Vuelve a la primera florería y expórtala allí para abrirla en la demo. Tu partida sigue intacta.'
function exigir(ok,causa=formatoInvalido){
 if(!ok)throw new Error(causa)
}
const registro=x=>x&&typeof x==='object'&&!Array.isArray(x)
const rango=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
const esId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,88}$/.test(s)
const errorVisible=e=>[formatoInvalido,sinEspacio,revisa,copiaFueraDeDemo].includes(e?.message)?e.message:formatoInvalido

function soloDatos(x,nivel=0){
 exigir(nivel<=44)
 if(typeof x==='number')exigir(Number.isFinite(x))
 else if(typeof x==='string'){
  if(x.startsWith('data:image/jpeg;base64,'))exigir(x.length<900000&&/^[a-zA-Z0-9+/=]+$/.test(x.slice(23)))
  else exigir(x.length<12000&&!/[<>"`\u0000]|(?:javascript|vbscript|data)\s*:/i.test(x))
 }else if(x&&typeof x==='object'){
  for(const [k,v] of Object.entries(x)){
   exigir(k.length<=200&&!Object.hasOwn(Object.prototype,k)&&k!=='prototype'&&!/[<>"`\u0000]/.test(k))
   soloDatos(v,nivel+1)
  }
 }
}

function validarPlano(d,objetos){
 exigir(registro(d)&&typeof d.fija==='boolean'&&Array.isArray(d.plano)&&d.plano.length>0&&d.plano.length<=1000)
 const padres=new Map()
 for(const fila of d.plano){
  exigir(Array.isArray(fila)&&fila.length===7)
  const [id,p,n,x,y,z,r]=fila
  exigir(esId(id)&&!padres.has(id)&&(p===null||esId(p)))
  exigir(Number.isInteger(n)&&rango(n,0,80)&&rango(x,-30,30)&&rango(y,0,15)&&rango(z,-15,15)&&Number.isFinite(r))
  if(p===null)exigir(y===0&&n===0&&(x>0||esExterior(id)&&x>=-4.65)&&x<30&&z>0&&z<9.6)
  if(objetos){
   const o=objetos.get(id)
   exigir(o&&(!p||o.kind!=='large'&&objetos.get(p)?.shelves?.[n]?.y===y))
  }
  padres.set(id,p)
 }
 exigir(pilasValidas(d.plano))
 if(objetos)for(const o of objetos.values())exigir(o.ampliable||padres.has(o.id))
 for(const id of padres.keys()){
  let p=id
  const vistos=new Set()
  while(p!==null){
   exigir(padres.has(p)&&!vistos.has(p))
   vistos.add(p)
   p=padres.get(p)
  }
 }
}

function validarLocal({campana:a,vivero:s},id){
 exigir(a?.id===id&&a.fisica===true&&registro(a.mundo)&&registro(a.mundo.compras))
 exigir(Number.isSafeInteger(a.dia)&&a.dia>0&&typeof a.nombre==='string'&&a.nombre.length<=26)
 exigir(s?.version===1&&registro(s.plantas)&&registro(s.lotes)&&Array.isArray(s.cosecha))
 exigir(Number.isSafeInteger(s.serie)&&s.serie>=0&&Number.isFinite(s.segundos))
 validarFeria(s)
 const ids=new Set()
 for(const [k,p] of Object.entries(s.plantas)){
  const f=porClave.get(p.clave)
  exigir(f&&p.lugar===k&&Number.isSafeInteger(p.id)&&p.id>0&&!ids.has(p.id))
  exigir(rango(p.edad,0,1000)&&rango(p.agua,0,100)&&f.formas[p.variante])
  ids.add(p.id)
 }
 const m=a.mundo
 for(const k of tipos)if(m[k]!=null)exigir(valido(m[k],k)&&rango(m[k].x,8.4,30)&&rango(m[k].z,0,9.6))
 if(m.prologo?.album)exigir(typeof m.prologo.album==='string'&&m.prologo.album.startsWith('data:image/jpeg;base64,'))
 if(m.perfil)exigir(typeof m.perfil.nombre==='string'&&m.perfil.nombre.length<=22&&Number.isInteger(m.perfil.base))
 if(m.expansion?.modulos!=null)exigir(Number.isInteger(m.expansion.modulos)&&rango(m.expansion.modulos,5,9))
 if(s.medio?.bancales)exigir(Array.isArray(s.medio.bancales)&&s.medio.bancales.length<=16&&
   s.medio.bancales.every(b=>[b.w,b.d].every(n=>Number.isInteger(n)&&rango(n,2,8))))
 if(s.cuidados)exigir(registro(s.cuidados.stock)&&rango(s.cuidados.tic,0,300))
}
function ajustes(p){
 exigir(registro(p)&&registro(p.teclas))
 const salida={teclas:{}}
 if(p.transparenciaBrazos!=null){
  exigir(Number.isInteger(p.transparenciaBrazos)&&rango(p.transparenciaBrazos,0,100))
  salida.transparenciaBrazos=p.transparenciaBrazos
 }
 for(const k of ['musica','ambiente','efectos','hud','sensibilidad','calidad']){
  if(p[k]==null)continue
  exigir(rango(p[k],k==='hud'||k==='calidad'||k==='sensibilidad'?1:0,300));salida[k]=p[k]
 }
 for(const k of ['ayudas','quieto','silencio'])if(typeof p[k]==='boolean')salida[k]=p[k]
 for(const [a,b] of Object.entries(p.teclas)){
  exigir(/^Key[WASDERC]$/.test(a)&&typeof b==='string'&&/^(Key[A-Z]|Digit[0-9]|Space)$/.test(b))
  salida.teclas[a]=b
 }
 return salida
}

// El mismo validador de caja, inventario y campaña se ejecuta contra un
// almacenamiento de lectura aislado. Se limita también el trabajo del visor.
export function validarRespaldo(texto,objetos){
 try{
  exigir(typeof texto==='string'&&texto.length<=maxBytes&&new TextEncoder().encode(texto).length<=maxBytes)
  const copia=JSON.parse(texto)
  soloDatos(copia)
  exigir(copia.formato===formato&&copia.version===1&&registro(copia.planos))
  const e=copia.estado,id=e.campana.id
  exigir(esId(id)&&copia.revision===e.revision)
  validarLocal(e,id)
  const juego=crearCampana({almacen:{getItem:()=>JSON.stringify(e)}})
  const vista=juego.leer()
  exigir(vista?.id===id&&sedes.includes(vista.sede))
  const abiertas=new Set([vista.sede])
  for(const [sede,d] of Object.entries(e.red?.reposo||{})){
   exigir(sedes.includes(sede)&&!abiertas.has(sede))
   exigir(e.logistica.sedes[claves[sede]]?.protegida&&d.campana?.sede===sede)
   validarLocal(d,id)
   abiertas.add(sede)
  }
  for(const [sede,d] of Object.entries(copia.planos)){
   exigir(abiertas.has(sede))
   validarPlano(d,objetos)
  }
  exigir(abiertas.size===Object.keys(e.logistica.sedes).length&&copia.planos[vista.sede])
  copia.preferencias=ajustes(copia.preferencias)
  return copia
 }catch{throw new Error(formatoInvalido)}
}

export function exportarRespaldo(almacen,vista,prefs,objetos,espacio=1){
 const partida=clavePartida(espacio)
 const texto=almacen.getItem(partida)
 exigir(texto,revisa)
 const e=JSON.parse(texto)
 exigir(vista?.id===e.campana.id&&vista.revision===e.revision,revisa)
 const planos={}
 for(const k of [vista.sede,...Object.keys(e.red?.reposo||{})]){
  exigir(sedes.includes(k))
  const a=almacen.getItem(plano(vista.id,k))
  if(a)planos[k]=JSON.parse(a)
 }
 const preferencias=ajustes(prefs||JSON.parse(almacen.getItem(opciones)||'{"teclas":{}}'))
 const salida=JSON.stringify({formato,version:1,fecha:new Date().toISOString(),revision:e.revision,estado:e,planos,preferencias})
 validarRespaldo(salida,objetos)
 return salida
}

// Cada restauración utiliza un identificador local nuevo, incluso al cargar
// sobre la misma licencia. Se publica la campaña solo al final y su antecesora
// queda disponible en la pestaña inferior del soporte físico.
export function restaurarRespaldo(almacen,texto,vista,prefs,objetos,espacio=1){
 const partida=clavePartida(espacio)
 const copia=validarRespaldo(texto,objetos)
 if(esDemo()&&copia.estado.sede!==claves.hoja){
  // Viajar dentro de la copia antes de escribir el espacio o sus preferencias.
  let dato=JSON.stringify(copia.estado)
  const juego=crearCampana({almacen:{getItem:()=>dato,setItem:(_,v)=>{dato=v}}})
  exigir(copia.planos.hoja&&juego.accion('viajar',{destino:'hoja'}).ok,copiaFueraDeDemo)
  copia.estado=JSON.parse(dato)
 }
 const original=almacen.getItem(partida)
 const respaldo=exportarRespaldo(almacen,vista,prefs,objetos,espacio)
 const id=globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 const anterior=almacen.getItem(opciones)
 const e=copia.estado
 e.campana.id=id
 for(const d of Object.values(e.red?.reposo||{}))d.campana.id=id
 const plan=Object.entries(copia.planos).map(([k,d])=>[plano(id,k),JSON.stringify(d)])
 plan.push([retorno(id),respaldo])
 for(const [k] of plan)exigir(almacen.getItem(k)===null,revisa)
 const escritos=[]
 let ajustado=false
 try{
  for(const [k,v] of plan){
   almacen.setItem(k,v)
   escritos.push(k)
   exigir(almacen.getItem(k)===v,sinEspacio)
  }
  exigir(almacen.getItem(partida)===original&&almacen.getItem(opciones)===anterior,revisa)
  almacen.setItem(opciones,JSON.stringify(copia.preferencias))
  ajustado=true
  exigir(almacen.getItem(partida)===original,revisa)
  almacen.setItem(partida,JSON.stringify(e))
  return id
 }catch(err){
  for(const k of escritos)almacen.removeItem(k)
  if(ajustado){
   if(anterior===null)almacen.removeItem(opciones)
   else almacen.setItem(opciones,anterior)
  }
  throw new Error(err?.message===revisa?revisa:sinEspacio)
 }
}

function descargar(texto){
 const url=URL.createObjectURL(new Blob([texto],{type:'application/json'}))
 const a=document.createElement('a')
 a.href=url;a.download='Invernadero-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'
 document.body.append(a)
 try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
}


export function archivoLocal(ctx,avisar){
 const espacio=ctx.juego.espacio,id=ctx.juego.leer().id
 let pendiente
 function guardar(){
  if(ctx.juego.ensayo)throw new Error('Sal de la práctica para abrir los archivos de la campaña.')
  exigir(espacio===ctx.juego.espacio&&id===ctx.juego.leer()?.id,revisa)
  exigir(ctx.guardar(false,true),revisa)
  exigir(ctx.juego.persistente,sinEspacio)
  const vista=ctx.juego.leer()
  const guardada=JSON.parse(localStorage.getItem(clavePartida(espacio)))
  exigir(guardada?.campana?.id===vista.id&&guardada.revision===vista.revision,revisa)
  exigir(ctx.ctrl.guardarDistribucion()!==false,sinEspacio)
  return vista
 }
 function preparar(texto){
  const {estado:{campana:a}}=validarRespaldo(texto,ctx.objects)
  pendiente={texto,nombre:a.nombre,dia:a.dia}
  avisar('Confirma la carga para continuar con otra partida.')
 }
 function elegir(){
  const input=document.createElement('input')
  input.type='file';input.accept='.json,application/json'
  input.hidden=true;document.body.append(input)
  input.oncancel=()=>input.remove()
  input.onchange=async()=>{
   try{
    const f=input.files?.[0]
    exigir(f&&f.size>0&&f.size<=maxBytes)
    preparar(await f.text())
   }catch(err){avisar(errorVisible(err))}finally{input.remove()}
  }
  input.click()
 }
 function usar(op){
  try{
   if(op==='confirmar'&&pendiente){
    const vista=guardar()
    restaurarRespaldo(localStorage,pendiente.texto,vista,ctx.prefs,ctx.objects,espacio)
    pendiente=null
    location.reload()
   }else if(op==='cancelar'){pendiente=null;avisar('Conservas la partida actual.')}
   else if(op==='exportar'){
    const vista=guardar()
    descargar(exportarRespaldo(localStorage,vista,ctx.prefs,ctx.objects,espacio))
    avisar('Partida exportada. Guarda el archivo JSON en tu equipo.')
   }else if(op==='importar')elegir()
   else if(op==='muestra')preparar(JSON.stringify({...ejemplo,preferencias:ajustes(ctx.prefs)}))
   else if(op==='recuperar'){
    const texto=localStorage.getItem(retorno(ctx.juego.leer().id))
    if(texto)preparar(texto)
    else avisar('Aún no hay una copia anterior en esta licencia.')
   }
  }catch(err){avisar(errorVisible(err))}
 }
 return {usar,get pendiente(){return pendiente}}
}
