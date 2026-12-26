import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {randomBytes} from 'node:crypto'
import {correo} from './correo.js'
import {compartida,escritorio} from './base.js'
import {configurarBeta,cierreBeta} from './beta.js'

const error=(estado,mensaje)=>Object.assign(Error(mensaje),{estado})

async function cuerpo(req){
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')throw error(415,'Se requiere JSON.')
 let total=0,bytes=[]
 for await(const parte of req){
  if((total+=parte.length)>65536)throw error(413,'El envío es demasiado grande.')
  bytes.push(parte)
 }
 try{return JSON.parse(Buffer.concat(bytes).toString())}catch{throw error(400,'Petición incompleta.')}
}

export async function iniciar({puerto=8787,archivo='jardineros.sqlite',juego=new URL('../dist/index.html',import.meta.url),
 google='',beta=null,base=null,verificador=null}={}){
 const html=readFileSync(juego)
 const cliente=google&&(verificador||new (await import('google-auth-library')).OAuth2Client(google))
 const db=base||(beta?await compartida(beta.url):await escritorio(archivo))
 let red
 try{
  if(beta)red=configurarBeta({...beta,google,cierre:await cierreBeta(db,beta.cierre)})
 }catch(err){if(!base)await db.cerrar();throw err}
 const operar=correo(db)
 const nonces=new Map()
 let ventana=0,cuenta=0
 const servidor=createServer(async(req,res)=>{
  const local=red?.origen||'http://127.0.0.1:'+servidor.address().port
  const origen=req.headers.origin
  const json=(estado,d)=>{
   res.writeHead(estado,{'content-type':'application/json; charset=utf-8'})
   res.end(JSON.stringify(d))
  }
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy',red?'strict-origin-when-cross-origin':google?'no-referrer-when-downgrade':'no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('X-Robots-Tag','noindex, nofollow')
  try{
   if(red&&req.method==='GET'&&req.url==='/salud'){
    try{await db.comprobar()}catch{return json(503,{ok:false})}
    return json(200,{ok:true})
   }
   if(req.headers.host!==(red?.host||new URL(local).host))throw error(403,'Dirección no admitida.')
   if(origen&&origen!==local&&(red||origen!=='null'))throw error(403,'Origen no admitido.')
   const ruta=req.url.split('?')[0]
   const pase=red?.leer(req)
   if(red){
    if(Date.now()>=red.fin)throw error(410,'Finalizó la prueba con amigos.')
    res.setHeader('Cross-Origin-Opener-Policy','same-origin-allow-popups')
    if(req.method==='GET'&&(ruta==='/entrar'||ruta==='/'&&!pase)){
     res.writeHead(200,{'content-type':'text/html; charset=utf-8'})
     return res.end(red.portada)
    }
    if(req.method!=='GET'&&origen!==local)throw error(403,'Abre el juego desde tu invitación.')
    if(ruta==='/invitacion'){
     red.limitar(null)
     const d=await cuerpo(req)
     red.abrir(res,d?.codigo)
     return json(200,{ok:true})
    }
    if(!pase)throw error(403,'Abre tu enlace personal de la beta.')
   }
   if(req.method==='GET'&&ruta==='/'){
    res.writeHead(200,{'content-type':'text/html; charset=utf-8'})
    return res.end(html)
   }
   if(req.url!=='/correo')throw error(404,'Ruta desconocida.')
   if(!red&&origen)res.setHeader('Access-Control-Allow-Origin',origen)
   if(!red&&req.method==='OPTIONS'){
    res.writeHead(204,{'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Authorization, Content-Type'})
    return res.end()
   }
   const ahora=Date.now()
   if(red)red.limitar(pase)
   else{
    if(ahora-ventana>60000){ventana=ahora;cuenta=0}
    if(++cuenta>300)throw error(429,'Espera un minuto antes de volver a intentarlo.')
   }
   const d=await cuerpo(req)
   if(typeof d?.accion!=='string')throw error(400,'Petición incompleta.')
   if(d.accion==='conexion')return json(200,{servicio:'invernadero.v1',google:origen===local?google:'',cierre:red?.fin})
   if(red&&['registro','acceso'].includes(d.accion))throw error(403,'Usa tu cuenta de Google en la beta.')
   let sub
   if(d.accion==='desafio'||d.accion==='google'){
    if(!cliente||origen!==local)throw error(403,'Google no está configurado para este origen.')
    for(const [k,v] of nonces)if(v.vence<=ahora)nonces.delete(k)
    if(d.accion==='desafio'){
     const nonce=randomBytes(24).toString('base64url')
     nonces.set(nonce,{vence:ahora+300000,pase})
     return json(200,{nonce})
    }
    const desafio=nonces.get(d.nonce)
    if(!desafio||desafio.pase!==pase)throw error(401,'El acceso caducó. Vuelve a abrir el formulario.')
    nonces.delete(d.nonce)
    try{
     const ticket=await cliente.verifyIdToken({idToken:d.credencial,audience:google})
     const info=ticket.getPayload()
     if(info.nonce===d.nonce&&typeof info.sub==='string')sub=info.sub
    }catch{throw error(401,'No fue posible verificar la cuenta de Google.')}
   }
   const token=/^Bearer ([\w-]{43})$/.exec(req.headers.authorization||'')?.[1]||''
   json(200,await operar(d,token,sub,pase))
  }catch(err){
   if(err.estado)json(err.estado,{error:err.message})
   else json(500,{error:'No se pudo completar la operación. Reintenta desde Amigos.'})
  }
 })
 servidor.once('close',()=>db.cerrar())
 await new Promise((ok,fallo)=>servidor.once('error',fallo).listen(puerto,red?'0.0.0.0':'127.0.0.1',ok))
 return servidor
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const portatil=process.argv.includes('--abrir'),env=process.env
 const beta=process.argv.includes('--beta')?{origen:env.RENDER_EXTERNAL_URL,huellas:env.PASES_SHA256,
  cierre:env.CIERRE_BETA,url:env.DATABASE_URL}:null
 const servidor=await iniciar({google:portatil?'':env.GOOGLE_CLIENT_ID,beta,
  ...(beta?{puerto:Number(env.PORT),juego:new URL('../dist/beta.html',import.meta.url)}:{})})
 const url=(beta?.origen||'http://127.0.0.1:'+servidor.address().port)+'/#amigos'
 console.log('Invernadero · '+(beta?'Beta por invitación activa.':'Abre '+url+' en dos perfiles del navegador. Ctrl+C para cerrar.'))
 if(!beta&&portatil&&process.platform==='win32'){
  const {execFile}=await import('node:child_process')
  execFile('cmd.exe',['/d','/c','start','',url],err=>{if(err)console.log('Abre el enlace en tu navegador.')})
 }
}
