// Formato de transporte común a ambas puntas. Reconstruir los campos
// conocidos, nunca importar objetos de mundo ni ejecutar datos del remitente.
import {porClave} from '../vivero/catalogo.js'
import {exigir} from '../logistica/base.js'

export const codigoValido=id=>typeof id==='string'&&/^[A-F0-9]{12}$/.test(id)
export const operacionValida=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id)
const validar=ok=>exigir(ok,'PAQUETE','La ficha de la planta está incompleta o es incompatible.')
function texto(x,max=90){
 validar(typeof x==='string'&&x.length>0&&x.length<=max&&!/[<>"`\x00-\x1f]|(?:javascript|vbscript|data)\s*:/i.test(x))
 return x
}
function numero(x,a=0,b=100){
 validar(Number.isFinite(x)&&x>=a&&x<=b)
 return x
}
function entero(x,max=Number.MAX_SAFE_INTEGER){
 validar(Number.isSafeInteger(x))
 return numero(x,0,max)
}
function uid(x){
 validar(operacionValida(x)||typeof x==='string'&&/^anterior-[a-zA-Z0-9_-]{1,88}-\d+$/.test(x))
 return x
}
const tipos=new Set(['origen','etapa','luz','suelo','riego','salud','trasplante','cuidados','poda','cosecha','viaje','regalo'])
const tipo=k=>{validar(tipos.has(k));return k}
function ficha(s){
 const o=s?.origen
 validar(Array.isArray(s?.diario)&&s.diario.length<=64&&Array.isArray(s.duenos)&&s.duenos.length<=256)
 const origen=o==null?null:{dia:entero(o.dia),fecha:entero(o.fecha,8640000000000000),nombre:texto(o.nombre,32),
  metodo:texto(o.metodo),lugar:texto(o.lugar),medio:texto(o.medio),madre:o.madre==null?null:uid(o.madre)}
 const diario=s.diario.map(v=>({dia:entero(v.dia),tipo:tipo(v.tipo),texto:texto(v.texto),valor:entero(v.valor)}))
 const resumen=Object.fromEntries(Object.entries(s.resumen||{}).map(([k,v])=>[tipo(k),entero(v)]))
 const duenos=s.duenos.map(d=>{
  validar(codigoValido(d.id))
  return {id:d.id,nombre:texto(d.nombre,24),fecha:entero(d.fecha,8640000000000000)}
 })
 const viaje=s.viaje
 validar(viaje==null||operacionValida(viaje))
 return {uid:uid(s.uid),origen,diario,resumen,duenos,...(viaje?{viaje}:{})}
}
const organo=k=>{
 validar(typeof k==='string'&&/^[a-zA-Z0-9_.:/+,-]{1,96}$/.test(k)&&!(k in Object.prototype)&&k!=='prototype')
 return k
}
function mapa(x,leer,max=512){
 const pares=Object.entries(x)
 validar(pares.length<=max)
 return Object.fromEntries(pares.map(([k,v])=>[organo(k),leer(v)]))
}
function forma(f){
 const cortes=mapa(f.cortes,c=>{
  validar(!c.unica||['l','r'].includes(c.unica))
  return {n:entero(c.n,2),u:numero(c.u,0,1),t:numero(c.t,0,1e6),duracion:numero(c.duracion,.1,10),
   edad:numero(c.edad,0,7),...(c.unica?{unica:c.unica}:{})}
 },128)
 return {reloj:numero(f.reloj,0,1e6),fin:numero(f.fin,0,1e6),ensanche:numero(f.ensanche,0,1),
  meta:numero(f.meta,0,1),pares:entero(f.pares,14),total:entero(f.total,128),ciclo:numero(f.ciclo,.1,10),cortes}
}
export function empaquetar(p){
 const f=porClave.get(p?.clave)
 validar(f&&Number.isInteger(p.variante)&&!!f.formas[p.variante]&&p.edad>=2&&
  !p.plaga&&!p.tratada&&!p.cuarentena&&!p.muerta&&!p.cuidados?.foco&&!p.acompanante&&!p.recogida&&!p.reserva)
 const r={clave:f.clave,variante:p.variante,semillaVisual:entero(p.semillaVisual,4294967295),
  edad:numero(p.edad,2,7),agua:numero(p.agua),salud:numero(p.salud??100),calidad:numero(p.calidad??100),
  revisada:!!p.revisada,plaga:false,manual:true,pasaporte:ficha(p.pasaporte)}
 for(const k of ['cargaPoda','sanadaPorPoda','danoFoliar'])if(p[k]!=null)r[k]=numero(p[k])
 if(p.sintomaLuz!=null)r.sintomaLuz=numero(p.sintomaLuz,-1,1)
 if(p.histLuz?.length){
  // Compactar el día de luz al viajar para no transportar una fila por segundo.
  validar(Array.isArray(p.histLuz)&&p.histLuz.length<=3000)
  let duracion=0,energia=0,oscuro=0
  const hist=[]
  for(const v of p.histLuz){
   const seg=numero(v.seg,.000001,2880),ppfd=numero(v.ppfd,0,1e6)
   const ultimo=hist.at(-1)
   if(ultimo&&!!ultimo.ppfd===!!ppfd&&ultimo.seg+seg<=60){
    ultimo.ppfd=(ultimo.ppfd*ultimo.seg+ppfd*seg)/(ultimo.seg+seg)
    ultimo.seg+=seg
   }else hist.push({seg,ppfd})
   duracion+=seg;energia+=ppfd*seg
   if(!ppfd)oscuro+=seg
  }
  // El motor consume exactamente 2880 s de historial. No aceptar días truncados.
  validar(Math.abs(duracion-2880)<.00001&&hist.length<=512)
  r.histLuz=hist;r.dli=energia*30/1e6;r.oscuridadH=oscuro/120
 }
 if(p.cortes)r.cortes=entero(p.cortes)
 if(p.hojasCortadas){
  validar(Array.isArray(p.hojasCortadas)&&p.hojasCortadas.length<=512)
  r.hojasCortadas=p.hojasCortadas.map(organo)
 }
 if(p.hojasAfectadas)r.hojasAfectadas=mapa(p.hojasAfectadas,n=>entero(n,3))
 if(p.formacion)r.formacion=forma(p.formacion)
 if(p.cuidados){
  const c=p.cuidados
  r.cuidados={edad:r.edad,exposicion:{},revisiones:0}
  for(const k of ['N','P','K','micro','aire','ph','sales','estres'])r.cuidados[k]=numero(c[k])
  for(const k of ['maleza','vermiculita','cicatriz','desmalezado'])if(c[k])r.cuidados[k]=true
 }
 return r
}
