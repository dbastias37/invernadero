import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const error=(estado,mensaje)=>Object.assign(Error(mensaje),{estado})
const cookie='__Host-invernadero'
// El plazo pertenece a la base y sobrevive a la suspensión por inactividad
// del servicio web. Si se conoce un vencimiento anterior, se usa el menor.
export async function cierreBeta(db,limite,ahora=Date.now()){
 const tope=limite==='automatico'?Infinity:Date.parse(limite)
 if(Number.isNaN(tope))throw Error('Fecha de cierre inválida.')
 const propuesta=Math.min(ahora+28*86400000,tope)
 return db.transaccion(async({ejecutar,uno})=>{
  await ejecutar('CREATE TABLE IF NOT EXISTS plazo_beta(id INTEGER PRIMARY KEY,fin BIGINT NOT NULL)')
  await ejecutar(`INSERT INTO plazo_beta VALUES(1,?) ON CONFLICT(id) DO UPDATE
   SET fin=excluded.fin WHERE plazo_beta.fin>excluded.fin`,propuesta)
  return new Date((await uno('SELECT fin FROM plazo_beta WHERE id=1')).fin).toISOString()
 })
}
export function configurarBeta({origen,huellas,cierre,google}){
 const u=new URL(origen)
 const fin=Date.parse(cierre)
 const pases=new Set((huellas||'').split(','))
 if(u.protocol!=='https:'||u.origin!==origen||!Number.isFinite(fin)||
    !/^\d+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(google)||
    ![...pases].every(p=>/^[0-9a-f]{64}$/.test(p)))throw Error('Configuración de beta incompleta.')
 const portada=readFileSync(new URL('./invitacion.html',import.meta.url),'utf8')
  .replaceAll('{{cierre}}',new Date(fin).toLocaleString('es-CL',{timeZone:'America/Santiago',dateStyle:'long',timeStyle:'short'})+' (hora de Chile continental)')
 const huella=codigo=>{
  if(typeof codigo!=='string'||!/^[A-Za-z0-9_-]{32}$/.test(codigo))return
  const h=createHash('sha256').update(codigo).digest('hex')
  if(pases.has(h))return h
 }
 function leer(req){
  return huella(req.headers.cookie?.split(/; */).find(c=>c.startsWith(cookie+'='))?.slice(cookie.length+1))
 }
 function abrir(res,codigo){
  if(!huella(codigo))throw error(403,'Invitación incorrecta. Pide a quien te invitó el enlace completo.')
  res.setHeader('Set-Cookie',cookie+'='+codigo+'; Path=/; Secure; HttpOnly; SameSite=Lax; Expires='+new Date(fin).toUTCString())
 }
 const contadores=new Map()
 function limitar(pase){
  const ahora=Date.now()
  let ventana=contadores.get(pase)
  if(!ventana||ventana.fin<=ahora)contadores.set(pase,ventana={fin:ahora+60000,n:0})
  if(++ventana.n>(pase?120:250))throw error(429,'Espera un minuto antes de volver a intentarlo.')
 }
 return {leer,abrir,limitar,portada,fin,origen,host:u.host}
}
