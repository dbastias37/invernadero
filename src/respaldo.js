import ejemplo from './campana/ejemplo.json' with {type:'json'}
import {crearCampana} from './campana/index.js'
import {porClave} from './vivero/catalogo.js'

// El archivo contiene solo datos. Las claves de destino se construyen aquí,
// nunca se leen rutas ni nombres de almacenamiento enviados por el archivo.
const partida='invernadero.campana.v1'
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
function exigir(ok,causa=formatoInvalido){
 if(!ok)throw new Error(causa)
}
const registro=x=>x&&typeof x==='object'&&!Array.isArray(x)
const rango=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
const esId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,88}$/.test(s)
const errorVisible=e=>[formatoInvalido,sinEspacio,revisa].includes(e?.message)?e.message:formatoInvalido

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
  if(p===null)exigir(y===0&&n===0&&x>0&&x<30&&z>0&&z<9.6)
  if(objetos){
   const o=objetos.get(id)
   exigir(o&&(!p||o.kind!=='large'&&objetos.get(p)?.shelves?.[n]?.y===y))
  }
  padres.set(id,p)
 }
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
 const ids=new Set()
 for(const [k,p] of Object.entries(s.plantas)){
  const f=porClave.get(p.clave)
  exigir(f&&p.lugar===k&&Number.isSafeInteger(p.id)&&p.id>0&&!ids.has(p.id))
  exigir(rango(p.edad,0,1000)&&rango(p.agua,0,100)&&f.formas[p.variante])
  ids.add(p.id)
 }
 const m=a.mundo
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

export function exportarRespaldo(almacen,vista,prefs,objetos){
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
export function restaurarRespaldo(almacen,texto,vista,prefs,objetos){
 const copia=validarRespaldo(texto,objetos)
 const original=almacen.getItem(partida)
 const respaldo=exportarRespaldo(almacen,vista,prefs,objetos)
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

const x=8.565,y=1.55,z=3.1
function soporte({T,scene}){
 const g=new T.Group()
 g.name='Archivo de la florería'
 scene.add(g);g.position.set(x,y,z);g.rotation.y=Math.PI/2
 const cubo=(p,color,a,b,c,w,h,d)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.71}))
  o.position.set(a,b,c);p.add(o);return o
 }
 function letrero(p,texto,a,b,c,w,h,tono='#ffeac6'){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=Math.round(512*h/w)
  const r=canvas.getContext('2d')
  r.textAlign='center';r.textBaseline='middle';r.fillStyle=tono
  r.font='bold '+Math.round(canvas.height*.76)+'px Arial'
  r.fillText(texto,256,canvas.height*.53,498)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
  o.position.set(a,b,c);p.add(o)
 }
 cubo(g,0x214c42,0,0,-.055,.73,.55,.098)
 for(const u of [-1,1])cubo(g,0xb9905d,0,u*.26,-.005,.75,.027,.137)
 letrero(g,'ARCHIVO   /   PARTIDA',0,.2,0,.57,.064)
 cubo(g,0x173c36,0,-.116,.033,.67,.063,.087)
 cubo(g,0x325451,0,-.197,.007,.66,.068,.038)
 letrero(g,'Recuperar copia anterior',0,-.197,.027,.55,.047)
 // El tercer disquete es una partida local preconfigurada para probar
 // el cultivo avanzado. Usa el mismo proceso de recuperación que una copia.
 cubo(g,0x183e37,.52,0,-.054,.315,.416,.097)
 cubo(g,0xf5b83f,.52,.025,.011,.254,.249,.037)
 cubo(g,0x47534a,.52,.088,.034,.168,.08,.013)
 cubo(g,0xb6bcb3,.505,.088,.043,.105,.08,.013)
 cubo(g,0xfff5d8,.52,-.039,.033,.224,.093,.012)
 letrero(g,'DÍA 4',.52,-.04,.041,.159,.067,'#5d351b')
 letrero(g,'ENSAYO',.52,-.151,.012,.248,.052)
 const discos=[]
 for(const signo of [-1,1]){
  const d=new T.Group()
  d.position.set(signo*.161,.021,.029)
  g.add(d);discos.push(d)
  cubo(d,signo<0?0x468f90:0xae5c3a,0,0,0,.228,.231,.033)
  cubo(d,0x20373e,0,.073,.017,.17,.083,.004)
  cubo(d,0xb3b5ad,-.02,.073,.021,.119,.083,.005)
  cubo(d,0x213137,.009,.075,.025,.027,.06,.004)
  cubo(d,0xf0e8ce,0,-.038,.019,.198,.101,.006)
  cubo(d,0xcc9b4d,0,-.074,.023,.186,.009,.003)
  letrero(d,signo<0?'EXPORTAR':'IMPORTAR',0,-.028,.024,.187,.039,'#173b3b')
 }
 return {g,discos}
}

function descargar(texto){
 const url=URL.createObjectURL(new Blob([texto],{type:'application/json'}))
 const a=document.createElement('a')
 a.href=url;a.download='Invernadero-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'
 document.body.append(a)
 try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
}

export function crearRespaldo(ctx){
 let modelo,pendiente,activo=false,progreso=0,hecho=false,cargando=false,serie=0
 function iniciar(){
  modelo??=soporte(ctx)
  modelo.g.visible=activo=true
  pendiente=null
 }
 function soltar(){
  progreso=0;hecho=false
  if(modelo)for(const d of modelo.discos)d.position.y=.021
 }
 function salir(){
  serie++;activo=false;cargando=false;pendiente=null
  if(modelo)modelo.g.visible=false
  soltar()
 }
 function fallo(err){
  ctx.avisar(errorVisible(err));ctx.sonido('error')
 }
 function preparar(texto,k){
  const {estado:{campana:a}}=validarRespaldo(texto,ctx.objects)
  pendiente={texto,k,nombre:a.nombre,dia:a.dia,vence:performance.now()+60000}
  ctx.avisar('Copia de '+a.nombre+' · Día '+a.dia+' · Arrastra hacia arriba para confirmar o Esc para cancelar.')
 }
 function elegir(){
  const n=++serie
  const input=document.createElement('input')
  input.type='file';input.accept='.json,application/json'
  input.hidden=true;document.body.append(input)
  cargando=true
  ctx.modal(true)
  function terminar(){
   input.remove()
   if(serie!==n||!activo)return false
   cargando=false;ctx.modal(false);return true
  }
  input.oncancel=()=>{if(terminar())ctx.avisar('Importación cancelada.')}
  input.onchange=async()=>{
   try{
    const f=input.files?.[0]
    exigir(f&&f.size>0&&f.size<=maxBytes)
    const texto=await f.text()
    if(terminar())try{preparar(texto,1)}catch(err){fallo(err)}
   }catch(err){if(terminar())fallo(err)}
  }
  try{input.click()}catch(err){terminar();throw err}
 }
 function guardar(){
  ctx.guardar()
  exigir(ctx.juego.persistente,sinEspacio)
  const vista=ctx.juego.leer()
  const guardada=JSON.parse(localStorage.getItem(partida))
  exigir(guardada?.campana?.id===vista.id&&guardada.revision===vista.revision,revisa)
  ctx.ctrl.guardarDistribucion()
  return vista
 }
 function ejecutar(k,confirmar){
  try{
   if(confirmar){
    const vista=guardar()
    restaurarRespaldo(localStorage,pendiente.texto,vista,ctx.prefs,ctx.objects)
    pendiente=null;cargando=true
    ctx.avisar('Copia restaurada. Elige Continuar en la portada.')
    location.reload()
   }else if(k===0){
    const vista=guardar()
    descargar(exportarRespaldo(localStorage,vista,ctx.prefs,ctx.objects))
    ctx.avisar('Partida exportada · Busca el archivo JSON en Descargas.')
   }else if(k===1)elegir()
   else if(k===3)preparar(JSON.stringify({...ejemplo,preferencias:ajustes(ctx.prefs)}),k)
   else{
    const texto=localStorage.getItem(retorno(ctx.juego.leer().id))
    if(texto)preparar(texto,k)
    else ctx.avisar('Aún no hay una copia anterior en esta licencia.')
   }
  }catch(err){fallo(err)}
 }
 function foco(){
  if(!activo||ctx.enModal||ctx.util||ctx.ctrl.moving||cargando)return
  const {origin:o,direction:d}=ctx.ray.ray
  if(d.x>=-.015||o.x<x+.05)return
  const t=(x+.044-o.x)/d.x
  if(t<=0||t>2.65||ctx.hit()?.hit?.distance<t-.2)return
  const a=z-(o.z+t*d.z),b=o.y+t*d.y-y
  const demo=Math.abs(a-.52)<.155&&Math.abs(b)<.20
  if(!demo&&(Math.abs(a)>.341||b<-.246||b>.176))return
  const k=demo?3:b<-.14?2:a<0?0:1
  if(pendiente&&performance.now()>pendiente.vence)pendiente=null
  const confirmar=pendiente?.k===k
  const texto=confirmar?'↑ Confirmar '+pendiente.nombre+' · Día '+pendiente.dia+' · Se conserva copia previa · Esc cancelar':
   k===3?'↓ Probar el día 4 · Seis cultivos listos, obras y viajes':
   k===0?'↑ Extraer disco · Descargar partida JSON':k===1?'↓ Introducir disco · Elegir copia JSON':'↓ Recuperar la partida anterior'
  return {id:'respaldo-'+k,texto,prioridad:84,fijar:true,progreso,soltar,gesto({dx,dy}){
   if(hecho||cargando||Math.abs(dy)<Math.abs(dx)*.4)return
   const arriba=confirmar||k===0
   progreso=Math.min(1,progreso+Math.max(0,arriba?-dy:dy)/(confirmar?126:76))
   if(k<2)modelo.discos[k].position.y=.021+(arriba?.13:-.054)*progreso
   if(progreso<1)return
   hecho=true
   ejecutar(k,confirmar)
  }}
 }
 function tecla(k){
  if(k!=='Escape'||!pendiente)return false
  pendiente=null;ctx.avisar('Importación cancelada.');return true
 }
 function paso(){if(pendiente&&performance.now()>pendiente.vence)pendiente=null}
 return {iniciar,salir,foco,tecla,paso,objetivo:()=>pendiente?'Arrastra hacia arriba sobre el mismo disco para restaurar o pulsa Esc para cancelar.':null}
}
