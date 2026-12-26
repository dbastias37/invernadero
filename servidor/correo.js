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
 return (d,token='',sub,pase)=>db.transaccion(q=>procesar(q,d,token,sub,pase))
}
async function procesar({uno,lista,ejecutar},d,token,sub,pase){
 const perfil=k=>uno('SELECT '+campos+' FROM perfiles WHERE id=?',k)
 const relacion=(a,b)=>uno('SELECT solicita FROM relaciones WHERE a=? AND b=?',...[a,b].sort())
 const bloqueo=(a,b)=>uno('SELECT 1 FROM bloqueos WHERE (autor=? AND otro=?) OR (autor=? AND otro=?)',a,b,b,a)
 const amistad=async(a,b)=>(await relacion(a,b))?.solicita===null
 async function sesion(yo,clave){
  const token=secreto(),ahora=Date.now()
  await ejecutar('DELETE FROM sesiones WHERE vence<=?',ahora)
  await ejecutar('INSERT INTO sesiones VALUES(?,?,?)',hash(token),yo,ahora+7*86400000)
  return {token,clave,perfil:await perfil(yo)}
 }
 async function elegible(p,yo){
  const f=p.pasaporte
  const registro=await uno('SELECT titular,planta,recibo FROM ejemplares JOIN cartas ON carta=id WHERE uid=?',f.uid)
  if(!registro)return !f.viaje&&!f.duenos.length
  const previa=JSON.parse(registro.planta)
  return registro.titular===yo&&registro.recibo&&f.viaje===previa.pasaporte.viaje&&
   p.clave===previa.clave&&p.variante===previa.variante&&p.semillaVisual===previa.semillaVisual&&
   JSON.stringify(f.origen)===JSON.stringify(previa.pasaporte.origen)&&
   JSON.stringify(f.duenos)===JSON.stringify(previa.pasaporte.duenos)
 }
 const {accion,otro}=d
 const yo=(await uno('SELECT yo FROM sesiones WHERE token=? AND vence>?',hash(token),Date.now()))?.yo
 const registrado=pase&&(await uno('SELECT yo FROM invitaciones WHERE huella=?',pase))?.yo
 if(pase&&accion!=='google')exigir(yo&&registrado===yo,'Inicia sesión con la cuenta de Google asociada a tu invitación.',401)
 if(accion==='registro'||accion==='google'){
  const google=accion==='google'
  if(google){
   exigir(sub,'No se pudo comprobar la cuenta de Google.',401)
   const existe=await uno('SELECT id FROM perfiles WHERE google=?',hash(sub))
   if(pase)exigir(registrado===existe?.id,'Esta invitación y tu cuenta no coinciden. Usa tu enlace personal.',403)
   if(existe)return sesion(existe.id)
  }
  const k=randomBytes(6).toString('hex').toUpperCase(),clave=google?undefined:'IV-'+secreto()
  await ejecutar('INSERT INTO perfiles VALUES(?,?,?,?,?,?)',k,...datos(d),clave?hash(clave):null,google?hash(sub):null)
  if(pase)await ejecutar('INSERT INTO invitaciones VALUES(?,?)',pase,k)
  return sesion(k,clave)
 }
 if(accion==='acceso'){
  const p=await uno('SELECT id FROM perfiles WHERE llave=?',hash(texto(d.clave,64)))
  exigir(p,'La clave privada no es válida en este servidor.',401)
  return sesion(p.id)
 }
 if(accion==='perfil'){
  const tarjeta=codigoValido(otro)&&await perfil(otro)
  exigir(tarjeta&&(!yo||!await bloqueo(yo,otro)),'No se encontró esa tarjeta.',404)
  return {perfil:tarjeta}
 }
 if(accion==='salir'){
  await ejecutar('DELETE FROM sesiones WHERE token=?',hash(token))
  return {}
 }
 exigir(yo,'Vuelve a iniciar sesión.',401)
 if(accion==='editar'){
  await ejecutar('UPDATE perfiles SET nombre=?,frase=?,avatar=? WHERE id=?',...datos(d),yo)
  return {perfil:await perfil(yo)}
 }
 if(accion==='estado'){
  const r={perfil:await perfil(yo),amigos:[],recibidas:[],enviadas:[],bloqueados:[],
   nuevas:(await uno("SELECT count(*) n FROM cartas WHERE destino=? AND estado='lista' AND leida IS NULL",yo)).n}
  for(const v of await lista('SELECT p.id,p.nombre,p.frase,p.avatar,r.solicita FROM relaciones r JOIN perfiles p ON p.id=CASE WHEN r.a=? THEN r.b ELSE r.a END WHERE r.a=? OR r.b=?',yo,yo,yo)){
   const campo=!v.solicita?'amigos':v.solicita===yo?'enviadas':'recibidas'
   delete v.solicita
   r[campo].push(v)
  }
  r.bloqueados=await lista('SELECT '+campos+' FROM perfiles WHERE id IN (SELECT otro FROM bloqueos WHERE autor=?)',yo)
  return r
 }
 if(['invitar','aceptar','rechazar','cancelar','eliminar','bloquear','desbloquear'].includes(accion)){
  exigir(codigoValido(otro)&&otro!==yo&&await perfil(otro),'Elige otra tarjeta válida.')
  const par=[yo,otro].sort(),r=await relacion(yo,otro)
  if(accion==='bloquear'){
   await ejecutar('INSERT INTO bloqueos VALUES(?,?) ON CONFLICT DO NOTHING',yo,otro)
   await ejecutar('DELETE FROM relaciones WHERE a=? AND b=?',...par)
   return {}
  }
  if(accion==='desbloquear'){
   await ejecutar('DELETE FROM bloqueos WHERE autor=? AND otro=?',yo,otro)
   return {}
  }
  exigir(!await bloqueo(yo,otro),'Esta tarjeta no está disponible.')
  if(accion==='invitar'){
   exigir(!r,'Ya son amigos o tienen una invitación pendiente.',409)
   for(const k of par)exigir((await uno('SELECT count(*) n FROM relaciones WHERE a=? OR b=?',k,k)).n<150,'Se alcanzó el límite de contactos.')
   await ejecutar('INSERT INTO relaciones VALUES(?,?,?)',...par,yo)
  }else if(accion==='aceptar'){
   exigir(r?.solicita===otro,'La invitación ya no está pendiente.')
   await ejecutar('UPDATE relaciones SET solicita=NULL WHERE a=? AND b=?',...par)
  }else{
   exigir(r&&r.solicita===(accion==='eliminar'?null:accion==='cancelar'?yo:otro),'La relación ya cambió.')
   await ejecutar('DELETE FROM relaciones WHERE a=? AND b=?',...par)
  }
  return {}
 }
 if(accion==='escribir'){
  exigir(operacionValida(d.op)&&codigoValido(otro)&&await amistad(yo,otro),'Solo puedes escribir a tus amistades.')
  const previa=await uno('SELECT id FROM cartas WHERE autor=? AND op=?',yo,d.op)
  if(previa)return previa
  if(pase){
   const {n}=await uno('SELECT count(*) n FROM cartas WHERE autor=? AND fecha>?',yo,Date.now()-86400000)
   exigir(n<60,'El límite de la beta es de 60 cartas al día.',429)
  }
  const asunto=texto(d.asunto,64),cuerpo=texto(d.cuerpo,1500),k=id()
  let planta=null
  if(d.planta!=null){
   try{planta=empaquetar(d.planta)}catch{exigir(false,'Este ejemplar no está listo para viajar.')}
   exigir(await elegible(planta,yo),'Este pasaporte ya viajó o pertenece a otra persona.',409)
   exigir(planta.pasaporte.duenos.length<256,'Este pasaporte alcanzó su límite de viajes.')
  }
  await ejecutar('INSERT INTO cartas VALUES(?,?,?,?,?,?,?,NULL,?,?,NULL)',k,d.op,yo,otro,asunto,cuerpo,Date.now(),
   planta?JSON.stringify(planta):null,planta?'borrador':'lista')
  return {id:k}
 }
 if(accion==='buzon'){
  const enviadas=d.enviadas===true
  const pagina=Number.isSafeInteger(d.pagina)&&d.pagina>0&&d.pagina<10000?d.pagina:0
  const filas=await lista("SELECT id,autor,destino,asunto,fecha,leida,planta IS NOT NULL regalo,recibo IS NOT NULL retirada FROM cartas WHERE estado='lista' AND "+
   (enviadas?'autor':'destino')+'=? ORDER BY fecha DESC,id DESC LIMIT 13 OFFSET ?',yo,pagina*12)
  const contactos=await lista('SELECT '+campos+' FROM perfiles WHERE id IN (SELECT '+(enviadas?'destino':'autor')+
   " FROM cartas WHERE estado='lista' AND "+(enviadas?'autor':'destino')+'=? ORDER BY fecha DESC,id DESC LIMIT 12 OFFSET ?)',yo,pagina*12)
  const mapa=new Map(contactos.map(p=>[p.id,p]))
  return {mas:filas.length>12,cartas:filas.slice(0,12).map(c=>({...c,contacto:mapa.get(enviadas?c.destino:c.autor)}))}
 }
 exigir(operacionValida(d.id))
 const c=await uno('SELECT * FROM cartas WHERE id=? AND (autor=? OR destino=?)',d.id,yo,yo)
 exigir(c,'No se encontró la carta.',404)
 const p=c.planta&&JSON.parse(c.planta)
 if(accion==='despachar'){
  exigir(c.autor===yo&&p)
  // Si se cortó la red tras el COMMIT, repetir devuelve el mismo resultado.
  if(c.estado==='borrador'){
   const cancelar=!await amistad(yo,c.destino)||!await elegible(p,yo)
   if(cancelar)await ejecutar("UPDATE cartas SET estado='devuelta' WHERE id=?",c.id)
   else{
    const f=p.pasaporte,fecha=Date.now()
    const dueno=async id=>({id,nombre:(await perfil(id)).nombre,fecha})
    if(!f.duenos.length)f.duenos.push(await dueno(yo))
    else f.duenos.at(-1).nombre=(await perfil(yo)).nombre
    f.duenos.push(await dueno(c.destino))
    f.viaje=c.id
    await ejecutar("UPDATE cartas SET fecha=?,planta=?,estado='lista' WHERE id=?",fecha,JSON.stringify(p),c.id)
    await ejecutar('INSERT INTO ejemplares VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET titular=excluded.titular,carta=excluded.carta',f.uid,c.destino,c.id)
   }
   return {devuelta:cancelar}
  }
  return {devuelta:c.estado==='devuelta'}
 }
 exigir(c.estado==='lista','Carta no disponible.',404)
 if(accion==='leer'){
  if(c.destino===yo&&!c.leida)await ejecutar('UPDATE cartas SET leida=? WHERE id=?',Date.now(),c.id)
  return {id:c.id,asunto:c.asunto,cuerpo:c.cuerpo,fecha:c.fecha,de:await perfil(c.autor),para:await perfil(c.destino),
   retirada:!!c.recibo,regalo:sintetizar(p)}
 }
 if(accion==='recibir'){
  exigir(p&&c.destino===yo&&operacionValida(d.recibo),'Solo puede retirar la persona destinataria.',403)
  const titular=await uno('SELECT carta FROM ejemplares WHERE uid=?',p.pasaporte.uid)
  if(titular?.carta!==c.id||c.recibo&&c.recibo!==d.recibo)return {ocupada:true}
  if(!c.recibo)await ejecutar('UPDATE cartas SET recibo=? WHERE id=?',d.recibo,c.id)
  return {planta:p}
 }
 exigir(false)
}
