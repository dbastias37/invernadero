// Todas las escrituras de una operación se hacen en la misma transacción.
// El cliente nunca elige la identidad del remitente ni el historial de dueños.
import {createHash,randomBytes} from 'node:crypto'
import {codigoValido,operacionValida,empaquetar} from '../src/amigos/paquete.js'

const hash=v=>createHash('sha256').update(v).digest('hex')
const secreto=()=>randomBytes(32).toString('base64url')
const id=()=>randomBytes(16).toString('hex')
const exigir=(ok,mensaje='Datos incompletos.',estado=400)=>{
 if(!ok)throw Object.assign(Error(mensaje),{estado})
}
const campos='id,nombre,frase,avatar'
function texto(v,n,opcional=false){
 exigir(typeof v==='string'&&v.length<=n&&!/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(v))
 v=v.trim().normalize('NFC')
 exigir((opcional||v)&&v.length<=n)
 return v
}
function datos(d){
 const nombre=texto(d.nombre,22)
 exigir(/^[\p{L}\p{M}\p{N} ._'-]+$/u.test(nombre)&&/[\p{L}\p{N}]/u.test(nombre),'Usa letras y números para tu nombre.')
 exigir(Number.isInteger(d.avatar)&&d.avatar>=0&&d.avatar<12)
 return [nombre,texto(d.frase||'',100,true),d.avatar]
}
const sintetizar=p=>p&&({clave:p.clave,variante:p.variante,uid:p.pasaporte.uid})
export function correo(db){
 db.exec(`
  PRAGMA foreign_keys=ON;
  PRAGMA busy_timeout=5000;
  PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS perfiles(
   id TEXT PRIMARY KEY,nombre TEXT NOT NULL,frase TEXT NOT NULL,avatar INTEGER NOT NULL,
   llave TEXT UNIQUE,google TEXT UNIQUE);
  CREATE TABLE IF NOT EXISTS sesiones(token TEXT PRIMARY KEY,yo TEXT REFERENCES perfiles,vence INTEGER);
  CREATE TABLE IF NOT EXISTS relaciones(
   a TEXT REFERENCES perfiles,b TEXT REFERENCES perfiles,solicita TEXT REFERENCES perfiles,
   PRIMARY KEY(a,b),CHECK(a<b));
  CREATE TABLE IF NOT EXISTS bloqueos(autor TEXT REFERENCES perfiles,otro TEXT REFERENCES perfiles,PRIMARY KEY(autor,otro));
  CREATE TABLE IF NOT EXISTS cartas(
   id TEXT PRIMARY KEY,op TEXT,autor TEXT REFERENCES perfiles,destino TEXT REFERENCES perfiles,
   asunto TEXT,cuerpo TEXT,fecha INTEGER,leida INTEGER,planta TEXT,estado TEXT,recibo TEXT,UNIQUE(autor,op));
  CREATE INDEX IF NOT EXISTS recibidas ON cartas(destino,estado,fecha);
  CREATE INDEX IF NOT EXISTS enviadas ON cartas(autor,estado,fecha);
  CREATE TABLE IF NOT EXISTS ejemplares(uid TEXT PRIMARY KEY,titular TEXT REFERENCES perfiles,carta TEXT REFERENCES cartas);
 `)
 const uno=(sql,...args)=>db.prepare(sql).get(...args)
 const lista=(sql,...args)=>db.prepare(sql).all(...args)
 const ejecutar=(sql,...args)=>db.prepare(sql).run(...args)
 const perfil=k=>uno('SELECT '+campos+' FROM perfiles WHERE id=?',k)
 const relacion=(a,b)=>uno('SELECT solicita FROM relaciones WHERE a=? AND b=?',...[a,b].sort())
 const bloqueo=(a,b)=>uno('SELECT 1 FROM bloqueos WHERE (autor=? AND otro=?) OR (autor=? AND otro=?)',a,b,b,a)
 const amistad=(a,b)=>relacion(a,b)?.solicita===null
 function sesion(yo,clave){
  const token=secreto(),ahora=Date.now()
  ejecutar('DELETE FROM sesiones WHERE vence<=?',ahora)
  ejecutar('INSERT INTO sesiones VALUES(?,?,?)',hash(token),yo,ahora+7*86400000)
  return {token,clave,perfil:perfil(yo)}
 }
 function elegible(p,yo){
  const f=p.pasaporte
  const registro=uno('SELECT titular,planta,recibo FROM ejemplares JOIN cartas ON carta=id WHERE uid=?',f.uid)
  if(!registro)return !f.viaje&&!f.duenos.length
  const previa=JSON.parse(registro.planta)
  return registro.titular===yo&&registro.recibo&&f.viaje===previa.pasaporte.viaje&&
   p.clave===previa.clave&&p.variante===previa.variante&&p.semillaVisual===previa.semillaVisual&&
   JSON.stringify(f.origen)===JSON.stringify(previa.pasaporte.origen)&&
   JSON.stringify(f.duenos)===JSON.stringify(previa.pasaporte.duenos)
 }
 function procesar(d,token,sub){
  const {accion,otro}=d
  const yo=uno('SELECT yo FROM sesiones WHERE token=? AND vence>?',hash(token),Date.now())?.yo
  if(accion==='registro'||accion==='google'){
   const google=accion==='google'
   if(google){
    exigir(sub,'No se pudo comprobar la cuenta de Google.',401)
    const existe=uno('SELECT id FROM perfiles WHERE google=?',hash(sub))
    if(existe)return sesion(existe.id)
   }
   const k=randomBytes(6).toString('hex').toUpperCase(),clave=google?undefined:'IV-'+secreto()
   ejecutar('INSERT INTO perfiles VALUES(?,?,?,?,?,?)',k,...datos(d),clave?hash(clave):null,google?hash(sub):null)
   return sesion(k,clave)
  }
  if(accion==='acceso'){
   const p=uno('SELECT id FROM perfiles WHERE llave=?',hash(texto(d.clave,64)))
   exigir(p,'La clave privada no es válida en este servidor.',401)
   return sesion(p.id)
  }
  if(accion==='perfil'){
   exigir(codigoValido(otro)&&perfil(otro)&&(!yo||!bloqueo(yo,otro)),'No se encontró esa tarjeta.',404)
   return {perfil:perfil(otro)}
  }
  if(accion==='salir'){
   ejecutar('DELETE FROM sesiones WHERE token=?',hash(token))
   return {}
  }
  exigir(yo,'Vuelve a iniciar sesión.',401)
  if(accion==='editar'){
   ejecutar('UPDATE perfiles SET nombre=?,frase=?,avatar=? WHERE id=?',...datos(d),yo)
   return {perfil:perfil(yo)}
  }
  if(accion==='estado'){
   const r={perfil:perfil(yo),amigos:[],recibidas:[],enviadas:[],bloqueados:[],
    nuevas:uno("SELECT count(*) n FROM cartas WHERE destino=? AND estado='lista' AND leida IS NULL",yo).n}
   for(const v of lista('SELECT * FROM relaciones WHERE a=? OR b=?',yo,yo)){
    const campo=!v.solicita?'amigos':v.solicita===yo?'enviadas':'recibidas'
    r[campo].push(perfil(v.a===yo?v.b:v.a))
   }
   r.bloqueados=lista('SELECT otro FROM bloqueos WHERE autor=?',yo).map(v=>perfil(v.otro))
   return r
  }
  if(['invitar','aceptar','rechazar','cancelar','eliminar','bloquear','desbloquear'].includes(accion)){
   exigir(codigoValido(otro)&&otro!==yo&&perfil(otro),'Elige otra tarjeta válida.')
   const par=[yo,otro].sort(),r=relacion(yo,otro)
   if(accion==='bloquear'){
    ejecutar('INSERT OR IGNORE INTO bloqueos VALUES(?,?)',yo,otro)
    ejecutar('DELETE FROM relaciones WHERE a=? AND b=?',...par)
    return {}
   }
   if(accion==='desbloquear'){
    ejecutar('DELETE FROM bloqueos WHERE autor=? AND otro=?',yo,otro)
    return {}
   }
   exigir(!bloqueo(yo,otro),'Esta tarjeta no está disponible.')
   if(accion==='invitar'){
    exigir(!r,'Ya son amigos o tienen una invitación pendiente.',409)
    for(const k of par)exigir(uno('SELECT count(*) n FROM relaciones WHERE a=? OR b=?',k,k).n<150,'Se alcanzó el límite de contactos.')
    ejecutar('INSERT INTO relaciones VALUES(?,?,?)',...par,yo)
   }else if(accion==='aceptar'){
    exigir(r?.solicita===otro,'La invitación ya no está pendiente.')
    ejecutar('UPDATE relaciones SET solicita=NULL WHERE a=? AND b=?',...par)
   }else{
    exigir(r&&r.solicita===(accion==='eliminar'?null:accion==='cancelar'?yo:otro),'La relación ya cambió.')
    ejecutar('DELETE FROM relaciones WHERE a=? AND b=?',...par)
   }
   return {}
  }
  if(accion==='escribir'){
   exigir(operacionValida(d.op)&&codigoValido(otro)&&amistad(yo,otro),'Solo puedes escribir a tus amistades.')
   const previa=uno('SELECT id FROM cartas WHERE autor=? AND op=?',yo,d.op)
   if(previa)return previa
   const asunto=texto(d.asunto,64),cuerpo=texto(d.cuerpo,1500),k=id()
   let planta=null
   if(d.planta!=null){
    try{planta=empaquetar(d.planta)}catch{exigir(false,'Este ejemplar no está listo para viajar.')}
    exigir(elegible(planta,yo),'Este pasaporte ya viajó o pertenece a otra persona.',409)
    exigir(planta.pasaporte.duenos.length<256,'Este pasaporte alcanzó su límite de viajes.')
   }
   ejecutar('INSERT INTO cartas VALUES(?,?,?,?,?,?,?,NULL,?,?,NULL)',k,d.op,yo,otro,asunto,cuerpo,Date.now(),
    planta?JSON.stringify(planta):null,planta?'borrador':'lista')
   return {id:k}
  }
  if(accion==='buzon'){
   const enviadas=d.enviadas===true
   const pagina=Number.isSafeInteger(d.pagina)&&d.pagina>0&&d.pagina<10000?d.pagina:0
   const filas=lista("SELECT id,autor,destino,asunto,fecha,leida,planta IS NOT NULL regalo,recibo IS NOT NULL retirada FROM cartas WHERE estado='lista' AND "+
    (enviadas?'autor':'destino')+'=? ORDER BY fecha DESC,rowid DESC LIMIT 13 OFFSET ?',yo,pagina*12)
   return {mas:filas.length>12,cartas:filas.slice(0,12).map(c=>({...c,contacto:perfil(enviadas?c.destino:c.autor)}))}
  }
  exigir(operacionValida(d.id))
  const c=uno('SELECT * FROM cartas WHERE id=? AND (autor=? OR destino=?)',d.id,yo,yo)
  exigir(c,'No se encontró la carta.',404)
  const p=c.planta&&JSON.parse(c.planta)
  if(accion==='despachar'){
   exigir(c.autor===yo&&p)
   // Si se cortó la red tras el COMMIT, repetir devuelve el mismo resultado.
   if(c.estado==='borrador'){
    const cancelar=!amistad(yo,c.destino)||!elegible(p,yo)
    if(cancelar)ejecutar("UPDATE cartas SET estado='devuelta' WHERE id=?",c.id)
    else{
     const f=p.pasaporte,fecha=Date.now()
     const dueno=id=>({id,nombre:perfil(id).nombre,fecha})
     if(!f.duenos.length)f.duenos.push(dueno(yo))
     else f.duenos.at(-1).nombre=perfil(yo).nombre
     f.duenos.push(dueno(c.destino))
     f.viaje=c.id
     ejecutar("UPDATE cartas SET fecha=?,planta=?,estado='lista' WHERE id=?",fecha,JSON.stringify(p),c.id)
     ejecutar('INSERT OR REPLACE INTO ejemplares VALUES(?,?,?)',f.uid,c.destino,c.id)
    }
    return {devuelta:cancelar}
   }
   return {devuelta:c.estado==='devuelta'}
  }
  exigir(c.estado==='lista','Carta no disponible.',404)
  if(accion==='leer'){
   if(c.destino===yo&&!c.leida)ejecutar('UPDATE cartas SET leida=? WHERE id=?',Date.now(),c.id)
   return {id:c.id,asunto:c.asunto,cuerpo:c.cuerpo,fecha:c.fecha,de:perfil(c.autor),para:perfil(c.destino),
    retirada:!!c.recibo,regalo:sintetizar(p)}
  }
  if(accion==='recibir'){
   exigir(p&&c.destino===yo&&operacionValida(d.recibo),'Solo puede retirar la persona destinataria.',403)
   const titular=uno('SELECT carta FROM ejemplares WHERE uid=?',p.pasaporte.uid)
   if(titular?.carta!==c.id||c.recibo&&c.recibo!==d.recibo)return {ocupada:true}
   if(!c.recibo)ejecutar('UPDATE cartas SET recibo=? WHERE id=?',d.recibo,c.id)
   return {planta:p}
  }
  exigir(false)
 }
 return (d,token='',sub)=>{
  db.exec('BEGIN IMMEDIATE')
  try{
   const salida=procesar(d,token,sub)
   db.exec('COMMIT')
   return salida
  }catch(error){db.exec('ROLLBACK');throw error}
 }
}
